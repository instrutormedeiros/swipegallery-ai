/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Photo {
  id: string;
  url: string; // Can be Unsplash URL, or local base64/objectURL
  date: string;
  location?: string;
  sizeBytes: number;
  category: 'pessoas' | 'viagens' | 'comida' | 'prints' | 'documentos' | 'animais' | 'borradas' | 'outros';
  isBlurry: boolean;
  isDuplicate: boolean;
  duplicateGroupId?: string;
  faces: string[];
  status: 'pending' | 'keep' | 'delete' | 'favorite' | 'later';
  analyzedByAI: boolean;
  description?: string;
  width?: number;
  height?: number;
}

export interface GalleryStats {
  totalPhotos: number;
  totalVideos: number;
  analyzedCount: number;
  pendingCount: number;
  keepCount: number;
  deleteCount: number;
  estimatedBytesReleased: number;
}

export interface DBState {
  photos: Photo[];
  offlineMode: boolean;
}
