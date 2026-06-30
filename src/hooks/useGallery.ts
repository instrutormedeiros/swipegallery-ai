/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { Camera, MediaType, MediaTypeSelection, type MediaResult } from '@capacitor/camera';
import { Photo, GalleryStats } from '../types';

const LOCAL_STORAGE_KEY = 'swipegallery_state_v3';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function getLocalPhotoDescription(fileName?: string): string {
  const name = (fileName || '').toLowerCase();
  if (name.includes('screenshot') || name.includes('print')) return 'Foto real da galeria identificada como possível captura de tela.';
  if (name.includes('receipt') || name.includes('recibo') || name.includes('nota')) return 'Foto real da galeria com possível documento ou comprovante.';
  if (name.includes('blur') || name.includes('borrada')) return 'Foto real da galeria marcada para revisão de qualidade.';
  return 'Foto real lida da galeria do dispositivo.';
}

function getLocalCategory(fileName?: string): Photo['category'] {
  const name = (fileName || '').toLowerCase();
  if (name.includes('screenshot') || name.includes('print')) return 'prints';
  if (name.includes('receipt') || name.includes('recibo') || name.includes('nota') || name.includes('documento')) return 'documentos';
  if (name.includes('blur') || name.includes('borrada')) return 'borradas';
  return 'outros';
}

function isLikelyBlurry(fileName?: string): boolean {
  const name = (fileName || '').toLowerCase();
  return name.includes('blur') || name.includes('borrada') || name.includes('ruim');
}

function photoFromMediaResult(media: MediaResult, index: number): Photo | null {
  if (media.type !== MediaType.Photo) return null;

  const imageUrl = media.uri
    ? Capacitor.convertFileSrc(media.uri)
    : media.thumbnail
      ? `data:image/jpeg;base64,${media.thumbnail}`
      : '';

  if (!imageUrl) return null;

  return {
    id: `device_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 8)}`,
    url: imageUrl,
    date: new Date().toISOString().split('T')[0],
    location: 'Galeria do dispositivo',
    sizeBytes: 0,
    category: 'outros',
    isBlurry: false,
    isDuplicate: false,
    faces: [],
    status: 'pending',
    analyzedByAI: false,
    description: 'Foto real selecionada da galeria do dispositivo.'
  };
}

