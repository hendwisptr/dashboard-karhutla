const integerFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const frpExactFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatNumber(value: number): string {
  return integerFormatter.format(Math.round(value));
}

export function formatDecimal(value: number): string {
  return decimalFormatter.format(value);
}

export function formatFrpExact(value: number): string {
  return frpExactFormatter.format(value);
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${decimalFormatter.format(value / 1_000_000)} jt`;
  }
  if (value >= 10_000) {
    return `${decimalFormatter.format(value / 1_000)} rb`;
  }
  return integerFormatter.format(Math.round(value));
}

export function formatPercent(value: number): string {
  return `${decimalFormatter.format(value)}%`;
}
