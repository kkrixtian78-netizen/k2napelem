export type Product = {
  id: string;
  slug: string;
  name: string;
  category: 'futes' | 'napelem' | 'ev';
  /** Nettó Ft (ÁFA nélkül) */
  priceFrom: number;
  /** Nettó Ft (ÁFA nélkül) */
  priceTo?: number;
  unit?: string;
  short: string;
  description: string;
  image: string;
  highlights: string[];
  /** Napelem modul: a készlet megjegyzés ehhez tartozik. */
  module?: boolean;
  /** Darab egy raklapon. A raklapos nettó ár a darabárnál 1000 Ft-tal alacsonyabb. */
  palletQty?: number;
  /** Gyártói adatlap a public/docs/adatlap alatt. */
  datasheet?: string;
};

export const MODULE_STOCK_NOTE = 'A készlet változhat, érdeklődj!';

export const products: Product[] = [
  {
    id: 'bvf-ng-300',
    slug: 'bvf-ng-300',
    name: 'BVF NG infrapanel 300 W',
    category: 'futes',
    priceFrom: 44500,
    unit: 'db',
    short: 'Fali / mennyezeti NG infrapanel.',
    description: 'BVF NG 300 W fali és mennyezeti infrapanel.',
    image: '/images/shop/bvf/ng-infrapanel.webp',
    highlights: ['300 W', 'Fali / mennyezeti', 'NG széria'],
  },
  {
    id: 'bvf-ng-450',
    slug: 'bvf-ng-450',
    name: 'BVF NG infrapanel 450 W',
    category: 'futes',
    priceFrom: 59100,
    unit: 'db',
    short: 'Népszerű NG teljesítmény átlagos helyiségekhez.',
    description:
      'BVF NG 450 W infrapanel fali vagy mennyezeti rögzítéssel.',
    image: '/images/shop/bvf/ng-infrapanel.webp',
    highlights: ['450 W', 'NG széria', 'Beltéri'],
  },
  {
    id: 'bvf-ng-600',
    slug: 'bvf-ng-600',
    name: 'BVF NG infrapanel 600 W',
    category: 'futes',
    priceFrom: 72000,
    unit: 'db',
    short: 'Nagyobb terekhez ajánlott NG infrapanel.',
    description:
      'BVF NG 600 W fali/mennyezeti infrapanel.',
    image: '/images/shop/bvf/ng-infrapanel.webp',
    highlights: ['600 W', 'NG széria', 'Nagyobb tér'],
  },
  {
    id: 'bvf-hmat-100',
    slug: 'bvf-h-mat-100',
    name: 'BVF H-MAT fűtőszőnyeg 100 W/m²',
    category: 'futes',
    priceFrom: 12600,
    priceTo: 107500,
    unit: 'csomag',
    short: 'Vékony padlófűtés járólap / ragasztott burkolat alá.',
    description:
      'BVF H-MAT 100 W/m² elektromos fűtőszőnyeg (mérettől függő ár).',
    image: '/images/shop/bvf/h-mat.webp',
    highlights: ['100 W/m²', 'Vékony rétegrend', 'Burkolat alá'],
  },
  {
    id: 'bvf-hmat-150',
    slug: 'bvf-h-mat-150',
    name: 'BVF H-MAT fűtőszőnyeg 150 W/m²',
    category: 'futes',
    priceFrom: 9800,
    priceTo: 105900,
    unit: 'csomag',
    short: 'Átlagos hőszigeteléshez és fürdőszobába javasolt.',
    description:
      'BVF H-MAT 150 W/m² fűtőszőnyeg (mérettől függő ár).',
    image: '/images/shop/bvf/h-mat.webp',
    highlights: ['150 W/m²', 'Fürdőszoba', 'Komfort / fűtés'],
  },
  {
    id: 'bvf-wfd-10',
    slug: 'bvf-wfd-10w',
    name: 'BVF WFD fűtőkábel 10 W/m',
    category: 'futes',
    priceFrom: 18900,
    priceTo: 112200,
    unit: 'csomag',
    short: 'Hőtároló padlófűtés aljzatbetonba — 20–200 m sáv.',
    description:
      'BVF WFD 10 W/m elektromos fűtőkábel (hosszúságtól függő ár).',
    image: '/images/shop/bvf/wfd-cable.webp',
    highlights: ['10 W/m', 'Betonba ágyazható', 'WFD'],
  },
  {
    id: 'bvf-adelig-200',
    slug: 'bvf-adelig-200',
    name: 'BVF Adelig fűthető tükör 200 W',
    category: 'futes',
    priceFrom: 37800,
    unit: 'db',
    short: '60×60 cm Bluetooth hangszórós fűthető tükör.',
    description:
      'BVF ADELIG 60×60 cm, 200 W, Bluetooth hangszóróval.',
    image: '/images/shop/bvf/adelig.webp',
    highlights: ['60×60 cm', '200 W', 'Bluetooth'],
  },
  {
    id: 'bvf-adelig-350',
    slug: 'bvf-adelig-350',
    name: 'BVF Adelig fűthető tükör 350 W',
    category: 'futes',
    priceFrom: 45300,
    unit: 'db',
    short: '100×60 cm Bluetooth hangszórós fűthető tükör.',
    description:
      'BVF ADELIG 100×60 cm, 350 W, Bluetooth hangszóróval.',
    image: '/images/shop/bvf/adelig.webp',
    highlights: ['100×60 cm', '350 W', 'Fürdőszoba'],
  },
  {
    id: 'intuis-ezybain-500',
    slug: 'intuis-ezybain-500',
    name: 'Intuis Ezybain törölközőszárító 500 W',
    category: 'futes',
    priceFrom: 106700,
    unit: 'db',
    short: 'Elektromos törölközőszárító radiátor — fehér / fekete.',
    description:
      'Intuis Ezybain 500 W elektromos törölközőszárító.',
    image: '/images/shop/bvf/ezybain.webp',
    highlights: ['500 W', 'Törölközőszárító', 'Intuis'],
  },
  {
    id: 'intuis-tactic',
    slug: 'intuis-tactic',
    name: 'Intuis Tactic fűtőpanel',
    category: 'futes',
    priceFrom: 43700,
    priceTo: 65700,
    unit: 'db',
    short: '500–2500 W elektromos fűtőpanel — népszerű Intuis széria.',
    description:
      'Intuis Tactic elektromos fűtőpanel (teljesítménytől függő ár, 500–2500 W).',
    image: '/images/shop/bvf/tactic.webp',
    highlights: ['500–2500 W', 'Intuis Tactic', 'Fali panel'],
  },
  {
    id: 'bvf-cp1-wifi',
    slug: 'bvf-cp1-wifi',
    name: 'BVF CP1 WiFi fűtőpanel',
    category: 'futes',
    priceFrom: 24800,
    priceTo: 29900,
    unit: 'db',
    short: 'WiFi-s elektromos fűtőpanel 1000–2000 W.',
    description:
      'BVF CP1 WiFi elektromos fűtőpanel (1000 / 1500 / 2000 W).',
    image: '/images/shop/bvf/cp1.webp',
    highlights: ['WiFi', '1000–2000 W', 'CP1'],
  },
  {
    id: 'cs-hiku6-420',
    slug: 'canadiansolar-hiku6-420w',
    name: 'CanadianSolar HiKu6 CS6R-420MS BF 420 W',
    category: 'napelem',
    priceFrom: 23200,
    unit: 'db',
    short: 'Fekete keretes 420 W panel — 35 db / raklap.',
    description:
      'CanadianSolar HiKu6 CS6R-420MS BF 420 W, fekete keret. Raklap: 35 db. Bruttó irányár kb. 29 500 Ft.',
    image: '/images/shop/pv/canadiansolar-420.webp',
    highlights: ['420 W', 'Fekete keret', '35 db/raklap'],
    module: true,
    palletQty: 35,
    datasheet: '/docs/adatlap/canadiansolar-hiku6-cs6r-420ms.pdf',
  },
  {
    id: 'dah-460',
    slug: 'dah-solar-460w',
    name: 'DAH Solar 460 W N-type',
    category: 'napelem',
    priceFrom: 24000,
    unit: 'db',
    short: 'DHN-48Z16/DG(BW) — bruttó kb. 30 500 Ft-tól.',
    description: 'DAH Solar 460 W N-type bifaciális panel. Bruttó irányár kb. 30 500 Ft.',
    image: '/images/shop/pv/dah-460.webp',
    highlights: ['460 W', 'N-type', 'Bifaciális'],
    module: true,
    palletQty: 36,
    datasheet: '/docs/adatlap/dah-dhn-48z16-dg-bw.pdf',
  },
  {
    id: 'astronergy-515',
    slug: 'astronergy-chsm54rn-515w',
    name: 'Astronergy CHSM54RN(DG)(BF)/F-BH 515 W',
    category: 'napelem',
    priceFrom: 27500,
    unit: 'db',
    short: 'N-type fekete keretes 515 W panel.',
    description:
      'Astronergy CHSM54RN(DG)(BF)/F-BH 515 W N-type, fekete keret. Bruttó irányár kb. 34 900 Ft.',
    image: '/images/shop/pv/astronergy-515.webp',
    highlights: ['515 W', 'N-type', 'Fekete keret'],
    module: true,
    palletQty: 36,
    datasheet: '/docs/adatlap/astronergy-chsm54rn-510-530.pdf',
  },
  {
    id: 'astronergy-520',
    slug: 'astronergy-chsm54rn-520w',
    name: 'Astronergy CHSM54RN(DG)(BF)/F-BH 520W napelem N-type fekete keret',
    category: 'napelem',
    priceFrom: 28268,
    unit: 'db',
    short: 'N-type fekete keretes bifaciális panel, 520 W.',
    description:
      'Astronergy CHSM54RN(DG)(BF)/F-BH 520 W, N-type, fekete keret. Nettó 28 268 Ft + ÁFA.',
    image: '/images/shop/pv/astronergy-520.webp',
    highlights: ['520 W', 'N-type', 'Fekete keret'],
    module: true,
    palletQty: 36,
    datasheet: '/docs/adatlap/astronergy-chsm54rn-510-530.pdf',
  },
  {
    id: 'astronergy-460',
    slug: 'astronergy-chsm48rn-460w',
    name: 'Astronergy CHSM48RN(DG)(BF)/F-BH 460W napelem N-type fekete keret',
    category: 'napelem',
    priceFrom: 24409,
    unit: 'db',
    short: 'N-type fekete keretes bifaciális panel, 460 W.',
    description:
      'Astronergy CHSM48RN(DG)(BF)/F-BH 460 W, N-type, fekete keret. Nettó 24 409 Ft + ÁFA.',
    image: '/images/shop/pv/astronergy-460.webp',
    highlights: ['460 W', 'N-type', 'Fekete keret'],
    module: true,
    palletQty: 36,
    datasheet: '/docs/adatlap/astronergy-chsm48rn-440-460.pdf',
  },
  {
    id: 'astronergy-620',
    slug: 'astronergy-chsm66rn-620w',
    name: 'Astronergy CHSM66RN(DG)/F-BH Bifacial 620W napelem N-type ezüst keret',
    category: 'napelem',
    priceFrom: 31417,
    unit: 'db',
    short: 'N-type ezüst keretes bifaciális panel, 620 W.',
    description:
      'Astronergy CHSM66RN(DG)/F-BH 620 W bifaciális, N-type, ezüst keret. Nettó 31 417 Ft + ÁFA.',
    image: '/images/shop/pv/astronergy-620.webp',
    highlights: ['620 W', 'N-type', 'Ezüst keret'],
    module: true,
    palletQty: 36,
    datasheet: '/docs/adatlap/astronergy-chsm66rn-600-620.pdf',
  },
  {
    id: 'deye-5k-1f',
    slug: 'deye-sun-5k-sg05lp1',
    name: 'Deye SUN-5K-SG05LP1-EU hibrid 5 kW',
    category: 'napelem',
    priceFrom: 365300,
    unit: 'db',
    short: '1 fázisú LV (LP1) hibrid inverter — háztartási kedvenc.',
    description:
      'Deye SUN-5K-SG05LP1-EU, 5 kW, 1 fázis, alacsony feszültségű (LP) akkukompatibilitás.',
    image: '/images/shop/pv/deye-5k-1f.webp',
    highlights: ['5 kW', 'LP1 / 1 fázis', 'LV hibrid'],
    datasheet: '/docs/adatlap/deye-sun-sg05lp1-eu.pdf',
  },
  {
    id: 'deye-5k-sg06lp3',
    slug: 'deye-sun-5k-sg06lp3',
    name: 'Deye SUN-5K-SG06LP3-EU-BM2 hibrid 5 kW',
    category: 'napelem',
    priceFrom: 390000,
    unit: 'db',
    short: '3 fázisú LV (SG06 LP3) hibrid inverter — 390 000 Ft + ÁFA.',
    description:
      'Deye SUN-5K-SG06LP3-EU-BM2, 5 kW, 3 fázis, alacsony feszültségű (LP) hibrid inverter. Nettó 390 000 Ft + ÁFA.',
    image: '/images/shop/pv/deye-5k-sg06lp3.webp',
    highlights: ['5 kW', 'SG06LP3-EU-BM2', '3 fázis LV'],
    datasheet: '/docs/adatlap/deye-sun-sg06lp3-eu-bm2.pdf',
  },
  {
    id: 'deye-10k-lp3',
    slug: 'deye-sun-10k-sg05lp3-sm2',
    name: 'Deye SUN-10K-SG05LP3-EU-SM2 hibrid 10 kW',
    category: 'napelem',
    priceFrom: 499000,
    unit: 'db',
    short: '3 fázisú LV hibrid — 499 000 Ft + ÁFA.',
    description:
      'Deye SUN-10K-SG05LP3-EU-SM2 Hybrid LV, 10 kW, 3 fázis. Nettó 499 000 Ft + ÁFA.',
    image: '/images/shop/pv/deye-10k-lp3.webp',
    highlights: ['10 kW', 'SG05LP3-SM2', '3 fázis LV'],
    datasheet: '/docs/adatlap/deye-sun-sg05lp3-eu-sm2.pdf',
  },
  {
    id: 'deye-se-f12c',
    slug: 'deye-se-f12-c',
    name: 'Deye SE-F12-C 11,8 kWh LV',
    category: 'napelem',
    priceFrom: 499000,
    unit: 'db',
    short: '11,8 kWh LV energiatároló — 499 000 Ft + ÁFA.',
    description: 'Deye SE-F12-C 11,8 kWh LV energiatároló. Nettó 499 000 Ft + ÁFA.',
    image: '/images/shop/pv/deye-se-f12c.webp',
    highlights: ['11,8 kWh', 'LV', 'SE-F12-C'],
  },
  {
    id: 'deye-se-f12max',
    slug: 'deye-se-f12-max',
    name: 'Deye SE-F12 Max 11,8 kWh LV',
    category: 'napelem',
    priceFrom: 549000,
    unit: 'db',
    short: 'Fűthető 11,8 kWh LV tároló — 549 000 Ft + ÁFA.',
    description:
      'Deye SE-F12 Max 11,8 kWh LV fűthető energiatároló. Nettó 549 000 Ft + ÁFA.',
    image: '/images/shop/pv/deye-se-f12max.webp',
    highlights: ['11,8 kWh', 'Fűthető', 'SE-F12 Max'],
  },
  {
    id: 'deye-se-f16c',
    slug: 'deye-se-f16-c',
    name: 'Deye SE-F16-C 16,38 kWh LV',
    category: 'napelem',
    priceFrom: 629000,
    unit: 'db',
    short: '16,38 kWh LV energiatároló — 629 000 Ft + ÁFA.',
    description: 'Deye SE-F16-C 16,38 kWh LV energiatároló. Nettó 629 000 Ft + ÁFA.',
    image: '/images/shop/pv/deye-se-f16c.webp',
    highlights: ['16,38 kWh', 'LV', 'SE-F16-C'],
  },
  {
    id: 'deye-se-f16max',
    slug: 'deye-se-f16-max',
    name: 'Deye SE-F16 Max 16 kWh LV',
    category: 'napelem',
    priceFrom: 679000,
    unit: 'db',
    short: 'Fűthető 16 kWh LV tároló — 679 000 Ft + ÁFA.',
    description:
      'Deye SE-F16 Max 16 kWh LV fűthető energiatároló. Nettó 679 000 Ft + ÁFA.',
    image: '/images/shop/pv/deye-se-f16max.webp',
    highlights: ['16 kWh', 'Fűthető', 'SE-F16 Max'],
  },
  {
    id: 'enerack-sin-36',
    slug: 'enerack-szerelosin-36',
    name: 'Enerack alumínium szerelősín 3,6 m',
    category: 'napelem',
    priceFrom: 5900,
    unit: 'db',
    short: 'Alumínium tartósín napelem rögzítéshez.',
    description:
      'Enerack 3,6 m alumínium szerelősín.',
    image: '/images/shop/pv/enerack-sin.webp',
    highlights: ['3,6 m', 'Enerack', 'Alu sín'],
  },
  {
    id: 'enerack-kampo',
    slug: 'enerack-tetokampo-180',
    name: 'Enerack állítható tetőkampó 180 mm',
    category: 'napelem',
    priceFrom: 1400,
    unit: 'db',
    short: 'Cseréptetőhöz — állítható kampó.',
    description:
      'Enerack állítható tetőkampó 180 mm, cseréptetőhöz.',
    image: '/images/shop/pv/enerack-kampo.webp',
    highlights: ['180 mm', 'Cseréptető', 'Állítható'],
  },
  {
    id: 'enerack-leszorito',
    slug: 'enerack-leszorito-30-40',
    name: 'Enerack leszorító szett 30–40 mm',
    category: 'napelem',
    priceFrom: 400,
    unit: 'db',
    short: 'Köztes / szélső leszorító — fekete vagy ezüst.',
    description:
      'Enerack univerzális leszorító szett 30–40 mm kerethez.',
    image: '/images/shop/pv/enerack-leszorito.webp',
    highlights: ['30–40 mm', 'Köztes / szélső', 'Enerack'],
  },
  {
    id: 'mc4-par',
    slug: 'mc4-csatlakozo-par',
    name: 'MC4 csatlakozó pár (apa–anya)',
    category: 'napelem',
    priceFrom: 400,
    unit: 'pár',
    short: 'Szabványos MC4 csatlakozópár napelem kábelezéshez.',
    description: 'MC4 apa–anya csatlakozó pár.',
    image: '/images/shop/pv/mc4.webp',
    highlights: ['MC4', 'Apa–anya', 'PV kábelezés'],
  },
  {
    id: 'solar-kabel-4',
    slug: 'solar-kabel-4mm2',
    name: 'Solar kábel 4 mm² (fm)',
    category: 'napelem',
    priceFrom: 280,
    unit: 'fm',
    short: '4 mm² PV kábel — fekete vagy piros, méterre.',
    description: 'Napelemes solar kábel 4 mm², méterre vágva (fekete/piros). Nettó 280 Ft/m.',
    image: '/images/shop/pv/solar-kabel.webp',
    highlights: ['4 mm²', 'Méterre', '280 Ft/m'],
  },
  {
    id: 'deye-sun-xl02-b',
    slug: 'deye-sun-xl02-b',
    name: 'Deye SUN-XL02-B 700W napelem optimalizáló',
    category: 'napelem',
    priceFrom: 15590,
    unit: 'db',
    short: 'Modulszintű optimalizáló, 700 W — 15 590 Ft + ÁFA.',
    description:
      'Deye SUN-XL02-B napelem optimalizáló, max. 700 W. Modulszintű MPPT, MC4 csatlakozó, IP68. A felügyelethez és a gyorsleállításhoz SUN-XL20-B koncentrátor kell. Nettó 15 590 Ft + ÁFA.',
    image: '/images/shop/pv/deye-sun-xl02-b.webp',
    highlights: ['700 W', 'Modulszintű MPPT', 'IP68'],
  },
  {
    id: 'deye-sun-xl20-b',
    slug: 'deye-sun-xl20-b',
    name: 'Deye SUN-XL20-B koncentrátor',
    category: 'napelem',
    priceFrom: 42125,
    unit: 'db',
    short: 'Optimalizáló-koncentrátor a SUN-XL02-B-hez — 42 125 Ft + ÁFA.',
    description:
      'Deye SUN-XL20-B optimalizáló-koncentrátor, legfeljebb 4 string. PLC a napelemkábelen, a SUN-XL02-B optimalizálókhoz. Nettó 42 125 Ft + ÁFA.',
    image: '/images/shop/pv/deye-sun-xl20-b.webp',
    highlights: ['4 string', 'PLC', 'SUN-XL02-B'],
  },
  {
    id: 'tigo-ts4-a-o-725',
    slug: 'tigo-ts4-a-o-725w',
    name: 'Tigo TS4-A-O 725W rövid kábeles napelem optimalizáló',
    category: 'napelem',
    priceFrom: 14173,
    unit: 'db',
    short: 'Rövid kábeles moduloptimalizáló, 725 W — 14 173 Ft + ÁFA.',
    description:
      'Tigo TS4-A-O 725 W napelem optimalizáló, rövid kábellel (0,1 / 1,2 m, MC4). Modulszintű optimalizálás. A felügyelethez és a gyorsleállításhoz Tigo TAP és CCA kell. Nettó 14 173 Ft + ÁFA.',
    image: '/images/shop/pv/tigo-ts4-a-o-725.webp',
    highlights: ['725 W', 'Rövid kábel', 'MC4'],
  },
  {
    id: 'pv-dc-doboz',
    slug: 'pv-csatlakozodoboz-2string',
    name: 'PV csatlakozódoboz 2 string + túlfeszvédelem',
    category: 'napelem',
    priceFrom: 36900,
    unit: 'db',
    short: '2 stringes DC doboz, 600 V DC, 32 A MCB.',
    description:
      'PV csatlakozódoboz túlfeszültség-védelemmel, 2 string, 600 V DC.',
    image: '/images/shop/pv/pv-doboz.webp',
    highlights: ['2 string', 'SPD', 'DC MCB'],
  },
  {
    id: 'deye-evse11',
    slug: 'deye-sun-evse11k01-eu',
    name: 'Deye SUN-EVSE11K01-EU 11 kW AC',
    category: 'ev',
    priceFrom: 149900,
    unit: 'db',
    short: '3 fázisú AC elektromos autótöltő — 149 900 Ft + ÁFA.',
    description:
      'Deye SUN-EVSE11K01-EU 11 kW AC elektromos autótöltő, 3 fázis. Nettó 149 900 Ft + ÁFA.',
    image: '/images/shop/ev/deye-evse11.webp',
    highlights: ['11 kW', '3 fázis', 'AC EVSE'],
  },
  {
    id: 'besen-smart-74',
    slug: 'besen-smart-74kw',
    name: 'Besen SMART fali töltő 7,4 kW',
    category: 'ev',
    priceFrom: 160600,
    unit: 'db',
    short: 'Type 2, fix 6 m kábel, app + kijelző.',
    description:
      'Besen Wallbox SMART, 7,4 kW, 1 fázis, Type 2, fix 6 m kábel. Bluetooth/Wi-Fi app, LCD kijelző, IP66, 24 hónap garancia. Telepítéssel együtt érdeklődhet.',
    image: '/images/shop/ev/besen-smart-74.webp',
    highlights: ['7,4 kW', 'Type 2 / 6 m', 'App + kijelző'],
  },
  {
    id: 'besen-smart-11',
    slug: 'besen-smart-11kw',
    name: 'Besen SMART fali töltő 11 kW',
    category: 'ev',
    priceFrom: 172400,
    unit: 'db',
    short: '3 fázis, Type 2, 6 m kábel, okos app — népszerű otthoni választás.',
    description:
      'Besen WALLBOX SMART 11 kW (3×16A), Type 2, fix 6 m kábel. Mobilapp (Bluetooth/Wi-Fi), kijelző, IP66, CE/TÜV, 24 hónap garancia. Telepítést vállalunk.',
    image: '/images/shop/ev/besen-smart-11.webp',
    highlights: ['11 kW', '3 fázis', 'App vezérlés'],
  },
  {
    id: 'besen-smart-22',
    slug: 'besen-smart-22kw',
    name: 'Besen SMART fali töltő 22 kW',
    category: 'ev',
    priceFrom: 185700,
    unit: 'db',
    short: '22 kW Type 2, 6 m kábel — népszerű otthoni modell.',
    description:
      'Besen wallbox SMART 22 kW, Type 2, fix 6 m kábel, 3 fázis. App + kijelző, 24 hónap garancia. Ideális nagyobb teljesítményű otthoni / telephelyi töltéshez.',
    image: '/images/shop/ev/besen-smart-22.webp',
    highlights: ['22 kW', 'Type 2 / 6 m', 'SMART'],
  },
  {
    id: 'besen-basic-22',
    slug: 'besen-basic-22kw',
    name: 'Besen BASIC fali töltő 22 kW',
    category: 'ev',
    priceFrom: 176300,
    unit: 'db',
    short: 'Megbízható 22 kW BASIC wallbox fix 6 m kábellel — erős ár/érték.',
    description:
      'Besen Wallbox BASIC 22 kW, Type 2, fix 6 m, 3 fázis, kijelző, 24 hónap garancia. Egyszerű, strapabíró otthoni/telephelyi töltő.',
    image: '/images/shop/ev/besen-basic-22.webp',
    highlights: ['22 kW', 'BASIC', '6 m kábel'],
  },
  {
    id: 'rheidon-11',
    slug: 'rheidon-11kw',
    name: 'Rheidon Wallbox 11 kW',
    category: 'ev',
    priceFrom: 207000,
    unit: 'db',
    short: 'Vékony Rheidon fali töltő 11 kW, app + RFID, 6 m Type 2.',
    description:
      'Rheidon Tech Wallbox 11 kW, Type 2, 6 m kábel, 3 fázis. App/RFID, kijelző, IP65, 24 hónap garancia. Kompakt kialakítás otthonra.',
    image: '/images/shop/ev/rheidon-11.webp',
    highlights: ['11 kW', 'App + RFID', 'Kompakt'],
  },
  {
    id: 'wallbox-pulsar-plus-74',
    slug: 'wallbox-pulsar-plus-74kw',
    name: 'Wallbox Pulsar Plus 7,4 kW',
    category: 'ev',
    priceFrom: 229800,
    unit: 'db',
    short: 'Prémium Pulsar Plus + Power Boost + kábel dokk, 5 m Type 2.',
    description:
      'Wallbox Pulsar Plus 7,4 kW + Power Boost (1 fázis) + kábel dokk, fekete, 5 m Type 2. App, OCPP, napelem/DLB támogatással (mérővel), 36 hónap garancia.',
    image: '/images/shop/ev/wallbox-pulsar-plus-74.webp',
    highlights: ['7,4 kW', 'Power Boost', 'OCPP / app'],
  },
];