export function useGallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [history, setHistory] = useState<{ id: string; prevStatus: Photo['status'] }[]>([]);
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const [permissionsGranted, setPermissionsGranted] = useState<boolean>(false);
  const [facialRecognitionEnabled, setFacialRecognitionEnabled] = useState<boolean>(true);
  const [geoEnabled, setGeoEnabled] = useState<boolean>(true);
  const [namedFaces, setNamedFaces] = useState<Record<string, string>>({
    'Lucas': 'Lucas (Amigo)',
    'Mariana': 'Mariana (Namorada)'
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<{ ids: string[]; explanation: Record<string, string> | null }>({
    ids: [],
    explanation: null
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [analysisLoading, setAnalysisLoading] = useState<boolean>(false);

  // Initialize
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPhotos(parsed.photos || []);
        setOfflineMode(!!parsed.offlineMode);
        setPermissionsGranted(!!parsed.permissionsGranted);
        setFacialRecognitionEnabled(parsed.facialRecognitionEnabled !== false);
        setGeoEnabled(parsed.geoEnabled !== false);
        if (parsed.namedFaces) setNamedFaces(parsed.namedFaces);
      } catch (e) {
        setPhotos([]);
      }
    } else {
      setPhotos([]);
    }
  }, []);

  // Save changes
  const saveToLocalStorage = useCallback((
    currentPhotos: Photo[],
    offline: boolean,
    permission: boolean,
    facesEnabled: boolean,
    locEnabled: boolean,
    facesMap: Record<string, string>
  ) => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
      photos: currentPhotos,
      offlineMode: offline,
      permissionsGranted: permission,
      facialRecognitionEnabled: facesEnabled,
      geoEnabled: locEnabled,
      namedFaces: facesMap
    }));
  }, []);

  const updatePhotosState = useCallback((newPhotos: Photo[]) => {
    setPhotos(newPhotos);
    saveToLocalStorage(newPhotos, offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces);
  }, [offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces, saveToLocalStorage]);

  // Action: Swipe/Move photo status
  const setPhotoStatus = useCallback((id: string, status: Photo['status']) => {
    setPhotos(prev => {
      const found = prev.find(p => p.id === id);
      if (!found) return prev;
      
      // Add to undo history
      setHistory(h => [...h, { id, prevStatus: found.status }]);

      const updated = prev.map(p => p.id === id ? { ...p, status } : p);
      saveToLocalStorage(updated, offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces);
      return updated;
    });
  }, [offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces, saveToLocalStorage]);

  // Undo last swiped photo
  const undoLastAction = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory(h => h.slice(0, -1));

    setPhotos(prev => {
      const updated = prev.map(p => p.id === last.id ? { ...p, status: last.prevStatus } : p);
      saveToLocalStorage(updated, offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces);
      return updated;
    });
  }, [history, offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces, saveToLocalStorage]);

  // Permanent deletion (confirming the Review Bin)
  const executePermanentDeletion = useCallback(() => {
    setPhotos(prev => {
      // Physically remove from our simulated device memory (filter out marked for delete)
      const updated = prev.filter(p => p.status !== 'delete');
      saveToLocalStorage(updated, offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces);
      return updated;
    });
    setHistory([]); // Clear undo history as files are physically "deleted"
  }, [offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces, saveToLocalStorage]);

  // Reset demo
  const resetGallery = useCallback(() => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setPhotos([]);
    setHistory([]);
    setPermissionsGranted(true);
    setOfflineMode(false);
    setFacialRecognitionEnabled(true);
    setGeoEnabled(true);
    setSearchQuery('');
    setSearchResults({ ids: [], explanation: null });
  }, []);

  const addBrowserFilesToGallery = useCallback(async (files: FileList | File[]) => {
    setAnalysisLoading(true);
    try {
      const selectedFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
      const importedPhotos = await Promise.all(selectedFiles.map(async (file, index) => ({
        id: `browser_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 8)}`,
        url: await readFileAsDataUrl(file),
        date: new Date(file.lastModified || Date.now()).toISOString().split('T')[0],
        location: 'Galeria selecionada',
        sizeBytes: file.size,
        category: getLocalCategory(file.name),
        isBlurry: isLikelyBlurry(file.name),
        isDuplicate: false,
        faces: [],
        status: 'pending' as const,
        analyzedByAI: false,
        description: getLocalPhotoDescription(file.name)
      })));

      setPhotos(prev => {
        const updated = [...importedPhotos, ...prev];
        saveToLocalStorage(updated, offlineMode, true, facialRecognitionEnabled, geoEnabled, namedFaces);
        return updated;
      });
      setPermissionsGranted(true);
    } catch (err) {
      console.error(err);
      alert('Não foi possível ler as fotos selecionadas da galeria.');
    } finally {
      setAnalysisLoading(false);
    }
  }, [offlineMode, facialRecognitionEnabled, geoEnabled, namedFaces, saveToLocalStorage]);

  const connectDeviceGallery = useCallback(async () => {
    setAnalysisLoading(true);
    try {
      if (Capacitor.isNativePlatform()) {
        const currentPermission = await Camera.checkPermissions();
        if (currentPermission.photos !== 'granted' && currentPermission.photos !== 'limited') {
          const permission = await Camera.requestPermissions({ permissions: ['photos'] });
          if (permission.photos !== 'granted' && permission.photos !== 'limited') {
            throw new Error('Permissão de fotos negada.');
          }
        }

        const result = await Camera.chooseFromGallery({
          mediaType: MediaTypeSelection.Photo,
          allowMultipleSelection: true,
          limit: 0,
          includeMetadata: true,
          quality: 80,
          targetWidth: 1200,
          correctOrientation: true
        });

        const importedPhotos = result.results
          .map((media, index) => photoFromMediaResult(media, index))
          .filter((photo): photo is Photo => Boolean(photo));

        if (importedPhotos.length === 0) return;

        setPhotos(prev => {
          const updated = [...importedPhotos, ...prev];
          saveToLocalStorage(updated, offlineMode, true, facialRecognitionEnabled, geoEnabled, namedFaces);
          return updated;
        });
        setPermissionsGranted(true);
        return;
      }

      document.getElementById('device-gallery-input')?.click();
    } catch (err) {
      console.error(err);
      alert('Não foi possível acessar a galeria. Verifique a permissão de Fotos do aparelho.');
    } finally {
      setAnalysisLoading(false);
    }
  }, [offlineMode, facialRecognitionEnabled, geoEnabled, namedFaces, saveToLocalStorage]);

  // Intelligent Semantic Search
  const performSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults({ ids: [], explanation: null });
      return;
    }

    setSearchLoading(true);
    try {
      const res = await fetch('/api/smart-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          photos: photos // Pass all current photos for evaluation
        })
      });

      if (!res.ok) {
        throw new Error('Erro na busca inteligente.');
      }

      const data = await res.json();
      setSearchResults({
        ids: data.matchedIds || [],
        explanation: data.explanations || {}
      });
    } catch (err) {
      console.error(err);
      // Client-side search fallback
      const qLower = query.toLowerCase();
      const ids = photos
        .filter(p => {
          return p.description?.toLowerCase().includes(qLower) ||
                 p.category.toLowerCase().includes(qLower) ||
                 (p.location && p.location.toLowerCase().includes(qLower)) ||
                 p.faces.some(f => f.toLowerCase().includes(qLower));
        })
        .map(p => p.id);
      
      setSearchResults({
        ids,
        explanation: {}
      });
    } finally {
      setSearchLoading(false);
    }
  }, [photos]);

  // Name/Merge faces
  const renameFace = useCallback((oldName: string, newName: string) => {
    setNamedFaces(prev => {
      const updated = { ...prev, [oldName]: newName };
      saveToLocalStorage(photos, offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, updated);
      return updated;
    });
  }, [photos, offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, saveToLocalStorage]);

  // Toggle settings helpers
  const toggleOfflineMode = useCallback(() => {
    setOfflineMode(v => {
      const next = !v;
      saveToLocalStorage(photos, next, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces);
      return next;
    });
  }, [photos, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces, saveToLocalStorage]);

  const toggleFacialRecognition = useCallback(() => {
    setFacialRecognitionEnabled(v => {
      const next = !v;
      saveToLocalStorage(photos, offlineMode, permissionsGranted, next, geoEnabled, namedFaces);
      return next;
    });
  }, [photos, offlineMode, permissionsGranted, geoEnabled, namedFaces, saveToLocalStorage]);

  const toggleGeoEnabled = useCallback(() => {
    setGeoEnabled(v => {
      const next = !v;
      saveToLocalStorage(photos, offlineMode, permissionsGranted, facialRecognitionEnabled, next, namedFaces);
      return next;
    });
  }, [photos, offlineMode, permissionsGranted, facialRecognitionEnabled, namedFaces, saveToLocalStorage]);

  // Compute live statistics
  const stats: GalleryStats = {
    totalPhotos: photos.length,
    totalVideos: 0,
    analyzedCount: photos.filter(p => p.analyzedByAI).length,
    pendingCount: photos.filter(p => p.status === 'pending').length,
    keepCount: photos.filter(p => p.status === 'keep' || p.status === 'favorite').length,
    deleteCount: photos.filter(p => p.status === 'delete').length,
    estimatedBytesReleased: photos.filter(p => p.status === 'delete').reduce((acc, p) => acc + p.sizeBytes, 0)
  };

  return {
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
  };
}
