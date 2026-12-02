const huf = new Intl.NumberFormat("hu-HU", {
  style: "currency",
  currency: "HUF",
  maximumFractionDigits: 0,
});

export function formatPrice(value: number): string {
  return huf.format(value);
}

/** Hány vendég fér el az apartmanban. */
export function capacityLabel(maxAdults: number, maxChildren: number): string {
  return maxChildren > 0
    ? `${maxAdults} felnőtt + ${maxChildren} gyermek`
    : `${maxAdults} felnőtt`;
}

export function guestsLabel(adults: number, children: number): string {
  return children > 0
    ? `${adults} felnőtt, ${children} gyermek`
    : `${adults} felnőtt`;
}
