/** Straight quotes in a line become the curly ones a printer would set; the game's type draws the straight ones as if they closed. */
export const quotes = (s: string) => s.replace(/(^|[\s(\[\u2014])"/g, '$1\u201c').replace(/"/g, '\u201d').replace(/(^|[\s(\[\u201c])'(?!\d)/g, '$1\u2018').replace(/'/g, '\u2019');
