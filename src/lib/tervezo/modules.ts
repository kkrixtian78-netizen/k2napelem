import { SOLAR_MATERIAL_CATALOG } from '../arajanlat/solar-catalog';
import { panelWattsFromName } from '../arajanlat/solar-yield';
import type { CatalogItem } from '../arajanlat/types';

export type PlannerModule = {
  id: string;
  name: string;
  label: string;
  watts: number;
  lengthM: number;
  widthM: number;
  sized: boolean;
};

export type PlannerGearItem = {
  id: string;
  name: string;
};

function solarItems(catalog: CatalogItem[] | undefined, category: CatalogItem['category']) {
  const source = catalog?.length ? catalog : SOLAR_MATERIAL_CATALOG;
  return source.filter(
    (item) =>
      item.category === category &&
      item.active &&
      item.selectable !== false &&
      item.id !== 'bat-none' &&
      (item.topic === 'napelem' || item.topic === 'all'),
  );
}

function gearItems(catalog: CatalogItem[] | undefined, category: 'inverter' | 'tarolo'): PlannerGearItem[] {
  return solarItems(catalog, category).map((item) => ({
    id: item.id,
    name: item.name,
  }));
}

export function plannerInverters(catalog?: CatalogItem[]) {
  return gearItems(catalog, 'inverter');
}

export function plannerStorages(catalog?: CatalogItem[]) {
  return gearItems(catalog, 'tarolo');
}

/** A katalógus napelem sorai. A saját tétel is bekerül; méret nélkül nem rakható a tetőre. */
export function plannerModules(catalog?: CatalogItem[]): PlannerModule[] {
  return solarItems(catalog, 'panel').map((item) => {
    const watts = item.watts || panelWattsFromName(item.name) || 0;
    const sized = Boolean(item.lengthMm && item.widthMm && watts);
    const size = sized ? `${item.lengthMm}×${item.widthMm} mm` : 'méret kell a katalógusban';
    return {
      id: item.id,
      name: item.name,
      label: `${watts || '–'} W · ${size} · ${item.name.split(' ')[0]}`,
      watts,
      lengthM: sized ? (item.lengthMm as number) / 1000 : 0,
      widthM: sized ? (item.widthMm as number) / 1000 : 0,
      sized,
    };
  });
}
