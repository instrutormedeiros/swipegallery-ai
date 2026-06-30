/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Camera, 
  Video, 
  CheckCircle, 
  AlertCircle, 
  Trash2, 
  Search, 
  ArrowRight, 
  Image as ImageIcon, 
  Upload, 
  Sparkles, 
  Zap, 
  FileText,
  AlertTriangle,
  Copy
} from 'lucide-react';
import { GalleryStats, Photo } from '../types';
import { formatBytes } from '../data';

interface DashboardProps {
  stats: GalleryStats;
  photos: Photo[];
  onStartCleaning: (categoryFilter?: string) => void;
  onNavigateToTab: (tab: string) => void;
  onConnectGallery: () => void;
  onBrowserFilesSelected: (files: FileList | File[]) => void;
  analysisLoading: boolean;
}

export function Dashboard({ 
  stats, 
  photos, 
  onStartCleaning, 
  onNavigateToTab, 
  onConnectGallery,
  onBrowserFilesSelected,
  analysisLoading 
}: DashboardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = React.useState(false);

  // Compute metrics for quick shortcuts
  const blurryCount = photos.filter(p => p.isBlurry && p.status === 'pending').length;
  const duplicateCount = photos.filter(p => p.isDuplicate && p.status === 'pending').length;
  const printsCount = photos.filter(p => p.category === 'prints' && p.status === 'pending').length;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onBrowserFilesSelected(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onBrowserFilesSelected(e.target.files);
    }
  };

  // Percent cleaned
  const totalDecided = stats.totalPhotos - stats.pendingCount;
  const cleanPercentage = stats.totalPhotos > 0 
    ? Math.round((totalDecided / stats.totalPhotos) * 100) 
    : 0;

  return (
    <div id="dashboard-tab" className="p-4 md:p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-130px)] pb-10 font-sans bg-slate-50">
      
      {/* Dynamic Header Badge */}
      <div className="flex justify-between items-center bg-white border border-slate-200/85 rounded-2xl p-4 shadow-xs">
        <div>
          <span className="text-xs text-indigo-600 font-mono tracking-wider uppercase font-semibold">Galeria do aparelho</span>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">Status da Galeria</h2>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-500 block">Lixeira Acumulada</span>
          <span className="text-base font-mono font-bold text-rose-500">{formatBytes(stats.estimatedBytesReleased)}</span>
        </div>
      </div>

      {/* Main Release Space Panel */}
      <div className="bg-white border border-slate-200/85 rounded-3xl p-6 relative overflow-hidden shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Assistente inteligente
            </span>
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Liberar Espaço do Celular</h3>
            <p className="text-slate-500 text-sm max-w-sm leading-relaxed">
              Conecte a galeria do celular ou tablet, revise as fotos reais por gesto e separe o que quer manter ou remover.
            </p>
          </div>

          <div className="flex flex-col items-center gap-2 shrink-0">
            {/* Progress Radial */}
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle 
                  cx="56" 
                  cy="56" 
                  r="46" 
                  className="stroke-slate-100" 
                  strokeWidth="8" 
                  fill="transparent" 
                />
                <circle 
                  cx="56" 
                  cy="56" 
                  r="46" 
                  className="stroke-indigo-600 transition-all duration-500" 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray={289}
                  strokeDashoffset={289 - (289 * cleanPercentage) / 100}
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-2xl font-mono font-bold text-slate-900">{cleanPercentage}%</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Revisado</span>
              </div>
            </div>
          </div>
        </div>

        {/* Big Action Button */}
        <button
          id="btn-start-cleaning"
          onClick={photos.length > 0 ? () => onStartCleaning() : onConnectGallery}
          className="w-full mt-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-2xl shadow-lg shadow-indigo-600/10 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {photos.length > 0 ? 'Começar limpeza' : 'Conectar galeria'} <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col justify-between shadow-xs hover:shadow-sm transition-all">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-xs font-medium">Fotos</span>
            <Camera className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-mono font-bold text-slate-900 block">{stats.totalPhotos}</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Lidas</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col justify-between shadow-xs hover:shadow-sm transition-all">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-xs font-medium">Vídeos</span>
            <Video className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-mono font-bold text-slate-900 block">{stats.totalVideos}</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Em breve</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col justify-between shadow-xs hover:shadow-sm transition-all">
          <div className="flex justify-between items-start">
            <span className="text-indigo-600 text-xs font-semibold flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> Analisadas
            </span>
            <CheckCircle className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-mono font-bold text-slate-900 block">{stats.analyzedCount}</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">No app</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col justify-between shadow-xs hover:shadow-sm transition-all">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-xs font-medium">Mantidas</span>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-mono font-bold text-slate-900 block">{stats.keepCount}</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Sinalizadas</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col justify-between shadow-xs hover:shadow-sm transition-all">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-xs font-medium">Para Apagar</span>
            <Trash2 className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-mono font-bold text-rose-500 block">{stats.deleteCount}</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Enfileiradas</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col justify-between shadow-xs hover:shadow-sm transition-all">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-xs font-medium">Pendentes</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-mono font-bold text-amber-500 block">{stats.pendingCount}</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Para Organizar</span>
          </div>
        </div>
      </div>

      {/* Smart Quick Filters Shortcuts Section */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Diagnóstico Rápido</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {/* Duplicates */}
          <button
            id="shortcut-duplicates"
            onClick={() => onStartCleaning('duplicadas')}
            className="flex items-center gap-3 p-3 bg-white hover:bg-slate-50 border border-slate-200/85 rounded-2xl transition-all text-left shadow-xs cursor-pointer"
          >
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 shrink-0">
              <Copy className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-slate-400 block truncate font-medium">Duplicadas</span>
              <span className="text-sm font-bold text-slate-800 font-mono">{duplicateCount}</span>
            </div>
          </button>

          {/* Blurry */}
          <button
            id="shortcut-blurry"
            onClick={() => onStartCleaning('borradas')}
            className="flex items-center gap-3 p-3 bg-white hover:bg-slate-50 border border-slate-200/85 rounded-2xl transition-all text-left shadow-xs cursor-pointer"
          >
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600 shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-slate-400 block truncate font-medium">Borradas</span>
              <span className="text-sm font-bold text-slate-800 font-mono">{blurryCount}</span>
            </div>
          </button>

          {/* Prints */}
          <button
            id="shortcut-prints"
            onClick={() => onStartCleaning('prints')}
            className="flex items-center gap-3 p-3 bg-white hover:bg-slate-50 border border-slate-200/85 rounded-2xl transition-all text-left shadow-xs cursor-pointer"
          >
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 shrink-0">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-slate-400 block truncate font-medium">Prints</span>
              <span className="text-sm font-bold text-slate-800 font-mono">{printsCount}</span>
            </div>
          </button>

          {/* Review Bin Shortcut */}
          <button
            id="shortcut-review-bin"
            onClick={() => onNavigateToTab('review')}
            className="flex items-center gap-3 p-3 bg-white hover:bg-slate-50 border border-slate-200/85 rounded-2xl transition-all text-left shadow-xs cursor-pointer"
          >
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 shrink-0">
              <Trash2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-slate-400 block truncate font-medium">A Apagar</span>
              <span className="text-sm font-bold text-slate-800 font-mono">{stats.deleteCount}</span>
            </div>
          </button>
        </div>
      </div>

      {/* Native gallery connection */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Galeria real</h4>
        <div 
          id="dropzone"
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={onConnectGallery}
          className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all ${
            dragActive 
              ? 'border-indigo-500 bg-indigo-50' 
              : 'border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400'
          }`}
        >
          <input 
            id="device-gallery-input"
            type="file" 
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden" 
            accept="image/*"
            multiple
          />
          {analysisLoading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
              <span className="text-xs text-slate-700 font-medium">Abrindo galeria...</span>
              <span className="text-[10px] text-slate-400">O aparelho vai pedir permissão para acessar suas fotos</span>
            </div>
          ) : (
            <>
              <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-center space-y-1">
                <span className="text-sm font-semibold text-slate-800 block">Conectar fotos da galeria</span>
                <span className="text-xs text-slate-400 leading-normal block">No app instalado, isso abre a galeria nativa e pede permissão. No navegador, usa o seletor de arquivos como fallback.</span>
              </div>
            </>
          )}
        </div>
      </div>
      
    </div>
  );
}
