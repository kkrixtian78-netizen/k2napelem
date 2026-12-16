# Árajánlatkészítő — folytatás

Állapot: 2026. november 12. A program a saját Windows gépen fut, az `Inditas.bat` indítja.

## Tervező

A tetőtervező az árajánlatkészítő menüjében van: http://127.0.0.1:4321/arajanlat/tervezo. A nyilvános k2napelem.hu oldalra nem való, és a menüben sincs ott.

A cím a helyi szerveren megy a Google Geocodingra, utána a Solar API `buildingInsights` hívásra. Ha a Solar API nem mért tetőt, a műholdkép akkor is a házra ugrik, és a paneleket kézzel lehet lerakni. A kulcsok a projekt mappájának `.env` fájljában vannak, a Gitbe nem kerülnek:

- `GOOGLE_MAPS_SERVER_KEY` — a K2 tervezo szerver kulcsa, Geocoding és Solar korláttal
- `PUBLIC_GOOGLE_MAPS_BROWSER_KEY` — a Térképolvasó kulcs, csak Maps JavaScript, és a webhelyek között ott a `http://127.0.0.1:4321/*`

Kulcs nélkül a Mintaház gomb egy kétfelületes tetőt mutat. Valós címnél a tetőél a Google magassági modelljéből és a tetőmaszkból van kirajzolva, nem a tengelyre igazított téglalapból. A sarkok továbbra is húzhatók. Ha a magassági kép nem elérhető, a régi keret marad. Ha keret nincs, az **Új felület** a műholdkép sarkaira kattintva rajzol. A panel a katalógus napelem sora, a gyártói milliméteres mérettel. Az **Álló** a rövid oldalt teszi a párkányra, a **Fekvő** a hosszút. A **Panelek a felületre** csak a kijelölt tetőre rak. Egy panelre kattintva az a darab lekerül. Az ajánlat a darabszámot, a paneltípust, az invertert, a tárolót és a címet kapja. A tető típusát az ajánlaton kell kiválasztani. A villanyóra kWh-kör, a csatlakozás kereszt a körben, az inverteren egyen- és váltójel, a tárolón telepjel van. Ezek a helyek húzhatók. A tervező a mentett katalógusból kínálja a paneleket, az invertereket és a tárolókat, a saját tételekkel együtt. A panel gyártói mérete az adatlapról jön. Ha a mentett katalógusból hiányzik, a program a modellszám alapján a neten keresi meg, és elmenti. Inverterből és tárolóból több is felrakható: a hozzáadás gomb után oda kattintasz, ahova kerül, onnan húzható. A ház jelölője húzható, és a húzott ponton marad. A színes tető a ponthoz legközelebbi mért ház, a beírt cím megmarad. A DC sztringeket egyesével lehet felrakni: Új sztring, kattintás egy panelre (onnan indul), kattintás a töréseknél, majd kattintás az inverterre (ott ér véget). A vége követi az invertert, ha arrébb húzzák. Több sztringnek külön piros-fekete útja van, a töréspontok húzhatók. Az AC kábel fehér, és ugyanúgy készül, mint a sztring: kattintás az inverterre, kattintás a töréseknél, majd kattintás a csatlakozásra. Ha nincs csatlakozás, a villanyórára ér véget. A két vége követi a helyét, a töréspontok húzhatók. A kiírt hossz a térképi út, DC-nél 4 m, AC-nél 2 m függőleges, 1 m bekötés, és 10% hajlítás.

## Hol van a munka

- Tároló: https://github.com/kkrixtian78-netizen/k2napelem
- Ág: `cursor/arajanlat-keszito-640b`
- Pull request: https://github.com/kkrixtian78-netizen/k2napelem/pull/1
- A nyilvános k2napelem.hu oldalra ez az eszköz nem való. Ott a mentések nem maradnak meg.

## Saját gépen

1. Node.js 22 vagy újabb.
2. Dupla kattintás: `Inditas.bat`.
3. A fekete ablak nyitva marad. Cím: http://127.0.0.1:4321/arajanlat
4. Leállítás: a fekete ablak bezárása.

Az ajánlatok és a kézzel átírt katalógusárak itt vannak, és nincsenek a Gitben:

