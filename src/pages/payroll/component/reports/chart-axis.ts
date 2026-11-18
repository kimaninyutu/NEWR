/** Shared axis styling for the report charts (values are millions of USD). */
export const chartAxis = {
  ticks: [0, 5, 10, 15, 20],
  domain: [0, 20] as [number, number],
  tick: { fill: "#1D1A27", fontSize: 11 },
  formatValue: (value: number) => (value === 0 ? "0" : `${value}M`),
  formatTooltip: (value: unknown) => `$${value}M`,
};
