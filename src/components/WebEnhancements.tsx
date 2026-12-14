/**
 * Penyempurnaan khusus versi WEB (tidak berpengaruh di Android TV):
 *
 *  - Keyboard sebagai remote TV: panah = pindah sorotan, Enter = pilih,
 *    Esc / Backspace = kembali (menutup layar Adzan/Iqamah/hitam juga).
 *  - F atau klik dua kali = layar penuh.
 *  - Kursor mouse disembunyikan setelah 3 detik tidak bergerak.
 *  - Layar tidak tidur (Screen Wake Lock), diaktifkan lagi saat tab kembali tampil.
 *  - Judul tab mengikuti nama masjid.
 */
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { toggleFullscreen } from '../lib/fullscreen';
import { useNav } from '../state/navigation';
import { useSettings } from '../state/settings';

/** id elemen lapisan Adzan/Iqamah/layar hitam (lihat PhaseOverlay di App.tsx). */
export const OVERLAY_ID = 'phase-overlay';
/** id elemen yang disorot pertama kali (Focusable dengan prop `preferred`). */
export const PREFERRED_ID = 'tv-preferred';

const CURSOR_IDLE_MS = 3000;

const CSS = `
html, body { background: #0b5a3c; }
body { user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
input, textarea { user-select: text; -webkit-user-select: text; }
[role="button"]:focus, [role="button"]:focus-visible { outline: none; }
html.cursor-hidden, html.cursor-hidden * { cursor: none !important; }
`;

const FOCUSABLE =
  'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [role="button"], [tabindex]:not([tabindex="-1"])';

type Dir = 'up' | 'down' | 'left' | 'right';
const ARROWS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

function isTextField(el: Element | null): el is HTMLInputElement | HTMLTextAreaElement {
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || (el as HTMLElement).isContentEditable);
}

function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p);
    if (/(auto|scroll)/.test(`${s.overflowY} ${s.overflowX}`)) return p;
  }
  return null;
}

/** Elemen yang bisa disorot di layar saat ini (lapisan Adzan/Iqamah didahulukan). */
function candidates(): HTMLElement[] {
  const root = document.getElementById(OVERLAY_ID) ?? document.getElementById('root') ?? document.body;
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => {
    if (el.getAttribute('aria-disabled') === 'true') return false;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    const sp = scrollParent(el);
    if (sp) {
      const pr = sp.getBoundingClientRect();
      const visible = r.bottom > pr.top + 2 && r.top < pr.bottom - 2 && r.right > pr.left && r.left < pr.right;
      if (!visible) return true; // tersembunyi di daftar bergulir: tetap boleh, nanti digulir
    }
    const x = Math.min(Math.max(r.left + r.width / 2, 0), window.innerWidth - 1);
    const y = Math.min(Math.max(r.top + r.height / 2, 0), window.innerHeight - 1);
    const hit = document.elementFromPoint(x, y);
    return !!hit && (hit === el || el.contains(hit) || hit.contains(el));
  });
}

