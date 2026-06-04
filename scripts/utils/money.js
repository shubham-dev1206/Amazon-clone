export function formatCurrency(priceCents) {
  return (Math.round(priceCents) / 100).toFixed(2);
}

export default formatCurrency;

//formatCurrency function is used to display the price or amount in 2 decimal digit precision 