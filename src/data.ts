/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Photo } from './types';

function demoImage(title: string, subtitle: string, colors: [string, string], accent: string): string {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${colors[0]}"/>
          <stop offset="100%" stop-color="${colors[1]}"/>
        </linearGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#0f172a" flood-opacity=".22"/>
        </filter>
      </defs>
      <rect width="800" height="1000" fill="url(#bg)"/>
      <circle cx="650" cy="120" r="170" fill="#ffffff" opacity=".18"/>
      <circle cx="90" cy="870" r="210" fill="#ffffff" opacity=".14"/>
      <rect x="94" y="112" width="612" height="776" rx="58" fill="#ffffff" opacity=".18" filter="url(#shadow)"/>
      <path d="M135 720 C250 610 348 640 430 540 C515 438 612 410 690 320 L690 888 L135 888 Z" fill="${accent}" opacity=".52"/>
      <path d="M105 825 C235 705 342 738 472 620 C578 525 640 535 705 470 L705 888 L105 888 Z" fill="#0f172a" opacity=".28"/>
      <circle cx="242" cy="255" r="76" fill="#fff" opacity=".62"/>
      <text x="96" y="122" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="800" opacity=".9" letter-spacing="6">${title}</text>
      <text x="96" y="166" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="600" opacity=".78">${subtitle}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const SEED_PHOTOS: Photo[] = [
  {
    id: 'photo_1_beach',
    url: demoImage('VIAGEM', 'Rio de Janeiro', ['#38bdf8', '#0f766e'], '#fbbf24'),
    date: '2026-06-15',
    location: 'Rio de Janeiro, Brasil',
    sizeBytes: 4200000, // 4.2 MB
    category: 'viagens',
    isBlurry: false,
    isDuplicate: false,
    faces: [],
    status: 'pending',
    analyzedByAI: true,
    description: 'Praia ensolarada com areia clara e mar azul-esverdeado cristalino.'
  },
  {
    id: 'photo_2_selfie',
    url: demoImage('PESSOAS', 'Selfie no parque', ['#a78bfa', '#be185d'], '#22c55e'),
    date: '2026-06-20',
    location: 'São Paulo, Brasil',
    sizeBytes: 3100000, // 3.1 MB
    category: 'pessoas',
    isBlurry: false,
    isDuplicate: false,
    faces: ['Lucas', 'Mariana'],
    status: 'pending',
    analyzedByAI: true,
    description: 'Selfie de casal sorrindo em um parque arborizado sob a luz da tarde.'
  },
  {
    id: 'photo_3_blurry',
    url: demoImage('BORRADA', 'Revisar qualidade', ['#64748b', '#1e293b'], '#fb7185'),
    date: '2026-05-10',
    location: 'Desconhecido',
    sizeBytes: 1800000, // 1.8 MB
    category: 'borradas',
    isBlurry: true,
    isDuplicate: false,
    faces: [],
    status: 'pending',
    analyzedByAI: true,
    description: 'Foto borrada e fora de foco tirada acidentalmente do chão ou carpete.'
  },
  {
    id: 'photo_4_dog1',
    url: demoImage('ANIMAIS', 'Foto duplicada 1', ['#84cc16', '#15803d'], '#f97316'),
    date: '2026-06-28',
    location: 'Curitiba, Brasil',
    sizeBytes: 2500000, // 2.5 MB
    category: 'animais',
    isBlurry: false,
    isDuplicate: true,
    duplicateGroupId: 'dup_dog',
    faces: [],
    status: 'pending',
    analyzedByAI: true,
    description: 'Cachorro Golden Retriever brincalhão com a língua para fora no gramado.'
  },
  {
    id: 'photo_5_dog2',
    url: demoImage('ANIMAIS', 'Foto duplicada 2', ['#65a30d', '#166534'], '#facc15'),
    date: '2026-06-28',
    location: 'Curitiba, Brasil',
    sizeBytes: 2500000,
    category: 'animais',
    isBlurry: false,
    isDuplicate: true,
    duplicateGroupId: 'dup_dog',
    faces: [],
    status: 'pending',
    analyzedByAI: true,
    description: 'Cachorro Golden Retriever - Foto idêntica detectada como duplicada (ocupa espaço extra).'
  },
  {
    id: 'photo_6_receipt',
    url: demoImage('DOCUMENTO', 'Recibo antigo', ['#f8fafc', '#94a3b8'], '#6366f1'),
    date: '2026-04-02',
    location: 'Belo Horizonte, Brasil',
    sizeBytes: 1200000, // 1.2 MB
    category: 'documentos',
    isBlurry: false,
    isDuplicate: false,
    faces: [],
    status: 'pending',
    analyzedByAI: true,
    description: 'Recibo impresso com lista de despesas, valores legíveis de estacionamento e almoço.'
  },
  {
    id: 'photo_7_food',
    url: demoImage('COMIDA', 'Almoço salvo', ['#fb923c', '#b91c1c'], '#fde047'),
    date: '2026-06-25',
    location: 'Salvador, Brasil',
    sizeBytes: 3800000, // 3.8 MB
    category: 'comida',
    isBlurry: false,
    isDuplicate: false,
    faces: [],
    status: 'pending',
    analyzedByAI: true,
    description: 'Prato principal gourmet com hambúrguer artesanal, queijo derretido e batatas fritas.'
  },
  {
    id: 'photo_8_screenshot',
    url: demoImage('PRINT', 'Tela capturada', ['#60a5fa', '#312e81'], '#c084fc'),
    date: '2026-06-01',
    location: 'Desconhecido',
    sizeBytes: 950000, // 950 KB
    category: 'prints',
    isBlurry: false,
    isDuplicate: false,
    faces: [],
    status: 'pending',
    analyzedByAI: true,
    description: 'Print screen de tela de celular mostrando interface de aplicativo ou conversa.'
  }
];

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
