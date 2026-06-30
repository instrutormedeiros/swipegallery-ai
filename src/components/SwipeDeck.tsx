/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, useAnimation } from 'motion/react';
import { 
  Trash2, 
  Check, 
  Star, 
  Clock, 
  RotateCcw, 
  MapPin, 
  Calendar, 
  File, 
  Sparkles, 
  Smile, 
  X,
  AlertTriangle,
  Info
} from 'lucide-react';
import { Photo } from '../types';
import { formatBytes } from '../data';

interface SwipeDeckProps {
  photos: Photo[];
  activeFilter: string | null;
  onClearFilter: () => void;
  onSetStatus: (id: string, status: Photo['status']) => void;
  onUndo: () => void;
  canUndo: boolean;
  namedFaces: Record<string, string>;
  onRenameFace: (oldName: string, newName: string) => void;
}

export function SwipeDeck({
  photos,
  activeFilter,
  onClearFilter,
  onSetStatus,
  onUndo,
  canUndo,
  namedFaces,
  onRenameFace
}: SwipeDeckProps) {
  // Filter only pending photos matching filter
  const pendingPhotos = photos.filter(p => {
    if (p.status !== 'pending') return false;
    if (!activeFilter) return true;
    if (activeFilter === 'borradas') return p.isBlurry;
    if (activeFilter === 'duplicadas') return p.isDuplicate;
    if (activeFilter === 'prints') return p.category === 'prints';
    return p.category === activeFilter;
  });

  // Keep track of the top card index
  const topPhoto = pendingPhotos[0];

  // Motion Values for Gestures
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-150, 150], [-15, 15]);
  
  // Opacities for direction labels
  const opacityLeft = useTransform(x, [-120, -20], [1, 0]);
  const opacityRight = useTransform(x, [20, 120], [0, 1]);
  const opacityUp = useTransform(y, [-120, -20], [1, 0]);
  const opacityDown = useTransform(y, [20, 120], [0, 1]);

  const controls = useAnimation();
  const [editingFace, setEditingFace] = useState<string | null>(null);
  const [faceNewName, setFaceNewName] = useState<string>('');

  // Handle Drag End
  const handleDragEnd = async (event: any, info: any) => {
    const swipeThreshold = 100;
    const swipeX = info.offset.x;
    const swipeY = info.offset.y;

    if (Math.abs(swipeX) > Math.abs(swipeY)) {
      // Horizontal swipe
      if (swipeX < -swipeThreshold) {
        // Left: Delete
        await controls.start({ x: -400, opacity: 0, transition: { duration: 0.2 } });
        onSetStatus(topPhoto.id, 'delete');
        resetCardState();
      } else if (swipeX > swipeThreshold) {
        // Right: Keep
        await controls.start({ x: 400, opacity: 0, transition: { duration: 0.2 } });
        onSetStatus(topPhoto.id, 'keep');
        resetCardState();
      } else {
        // Reset card
        controls.start({ x: 0, y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 20 } });
      }
    } else {
      // Vertical swipe
      if (swipeY < -swipeThreshold) {
        // Up: Favorite
        await controls.start({ y: -400, opacity: 0, transition: { duration: 0.2 } });
        onSetStatus(topPhoto.id, 'favorite');
        resetCardState();
      } else if (swipeY > swipeThreshold) {
        // Down: Later / Skip
        await controls.start({ y: 400, opacity: 0, transition: { duration: 0.2 } });
        onSetStatus(topPhoto.id, 'later');
        resetCardState();
      } else {
        // Reset card
        controls.start({ x: 0, y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 20 } });
      }
    }
  };

  const resetCardState = () => {
    x.set(0);
    y.set(0);
    controls.set({ x: 0, y: 0, opacity: 1 });
  };

  // Button Action Triggers (Simulating swipe)
  const triggerButtonAction = async (direction: 'left' | 'right' | 'up' | 'down') => {
    if (!topPhoto) return;

    if (direction === 'left') {
      await controls.start({ x: -400, opacity: 0, transition: { duration: 0.25 } });
      onSetStatus(topPhoto.id, 'delete');
    } else if (direction === 'right') {
      await controls.start({ x: 400, opacity: 0, transition: { duration: 0.25 } });
      onSetStatus(topPhoto.id, 'keep');
    } else if (direction === 'up') {
      await controls.start({ y: -400, opacity: 0, transition: { duration: 0.25 } });
      onSetStatus(topPhoto.id, 'favorite');
    } else if (direction === 'down') {
      await controls.start({ y: 400, opacity: 0, transition: { duration: 0.25 } });
      onSetStatus(topPhoto.id, 'later');
    }
    resetCardState();
  };

  const startRenameFace = (faceName: string) => {
    setEditingFace(faceName);
    setFaceNewName(namedFaces[faceName] || faceName);
  };

  const saveRenameFace = () => {
    if (editingFace && faceNewName.trim()) {
      onRenameFace(editingFace, faceNewName.trim());
      setEditingFace(null);
    }
  };

  return (
    <div id="swipe-tab" className="flex-1 flex flex-col justify-between p-4 relative font-sans overflow-hidden bg-slate-50">
      
      {/* Active Filter Indicator */}
      {activeFilter && (
        <div className="flex justify-between items-center bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-2 mb-3">
          <span className="text-xs font-semibold text-indigo-700 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Filtrando por: {activeFilter.toUpperCase()} ({pendingPhotos.length} restantes)
          </span>
          <button 
            id="btn-clear-filter"
            onClick={onClearFilter}
            className="p-1 text-indigo-500 hover:text-indigo-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Card Sandbox Stack */}
      <div className="flex-1 flex items-center justify-center relative my-4">
        {pendingPhotos.length > 0 ? (
          pendingPhotos.slice(0, 2).reverse().map((photo, index) => {
            const isTop = index === 1 || pendingPhotos.length === 1;

            if (!isTop) {
              // Next card in stack (slightly scaled down for beautiful layered depth)
              return (
                <div
                  key={photo.id}
                  className="absolute w-full max-w-[340px] h-[460px] rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-md scale-95 translate-y-3 opacity-60 pointer-events-none transition-all duration-300"
                >
                  <img 
                    src={photo.url} 
                    alt="Próxima imagem" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover select-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />
                </div>
              );
            }

            // Top draggable card
            return (
              <motion.div
                key={photo.id}
                drag
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                onDragEnd={handleDragEnd}
                animate={controls}
                style={{ x, y, rotate }}
                className="absolute w-full max-w-[340px] h-[460px] rounded-3xl bg-white border border-slate-200 shadow-xl overflow-hidden cursor-grab active:cursor-grabbing z-10 select-none flex flex-col justify-end"
              >
                {/* Photo render */}
                <img 
                  src={photo.url} 
                  alt="Limpeza de Galeria" 
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                />

                {/* Gradient shadow bottom scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />

                {/* GESTURAL TEXT TAGS FEEDBACK OVERLAYS */}
                <motion.div 
                  style={{ opacity: opacityRight }} 
                  className="absolute top-8 left-6 rotate-[-12deg] px-4 py-2 border-4 border-emerald-500 text-emerald-600 font-extrabold text-xl rounded-xl uppercase tracking-widest pointer-events-none bg-white/95 shadow-md"
                >
                  Manter
                </motion.div>
                <motion.div 
                  style={{ opacity: opacityLeft }} 
                  className="absolute top-8 right-6 rotate-[12deg] px-4 py-2 border-4 border-rose-500 text-rose-600 font-extrabold text-xl rounded-xl uppercase tracking-widest pointer-events-none bg-white/95 shadow-md"
                >
                  Apagar
                </motion.div>
                <motion.div 
                  style={{ opacity: opacityUp }} 
                  className="absolute bottom-40 left-1/2 transform -translate-x-1/2 px-4 py-2 border-4 border-sky-500 text-sky-600 font-extrabold text-xl rounded-xl uppercase tracking-widest pointer-events-none bg-white/95 shadow-md"
                >
                  Favorito
                </motion.div>
                <motion.div 
                  style={{ opacity: opacityDown }} 
                  className="absolute top-1/3 left-1/2 transform -translate-x-1/2 px-4 py-2 border-4 border-amber-500 text-amber-600 font-extrabold text-xl rounded-xl uppercase tracking-widest pointer-events-none bg-white/95 shadow-md"
                >
                  Pular
                </motion.div>

                {/* Photo Meta Overlays Top */}
                <div className="absolute top-3 left-3 right-3 flex flex-wrap gap-1.5 pointer-events-none">
                  {photo.isBlurry && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500 text-white shadow shadow-rose-900/30">
                      <AlertTriangle className="w-3 h-3" /> Foto Borrada
                    </span>
                  )}
                  {photo.isDuplicate && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-600 text-white shadow shadow-purple-900/30">
                      👥 Duplicada
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 text-slate-700 border border-slate-200 shadow-xs backdrop-blur-xs">
                    {photo.category.toUpperCase()}
                  </span>
                </div>

                {/* BOTTOM METADATA CONTROLS SHEET */}
                <div className="relative p-5 text-white space-y-3 z-20 pointer-events-auto">
                  
                  {/* Title details row */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-xs text-slate-200 font-medium">
                      {photo.location && (
                        <span className="flex items-center gap-0.5 mr-2">
                          <MapPin className="w-3.5 h-3.5 text-rose-400" /> {photo.location}
                        </span>
                      )}
                      <span className="flex items-center gap-0.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-300" /> {photo.date}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300 flex items-center gap-1 font-mono">
                        <File className="w-3 h-3" /> {formatBytes(photo.sizeBytes)}
                      </span>
                    </div>
                  </div>

                  {/* Dynamic description */}
                  <p className="text-slate-100 text-xs leading-relaxed line-clamp-2 bg-black/25 p-2.5 rounded-xl border border-white/10 backdrop-blur-xs">
                    {photo.description || "Nenhuma descrição fornecida."}
                  </p>

                  {/* Faces Row */}
                  {photo.faces.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-white/15">
                      <Smile className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="text-[10px] font-medium text-slate-300 uppercase tracking-wider">Rostos:</span>
                      {photo.faces.map((face, idx) => (
                        <button
                          id={`btn-face-rename-${idx}`}
                          key={idx}
                          onClick={() => startRenameFace(face)}
                          className="px-2 py-0.5 rounded bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 text-[10px] border border-indigo-500/30 transition-colors font-medium cursor-pointer"
                        >
                          {namedFaces[face] || face}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })
        ) : (
          /* Empty Sandbox State */
          <div className="text-center p-8 max-w-sm flex flex-col items-center">
            <div className="p-4 rounded-full bg-white border border-slate-200 text-indigo-600 mb-4 animate-bounce shadow-sm">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Sua galeria está limpa!</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              Você já revisou todas as fotos desta seção. Adicione mais fotos reais no painel de Início ou mude de categoria.
            </p>
            {activeFilter && (
              <button
                id="btn-reset-filters-empty"
                onClick={onClearFilter}
                className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs rounded-xl border border-slate-200 transition-all cursor-pointer shadow-xs"
              >
                Limpar Filtro e Ver Todas
              </button>
            )}
          </div>
        )}
      </div>

      {/* AUXILIARY BUTTON ACTION DOCK */}
      <div className="flex items-center justify-center gap-4 py-3 z-30">
        
        {/* Undo button */}
        <button
          id="btn-undo-action"
          disabled={!canUndo}
          onClick={onUndo}
          className={`p-3.5 rounded-full border transition-all ${
            canUndo 
              ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 active:scale-95 shadow-md cursor-pointer' 
              : 'bg-white/60 border-slate-100 text-slate-300 cursor-not-allowed opacity-40 shadow-xs'
          }`}
          title="Desfazer última decisão"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        {/* Delete (Left swipe button) */}
        <button
          id="btn-action-delete"
          disabled={!topPhoto}
          onClick={() => triggerButtonAction('left')}
          className="p-4 rounded-full bg-white border border-rose-200 text-rose-500 hover:bg-rose-50 active:scale-95 transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          title="Mover para lixeira para apagar"
        >
          <Trash2 className="w-6 h-6" />
        </button>

        {/* Review Later (Down swipe button) */}
        <button
          id="btn-action-later"
          disabled={!topPhoto}
          onClick={() => triggerButtonAction('down')}
          className="p-3.5 rounded-full bg-white border border-amber-200 text-amber-500 hover:bg-amber-50 active:scale-95 transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          title="Pular / Revisar depois"
        >
          <Clock className="w-5 h-5" />
        </button>

        {/* Favorite (Up swipe button) */}
        <button
          id="btn-action-favorite"
          disabled={!topPhoto}
          onClick={() => triggerButtonAction('up')}
          className="p-3.5 rounded-full bg-white border border-sky-200 text-sky-500 hover:bg-sky-50 active:scale-95 transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          title="Favoritar foto"
        >
          <Star className="w-5 h-5" />
        </button>

        {/* Keep (Right swipe button) */}
        <button
          id="btn-action-keep"
          disabled={!topPhoto}
          onClick={() => triggerButtonAction('right')}
          className="p-4 rounded-full bg-white border border-emerald-200 text-emerald-500 hover:bg-emerald-50 active:scale-95 transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          title="Manter foto na galeria"
        >
          <Check className="w-6 h-6" />
        </button>
      </div>

      {/* FACE RENAMING SIMULATION MODAL */}
      {editingFace && (
        <div className="absolute inset-0 z-40 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 w-full max-w-xs space-y-4 shadow-2xl text-slate-800">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900">Nomear Rosto Identificado</h4>
              <p className="text-xs text-slate-500">
                Agrupe todas as fotos deste rosto definindo um apelido ou nome.
              </p>
            </div>

            <input
              id="input-face-rename"
              type="text"
              value={faceNewName}
              onChange={(e) => setFaceNewName(e.target.value)}
              placeholder="Digite o nome..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 transition-colors"
            />

            <div className="flex gap-2">
              <button
                id="btn-cancel-rename"
                onClick={() => setEditingFace(null)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-xl border border-slate-200 transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                id="btn-save-rename"
                onClick={saveRenameFace}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
