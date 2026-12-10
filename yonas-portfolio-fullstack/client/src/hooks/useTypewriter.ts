import { useEffect, useState } from 'react';

export function useTypewriter(words: readonly string[], enabled = true): string {
  const [text, setText] = useState(enabled ? '' : words[0]);
  useEffect(() => {
    if (!enabled) { setText(words[0]); return; }
    let w = 0, c = 0, deleting = false;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = words[w];
      c += deleting ? -1 : 1;
      setText(word.slice(0, c));
      let delay = deleting ? 35 : 70;
      if (!deleting && c === word.length) { deleting = true; delay = 1600; }
      else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
      t = setTimeout(tick, delay);
    };
    t = setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, [words, enabled]);
  return text;
}
