import type { Ingredient } from './schema';

/**
 * What the editor's single "amount" box can hold: a number ("250", "0.5"),
 * a fraction ("1/2", "1 1/2", "½"), or plain words ("to taste").
 */
export type ParsedAmount =
  | { kind: 'none' }
  | { kind: 'qty'; qty: number }
  | { kind: 'words'; text: string };

const UNICODE_FRACTIONS: Record<string, number> = {
  '½': 1 / 2, '¼': 1 / 4, '¾': 3 / 4, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 1 / 8,
};

export function parseAmount(raw: string): ParsedAmount {
  const trimmed = raw.trim();
  if (!trimmed) return { kind: 'none' };
  const s = trimmed.replace(',', '.');
  let m: RegExpMatchArray | null;
  if (/^\d+(\.\d+)?$/.test(s)) return { kind: 'qty', qty: Number(s) };
  if ((m = s.match(/^(\d+)\s*\/\s*(\d+)$/)) && Number(m[2]) > 0) {
    return { kind: 'qty', qty: Number(m[1]) / Number(m[2]) };
  }
  if ((m = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/)) && Number(m[3]) > 0) {
    return { kind: 'qty', qty: Number(m[1]) + Number(m[2]) / Number(m[3]) };
  }
  if ((m = s.match(/^(\d*)\s*([½¼¾⅓⅔⅛])$/))) {
    return { kind: 'qty', qty: Number(m[1] || 0) + UNICODE_FRACTIONS[m[2]] };
  }
  return { kind: 'words', text: trimmed };
}

/** Units that read better as round numbers than as kitchen fractions. */
const METRIC = new Set(['g', 'kg', 'ml', 'l']);

const PLURALS: Record<string, string> = {
  cup: 'cups', pinch: 'pinches', clove: 'cloves', slice: 'slices',
  can: 'cans', bunch: 'bunches', sprig: 'sprigs', piece: 'pieces',
};

const FRACTIONS: [number, string, string][] = [
  [1 / 8, '⅛', '1/8'], [1 / 4, '¼', '1/4'], [1 / 3, '⅓', '1/3'],
  [1 / 2, '½', '1/2'], [2 / 3, '⅔', '2/3'], [3 / 4, '¾', '3/4'],
];

const oneDecimal = (n: number) => String(Math.round(n * 10) / 10);

/** 125 g stays "125"; half a cup becomes "½"; 1.5 tbsp becomes "1½". */
function formatQty(qty: number, unit: string): string {
  if (METRIC.has(unit)) return qty >= 10 ? String(Math.round(qty)) : oneDecimal(qty);
  const whole = Math.floor(qty + 1e-9);
  const frac = qty - whole;
  if (frac < 0.04) return String(whole);
  if (frac > 0.96) return String(whole + 1);
  const hit = FRACTIONS.find(([value]) => Math.abs(value - frac) < 0.04);
  return hit ? `${whole || ''}${hit[1]}` : oneDecimal(qty);
}

/**
 * The amount as a reader sees it at a given scale. `words` is true for
 * free-text amounts ("to taste"), which are shown as written and never scale.
 */
export function formatAmount(ing: Ingredient, factor = 1): { text: string; words: boolean } {
  if (ing.qty === null) return { text: ing.text?.trim() ?? '', words: true };
  const qty = ing.fixed ? ing.qty : ing.qty * factor;
  const unit = ing.unit.trim();
  const shownUnit = qty > 1 ? (PLURALS[unit] ?? unit) : unit;
  const number = `${ing.approx ? '~' : ''}${formatQty(qty, unit)}`;
  // Non-breaking space, so "250 g" never wraps between the number and the unit.
  return { text: shownUnit ? `${number} ${shownUnit}` : number, words: false };
}

/** A stored ingredient back into what the author would type in the amount box. */
export function amountToInput(ing: Ingredient): string {
  if (ing.qty === null) return ing.text ?? '';
  const whole = Math.floor(ing.qty + 1e-9);
  const frac = ing.qty - whole;
  if (frac < 1e-6) return String(whole);
  const hit = FRACTIONS.find(([value]) => Math.abs(value - frac) < 0.005);
  if (hit) return whole ? `${whole} ${hit[2]}` : hit[2];
  return String(Math.round(ing.qty * 1000) / 1000);
}
