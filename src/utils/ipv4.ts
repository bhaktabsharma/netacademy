export const toInt = (ip: string) => {
  const p = ip.trim().split('.');
  if (p.length !== 4 || p.some(o => !/^(0|[1-9]\d{0,2})$/.test(o) || +o > 255)) return null;
  return p.reduce((n, o) => n * 256 + +o, 0);
};
export const toIp = (n: number) => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');
export function subnet(ip: string, prefix: number) {
  const n = toInt(ip);
  if (n === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
  const size = 2 ** (32 - prefix), net = n - (n % size), last = net + size - 1;
  const small = prefix >= 31; // /31 point-to-point (RFC 3021), /32 single host
  return { mask: toIp(2 ** 32 - size), wildcard: toIp(size - 1), network: toIp(net),
    broadcast: small ? 'none' : toIp(last), first: toIp(small ? net : net + 1),
    last: toIp(small ? last : last - 1), hosts: small ? size : size - 2 };
}
