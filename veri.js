// İller: ad, enlem, boylam, Diyanet il numarası
export const SEHIRLER = `Adana 37.00 35.32 500|Adıyaman 37.76 38.28 501|Afyonkarahisar 38.76 30.54 502|Ağrı 39.72 43.05 503|Aksaray 38.37 34.03 504|Amasya 40.65 35.83 505|Ankara 39.93 32.86 506|Antalya 36.89 30.70 507|Ardahan 41.11 42.70 508|Artvin 41.18 41.82 509|Aydın 37.85 27.84 510|Balıkesir 39.65 27.89 511|Bartın 41.64 32.34 512|Batman 37.88 41.13 513|Bayburt 40.26 40.22 514|Bilecik 40.14 29.98 515|Bingöl 38.88 40.50 516|Bitlis 38.40 42.11 517|Bolu 40.74 31.61 518|Burdur 37.72 30.29 519|Bursa 40.18 29.07 520|Çanakkale 40.15 26.41 521|Çankırı 40.60 33.61 522|Çorum 40.55 34.95 523|Denizli 37.77 29.09 524|Diyarbakır 37.91 40.24 525|Düzce 40.84 31.16 526|Edirne 41.68 26.56 527|Elazığ 38.68 39.22 528|Erzincan 39.75 39.49 529|Erzurum 39.90 41.27 530|Eskişehir 39.78 30.52 531|Gaziantep 37.07 37.38 532|Giresun 40.91 38.39 533|Gümüşhane 40.46 39.48 534|Hakkâri 37.57 43.74 535|Hatay 36.20 36.16 536|Iğdır 39.92 44.04 537|Isparta 37.76 30.55 538|İstanbul 41.01 28.98 539|İzmir 38.42 27.14 540|Kahramanmaraş 37.58 36.93 541|Karabük 41.20 32.62 542|Karaman 37.18 33.22 543|Kars 40.61 43.10 544|Kastamonu 41.38 33.78 545|Kayseri 38.73 35.49 546|Kırıkkale 39.85 33.51 548|Kırklareli 41.74 27.22 549|Kırşehir 39.15 34.16 550|Kilis 36.72 37.12 547|Kocaeli 40.77 29.94 551|Konya 37.87 32.48 552|Kütahya 39.42 29.98 553|Malatya 38.35 38.31 554|Manisa 38.61 27.43 555|Mardin 37.31 40.74 556|Mersin 36.80 34.63 557|Muğla 37.22 28.36 558|Muş 38.73 41.49 559|Nevşehir 38.62 34.71 560|Niğde 37.97 34.68 561|Ordu 40.98 37.88 562|Osmaniye 37.07 36.25 563|Rize 41.02 40.52 564|Sakarya 40.77 30.40 565|Samsun 41.29 36.33 566|Siirt 37.93 41.94 568|Sinop 42.03 35.15 569|Sivas 39.75 37.02 571|Şanlıurfa 37.16 38.79 567|Şırnak 37.52 42.46 570|Tekirdağ 40.98 27.51 572|Tokat 40.31 36.55 573|Trabzon 41.00 39.72 574|Tunceli 39.11 39.55 575|Uşak 38.68 29.41 576|Van 38.49 43.38 577|Yalova 40.65 29.27 578|Yozgat 39.82 34.81 579|Zonguldak 41.45 31.79 580`
  .split('|').map(s => { const [ad, e, b, no] = s.split(' '); return { ad, e: +e, b: +b, no }; });

export const V = [['s', 'Sabah', 'Sabahın'], ['o', 'Öğle', 'Öğlenin'], ['i', 'İkindi', 'İkindinin'], ['a', 'Akşam', 'Akşamın'], ['y', 'Yatsı', 'Yatsının']];
// Yapılar: ad ve kaç günde biteceği; taşları yapi.js'te
export const YAPILAR = [['Çeşme', 7], ['Mescit', 21], ['Cami', 40], ['Selatin camii', 100], ['Külliye', 197]];
export const TUR = { v: 'Vaktinde', c: 'Cemaatle', k: 'Kaza' };

