/**
 * Calculate the center X of a dot in the grid.
 */
export const dotCX = (
  col: number,
  spacing: number,
  columns: number,
  canvasWidth: number,
): number => {
  const gridWidth = columns * spacing;
  const offsetX = (canvasWidth - gridWidth) / 2;
  return offsetX + col * spacing + spacing / 2;
};

/**
 * Calculate the center Y of a dot in the grid.
 */
export const dotCY = (
  row: number,
  spacing: number,
  gridY: number,
): number => {
  return gridY + row * spacing + spacing / 2;
};

/**
 * Calculate the Y starting position of the grid based on alignment + topOffset.
 */
export const calcGridY = (
  rows: number,
  spacing: number,
  canvasHeight: number,
  gridAlignment: 'top' | 'center' | 'bottom',
  topOffsetPercent: number,
): number => {
  const gridH = rows * spacing;
  const offsetPx = (topOffsetPercent / 100) * canvasHeight;
  if (gridAlignment === 'top') return offsetPx;
  if (gridAlignment === 'bottom') return canvasHeight - gridH - offsetPx;
  return (canvasHeight - gridH) / 2 + offsetPx;
};

const CENTER_GAP_BELOW_HEADER = 24;

/**
 * When the grid is vertically centered with header text at the top, center the dot block
 * in the region *below* the text so it matches lock-screen composition (not full-canvas center).
 */
export const calcGridYWithTopTextCenter = (
  rows: number,
  spacing: number,
  canvasHeight: number,
  gridAlignment: 'top' | 'center' | 'bottom',
  topOffsetPercent: number,
  textPosition: 'top' | 'center' | 'bottom',
  hasHeaderText: boolean,
  headerBottomY: number,
): number => {
  const gridH = rows * spacing;
  if (
    gridAlignment === 'center' &&
    textPosition === 'top' &&
    hasHeaderText &&
    headerBottomY > 0 &&
    headerBottomY < canvasHeight
  ) {
    const regionTop = headerBottomY + CENTER_GAP_BELOW_HEADER;
    const regionH = canvasHeight - regionTop;
    const offsetPx = (topOffsetPercent / 100) * regionH;
    return regionTop + (regionH - gridH) / 2 + offsetPx;
  }
  return calcGridY(rows, spacing, canvasHeight, gridAlignment, topOffsetPercent);
};
