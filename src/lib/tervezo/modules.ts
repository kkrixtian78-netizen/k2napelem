import { SOLAR_MATERIAL_CATALOG } from '../arajanlat/solar-catalog';

export type PlannerModule = {
  id: string;
  name: string;
  label: string;
  watts: number;
  lengthM: number;
  widthM: number;
};

export type PlannerGearItem = {
  id: string;
  name: string;
};

function gearItems(category: 'inverter' | 'tarolo'): PlannerGearItem[] {
  return SOLAR_MATERIAL_CATALOG.filter((item) => item.category === category && item.active && item.selectable !== false && item.id !== 'bat-none').map((item) => ({
    id: item.id,
    name: item.name,
  }));
}

export function plannerInverters() {
  return gearItems('inverter');
}

export function plannerStorages() {
  return gearItems('tarolo');
}

/** A katalógus napelem sorai, amelyekhez van gyártói méret. */
export function plannerModules(): PlannerModule[] {
  return SOLAR_MATERIAL_CATALOG.filter((item) => item.category === 'panel' && item.active && item.selectable !== false && item.watts && item.lengthMm && item.widthMm).map((item) => ({
    id: item.id,
    name: item.name,
    label: `${item.watts} W · ${item.lengthMm}×${item.widthMm} mm · ${item.name.split(' ')[0]}`,
    watts: item.watts as number,
    lengthM: (item.lengthMm as number) / 1000,
    widthM: (item.widthMm as number) / 1000,
  }));
}
