/** Format amount in Indian Rupees */
export function formatRupee(amount: number | undefined | null): string {
  const value = amount ?? 0;
  return `₹${value.toLocaleString('en-IN')}`;
}
