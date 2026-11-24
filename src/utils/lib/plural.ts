// "1 invoice", "3 invoices". For nouns that only take an "s".
export const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;