`data/arajanlat/store.json`

Új ZIP letöltésekor ezt a fájlt át kell másolni az új mappába, különben az eddigi ajánlatok és ármódosítások elvesznek.

## Árazás

- Napelem, villany, szerelés és fogyóanyag: eladás nettó = beszerzés × 1,25. Kód: `src/lib/arajanlat/pricing.ts`.
- Napelemes tartószerkezet (a földi Treesystem kivételével), DC és AC doboz, tűzeseti leválasztó és a villanyszerelési anyagok sora: eladás = beszerzés × 1,5. A Treesystem marad × 1,25.
- BVF fűtés: beszerzés nettó = BVF bruttó × 0,85 / 1,27. Eladás bruttó = BVF bruttó × 0,98.
- ÁFA 27%. A tételsor nettó, a bruttó az összesenél jelenik meg.
- Fűtés szerelési munkadíj: 10 000 Ft, 2 db-enként −10%, minimum 7 000 Ft. Rögzítéstechnika: 1 készlet fő termékenként, beszerzés 1 000 Ft, eladás 2 000 Ft.

## Katalógusok

A fejléc **Katalógus** menüjéből nyílik. A `/arajanlat/katalogus` a napelem listára visz.

- Napelem: `content/Napelem-alapanyagok.xlsx` és `src/lib/arajanlat/solar-catalog.ts`. A katalógusban mentett ár megmarad, az Excel nem írja vissza.
- Villany: csak Onlinevill, `src/lib/arajanlat/onlinevill-catalog.ts`. A kihagyott csoportok az `EXCLUDED_GROUP_LABELS` halmazban vannak. A régi, Onlinevill előtti villanytételek kikerültek. A csoportok alapból csukva vannak; kattintásra nyílik a teljes, keresés nélkül görgethető lista.
- Villany munkadíj az anyagok előtt, több tétel, mennyiséggel, beszerzés 0, eladás nettó a katalógusban szerkeszthető. Új árak: kiállás 8 000 Ft/db (kb. 10 160 bruttó), villanyóra szabványosítás 150 000 Ft (kb. 190 500 bruttó), 3 fázis kiépítése 200 000 Ft (254 000 bruttó). Az 1 fázisú bővítés-ügyintézés nincs a listában.
- Kiszállás mindhárom témakörnél: Pócsmegyer ↔ ügyfél oda-vissza km × 150 Ft beszerzés, eladás × 1,25. Nincs külön „Kiszállás / szállítás” sor. Az összeg a fűtés szerelési munkadíjába, napelemnél a szerelési munkadíjba, különben az első munkadíj sorba épül. Ha nincs munkadíj, egy „Szerelési munkadíj” sor jön létre. A munkadíj az ajánlaton az ügyféladatok alatt, saját blokkban van.
- Napelemes munkadíj, nettó eladás: panelszám × 25 000 Ft + 150 000 Ft inverter szerelés + 50 000 Ft, ha van energiatároló, + a kiszállás eladási ára. A sor neve „Munkadíj”, a mennyiség simán 1, és az anyagok után áll. A 25 000, a 150 000 és az 50 000 beszerzése 0. Kód: `src/lib/arajanlat/solar-labor.ts`.
- Napelemes tető: cserép, hódfarkú, zsindely, lemez, lapostető, és földi Treesystem. A földi készlet a panelszámhoz igazodik (két sor, N+N): 7+7-től 28+28-ig a legkisebb, ami lefedi a darabszámot. Beszerzés a katalógusban, eladás × 1,25.
- Napelemes ajánlaton kézzel a panel, a darabszám, a tető, az inverter és a tároló választható. A tűzeseti leválasztó külön legördülő, alapból nincs az ajánlaton; ha kiválasztják, a mennyiség 2 sztringenként 1 db. A tartószerkezet, a DC/AC doboz, a villanyszerelési anyagok és az egyéb kiegészítők automatikusak (`src/lib/arajanlat/solar-bom.ts`). Az optimalizáló és az autótöltő csukott, opcionális. A tervezés/engedélyeztetés külön legördülő, alapból nincs; ha kiválasztják, beszerzés 50 000 Ft, eladás 100 000 Ft, és a munkadíj fölé kerül.
- Fűtés: BVF termékek variánsokkal, `src/lib/arajanlat/heating-catalog.ts`. Egy csoportba többféle termék is tehető, saját mennyiséggel.