// Temalar: r yapının renkleri [taş, kurşun, altın, koyu, mermer], b bugünün taşı, v vurgu, bg zemin; a açık görünümde değişenler
export const TEMA = {
  tas: { ad: 'Taş', v: '#e2cfa6', bg: '#000000', r: ['#cdb68a', '#738792', '#d9a02e', '#15130f', '#ded3bd'], b: '#ffffff', stil: 0, zemin: '#1a1815', a: { v: '#7d5c1f', bg: '#f5f0e6', zemin: '#d8cdb8', b: '#fffdf6' } },
  cini: { ad: 'Çinili', v: '#45c4ba', bg: '#000000', r: ['#e6e1d3', '#168f8a', '#e0aa38', '#0d1430', '#f3efe4'], b: '#ff6f4a', stil: 3, zemin: '#11161c', a: { v: '#0b6f6a', bg: '#eaf4f2', zemin: '#c3dad7' } },
  pafta: { ad: 'Pafta', v: '#ff9a62', bg: '#000000', r: ['#e6dcc4', '#6d93a8', '#e3a93a', '#0a0a0c', '#f5efe0'], b: '#ff8748', stil: 2, zemin: '#000', duz: true, a: { v: '#ad4413', bg: '#f6f3ec' } },
  mavi: { ad: 'Bebek mavisi', v: '#a9d8f7', bg: '#0a1826', r: ['#e2e9ee', '#7db4dc', '#dcb655', '#0e1620', '#f6f9fb'], b: '#4fb0f2', stil: 0, zemin: '#152b40', a: { v: '#1b5f94', bg: '#d6eafa', zemin: '#a9cde8' } },
  // su: yapı Boğaz kıyısında rıhtıma oturur, selatin camiinin yerini Ortaköy Camii alır
  ortakoy: { ad: 'Ortaköy', v: '#f4b79a', bg: '#07131f', r: ['#efe6d6', '#8ba0ad', '#dcae4a', '#0d141b', '#faf5ea'], b: '#ff8f6b', stil: 0, zemin: '#123247', rihtim: '#9c9a96', su: true, a: { v: '#a5431f', bg: '#e3edf3', zemin: '#a8c6d6' } },
  lila: { ad: 'Lila', v: '#d3b9f5', bg: '#1a1228', r: ['#eae2ee', '#967abf', '#ddb258', '#140e1c', '#f8f4fa'], b: '#b583f5', stil: 0, zemin: '#2c1f42', a: { v: '#6b3fa6', bg: '#ece2f9', zemin: '#cbb6e6' } },
};
// Temanın koyu ya da açık hâli
export const gorunum = (k, acik) => ({ ...TEMA[k], ...(acik ? TEMA[k].a : {}), acik: !!acik });
const kar = (a, b, p) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - p) + parseInt(b.slice(i, i + 2), 16) * p).toString(16).padStart(2, '0')).join('');
// Arayüzün bütün renkleri zemin, yazı ve vurgudan türetilir
export function renkler({ bg, v, acik }) {
  const ink = acik ? kar('#16161a', v, .14) : '#f5f5f7', m = p => kar(bg, ink, p), b = p => kar(bg, '#ffffff', p);
  return { '--bg': bg, '--ink': ink, '--v': v, '--vy': acik ? '#ffffff' : '#000000', '--mute': m(acik ? .72 : .66), '--soluk': m(acik ? .64 : .5), '--sil': m(.36),
    '--cell': acik ? b(.62) : m(.1), '--line': m(acik ? .13 : .155), '--menu': acik ? b(.86) : m(.12), '--pen': acik ? b(.7) : m(.082), '--kenar': m(acik ? .14 : .2), '--dug': m(acik ? .1 : .175), '--alan': m(acik ? .075 : .145), '--sec': m(acik ? .15 : .22), '--cent': m(acik ? .2 : .21), '--an': m(acik ? .28 : .24), '--hal': m(acik ? .38 : .31), '--kir': acik ? '#cf2f3a' : '#ff5a5f',
    '--nav': acik ? b(.7) + 'e6' : bg === '#000000' ? '#222227e0' : m(.17) + 'e0', '--navy': m(acik ? .7 : .72), '--parla': acik ? '#ffffffd9' : '#ffffff1f', '--golge': acik ? '#0003' : '#0009' };
}
