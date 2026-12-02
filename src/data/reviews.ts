/**
 * Google-értékelések — egyetlen forrás a főoldali bizalmi sorhoz és a sávhoz.
 * Frissítéskor a szöveget szó szerint a profilról másold, az átlagot és a darabszámot ne kerekítsd.
 * Az url egyezzen a lábléc site.googleBusinessUrl értékével.
 *
 * Profil: 5,0 · 4 vélemény. Itt a három legrészletesebb szerepel.
 * Település egyik véleményezőnél sem volt kiírva.
 */

export type GoogleReview = {
  name: string;
  /** Csak ha a profil a név mellett települést mutat. */
  town?: string;
  stars: number;
  text: string;
};

export const googleReviews = {
  average: 5,
  count: 4,
  url: 'https://share.google/WkhDZrxtdrCk8DQZV',
  reviews: [
    {
      name: 'Miklos Halak',
      stars: 5,
      text: 'A pályázati adminisztrációval szinte semmi dolgom nem volt, minden terhet levettek a vállamról. Amikor végre eljutottunk a megvalósításig, akkor pedig pontosan és gyorsan dolgoztak, 1-2 nap alatt elkészült a telepítés. Azóta is bármikor megtalálhatóak, azonnal válaszolnak a kérdéseimre. Úgyhogy velük haladunk tovább is, előre a tárolási kapacitásért!',
    },
    {
      name: 'Mihály Karászi',
      stars: 5,
      text: 'Gyorsan, megbeszélés szerint, teljes körűen dolgoztak, a tervezéstől az engedélyeken át a pályázat teljes ügyintézésével. Ajánlom őket, jó minőség, kedvező ár, rugalmasság. 2x választottam már őket.',
    },
    {
      name: 'Lajos Kővári',
      stars: 5,
      text: 'A kivitelező nálam a szerződéseket mindig pontosan betartotta! A napelem azóta is üzemszerűen hibátlanul működik.Merem mindenkinek ajánlani,akár teljes ügyintézéssel! Köszönöm a munkát',
    },
  ] satisfies GoogleReview[],
} as const;
