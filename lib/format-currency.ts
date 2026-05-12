export function formatMoney(n: number, currency = "USD") {
  return new Intl.NumberFormat("km-KH", { style: "currency", currency }).format(n);
}
