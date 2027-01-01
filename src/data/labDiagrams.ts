import { N } from '../content/visuals';
import type { Visual } from '../content/types';

const d = (nodes: string, links: string) => N('Lab topology.', nodes, links);
const lans = d('PC-A,25,40;S1,92,40;R1,160,40;S2,228,40;PC-B,295,40', 'PC-A>S1=;S1>R1=G0/0;R1>S2=G0/1;S2>PC-B=');
const two = d('R1,105,40;R2,215,40;S1,55,125;S2,265,125;PC-A,25,195;PC-B,295,195', 'PC-A>S1=;S1>R1=G0/0;R1>R2=G0/1;R2>S2=G0/0;S2>PC-B=');
const one = d('PC-A,40,40;S1,160,40;R1,280,40', 'PC-A>S1=;S1>R1=G0/0');
const chain = (a: string, b: string) => d('PC-A,22,40;R1,90,40;R2,160,40;R3,230,40;PC-B,298,40', `PC-A>R1=;R1>R2=${a};R2>R3=${b};R3>PC-B=`);

export const labDiagrams: Record<string, Visual> = {
  subnet: lans, dualstack: lans, static: two, rip: two, eigrp: two, basic: one, ssh: one, dhcp: one,
  vlan: d('PC-A,30,30;PC-B,30,130;S1,140,80;R1,280,80', 'PC-A>S1=Fa0/1;PC-B>S1=Fa0/2;S1>R1=trunk'),
  ospf: chain('', ''), redistribution: chain('OSPF', 'EIGRP'),
  acl: d('PC-A,30,30;PC-B,30,130;S1,110,80;R1,200,80;Server,290,80', 'PC-A>S1=;PC-B>S1=;S1>R1=G0/0;R1>Server=G0/1'),
  nat: d('PC-A,25,40;S1,105,40;R1,190,40;ISP,290,40', 'PC-A>S1=;S1>R1=inside;R1>ISP=outside'),
  stp: d('S1,160,30;S2,70,120;S3,250,120;PC-A,25,200;PC-B,295,200', 'S1>S2=g0/1;S1>S3=g0/2;S2>S3=g0/2;S2>PC-A=;S3>PC-B='),
  etherchannel: d('PC-A,30,40;S1,110,40;S2,210,40;PC-B,290,40', 'PC-A>S1=;S1>S2=g0/1-2;S2>PC-B='),
  portsec: d('PC-A,40,40;S1,160,40;PC-B,280,40', 'PC-A>S1=Fa0/1;S1>PC-B=Fa0/2'),
  multisite: d('Server,30,40;R1,160,40;R2,60,150;R3,260,150;PC-B,25,220;PC-C,295,220', 'Server>R1=;R1>R2=10.0.0.0/30;R1>R3=10.0.0.4/30;R2>R3=10.0.0.8/30;R2>PC-B=;R3>PC-C='),
};
