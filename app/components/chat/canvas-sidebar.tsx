"use client";

import * as React from "react";
import { useGallery } from "@/app/contexts/gallery-context";
import { JustifiedGrid } from "@/components/gallery/justified-grid";
import { Button } from "@/components/ui/button";
import { X, Images, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function CanvasSidebar() {
  const { images, isOpen, setIsOpen, isLoading, addImages } = useGallery();
  const [isExpanded, setIsExpanded] = React.useState(false);

  // Handle Loading More (Simulated or triggered via context in real app)
  const handleLoadMore = () => {
    // In a real implementation, you would trigger your MCP tool for the next page here
    // For now, we just log it
    console.log("Canvas: Reached bottom, requesting more images...");
  };

  if (!isOpen) return null;

  return (
    <div 
      className={cn(
        "border-l bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 h-full flex flex-col transition-all duration-300 ease-in-out shadow-xl z-20",
        isExpanded ? "w-[600px]" : "w-[350px]",
        "hidden lg:flex" // Mobile handling usually involves a Sheet/Drawer, hiding for simplicity on mobile breakpoints here
      )}
    >
      {/* Header */}
      <div className="h-14 border-b flex items-center justify-between px-4 shrink-0 bg-background/50">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground/80">
          <Images className="w-4 h-4" />
          <span>Picture Wall</span>
          <span className="text-xs font-normal text-muted-foreground ml-1">({images.length})</span>
        </div>
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8"
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? "Collapse" : "Expand"}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8"
            onClick={() => setIsOpen(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-hidden relative">
        {images.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8 text-center animate-in fade-in zoom-in-95 duration-300">
             <div className="bg-muted p-4 rounded-full mb-4">
               <Images className="w-8 h-8 opacity-50" />
             </div>
             <p className="text-sm font-medium mb-1">Canvas is empty</p>
             <p className="text-xs text-muted-foreground">
               Ask the AI to search for images (e.g., "Find photos of neon cities") to populate this wall.
             </p>
          </div>
        ) : (
          <div className="h-full w-full p-2">
            <JustifiedGrid 
              images={images} 
              // Adjust row height based on panel width for better density
              targetRowHeight={isExpanded ? 220 : 160}
              hasMore={true} 
              isLoading={isLoading}
              onLoadMore={handleLoadMore}
            />
          </div>
        )}
      </div>
    </div>
  );
}