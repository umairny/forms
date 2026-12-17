/**
 * Downscales uploaded raster images (logos, hero banners) on an offscreen
 * canvas before storing them in IndexedDB so workspaces stay small and fast.
 * SVG files are preserved as-is so vector logos stay sharp.
 */

export interface DownscaleOptions {
  maxWidth: number;
  maxHeight: number;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
  quality?: number;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read image file.'));
    };
    reader.onerror = () => reject(reader.error ?? new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image file.'));
    };
    img.src = url;
  });
}

export async function downscaleImageFile(
  file: File,
  options: DownscaleOptions,
): Promise<string> {
  if (file.type === 'image/svg+xml' || typeof document === 'undefined') {
    return readAsDataUrl(file);
  }

  try {
    const img = await loadImageElement(file);
    const { naturalWidth: w, naturalHeight: h } = img;
    if (!w || !h) return readAsDataUrl(file);

    const scale = Math.min(1, options.maxWidth / w, options.maxHeight / h);
    const targetW = Math.max(1, Math.round(w * scale));
    const targetH = Math.max(1, Math.round(h * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return readAsDataUrl(file);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const resized = canvas.toDataURL(options.mimeType, options.quality);
    // If re-encoding somehow grew a tiny file without shrinking dimensions, keep the original.
    if (scale === 1) {
      const original = await readAsDataUrl(file);
      return resized.length < original.length ? resized : original;
    }
    return resized;
  } catch {
    return readAsDataUrl(file);
  }
}
