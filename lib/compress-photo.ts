/**
 * 房源照片上传前在浏览器里压缩（t028 / r304）。
 * - 长边缩到最多 1920px，重新编码成 JPEG（质量 0.82，太大再降到 0.7、0.6）
 * - 一律重新编码：顺便去掉照片里的 EXIF（包括 GPS 位置），保护业主和中介隐私（PDPA）
 * - 按 EXIF 方向自动转正（createImageBitmap imageOrientation: "from-image"）
 * 结果仍要 ≤ PHOTO_MAX_BYTES（5 MB，与 Storage 上限一致），否则抛错。
 */

export const PHOTO_INPUT_TYPES = ["image/jpeg", "image/webp", "image/png"] as const;
/** 原图上限：手机原图常有 6–15 MB，压缩后才上传 */
export const PHOTO_INPUT_MAX_BYTES = 25 * 1024 * 1024;
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PHOTO_MAX_EDGE = 1920;
const QUALITIES = [0.82, 0.7, 0.6];

export function isAcceptedPhoto(f: File): boolean {
  return (PHOTO_INPUT_TYPES as readonly string[]).includes(f.type) && f.size > 0 && f.size <= PHOTO_INPUT_MAX_BYTES;
}

/** 按长边等比缩放后的尺寸（不放大） */
export function fitSize(w: number, h: number, maxEdge = PHOTO_MAX_EDGE): { w: number; h: number } {
  const scale = Math.min(1, maxEdge / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * scale)), h: Math.max(1, Math.round(h * scale)) };
}

async function decode(file: File): Promise<{ src: CanvasImageSource; w: number; h: number; close: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { src: bmp, w: bmp.width, h: bmp.height, close: () => bmp.close() };
    } catch {
      /* 旧浏览器不支持选项 → 用 <img> */
    }
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  return { src: img, w: img.naturalWidth, h: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

export async function compressPhoto(file: File): Promise<File> {
  if (!isAcceptedPhoto(file)) throw new Error("bad_photo");
  const img = await decode(file);
  try {
    const { w, h } = fitSize(img.w, img.h);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("bad_photo");
    ctx.fillStyle = "#fff"; // PNG 透明背景 → 白底
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img.src, 0, 0, w, h);
    for (const q of QUALITIES) {
      const blob = await toBlob(canvas, q);
      if (blob && blob.size <= PHOTO_MAX_BYTES) {
        const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
        return new File([blob], name, { type: "image/jpeg", lastModified: Date.now() });
      }
    }
    throw new Error("bad_photo");
  } finally {
    img.close();
  }
}
