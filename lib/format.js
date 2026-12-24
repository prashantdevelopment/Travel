export const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
