export const prerender = false;

import type { APIRoute } from 'astro';
import { buildQuoteLines, withTotals } from '../../../lib/arajanlat/bom';
import type { ManualSelection, SolarSelection, TopicId } from '../../../lib/arajanlat/types';
import {
  deleteQuote,
  getQuote,
  listCatalog,
  listQuotes,
  saveQuote,
} from '../../../lib/arajanlat/store';
import { roundTripTravelKm } from '../../../lib/arajanlat/travel';
import { readPlan } from '../../../lib/tervezo/snapshot';

export const GET: APIRoute = async ({ url }) => {
  const id = url.searchParams.get('id');
  if (id) {
    const quote = getQuote(id);
    if (!quote) return Response.json({ error: 'Nincs ilyen ajánlat' }, { status: 404 });
    return Response.json({ quote });
  }
  return Response.json({ quotes: listQuotes() });
};

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json();
  const topic = body.topic as TopicId;
  if (!topic || !['napelem', 'villany', 'futes'].includes(topic)) {
    return Response.json({ error: 'Érvénytelen témakör' }, { status: 400 });
  }

  const catalog = listCatalog();
  const selection = body.selection as SolarSelection | ManualSelection;
  const customerAddress = String(body.customerAddress || '');
  const travel = customerAddress.trim().length >= 5 ? await roundTripTravelKm(customerAddress) : null;
  const built = withTotals(
    buildQuoteLines(catalog, topic, selection, {
      travelRoundTripKm: travel?.roundTripKm,
    }),
  );

  // Mindig a szerver sorai mentődnek: a munkadíj és a beleépített km nem eshet ki egy korábbi előnézet miatt.
  const lines = built.lines;
  const totals = withTotals(lines);

  const status = body.status === 'final' ? 'final' : 'draft';
  const annualKwh = Number(body.annualKwh);
  const yieldSource = body.yieldSource === 'pvgis' || body.yieldSource === 'becsles' ? body.yieldSource : undefined;
  const yieldBasis = body.yieldBasis === 'tetok' || body.yieldBasis === 'cim' ? body.yieldBasis : undefined;
  const keepYield = Number.isFinite(annualKwh) && annualKwh > 0 && Boolean(yieldSource);
  const quote = saveQuote({
    id: body.id,
    topic,
    customerName: body.customerName || '',
    customerAddress,
    customerPhone: body.customerPhone || '',
    customerEmail: body.customerEmail || '',
    status,
    selection,
    lines,
    totalBuy: totals.totalBuy,
    totalSell: totals.totalSell,
    annualKwh: keepYield ? Math.round(annualKwh) : undefined,
    yieldSource: keepYield ? yieldSource : undefined,
    yieldBasis: keepYield ? yieldBasis : undefined,
    plan: status === 'final' ? readPlan(body.plan) ?? undefined : undefined,
  });

  return Response.json({ quote });
};

export const DELETE: APIRoute = async ({ url }) => {
  const id = url.searchParams.get('id');
  if (!id) return Response.json({ error: 'id kötelező' }, { status: 400 });
  return Response.json({ deleted: deleteQuote(id) });
};
