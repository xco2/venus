"use client";

import React, { useEffect, useState, useRef, useMemo } from 'react';
import { calculateJustifiedLayout } from '@/lib/gallery-layout';
import { GalleryImage } from '@/app/contexts/gallery-context';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface JustifiedGridProps {
  images: GalleryImage[];
  targetRowHeight?: number;
  margin?: number;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoading?: boolean;
  className?: string;
}

export function JustifiedGrid({ 
  images, 
  targetRowHeight = 200, 
  margin = 8,
  onLoadMore,
  hasMore = false,
  isLoading = false,
  className
}: JustifiedGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  // Resize Observer to recalculate layout on window resize or panel toggle
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Compute Layout Memoization
  const layout = useMemo(() => {
    if (containerWidth === 0 || images.length === 0) return [];
    return calculateJustifiedLayout(images, containerWidth, targetRowHeight, margin);
  }, [images, containerWidth, targetRowHeight, margin]);

  const totalHeight = layout.length > 0 
    ? layout[layout.length - 1].top + layout[layout.length - 1].height 
    : 0;

  // Infinite Scroll Observer
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !isLoading && hasMore && onLoadMore) {
        onLoadMore();
      }
    }, { threshold: 0.1, rootMargin: '100px' });

    if (bottomRef.current) observer.observe(bottomRef.current);
    return () => observer.disconnect();
  }, [isLoading, hasMore, onLoadMore]);

  return (
    <div className={cn("w-full h-full overflow-y-auto custom-scrollbar", className)} ref={containerRef}>
       <div className="relative w-full transition-all" style={{ height: totalHeight }}>
         {layout.map((rect, i) => {
           const img = images[i];
           return (
             <div
               key={`${img.id}-${i}`}
               className="absolute overflow-hidden rounded-md bg-muted/50 group cursor-pointer"
               style={{
                 top: rect.top,
                 left: rect.left,
                 width: rect.width,
                 height: rect.height,
                 transition: 'top 0.3s, left 0.3s, width 0.3s, height 0.3s'
               }}
             >
               <img
                 src={img.thumbnail || img.src}
                 alt={img.alt || 'Gallery image'}
                 className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                 loading="lazy"
               />
               
               {/* Metadata Overlay */}
               <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
               {(img.description || img.alt) && (
                 <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                   <p className="text-xs font-medium truncate">{img.description || img.alt}</p>
                 </div>
               )}
             </div>
           );
         })}
       </div>
       
       {/* Loading Sentinel */}
       <div ref={bottomRef} className="w-full py-6 flex items-center justify-center min-h-[50px]">
         {isLoading && <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />}
       </div>
    </div>
  );
}