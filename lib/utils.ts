// A simple utility function to convert a hex color and an alpha value to an RGBA string.
export const hexToRgba = (hex: string, alpha: number): string => {
  // Ensure the hex color is valid
  if (!/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
    return `rgba(0,0,0,${alpha})`; // Return black with alpha as a fallback
  }

  let c: any = hex.substring(1).split('');
  if (c.length === 3) {
    c = [c[0], c[0], c[1], c[1], c[2], c[2]];
  }
  c = '0x' + c.join('');

  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;

  return `rgba(${r},${g},${b},${alpha})`;
};