export type Png = { data: string; ratio: number };

const cache = new Map<string, Promise<Png | null>>();

/** Fetch an image and re-encode it as a downscaled base64 PNG (Kitty f=100). */
export function loadPng(url: string, maxWidth = 480) {
  let pending = cache.get(url);
  if (!pending) {
    pending = (async () => {
      try {
        const blob = await (await fetch(url)).blob();
        const bitmap = await createImageBitmap(blob);
        const scale = Math.min(1, maxWidth / bitmap.width);
        const canvas = new OffscreenCanvas(
          Math.round(bitmap.width * scale),
          Math.round(bitmap.height * scale),
        );
        canvas
          .getContext("2d")
          ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const png = await canvas.convertToBlob({ type: "image/png" });
        const bytes = new Uint8Array(await png.arrayBuffer());
        let binary = "";
        for (let i = 0; i < bytes.length; i += 0x8000) {
          binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        }
        return { data: btoa(binary), ratio: canvas.height / canvas.width };
      } catch {
        return null;
      }
    })();
    cache.set(url, pending);
  }
  return pending;
}

/** Transmit and place an image over `cols`×`rows` cells without moving the cursor. */
export function kittyImage(data: string, cols: number, rows: number) {
  const chunks = data.match(/.{1,4096}/g) ?? [];
  return chunks
    .map((chunk, i) => {
      const more = i < chunks.length - 1 ? 1 : 0;
      const head = i === 0 ? `a=T,f=100,c=${cols},r=${rows},C=1,` : "";
      return `\x1b_G${head}q=2,m=${more};${chunk}\x1b\\`;
    })
    .join("");
}

export const KITTY_CLEAR = "\x1b_Ga=d,d=a,q=2\x1b\\";
