// Diyar temaları (öneri): henüz uygulamanın tema listesinde değildir. Beğenilen tema veri.js içindeki TEMA listesine taşınır.
// r yapının renkleri [taş, kurşun, altın, koyu, mermer]; ek: [ahşap, ikinci taş, tuğla ve kiremit, sır, çininin zemini]; dok: ortak yapılarda taş ve kurşunun yerine geçen malzeme
import { AHSAP, KIREMIT, SIR } from './eserler.js';
const T = (ad, yapiAdi, v, bg, r, ek, a, o) => ({ ad, yapiAdi, v, bg, r, ek, b: '#ffffff', stil: 0, zemin: '#1c2026', rihtim: '#9c9a96', su: true, a, ...o });
export const ADAY = {
  karadeniz: T('Karadeniz', 'Ahşap Cami', '#a9cfae', '#0a1413', ['#8d9089', '#56636b', '#d2a044', '#120d08', '#a9aba2'], ['#8f6340', '#523622', '#7a4a30', '#3f7d6c', '#d8c9a4'], { v: '#2f6045', bg: '#e4eeea' }, { b: '#ffd27a', dok: [AHSAP, 1] }),
  hazar: T('Hazar', 'Firuze Kubbe', '#8fd6d8', '#060f20', ['#e9dcc3', '#7ea9b3', '#dcae4a', '#0c121c', '#f6eedd'], ['#7a4a2c', '#c9a877', '#b98c5c', '#1f9aa6', '#1a5c9a'], { v: '#0f6a74', bg: '#e2eff2' }, { b: '#ff9d7a', dok: [0, SIR] }),
  semerkant: T('Semerkant', 'Çinili Taçkapı', '#6fc7e6', '#070d20', ['#d8b98a', '#1f93a8', '#e0aa38', '#0a0d1c', '#e9dfcb'], ['#7a4a2c', '#234f9c', '#b9814f', '#1a9ca4', '#2350a6'], { v: '#1d4f9c', bg: '#e6ecf6' }, { b: '#ffb070', dok: [0, SIR] }),
  harput: T('Harput', 'Ulu Cami', '#f0b184', '#160d0c', ['#cfa878', '#6f6a68', '#d39a3a', '#160e09', '#e2c79c'], ['#6e4226', '#d29a68', '#9c5638', '#2f8f8c', '#22607a'], { v: '#934820', bg: '#f6ebdf' }, { b: '#fff0d6', dok: [0, 1] }),
  endulus: T('Endülüs', 'Kemerli Cami', '#f2a184', '#170e12', ['#ead2a8', '#b8623c', '#dca63f', '#170f0a', '#f4e6cb'], ['#70422a', '#ab4b36', '#bd6a44', '#2c8a63', '#1f6e78'], { v: '#a23a22', bg: '#f9ece1' }, { b: '#fff6e6', dok: [0, KIREMIT] }),
  medine: T('Medine', 'Yeşil Kubbeli Mescit', '#9fd8b0', '#0b1316', ['#efe8da', '#2f8a5c', '#dcb04c', '#10120f', '#fbf7ee'], ['#70422a', '#c79f86', '#a06a48', '#1f8a55', '#2f8f68'], { v: '#1f6b45', bg: '#eef3ec' }, { b: '#ffd98a', dok: [0, SIR] }),
  kapadokya: T('Kapadokya', 'Oyma Taş Cami', '#f4b7a4', '#170f18', ['#e3c5a0', '#a97e63', '#d9a243', '#1a110c', '#f1dcbc'], ['#6b3f28', '#c98f62', '#b06a4a', '#c98f62', '#c08a5e'], { v: '#9a4a36', bg: '#f8eae4' }, { b: '#fff4e2', dok: [0, 0] }),
  japon: T('Japon bahçesi', 'Beton ve Ahşap Mescit', '#ee9c8c', '#0f1414', ['#c9c5bc', '#4b4f52', '#cfa04a', '#17110b', '#ebe7dd'], ['#b9824f', '#5e3b24', '#8a5a38', '#7f8f7a', '#a9553c'], { v: '#a2382c', bg: '#edf0ea' }, { b: '#f2806a', dok: [0, 1] }),
  halic: T('Haliç', 'Selatin Camii', '#f7cf7e', '#070b1a', ['#dccaa6', '#76869a', '#dda63a', '#11100f', '#ece2cd'], ['#8a5a34', '#b58a5a', '#a4502f', '#2f7f9a', '#2b4f8f'], { v: '#7a5312', bg: '#eceef5' }, { b: '#ffffff', dok: [0, 1], mahya: true }),
};
for (const [k, t] of Object.entries(ADAY)) t.eser = k; // yapının ve çevrenin adı: eserler.js, manzara.js, cevre.js
