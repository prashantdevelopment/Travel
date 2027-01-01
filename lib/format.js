export const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;

// "Title: text" lines as [title, text].
export const splitPairs = (lines) => lines.map((line) => line.split(/: (.*)/).slice(0, 2));
