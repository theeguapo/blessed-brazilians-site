/** Ask Wix for a smaller version of a product photo. Local files pass through. */
export const sized = (url: string, w: number, h: number) => url.replace(/\/fill\/w_\d+,h_\d+/, `/fill/w_${w},h_${h}`);
