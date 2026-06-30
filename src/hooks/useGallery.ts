/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { Photo, GalleryStats } from '../types';
import { SEED_PHOTOS } from '../data';

const LOCAL_STORAGE_KEY = 'swipegallery_state_v2';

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
        setPhotos(parsed.photos || SEED_PHOTOS);
        setOfflineMode(!!parsed.offlineMode);
        setPermissionsGranted(!!parsed.permissionsGranted);
        setFacialRecognitionEnabled(parsed.facialRecognitionEnabled !== false);
        setGeoEnabled(parsed.geoEnabled !== false);
        if (parsed.namedFaces) setNamedFaces(parsed.namedFaces);
      } catch (e) {
        setPhotos(SEED_PHOTOS);
      }
    } else {
      setPhotos(SEED_PHOTOS);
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
    setPhotos(SEED_PHOTOS);
    setHistory([]);
    setPermissionsGranted(true);
    setOfflineMode(false);
    setFacialRecognitionEnabled(true);
    setGeoEnabled(true);
    setSearchQuery('');
    setSearchResults({ ids: [], explanation: null });
  }, []);

  // Upload and analyze a new photo
  const uploadAndAnalyzePhoto = useCallback(async (file: File) => {
    setAnalysisLoading(true);
    try {
      // Convert file to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
      const base64Data = await base64Promise;

      const body = {
        base64Data,
        mimeType: file.type,
        fileName: file.name,
        sizeBytes: file.size
      };

      const endpoint = offlineMode ? '/api/analyze' : '/api/analyze'; // We pass to same endpoint, server handles if API key is missing
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        throw new Error('Falha ao analisar a foto.');
      }

      const responseData = await res.json();
      if (responseData.photo) {
        setPhotos(prev => {
          const updated = [responseData.photo, ...prev];
          saveToLocalStorage(updated, offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces);
          return updated;
        });
      }
    } catch (err) {
      console.error(err);
      alert('Erro ao carregar e analisar a imagem. O app rodará em modo de simulação local.');
    } finally {
      setAnalysisLoading(false);
    }
  }, [offlineMode, permissionsGranted, facialRecognitionEnabled, geoEnabled, namedFaces, saveToLocalStorage]);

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
    totalVideos: 1, // Simulated static videos count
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
    uploadAndAnalyzePhoto,
    performSearch,
    renameFace,
    toggleOfflineMode,
    toggleFacialRecognition,
    toggleGeoEnabled
  };
}
