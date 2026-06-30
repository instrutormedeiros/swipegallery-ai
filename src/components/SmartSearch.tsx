/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Sparkles, AlertCircle, MapPin, Calendar, Info } from 'lucide-react';
import { Photo } from '../types';
import { formatBytes } from '../data';

interface SmartSearchProps {
  photos: Photo[];
  onSearch: (query: string) => void;
  searchQuery: string;
  searchResults: { ids: string[]; explanation: Record<string, string> | null };
  searchLoading: boolean;
  namedFaces: Record<string, string>;
}

export function SmartSearch({
  photos,
  onSearch,
  searchQuery,
  searchResults,
  searchLoading,
  namedFaces
}: SmartSearchProps) {
  const [localQuery, setLocalQuery] = React.useState(searchQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(localQuery);
  };

  const handleSuggestedSearch = (q: string) => {
    setLocalQuery(q);
    onSearch(q);
  };

  const suggestions = [
    "Cachorro no gramado",
    "Prints ou Screenshots",
    "Cupom ou recibo fiscal",
    "Selfie de casal no parque",
    "Fotos tiradas no Rio de Janeiro",
    "Fotos borradas ou tremidas"
  ];

  // Map result IDs to full Photo objects
  const results = photos.filter(p => searchResults.ids.includes(p.id));

  return (
    <div id="search-tab" className="flex-1 flex flex-col p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-130px)] pb-10 font-sans bg-slate-50">
      
      {/* Search Bar Input */}
      <form onSubmit={handleSubmit} className="relative flex gap-2">
        <div className="relative flex-1">
          <input
            id="input-smart-search"
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Pesquise por 'fotos de comida', 'cachorro', 'Rio'..."
            className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors shadow-xs"
          />
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
        <button
          id="btn-submit-search"
          type="submit"
          className="px-5 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-2xl transition-all shadow-md active:scale-98 cursor-pointer flex items-center gap-1.5"
        >
          <Sparkles className="w-4 h-4" /> Buscar
        </button>
      </form>

      {/* Suggested Queries */}
      <div className="space-y-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sugestões de busca por IA</span>
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((s, idx) => (
            <button
              id={`search-suggestion-${idx}`}
              key={idx}
              onClick={() => handleSuggestedSearch(s)}
              className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-600 text-xs rounded-xl border border-slate-200 shadow-xs transition-colors text-left cursor-pointer"
            >
              🔍 {s}
            </button>
          ))}
        </div>
      </div>

      {/* Results Container */}
      <div className="flex-1 space-y-4 pt-2">
        <div className="flex justify-between items-center border-b border-slate-200 pb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Resultado da Busca Inteligente</span>
          {searchQuery && !searchLoading && (
            <span className="text-xs text-slate-400">{results.length} fotos correspondentes</span>
          )}
        </div>

        {searchLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
            <span className="text-xs text-slate-500 font-medium">Gemini analisando semântica de busca...</span>
          </div>
        ) : searchQuery ? (
          results.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {results.map(photo => (
                <div 
                  key={photo.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-sm transition-all"
                >
                  <div className="relative h-44 bg-slate-100">
                    <img 
                      src={photo.url} 
                      alt="Busca" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 right-2 flex justify-between items-start pointer-events-none">
                      <span className="px-2 py-0.5 rounded bg-white/95 text-[10px] font-bold text-indigo-700 uppercase border border-slate-200 shadow-xs">
                        {photo.category}
                      </span>
                      {photo.isBlurry && (
                        <span className="px-2 py-0.5 rounded bg-rose-500 text-[10px] font-bold text-white shadow shadow-rose-900/10">
                          ⚠️ Borrada
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 space-y-2">
                    {/* Locations */}
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      {photo.location && (
                        <span className="flex items-center gap-0.5 mr-2">
                          <MapPin className="w-3 h-3 text-rose-500" /> {photo.location}
                        </span>
                      )}
                      <span className="flex items-center gap-0.5">
                        <Calendar className="w-3 h-3" /> {photo.date}
                      </span>
                    </div>

                    <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
                      {photo.description}
                    </p>

                    {/* AI Explanation of match */}
                    {searchResults.explanation && searchResults.explanation[photo.id] && (
                      <div className="mt-2 p-2 rounded-xl bg-indigo-50 border border-indigo-100/70 text-[10px] text-indigo-700 flex items-start gap-1.5 leading-normal">
                        <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <span><strong>Motivo do Match:</strong> {searchResults.explanation[photo.id]}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <AlertCircle className="w-8 h-8 text-slate-300 mb-3" />
              <span className="text-sm font-semibold text-slate-700 block">Nenhum resultado encontrado</span>
              <span className="text-xs text-slate-500 max-w-xs mt-1">
                Tente simplificar seus termos de pesquisa ou importe novas fotos no painel inicial.
              </span>
            </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
            <Sparkles className="w-8 h-8 text-indigo-500/80 mb-3 animate-pulse" />
            <span className="text-sm font-semibold text-slate-700 block">Pesquisa em Linguagem Natural</span>
            <span className="text-xs text-slate-500 max-w-xs mt-1 leading-relaxed">
              Digite frases completas. A IA do Gemini interpretará sua intenção de busca para encontrar as imagens correspondentes.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
