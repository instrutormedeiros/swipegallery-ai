/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trash2, AlertTriangle, ArrowLeft, RefreshCw, CheckCircle, ShieldAlert } from 'lucide-react';
import { Photo } from '../types';
import { formatBytes } from '../data';

interface ReviewBinProps {
  photos: Photo[];
  onSetStatus: (id: string, status: Photo['status']) => void;
  onConfirmPermanentDelete: () => void;
  estimatedBytesReleased: number;
}

export function ReviewBin({
  photos,
  onSetStatus,
  onConfirmPermanentDelete,
  estimatedBytesReleased
}: ReviewBinProps) {
  const trashedPhotos = photos.filter(p => p.status === 'delete');
  const [showNativeDialog, setShowNativeDialog] = useState<boolean>(false);
  const [deleteCompleted, setDeleteCompleted] = useState<boolean>(false);

  const handleConfirmAction = () => {
    setShowNativeDialog(true);
  };

  const handleNativeAuthorize = () => {
    onConfirmPermanentDelete();
    setShowNativeDialog(false);
    setDeleteCompleted(true);
    setTimeout(() => {
      setDeleteCompleted(false);
    }, 3000);
  };

  return (
    <div id="review-tab" className="flex-1 flex flex-col p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-130px)] pb-10 font-sans relative bg-slate-50">
      
      {/* Space Released Banner */}
      <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-start gap-2.5">
          <Trash2 className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-slate-900">Revisar Antes de Apagar</h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Fotos marcadas para remoção. Nenhum item foi removido permanentemente da galeria do app ainda.
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Economia estimada</span>
          <span className="text-lg font-mono font-bold text-rose-600">{formatBytes(estimatedBytesReleased)}</span>
        </div>
      </div>

      {/* Main Trashed List */}
      <div className="flex-1">
        {trashedPhotos.length > 0 ? (
          <div className="space-y-4">
            
            {/* Grid of Trashed Items */}
            <div className="grid grid-cols-2 gap-2.5">
              {trashedPhotos.map(photo => (
                <div 
                  key={photo.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col group relative shadow-xs"
                >
                  <div className="relative h-36 bg-slate-100">
                    <img 
                      src={photo.url} 
                      alt="Para remoção" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover grayscale opacity-80"
                    />
                    <div className="absolute inset-0 bg-rose-900/10 mix-blend-multiply" />
                    
                    {/* Size badge */}
                    <span className="absolute bottom-2 left-2 bg-black/75 px-2 py-0.5 rounded text-[10px] font-mono text-rose-300">
                      -{formatBytes(photo.sizeBytes)}
                    </span>
                  </div>

                  <div className="p-2.5 flex items-center justify-between">
                    <span className="text-[10px] font-medium text-slate-500 truncate max-w-[100px]">
                      {photo.location || "Local desconhecido"}
                    </span>
                    <button
                      id={`btn-restore-${photo.id}`}
                      onClick={() => onSetStatus(photo.id, 'pending')}
                      className="px-2.5 py-1 text-[10px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                    >
                      <RefreshCw className="w-2.5 h-2.5" /> Desfazer
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Big Action Delete button */}
            <button
              id="btn-confirm-destruction"
              onClick={handleConfirmAction}
              className="w-full py-4 px-6 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-rose-600/10 active:scale-98 cursor-pointer flex justify-center items-center gap-2"
            >
              <Trash2 className="w-5 h-5" /> Apagar Definitivamente ({trashedPhotos.length})
            </button>
          </div>
        ) : (
          /* Empty Bin State */
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <CheckCircle className="w-12 h-12 text-slate-300 mb-4 animate-pulse" />
            <span className="text-sm font-semibold text-slate-700 block">Lixeira de Revisão Vazia</span>
            <p className="text-xs text-slate-500 max-w-xs mt-2 leading-relaxed">
              Você ainda não marcou fotos para exclusão. Volte ao painel de limpeza ou ao Tinder cards e deslize fotos para a esquerda!
            </p>
          </div>
        )}
      </div>

      {/* EXCLUSION COMPLETED ANIMATION TOAST OVERLAY */}
      {deleteCompleted && (
        <div className="absolute inset-0 z-50 bg-white flex flex-col items-center justify-center text-center p-6">
          <div className="p-4 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 mb-4">
            <CheckCircle className="w-12 h-12 animate-bounce" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Espaço Liberado com Sucesso!</h3>
          <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
            As fotos foram removidas da galeria do app. Sua revisão ficou mais leve e organizada.
          </p>
        </div>
      )}

      {/* NATIVE SIMULATED OS SYSTEM AUTHORIZATION MODAL POPUP */}
      {showNativeDialog && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-xs space-y-5 shadow-2xl relative overflow-hidden text-slate-850">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-indigo-500" />
            
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 rounded-2xl bg-rose-50 text-rose-500">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <h4 className="text-base font-extrabold text-slate-900">Solicitação de Permissão do Sistema</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                O <strong>SwipeGallery AI</strong> está solicitando confirmação para remover permanentemente <strong>{trashedPhotos.length} fotos</strong> da galeria deste app.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100/70 text-[10px] text-amber-800 leading-normal flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>Esta ação remove os itens selecionados da galeria do app e libera {formatBytes(estimatedBytesReleased)} estimados nesta revisão. Na versão web, seus arquivos originais não são apagados automaticamente do aparelho.</span>
            </div>

            <div className="flex gap-2">
              <button
                id="btn-native-cancel"
                onClick={() => setShowNativeDialog(false)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 transition-all cursor-pointer"
              >
                Recusar
              </button>
              <button
                id="btn-native-confirm"
                onClick={handleNativeAuthorize}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-rose-600/10 cursor-pointer"
              >
                Permitir (Apagar)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
