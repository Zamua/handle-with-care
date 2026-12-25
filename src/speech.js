// A line with a recorded voice. ui.sp carries, beside the text: at (seconds at which each character is said), len (seconds in all), loud (0 to 1, 50 values a second)
export const loudAt = (sp, t) => { const x = Math.max(0, (t || 0) * 50), i = x | 0, a = sp.loud[i] ?? 0, b = sp.loud[i + 1] ?? 0; return a + (b - a) * (x - i); };
// from the times of its words ([word, start, end], as the speech service gives them) to one time per character
export function times(text, words) {
  const at = new Array(text.length).fill(-1); let p = 0;
  for (const [w, a, b] of words) { const k = w.replace(/[^\p{L}\p{N}']/gu, ''); if (!k) continue; const i = text.toLowerCase().indexOf(k.toLowerCase(), p); if (i < 0) continue; for (let j = 0; j < k.length; j++) at[i + j] = a + (b - a) * j / k.length; p = i + k.length; if (p < text.length) at[p] = b; }
  for (let i = 0, last = 0; i < at.length; i++) { if (at[i] < last) at[i] = last; last = at[i]; } return at;
}
