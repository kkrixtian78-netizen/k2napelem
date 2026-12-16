# Napelemes tervező

Belső oldal: `/tervezo`. Nincs a menüben, a keresők elől el van zárva. A nyilvános kalkulátor marad a tájékoztató számolás.

## Amit most tud

A cím vagy a koordináta a szerveren megy a Google Geocodingra, utána a Solar API `buildingInsights` hívásra, `requiredQuality=HIGH`. A kulcs a `GOOGLE_MAPS_SERVER_KEY`, a böngészőbe nem kerül. A műholdas térkép a `PUBLIC_GOOGLE_MAPS_BROWSER_KEY`. Kulcs nélkül a Mintaház gomb egy pócsmegyeri környéki kétfelületes tetőt mutat, hogy a felület kulcs nélkül is fejleszthető legyen.

A válasz tetőfelületenként ad dőlést, tájolást, területet, medián napórát, és egy becsült panelszámot. A becslés a nyilvános kalkulátor számait használja: 450 W, 2,17 m², 1150 kWh/kWp/év, a tetőfelület 65 százaléka. A Google saját panelkiosztása külön szám.

A lefedettséget a 2026. május 6-i HIGH GeoJSON-on néztük: Pócsmegyer, Szentendre, Budapest, Győr, Debrecen, Szeged, Pécs és Miskolc mind benne van. A felbontás 0,1 m/pixel. A BASE és a MEDIUM ezeken a pontokon nincs, a már meglévő napelem-felismerés sem. Az EEA számlázás a tetőadatot meghagyja, csak az irányítószámot és a régiókódot veszi ki. A Google pénzügyi számítása csak amerikai címre jön, azt nem használjuk.

## Holnap

1. A tetőfelület körvonalát a `dataLayers` maszkjából és a felszínmodellből kirajzolni, és a saját modulmérettel rárakni a paneleket. A szegély, a kémény és a tetőablak kézzel kizárható legyen.
2. A termelést a PVGIS 5.3 `PVcalc` hívással számolni, a felület dőlésével és tájolásával. A 1150 kWh/kWp csak addig a tartalék.
3. A kiosztott panelszám, a tető típusa, az inverter és a tároló menjen át az árajánlatkészítőbe. Az az eszköz még az 1-es pull requestben van, a mainen nincs.
4. Ha a ház újabb, mint a légifelvétel, a végpont 404-et ad. Erre a kézi tetőrajz a pótlás.
5. Élesítés előtt a végpont kapjon kaput, különben a nyilvános cím a kulcs keretét fogyaszthatja. A kulcs a Vercel Productionbe megy, a repóba nem.

## Kulcsok

A Google Cloud projektben kell a billing, a Geocoding API, a Solar API és a Maps JavaScript API. A szerverkulcs API-korlátja a Geocoding és a Solar. A böngészőkulcs csak a Maps JavaScript, HTTP-referrer korláttal a saját domainre.

Havi keret, 2026. decemberi listaár: Building Insights 10 000 hívás ingyen, utána 10 USD / 1000. Data Layers 1000 hívás ingyen, utána 75 USD / 1000. A műholdas térkép a Dynamic Maps, 10 000 betöltés ingyen. A 3D térkép Magyarországon elérhető, az Immersive Maps 5000 betöltés ingyen, utána 7 USD / 1000. A 3D a kirajzolt tető után jön, a kiosztás a síkokon történik.
