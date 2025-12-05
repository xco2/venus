"use client";

import React, { createContext, useContext, useState, useCallback } from 'react';

export interface GalleryImage {
  id: string;
  src: string;
  width: number;
  height: number;
  alt?: string;
  description?: string;
  thumbnail?: string;
}

interface GalleryContextType {
  images: GalleryImage[];
  setImages: (images: GalleryImage[]) => void;
  addImages: (images: GalleryImage[]) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggleGallery: () => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const GalleryContext = createContext<GalleryContextType | undefined>(undefined);

export function GalleryProvider({ children }: { children: React.ReactNode }) {
  const [images, setImagesState] = useState<GalleryImage[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Replaces the entire wall (e.g., new search query)
  const setImages = useCallback((newImages: GalleryImage[]) => {
    setImagesState(newImages);
    if (newImages.length > 0) setIsOpen(true);
  }, []);

  // Appends images (infinite scroll)
  const addImages = useCallback((newImages: GalleryImage[]) => {
    setImagesState(prev => [...prev, ...newImages]);
  }, []);

  const toggleGallery = useCallback(() => setIsOpen(prev => !prev), []);

  return (
    <GalleryContext.Provider value={{ 
      images, 
      setImages, 
      addImages, 
      isOpen, 
      setIsOpen,
      toggleGallery, 
      isLoading,
      setIsLoading
    }}>
      {children}
    </GalleryContext.Provider>
  );
}

export function useGallery() {
  const context = useContext(GalleryContext);
  if (!context) throw new Error("useGallery must be used within GalleryProvider");
  return context;
}