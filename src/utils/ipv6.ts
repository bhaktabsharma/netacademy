export function ipv6(input: string) {
  const v = input.trim();
  if (!/^[0-9a-f:.]+$/i.test(v)) return null;
  try {
    const short = new URL(`http://[${v}]`).hostname.slice(1, -1); // URL parser applies standard compression
    const [a, b] = short.split('::').map(s => (s ? s.split(':') : []));
    const g = b ? [...a, ...Array<string>(8 - a.length - b.length).fill('0'), ...b] : a;
    return { short, full: g.map(x => x.padStart(4, '0')).join(':') };
  } catch { return null; }
}