/** Árak a katalógusban nettó Ft (ÁFA nélkül). */
export const VAT_RATE = 0.27;

export function formatHuf(value: number): string {
  return new Intl.NumberFormat('hu-HU', {
    style: 'currency',
    currency: 'HUF',
    maximumFractionDigits: 0,
  }).format(value);
}

export function grossFromNet(net: number): number {
  return Math.round(net * (1 + VAT_RATE));
}

/** pl. 23 200 Ft-tól + ÁFA (29 464 Ft) */
export function formatNetVat(net: number, opts?: { from?: boolean }): string {
  const gross = grossFromNet(net);
  const suffix = opts?.from ? '-tól' : '';
  return `${formatHuf(net)}${suffix} + ÁFA (${formatHuf(gross)})`;
}

/** Raklapos nettó ár: darabár mínusz 1000 Ft. */
export const PALLET_DISCOUNT = 1000;

export function formatPalletOffer(priceFrom: number, palletQty: number): string {
  const palletPrice = priceFrom - PALLET_DISCOUNT;
  return `Raklapos ár: ${palletQty} db/raklap = ${formatHuf(palletPrice)} + áfa. Akár szállítással is!`;
}

export function formatProductPrice(priceFrom: number, priceTo?: number): string {
  if (priceTo != null) {
    return `${formatHuf(priceFrom)} – ${formatHuf(priceTo)} + ÁFA (${formatHuf(grossFromNet(priceFrom))} – ${formatHuf(grossFromNet(priceTo))})`;
  }
  return formatNetVat(priceFrom, { from: true });
}

export function productBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
