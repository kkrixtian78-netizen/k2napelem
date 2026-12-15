import type { PlanPoint, PlanSnapshot } from '../../lib/tervezo/snapshot';

function collect(plan: PlanSnapshot): PlanPoint[] {
  const points: PlanPoint[] = [];
  for (const surface of plan.surfaces) {
    points.push(...surface.outline);
    for (const panel of surface.panels) points.push(...panel);
    if (surface.dc) points.push(...surface.dc);
  }
  for (const route of plan.dcStrings || []) points.push(...route);
  for (const unit of plan.inverters || []) points.push(unit);
  for (const unit of plan.storages || []) points.push(unit);
  for (const point of Object.values(plan.gear)) {
    if (point) points.push(point);
  }
  if (plan.ac) points.push(...plan.ac);
  if (plan.center) points.push(plan.center);
  return points;
}

function line(points: Array<[number, number]>) {
  return points.map((point) => point.join(',')).join(' ');
}

export default function PlanPage({ plan, number }: { plan: PlanSnapshot; number: string }) {
  const cloud = collect(plan);
  if (cloud.length < 3) return null;
  const lat0 = cloud.reduce((sum, point) => sum + point.lat, 0) / cloud.length;
  const lng0 = cloud.reduce((sum, point) => sum + point.lng, 0) / cloud.length;
  const metersLng = 111320 * Math.cos((lat0 * Math.PI) / 180);
  const local = cloud.map((point) => ({
    x: (point.lng - lng0) * metersLng,
    y: (point.lat - lat0) * 111320,
  }));
  const minX = Math.min(...local.map((point) => point.x));
  const maxX = Math.max(...local.map((point) => point.x));
  const minY = Math.min(...local.map((point) => point.y));
  const maxY = Math.max(...local.map((point) => point.y));
  const span = Math.max(maxX - minX, maxY - minY, 8);
  const pad = span * 0.12;
  const width = 760;
  const height = 520;
  const scale = Math.min((width - 48) / (span + pad * 2), (height - 48) / (span + pad * 2));
  const originX = 24 + ((width - 48) - (maxX - minX) * scale) / 2;
  const originY = 24 + ((height - 48) - (maxY - minY) * scale) / 2;

  function xy(point: PlanPoint): [number, number] {
    const x = (point.lng - lng0) * metersLng;
    const y = (point.lat - lat0) * 111320;
    return [originX + (x - minX) * scale, originY + (maxY - y) * scale];
  }

  const marks = [
    ['meter', 'kWh'],
    ['connection', '+'],
  ] as const;
  const inverters = plan.inverters?.length
    ? plan.inverters
    : plan.gear.inverter
      ? [plan.gear.inverter]
      : [];
  const storages = plan.storages?.length
    ? plan.storages
    : plan.gear.storage
      ? [plan.gear.storage]
      : [];

  return (
    <section className="plan-sheet mt-8 rounded-xl border border-line bg-white p-4 print:mt-0 print:rounded-none print:border-0 print:p-0">
      <style>{`
        @media print {
          .plan-sheet { break-before: page; page-break-before: always; }
        }
      `}</style>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Telepítési terv</p>
          <h2 className="font-display text-2xl font-bold text-ink">{number}</h2>
        </div>
        <p className="max-w-sm text-right text-sm text-ink-soft">
          {plan.address || 'A tervezőből'}
          <br />
          {plan.panelCount} panel · {plan.kwp.toLocaleString('hu-HU')} kWp
          {plan.moduleName ? ` · ${plan.moduleName}` : ''}
        </p>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-4 h-auto w-full" role="img" aria-label="Tetőterv">
        <rect x="0" y="0" width={width} height={height} fill="#f4f7f8" />
        <text x="24" y="28" fill="#5c6b73" fontSize="14">
          Észak
        </text>
        {plan.surfaces.map((surface, index) => (
          <polygon
            key={`roof-${index}`}
            points={line(surface.outline.map(xy))}
            fill="#d7e2ea"
            stroke="#1d4e89"
            strokeWidth="2"
          />
        ))}
        {plan.surfaces.flatMap((surface, surfaceIndex) =>
          surface.panels.map((panel, panelIndex) => (
            <polygon
              key={`panel-${surfaceIndex}-${panelIndex}`}
              points={line(panel.map(xy))}
              fill="#16324f"
              stroke="#ffffff"
              strokeWidth="0.6"
            />
          )),
        )}
        {(plan.dcStrings?.length ? plan.dcStrings : plan.surfaces.map((surface) => surface.dc).filter((route) => route && route.length >= 2)).map(
          (route, index) =>
            route && route.length >= 2 ? (
              <polyline
                key={`dc-${index}`}
                points={line(route.map(xy))}
                fill="none"
                stroke="#e10600"
                strokeWidth="2"
                strokeOpacity="0.85"
              />
            ) : null,
        )}
        {plan.ac && plan.ac.length >= 2 ? (
          <polyline points={line(plan.ac.map(xy))} fill="none" stroke="#222222" strokeWidth="2.4" />
        ) : null}
        {inverters.map((unit, index) => {
          const [x, y] = xy(unit);
          return (
            <g key={`inv-${index}`}>
              <circle cx={x} cy={y} r="11" fill="#ffffff" stroke="#111111" strokeWidth="1.4" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="9" fontWeight="700" fill="#111111">
                {inverters.length > 1 ? String(index + 1) : 'inv'}
              </text>
            </g>
          );
        })}
        {storages.map((unit, index) => {
          const [x, y] = xy(unit);
          return (
            <g key={`bat-${index}`}>
              <circle cx={x} cy={y} r="11" fill="#ffffff" stroke="#111111" strokeWidth="1.4" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="9" fontWeight="700" fill="#111111">
                {storages.length > 1 ? `a${index + 1}` : 'akku'}
              </text>
            </g>
          );
        })}
        {marks.map(([key, label]) => {
          const point = plan.gear[key];
          if (!point) return null;
          const [x, y] = xy(point);
          return (
            <g key={key}>
              <circle cx={x} cy={y} r="11" fill="#ffffff" stroke="#111111" strokeWidth="1.4" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="9" fontWeight="700" fill="#111111">
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        A végleges ajánlat nyomtatásakor ez külön oldal. A sötét téglalapok a lerakott panelek, minden piros vonal egy sztring DC kábele, a sötét vonal az AC kábel.
      </p>
    </section>
  );
}
