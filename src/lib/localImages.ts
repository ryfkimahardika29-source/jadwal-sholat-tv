/**
 * Gambar slider dari file/folder perangkat — versi Android TV.
 *
 * Untuk saat ini fitur ini baru tersedia di versi web (lihat localImages.web.ts).
 * Di Android TV tombol "Pilih dari Perangkat" disembunyikan; gambar bawaan dan
 * gambar dari URL tetap bisa dipakai.
 */
export const pickImageSupported = false;

export type PickedImage = { id: string; name: string };

export async function pickAndStoreImage(): Promise<PickedImage | null> {
  return null;
}

export function useLocalImageUri(_id: string | undefined): string | undefined {
  return undefined;
}

export async function pruneLocalImages(_keepIds: string[]): Promise<void> {}