/** Pilih elemen terdekat ke arah tombol panah (navigasi spasial ala remote TV). */
function pick(dir: Dir, current: HTMLElement, list: HTMLElement[]): HTMLElement | null {
  const f = current.getBoundingClientRect();
  const fx = f.left + f.width / 2;
  const fy = f.top + f.height / 2;
  let best: HTMLElement | null = null;
  let bestScore = Infinity;

  for (const el of list) {
    if (el === current || el.contains(current) || current.contains(el)) continue;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    let main: number;
    let cross: number;
    let overlap: boolean;
    // Toleransi tumpang-tindih (sorotan fokus sedikit membesarkan elemen).
    const tolH = Math.min(f.height, r.height) * 0.5;
    const tolW = Math.min(f.width, r.width) * 0.5;
    if (dir === 'down' || dir === 'up') {
      if (dir === 'down' ? y <= fy + 2 || r.top < f.bottom - tolH : y >= fy - 2 || r.bottom > f.top + tolH) continue;
      main = dir === 'down' ? Math.max(0, r.top - f.bottom) : Math.max(0, f.top - r.bottom);
      cross = Math.abs(x - fx);
      overlap = r.right > f.left && r.left < f.right;
    } else {
      if (dir === 'right' ? x <= fx + 2 || r.left < f.right - tolW : x >= fx - 2 || r.right > f.left + tolW) continue;
      main = dir === 'right' ? Math.max(0, r.left - f.right) : Math.max(0, f.left - r.right);
      cross = Math.abs(y - fy);
      overlap = r.bottom > f.top && r.top < f.bottom;
    }
    const score = main + (overlap ? 0 : cross * 2) + cross * 0.05;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}

function focusEl(el: HTMLElement) {
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

export function WebEnhancements() {
  const nav = useNav();
  const { settings } = useSettings();

  // Judul tab browser.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.title = `${settings.masjidName} — Jadwal Sholat`;
  }, [settings.masjidName]);

  // Gaya global + kursor otomatis tersembunyi + klik dua kali = layar penuh.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const style = document.createElement('style');
    style.id = 'jadwal-sholat-web';
    style.textContent = CSS;
    document.head.appendChild(style);

    const html = document.documentElement;
    let idle: ReturnType<typeof setTimeout>;
    const onMove = () => {
      html.classList.remove('cursor-hidden');
      clearTimeout(idle);
      idle = setTimeout(() => html.classList.add('cursor-hidden'), CURSOR_IDLE_MS);
    };
    const onDblClick = (e: MouseEvent) => {
      if (!isTextField(e.target as Element)) toggleFullscreen();
    };
    onMove();
    window.addEventListener('mousemove', onMove);
    window.addEventListener('pointerdown', onMove);
    window.addEventListener('dblclick', onDblClick);
    return () => {
      style.remove();
      clearTimeout(idle);
      html.classList.remove('cursor-hidden');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('dblclick', onDblClick);
    };
  }, []);

  // Layar tetap menyala; browser melepas wake lock saat tab disembunyikan,
  // jadi diminta lagi setiap kali tab tampil kembali.
  useEffect(() => {
    if (Platform.OS !== 'web' || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let stopped = false;
    const acquire = async () => {
      if (stopped || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
      try {
        lock = await navigator.wakeLock.request('screen');
      } catch {
        // Bisa ditolak (mis. mode hemat baterai); coba lagi saat tab tampil berikutnya.
      }
    };
    acquire();
    document.addEventListener('visibilitychange', acquire);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', acquire);
      lock?.release().catch(() => {});
    };
  }, []);

  // Keyboard sebagai remote TV.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const active = document.activeElement as HTMLElement | null;
      const typing = isTextField(active);

      if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack' || (e.key === 'Backspace' && !typing)) {
        if (typing && e.key === 'Escape') {
          active?.blur();
        } else {
          nav.back();
        }
        e.preventDefault();
        return;
      }

      if ((e.key === 'f' || e.key === 'F') && !typing) {
        toggleFullscreen();
        e.preventDefault();
        return;
      }

      const dir = ARROWS[e.key];
      if (!dir) return;
      // Di kolom teks, panah kiri/kanan dipakai untuk menggeser kursor teks.
      if (typing && (dir === 'left' || dir === 'right')) return;
      if (active?.tagName === 'TEXTAREA' && active.getBoundingClientRect().height > 80) return;

      const list = candidates();
      if (!list.length) return;
      const current = active && list.includes(active) ? active : null;
      let target: HTMLElement | null;
      if (!current) {
        // Belum ada yang disorot: mulai dari elemen utama layar (seperti di TV),
        // atau elemen paling atas-kiri.
        const preferred = document.getElementById(PREFERRED_ID);
        target = preferred && list.includes(preferred) ? preferred : [...list].sort((a, b) => {
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          return Math.round(ra.top - rb.top) || ra.left - rb.left;
        })[0];
      } else {
        target = pick(dir, current, list);
      }
      if (target) {
        focusEl(target);
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav]);

  return null;
}
