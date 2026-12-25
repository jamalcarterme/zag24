export const MAX_DISCOUNT = 30;
export const tiers = (v) => (v?.discountTiers || []).filter((t) => t.min > 0 && t.pct > 0).sort((a, b) => a.min - b.min);
export const activeTier = (v, qty) => {
  const t = tiers(v).filter((x) => qty >= x.min).at(-1);
  if (t) return { min: t.min, pct: Math.min(MAX_DISCOUNT, t.pct) };
  return qty === 1 && v?.singleDiscount ? { min: 1, pct: Math.min(MAX_DISCOUNT, v.singleDiscount), single: true } : null;
};
export const pctFor = (v, qty) => activeTier(v, qty)?.pct || 0;
export const nextTier = (v, qty) => tiers(v).find((x) => x.min > qty);
export const unit = (price, pct) => Math.round(price * (1 - pct / 100));
