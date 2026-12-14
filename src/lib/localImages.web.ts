/**
 * Gambar slider dari file/folder perangkat — versi WEB.
 *
 * Gambar dipilih lewat jendela "pilih file" browser, diperkecil (maks.
 * 1920x1080, JPEG) lalu disimpan di IndexedDB browser. Pengaturan hanya
 * menyimpan id-nya, jadi batas 5 MB penyimpanan pengaturan tidak terlampaui.
 * Versi Android ada di localImages.ts.
 */
import { useEffect, useState } from 'react';

export const pickImageSupported = typeof window !== 'undefined' && typeof indexedDB !== 'undefined';

const DB_NAME = 'jadwal-sholat-tv';
const STORE = 'images';
const MAX_W = 1920;
const MAX_H = 1080;
const QUALITY = 0.85;

export type PickedImage = { id: string; name: string };

let dbPromise: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const req = run(d.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Buka jendela pilih file. Mengembalikan null bila dibatalkan. */
function chooseFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    document.body.appendChild(input);
    let done = false;
    const finish = (f: File | null) => {
      if (done) return;
      done = true;
      window.removeEventListener('focus', onFocus);
      input.remove();
      resolve(f);
    };
    // Cadangan untuk browser tanpa event "cancel": jendela kembali fokus tanpa file.
    const onFocus = () => setTimeout(() => finish(input.files?.[0] ?? null), 800);
    input.addEventListener('change', () => finish(input.files?.[0] ?? null));
    input.addEventListener('cancel', () => finish(null));
    window.addEventListener('focus', onFocus);
    input.click();
  });
}

async function shrink(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Format gambar tidak didukung browser. Gunakan JPG, PNG, atau WebP.');
  }
  const scale = Math.min(1, MAX_W / bitmap.width, MAX_H / bitmap.height);
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser tidak bisa memproses gambar.');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h); // latar untuk PNG transparan
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal mengolah gambar.'))), 'image/jpeg', QUALITY),
  );
}

/** Pilih gambar dari perangkat, perkecil, lalu simpan. Null bila dibatalkan. */
export async function pickAndStoreImage(): Promise<PickedImage | null> {
  const file = await chooseFile();
  if (!file) return null;
  if (file.type && !file.type.startsWith('image/')) {
    throw new Error('File yang dipilih bukan gambar.');
  }
  const blob = await shrink(file);
  const id = `img-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  try {
    await tx('readwrite', (s) => s.put(blob, id));
  } catch {
    throw new Error('Penyimpanan browser penuh. Hapus beberapa gambar slider lalu coba lagi.');
  }
  return { id, name: file.name };
}

const urlCache = new Map<string, string>();

/** URL gambar tersimpan untuk ditampilkan (undefined selama dimuat / bila tidak ada). */
export function useLocalImageUri(id: string | undefined): string | undefined {
  const [uri, setUri] = useState(() => (id ? urlCache.get(id) : undefined));
  useEffect(() => {
    if (!id) {
      setUri(undefined);
      return;
    }
    const cached = urlCache.get(id);
    if (cached) {
      setUri(cached);
      return;
    }
    let alive = true;
    tx<Blob | undefined>('readonly', (s) => s.get(id))
      .then((blob) => {
        if (!blob) return;
        const u = urlCache.get(id) ?? URL.createObjectURL(blob);
        urlCache.set(id, u);
        if (alive) setUri(u);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [id]);
  return uri;
}

/** Hapus gambar tersimpan yang sudah tidak dipakai slide mana pun. */
export async function pruneLocalImages(keepIds: string[]): Promise<void> {
  if (!pickImageSupported) return;
  try {
    const keys = (await tx('readonly', (s) => s.getAllKeys())) as string[];
    const keep = new Set(keepIds);
    for (const k of keys) {
      if (keep.has(k)) continue;
      await tx('readwrite', (s) => s.delete(k));
      const u = urlCache.get(k);
      if (u) URL.revokeObjectURL(u);
      urlCache.delete(k);
    }
  } catch {
    // abaikan: hanya pembersihan
  }
}
