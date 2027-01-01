export type Kind = 'router' | 'switch' | 'server' | 'host';
const D: Record<Kind, string> = {
  router: 'M-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M-5 0h10M0-5v10M2-2l3 2-3 2M-2-2l-3 2 3 2',
  switch: 'M-11-6h22v12h-22zM-7-2H4L1-4M7 2H-4l3 2',
  server: 'M-7-10h14v20H-7zM-4-5h8M-4 0h8M-4 5h2',
  host: 'M-10-8h20v13h-20zM0 5v4M-5 9H5',
};
export const kindOf = (n: string): Kind => /^(R\d|ISP)/.test(n) ? 'router' : n === 'Switch' || /^SW?\d/.test(n) ? 'switch' : n === 'Server' ? 'server' : 'host';
export const Device = ({ kind, x, y }: { kind: Kind; x: number; y: number }) =>
  <g className="dev" transform={`translate(${x} ${y})`}><title>{kind}</title><circle r="15" /><path d={D[kind]} /></g>;
