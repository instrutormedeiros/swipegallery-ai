/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON bodies up to 15MB for base64 photo uploads
app.use(express.json({ limit: "15mb" }));

// Initialize Gemini SDK lazily if key is available
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// -----------------------------------------------------------------------------
// API Endpoints
// -----------------------------------------------------------------------------

/**
 * Health check endpoint
 */
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
  res.json({
    status: "ok",
    geminiKeyConfigured: hasKey,
    timestamp: new Date().toISOString()
  });
});

/**
 * Endpoint to analyze an uploaded photo using Gemini
 */
app.post("/api/analyze", async (req, res) => {
  try {
    const { base64Data, mimeType, fileName, sizeBytes } = req.body;

    if (!base64Data) {
      return res.status(400).json({ error: "Missing base64Data in request body." });
    }

    const ai = getGeminiClient();

    // FALLBACK IF NO GEMINI API KEY IS CONFIGURED
    if (!ai) {
      console.warn("GEMINI_API_KEY is not configured or placeholder. Running local mock analyzer.");
      
      // Smart simulation based on filename and size
      const nameLower = (fileName || "").toLowerCase();
      let category: any = "outros";
      let description = "Imagem importada localmente no dispositivo.";
      let isBlurry = false;
      let faces: string[] = [];
      let location = "Local";

      if (nameLower.includes("dog") || nameLower.includes("cat") || nameLower.includes("pet") || nameLower.includes("animal")) {
        category = "animais";
        description = "Um animal de estimação amigável capturado na galeria local.";
      } else if (nameLower.includes("beach") || nameLower.includes("trip") || nameLower.includes("vacation") || nameLower.includes("praia") || nameLower.includes("viagem")) {
        category = "viagens";
        description = "Bela paisagem de viagem guardada na galeria.";
        location = "Litoral, Brasil";
      } else if (nameLower.includes("food") || nameLower.includes("prato") || nameLower.includes("burger") || nameLower.includes("sushi") || nameLower.includes("comida")) {
        category = "comida";
        description = "Uma deliciosa refeição registrada para memórias gastronômicas.";
      } else if (nameLower.includes("screenshot") || nameLower.includes("print") || nameLower.includes("whatsapp") || nameLower.includes("tela")) {
        category = "prints";
        description = "Screenshot da tela de um aplicativo de mensagens ou rede social.";
      } else if (nameLower.includes("invoice") || nameLower.includes("receipt") || nameLower.includes("recibo") || nameLower.includes("nota") || nameLower.includes("documento")) {
        category = "documentos";
        description = "Documento importante digitalizado ou cupom fiscal legível.";
      } else if (nameLower.includes("selfie") || nameLower.includes("face") || nameLower.includes("rostos") || nameLower.includes("eu") || nameLower.includes("amigos")) {
        category = "pessoas";
        faces = ["Aline", "Roberto"];
        description = "Foto contendo rostos de pessoas sorrindo juntas.";
      } else if (nameLower.includes("blur") || nameLower.includes("borrada") || nameLower.includes("ruim") || sizeBytes < 200000) {
        category = "borradas";
        isBlurry = true;
        description = "Foto com baixa iluminação ou trepidação de câmera sugerida para exclusão.";
      }

      const mockPhoto = {
        id: "upl_" + Math.random().toString(36).substr(2, 9),
        url: base64Data, // Expose base64 as URL to show immediately
        date: new Date().toISOString().split("T")[0],
        location: location,
        sizeBytes: sizeBytes || 1500000,
        category: category,
        isBlurry: isBlurry,
        isDuplicate: false,
        faces: faces,
        status: "pending",
        analyzedByAI: true,
        description: `${description} [Simulação Local - Adicione o seu GEMINI_API_KEY no menu de Secrets para IA real!]`
      };

      return res.json({ photo: mockPhoto, localSimulated: true });
    }

    // REAL GEMINI API CALL
    console.log("Analyzing uploaded photo using Gemini 3.5 Flash...");
    
    // Clean base64 prefix if present
    const cleanBase64 = base64Data.replace(/^data:image\/\w+;base64,/, "");

    const prompt = `Analise esta foto do rolo de câmera do usuário. 
Deduza os metadados principais para ajudar o usuário a limpar e organizar o celular.
Seja preciso e preencha os seguintes campos de resposta no formato JSON em português.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType || "image/jpeg",
            data: cleanBase64,
          }
        },
        {
          text: prompt
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: "Deve ser um dos seguintes exatamente: pessoas, viagens, comida, prints, documentos, animais, borradas, outros"
            },
            isBlurry: {
              type: Type.BOOLEAN,
              description: "Verdadeiro se a foto for de baixíssima qualidade, borrada, escura, fora de foco, ou tirada sem querer."
            },
            faces: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Nomes fictícios para as pessoas encontradas na imagem (ex: ['Mariana', 'Thiago']) ou vazio se não houver rostos claros."
            },
            location: {
              type: Type.STRING,
              description: "Cidade/Estado ou País estimado com base em pontos de referência ou pistas visuais (ex: 'Rio de Janeiro, Brasil' ou 'Desconhecido')."
            },
            description: {
              type: Type.STRING,
              description: "Uma descrição curta, elegante e natural da imagem em português (máximo 150 caracteres)."
            }
          },
          required: ["category", "isBlurry", "faces", "location", "description"]
        }
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);

    const completePhoto = {
      id: "upl_" + Math.random().toString(36).substr(2, 9),
      url: base64Data, // Use base64 string directly in-browser
      date: new Date().toISOString().split("T")[0],
      location: data.location || "Desconhecido",
      sizeBytes: sizeBytes || 2000000,
      category: data.category || "outros",
      isBlurry: !!data.isBlurry,
      isDuplicate: false,
      faces: data.faces || [],
      status: "pending",
      analyzedByAI: true,
      description: data.description || "Foto analisada com sucesso por Gemini."
    };

    return res.json({ photo: completePhoto, localSimulated: false });

  } catch (error: any) {
    console.error("Error in photo analysis endpoint:", error);
    return res.status(500).json({
      error: "Falha na análise por Inteligência Artificial.",
      details: error.message
    });
  }
});

/**
 * Natural language intelligent search on current gallery photo list
 */
app.post("/api/smart-search", async (req, res) => {
  try {
    const { query, photos } = req.body;

    if (!query) {
      return res.status(400).json({ error: "Missing query." });
    }
    if (!photos || !Array.isArray(photos)) {
      return res.status(400).json({ error: "Missing photos list to search." });
    }

    const ai = getGeminiClient();

    // FALLBACK IF NO GEMINI API KEY IS CONFIGURED
    if (!ai) {
      console.warn("GEMINI_API_KEY is not configured. Running client-side style simple search.");
      
      const queryLower = query.toLowerCase().trim();
      const matchedIds: string[] = [];
      const explanations: Record<string, string> = {};

      for (const p of photos) {
        let matched = false;
        let matchReason = "";

        if (queryLower.includes("borrad") && p.isBlurry) {
          matched = true;
          matchReason = "Encontrada pelo filtro local de fotos borradas.";
        } else if (queryLower.includes("duplic") && p.isDuplicate) {
          matched = true;
          matchReason = "Encontrada pelo filtro local de fotos duplicadas.";
        } else if (queryLower.includes("print") && p.category === "prints") {
          matched = true;
          matchReason = "Encontrada pelo filtro local de prints de tela.";
        } else if (queryLower.includes("doc") && p.category === "documentos") {
          matched = true;
          matchReason = "Encontrada pelo filtro local de documentos.";
        } else if (p.location && queryLower.includes(p.location.toLowerCase())) {
          matched = true;
          matchReason = `Localização corresponde a '${p.location}'.`;
        } else if (p.category && queryLower.includes(p.category)) {
          matched = true;
          matchReason = `Categoria corresponde a '${p.category}'.`;
        } else if (p.description && p.description.toLowerCase().includes(queryLower)) {
          matched = true;
          matchReason = "Texto encontrado na descrição da imagem.";
        } else if (p.faces.some((f: string) => queryLower.includes(f.toLowerCase()))) {
          matched = true;
          matchReason = `Contém o rosto correspondente a uma pessoa nomeada.`;
        }

        if (matched) {
          matchedIds.push(p.id);
          explanations[p.id] = matchReason;
        }
      }

      return res.json({ matchedIds, explanations, localSimulated: true });
    }

    // REAL SEMANTIC AI SEARCH
    console.log(`Performing intelligent natural language search: "${query}" using Gemini...`);

    const photosMeta = photos.map(p => ({
      id: p.id,
      category: p.category,
      location: p.location,
      isBlurry: p.isBlurry,
      isDuplicate: p.isDuplicate,
      faces: p.faces,
      description: p.description
    }));

    const searchPrompt = `O usuário está fazendo a seguinte busca em linguagem natural na sua galeria de fotos: "${query}".
Abaixo está o catálogo de metadados das fotos disponíveis na galeria local (formato JSON):
${JSON.stringify(photosMeta)}

Retorne um objeto JSON contendo:
1. "matchedIds": lista de IDs das fotos que fazem sentido semântico com a busca do usuário.
2. "explanations": um mapeamento de id -> explicação curta em português de por que essa foto foi retornada.

Seja flexível com sinônimos (ex: "cachorro" = animais, "praia" = viagens, "comprovante" = documentos ou prints, "borradas" = borradas, "fotos com rostos" = pessoas).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: searchPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchedIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de ids de fotos selecionadas"
            },
            explanations: {
              type: Type.OBJECT,
              description: "Mapeamento chave-valor de ID para string explicando a razão da correspondência semântica."
            }
          },
          required: ["matchedIds", "explanations"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return res.json({
      matchedIds: result.matchedIds || [],
      explanations: result.explanations || {},
      localSimulated: false
    });

  } catch (error: any) {
    console.error("Error in intelligent search endpoint:", error);
    return res.status(500).json({
      error: "Falha na busca inteligente por Inteligência Artificial.",
      details: error.message
    });
  }
});

// -----------------------------------------------------------------------------
// Vite Dev Server Integration & Static Assets
// -----------------------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // In dev mode, let Vite handle hot module replacement and routing
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files from compiled dist folder in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
  });
}

startServer();
