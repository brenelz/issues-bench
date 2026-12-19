export const day = (iso: string) => iso.slice(0, 10);

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
