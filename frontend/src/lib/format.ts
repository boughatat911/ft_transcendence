const numberFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatMoney(value: number): string {
  return `${formatNumber(value)} MAD`;
}

export function formatBalance(value: number): string {
  if (value >= 0) {
    return `${formatNumber(value)} Dr`;
  }
  return `${formatNumber(-value)} Cr`;
}
