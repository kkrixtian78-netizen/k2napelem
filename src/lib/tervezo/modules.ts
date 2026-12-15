import { SOLAR_MATERIAL_CATALOG } from '../arajanlat/solar-catalog';
import { panelWattsFromName } from '../arajanlat/solar-yield';
import type { CatalogItem } from '../arajanlat/types';
import { datasheetSize } from './panel-size';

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

function resolvedSize(item: CatalogItem) {
  const sheet = datasheetSize(item.name);
  const seed = SOLAR_MATERIAL_CATALOG.find((entry) => entry.id === item.id);
  const watts = item.watts || sheet?.watts || seed?.watts || panelWattsFromName(item.name) || 0;
  const lengthMm = item.lengthMm || sheet?.lengthMm || seed?.lengthMm || 0;
  const widthMm = item.widthMm || sheet?.widthMm || seed?.widthMm || 0;
  return { watts, lengthMm, widthMm };
}

/** A katalógus napelem sorai. A saját tétel is bekerül. A gyártói adatlap mérete akkor is megvan, ha a mentett sorban üres. */
export function plannerModules(catalog?: CatalogItem[]): PlannerModule[] {
  return solarItems(catalog, 'panel').map((item) => {
    const { watts, lengthMm, widthMm } = resolvedSize(item);
    const sized = Boolean(lengthMm && widthMm && watts);
    const size = sized ? `${lengthMm}×${widthMm} mm` : 'méret keresése nem sikerült';
    return {
      id: item.id,
      name: item.name,
      label: `${watts || '–'} W · ${size} · ${item.name.split(' ')[0]}`,
      watts,
      lengthM: sized ? lengthMm / 1000 : 0,
      widthM: sized ? widthMm / 1000 : 0,
      sized,
    };
  });
}
