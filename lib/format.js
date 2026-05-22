export function formatCurrency(n) {
  return `$${Number(n).toFixed(2)}`;
}

export function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
