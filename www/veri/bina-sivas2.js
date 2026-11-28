/* Sivas kuzeyi yerleşimi (harita-2): OpenStreetMap katkıcıları (ODbL), Overpass API, 28 Kasım 2026.
   Rota çevresinde 160 m içindeki 0 bina izinden özet: 80 m'lik hücrelerde bina sayısı, ortalama taban alanı (×10 m²) ve baskın yön (derece, doğu ekseninden, mod 90).
   H = 'i,j,sayı,alan,yön;' (hücre i doğu, j kuzey; başlangıç 39.806510 K, 36.972502 D). C = camiler 'x,z,alan;' (gerçek konum, metre).
   Binalar oyunda bu yoğunluk ve yönle kurulur; tek tek bina izleri değil, gerçek yerleşimin dokusu. */
window.BINA_SIVAS2={C:'',H:''};
