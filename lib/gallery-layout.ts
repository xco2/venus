export interface GeometryInput {
  width: number;
  height: number;
}

export interface GeometryOutput {
  width: number;
  height: number;
  top: number;
  left: number;
}

/**
 * Calculates a Flickr-style justified layout (Masonry/Justified).
 * Images are scaled to fit rows of a target height, then the row is 
 * stretched slightly to fit the container width exactly.
 */
export function calculateJustifiedLayout(
  images: GeometryInput[],
  containerWidth: number,
  targetRowHeight: number,
  margin: number
): GeometryOutput[] {
  const results: GeometryOutput[] = [];
  let currentRow: { index: number; aspectRatio: number }[] = [];
  let currentTop = 0;

  // Protect against zero width to avoid division by zero or infinite loops
  if (containerWidth <= 0) return [];

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    // Default to square if dimensions missing
    const w = img.width || 100;
    const h = img.height || 100;
    const aspectRatio = w / h;
    
    currentRow.push({ index: i, aspectRatio });

    // Calculate width if we were to stop here with this row
    const currentTotalAspectRatio = currentRow.reduce((sum, item) => sum + item.aspectRatio, 0);
    const widthUsedByMargins = (currentRow.length - 1) * margin;
    const availableWidth = containerWidth - widthUsedByMargins;
    
    // Estimated width of the row if we kept the target height
    const estimatedRowWidth = currentTotalAspectRatio * targetRowHeight;

    // Check if adding this image made the row wide enough, or if it's the last image
    if (estimatedRowWidth >= availableWidth || i === images.length - 1) {
      let rowHeight = targetRowHeight;
      
      if (estimatedRowWidth >= availableWidth) {
         // Scale down the row height so the width fits exactly
         rowHeight = availableWidth / currentTotalAspectRatio;
      } else {
         // It's the last row and it's not full. 
         // Strategy: Keep target height (don't stretch wildly)
         rowHeight = targetRowHeight;
      }

      let currentLeft = 0;
      for (const item of currentRow) {
        const itemWidth = item.aspectRatio * rowHeight;
        results[item.index] = {
          width: itemWidth,
          height: rowHeight,
          top: currentTop,
          left: currentLeft
        };
        currentLeft += itemWidth + margin;
      }

      currentTop += rowHeight + margin;
      currentRow = [];
    }
  }

  return results;
}