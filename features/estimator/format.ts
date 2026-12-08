const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

/** Formats integer PHP centavos as whole pesos, e.g. 1_234_500 -> "₱12,345". */
export const formatPeso = (centavos: number) => peso.format(centavos / 100);
