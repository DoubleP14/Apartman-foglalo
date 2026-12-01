const huf = new Intl.NumberFormat("hu-HU", {
  style: "currency",
  currency: "HUF",
  maximumFractionDigits: 0,
});

export function formatPrice(value: number): string {
  return huf.format(value);
}

export function guestsLabel(adults: number, children: number): string {
  return children > 0
    ? `${adults} felnőtt, ${children} gyermek`
    : `${adults} felnőtt`;
}