## Havi árfrissítés és ajánlatküldés

Minden naptári hónap első indításakor (ha a `priceSync.month` nem az aktuális hónap) a program a háttérben frissíti a BVF fűtés és az Onlinevill villany beszerzési árakat. Kód: `src/lib/arajanlat/price-sync.ts`. A kézzel átírt, `priceLocked` tétel kimarad. Az első futás a seedtől már eltérő árakat is zárolja. A napelem katalógust nem írja.

Az **Ajánlat küldése** gomb csak a helyi programban nyit Thunderbirdöt melléklettel (`data/arajanlat/kimeno/*.html`, a projekt mappája). Vercelen (`/var/task`) nem ír fájlt, hanem azt kéri, hogy az Inditas.bat és a localhost legyen használva. Napelem tárgya: `K2 napelemes árajánlat`. A levélszöveg és az aláírás: `src/lib/arajanlat/quote-mail.ts`. Ha a Thunderbird nincs a gépen, mailto nyílik, a fájlt kézzel kell csatolni. Egyedi telepítési útvonal: `THUNDERBIRD_PATH`.

## Hol kell módosítani

- Ajánlat űrlap: `src/components/arajanlat/QuoteWizard.tsx`
- Nyomtatási kép és napelemes záradékok: `src/components/arajanlat/QuoteDocument.tsx`
- Automatikus tételek: `src/lib/arajanlat/bom.ts`
- Mentés és a seed összeolvasztása: `src/lib/arajanlat/store.ts`
- Menü: `src/layouts/QuoteAppLayout.astro`
- Windows indítás: `Inditas.bat`, `scripts/open-quote.js`, a `start` parancs a `package.json`-ban (`astro dev --port 4321 --host 127.0.0.1`)

## Napelemes termelésbecslés

A tervező új lapon nyitja az ajánlatot, és a saját lapján megmarad. A böngésző megjegyzi a tervet, így vissza lehet térni hozzá. Végleges ajánlatnál a terv külön oldal a nyomtatott PDF-ben.

A tervező a panel darabszámát és a tetőfelületeket adja tovább. Az éves termelést az ajánlat számolja. Ha a tervezőből jön, minden panelos tetőfelület külön megy a PVGIS-be: a ház koordinátája, a felület dőlése és iránya, kristályos modul, 14% rendszerveszteség. Kelet és nyugat Budapest környékén a déli hozam kb. 78%-a, észak kb. 50%-a. A közeli fák és épületek árnyéka nincs benne. Tervező nélkül az ajánlat a címet használja, déli tájolással és 35° dőléssel. Ha a PVGIS nem válaszol, a görbe és 1 243 kWh/kWp (dél, 35°) marad becslésnek.

Önálló, cím nélküli ajánlaton a két feltételezés a `src/lib/arajanlat/solar-yield.ts` fájlban van:

- 1 150 kWh/kWp/év — Magyarország, déli tájolás, kb. 35° dőlés, árnyék nélkül.
- 70 Ft/kWh — lakossági, átlagfogyasztás feletti ár nagyságrendje.

A panelteljesítmény a katalógusnév watt számából jön (pl. 620W), szorozva a darabszámmal.

## Napelemes záradék az ajánlat alján

Csak napelemes ajánlaton jelenik meg: EU és magyar megfelelőség, 10 napos vagy árfolyamhoz kötött érvényesség, magasemelő gép bérlése nélkül, áramszolgáltatói díjak nélkül.

Minden ügyfélnek szóló ajánlat alján (előnézet és nyomtatás): gyártói garancia és szabványos kivitelezés, utána a napelemes jogi záradék, utána középre igazítva, nagyobb félkövérrel a „300+ lakossági rendszer · több tucat céges kivitelezés hiba nélkül sok ajánlással!” sor, alatta külön sorban a „15+ év tapasztalat.”, majd a családi vállalkozás mondata, legvégül középen a k2napelem.hu, a k2@k2napelem.hu és a +36 30 2677 665. A belső tételsorhoz ez nem tartozik.
