/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, Grid, Search, Settings, Smartphone, Trash2, Wifi, WifiOff, X } from 'lucide-react';
import { useGallery } from './hooks/useGallery';
import { Dashboard } from './components/Dashboard';
import { Onboarding } from './components/Onboarding';
import { ReviewBin } from './components/ReviewBin';
import { SmartSearch } from './components/SmartSearch';
import { SwipeDeck } from './components/SwipeDeck';

type AppTab = 'inicio' | 'swipe' | 'search' | 'review';

const TAB_LABELS: Record<AppTab, string> = {
  inicio: 'Início',
  swipe: 'Limpar',
  search: 'Buscar',
  review: 'Revisar'
};

export default function App() {
  const {
    photos,
    history,
    offlineMode,
    permissionsGranted,
    setPermissionsGranted,
    facialRecognitionEnabled,
    geoEnabled,
    namedFaces,
    searchQuery,
    searchResults,
    searchLoading,
    analysisLoading,
    stats,
    setPhotoStatus,
    undoLastAction,
    executePermanentDeletion,
    resetGallery,
    addBrowserFilesToGallery,
    connectDeviceGallery,
    performSearch,
    renameFace,
    toggleOfflineMode,
    toggleFacialRecognition,
    toggleGeoEnabled
  } = useGallery();

  const [activeTab, setActiveTab] = useState<AppTab>('inicio');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const triggerCleaningWithFilter = (filter?: string) => {
    setActiveFilter(filter ?? null);
    setActiveTab('swipe');
  };

  const navigateToTab = (tab: string) => {
    if (tab === 'inicio' || tab === 'swipe' || tab === 'search' || tab === 'review') {
      setActiveTab(tab);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-100 text-slate-800 antialiased font-sans">
      {!permissionsGranted && (
        <Onboarding onComplete={() => setPermissionsGranted(true)} />
      )}

      <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col bg-slate-50 shadow-2xl shadow-slate-900/10 md:min-h-[100dvh] md:border-x md:border-slate-200">
        <header className="sticky top-0 z-40 border-b border-slate-200/85 bg-white/95 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-indigo-600">SwipeGallery AI</p>
              <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-950">
                {TAB_LABELS[activeTab]}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="btn-toggle-offline"
                onClick={toggleOfflineMode}
                className={`grid h-10 w-10 place-items-center rounded-full border transition-colors ${
                  offlineMode
                    ? 'border-amber-200 bg-amber-50 text-amber-600'
                    : 'border-slate-200 bg-white text-slate-500 hover:text-indigo-600'
                }`}
                title={offlineMode ? 'Modo local ativado' : 'Modo online ativado'}
                aria-label={offlineMode ? 'Modo local ativado' : 'Modo online ativado'}
              >
                {offlineMode ? <WifiOff className="h-4 w-4" /> : <Wifi className="h-4 w-4" />}
              </button>

              <button
                id="btn-settings-modal"
                onClick={() => setShowSettingsModal(true)}
                className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:text-indigo-600"
                title="Configurações"
                aria-label="Abrir configurações"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <section className="flex min-h-0 flex-1 overflow-hidden">
          {activeTab === 'inicio' && (
            <Dashboard
              stats={stats}
              photos={photos}
              onStartCleaning={triggerCleaningWithFilter}
              onNavigateToTab={navigateToTab}
              onConnectGallery={connectDeviceGallery}
              onBrowserFilesSelected={addBrowserFilesToGallery}
              analysisLoading={analysisLoading}
            />
          )}

          {activeTab === 'swipe' && (
            <SwipeDeck
              photos={photos}
              activeFilter={activeFilter}
              onClearFilter={() => setActiveFilter(null)}
              onSetStatus={setPhotoStatus}
              onUndo={undoLastAction}
              canUndo={history.length > 0}
              namedFaces={namedFaces}
              onRenameFace={renameFace}
            />
          )}

          {activeTab === 'search' && (
            <SmartSearch
              photos={photos}
              onSearch={performSearch}
              searchQuery={searchQuery}
              searchResults={searchResults}
              searchLoading={searchLoading}
              namedFaces={namedFaces}
            />
          )}

          {activeTab === 'review' && (
            <ReviewBin
              photos={photos}
              onSetStatus={setPhotoStatus}
              onConfirmPermanentDelete={executePermanentDeletion}
              estimatedBytesReleased={stats.estimatedBytesReleased}
            />
          )}
        </section>

        <nav className="sticky bottom-0 z-40 border-t border-slate-200/85 bg-white/95 px-4 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur">
          <div className="grid grid-cols-4 gap-2">
            <TabButton active={activeTab === 'inicio'} id="tab-btn-home" label="Início" onClick={() => setActiveTab('inicio')}>
              <Grid className="h-5 w-5" />
            </TabButton>
            <TabButton
              active={activeTab === 'swipe'}
              id="tab-btn-swipe"
              label="Limpar"
              onClick={() => {
                setActiveFilter(null);
                setActiveTab('swipe');
              }}
            >
              <Smartphone className="h-5 w-5" />
            </TabButton>
            <TabButton active={activeTab === 'search'} id="tab-btn-search" label="Buscar" onClick={() => setActiveTab('search')}>
              <Search className="h-5 w-5" />
            </TabButton>
            <TabButton active={activeTab === 'review'} id="tab-btn-review" label="Revisar" onClick={() => setActiveTab('review')} badge={stats.deleteCount}>
              <Trash2 className="h-5 w-5" />
            </TabButton>
          </div>
        </nav>
      </main>

      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-slate-800 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Configurações</h3>
                <p className="text-xs text-slate-500">Ajuste privacidade, busca e dados locais.</p>
              </div>
              <button
                id="btn-close-settings"
                onClick={() => setShowSettingsModal(false)}
                className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800"
                aria-label="Fechar configurações"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <SettingsToggle
                id="btn-settings-toggle-offline"
                label="Modo local"
                description="Mantém busca e classificação no aparelho sem enviar fotos para servidor."
                enabled={offlineMode}
                onClick={toggleOfflineMode}
              />
              <SettingsToggle
                id="btn-settings-toggle-faces"
                label="Agrupar rostos"
                description="Mantém apelidos e agrupamentos apenas neste navegador."
                enabled={facialRecognitionEnabled}
                onClick={toggleFacialRecognition}
              />
              <SettingsToggle
                id="btn-settings-toggle-geo"
                label="Metadados de local"
                description="Exibe informações de local quando elas existirem nos metadados."
                enabled={geoEnabled}
                onClick={toggleGeoEnabled}
              />
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-200 pt-2">
              <button
                id="btn-reset-demo-database"
                onClick={() => {
                  resetGallery();
                  setShowSettingsModal(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-3 text-xs font-bold text-rose-500 transition-all hover:bg-slate-100"
              >
                <Database className="h-4 w-4" /> Limpar dados locais
              </button>
              <button
                id="btn-close-settings-footer"
                onClick={() => setShowSettingsModal(false)}
                className="w-full rounded-xl bg-indigo-600 py-3 text-center text-xs font-bold text-white transition-all hover:bg-indigo-700"
              >
                Concluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  badge?: number;
  children: React.ReactNode;
  id: string;
  label: string;
  onClick: () => void;
}

function TabButton({ active, badge, children, id, label, onClick }: TabButtonProps) {
  return (
    <button
      id={id}
      onClick={onClick}
      className={`relative flex min-w-0 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[10px] font-bold transition-colors ${
        active
          ? 'bg-indigo-50 text-indigo-600'
          : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
      }`}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
    >
      {children}
      <span className="truncate">{label}</span>
      {!!badge && badge > 0 && (
        <span className="absolute right-3 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[8px] font-extrabold text-white">
          {badge}
        </span>
      )}
    </button>
  );
}

interface SettingsToggleProps {
  description: string;
  enabled: boolean;
  id: string;
  label: string;
  onClick: () => void;
}

function SettingsToggle({ description, enabled, id, label, onClick }: SettingsToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/85 bg-slate-50 p-3.5">
      <div className="min-w-0">
        <span className="block text-xs font-semibold text-slate-800">{label}</span>
        <span className="block text-[10px] leading-normal text-slate-500">{description}</span>
      </div>
      <button
        id={id}
        onClick={onClick}
        className={`relative h-6 w-10 shrink-0 rounded-full transition-all ${
          enabled ? 'bg-indigo-600' : 'bg-slate-300'
        }`}
        aria-label={label}
        aria-pressed={enabled}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
            enabled ? 'right-1' : 'left-1'
          }`}
        />
      </button>
    </div>
  );
}
