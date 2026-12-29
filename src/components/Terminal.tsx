import { useEffect, useRef, useState } from 'react';
import { run, type Fault, type OS } from '../utils/shell';

const PING = /^ping .*(gateway|192\.168\.1\.1)$/;
const MISSIONS: [string, string, RegExp, RegExp, string][] = [
  ['Beginner: find your IP address', 'ip a / ipconfig', /^ip a(ddr)?$/, /^ipconfig( \/all)?$/, 'Your address and mask decide which hosts are local. Check them first in any network problem.'],
  ['Beginner: test the gateway', 'ping gateway', PING, PING, 'A gateway reply shows your link and local subnet work, so look further out for the fault.'],
  ['Intermediate: read the routing table', 'ip route / route print', /^ip r(oute)?$/, /^route print$/, 'The default route (0.0.0.0/0) catches every destination with no longer match.'],
  ['Intermediate: resolve web.lab', 'dig / nslookup', /^dig web\.lab$/, /^nslookup web\.lab$/, 'DNS turns names into addresses. If an IP works but its name fails, suspect DNS.'],
  ['Advanced: trace the path to server', 'traceroute / tracert', /^traceroute (server|10\.0\.0\.10)$/, /^tracert (server|10\.0\.0\.10)$/, 'Each hop is a router that lowered TTL. Where replies stop shows where to look.'],
  ['Advanced: fetch the web page from server', 'curl', /^curl (-i )?(http:\/\/)?(server|10\.0\.0\.10)\/?$/, /^curl (-i )?(http:\/\/)?(server|10\.0\.0\.10)\/?$/, 'A reply shows the name, route, port and web service all work together.'],
  ['Advanced: test TCP port 80 on server', 'nc -zv / powershell Test-NetConnection', /^nc -zv (server|10\.0\.0\.10) 80$/, /^powershell (tnc|test-netconnection) (server|10\.0\.0\.10) -port 80$/, 'Ping uses ICMP, so it cannot show whether a TCP service is open. Test the port itself.'],
];
const TICKETS: Record<Exclude<Fault, 'none'>, { report: string; hint: string; why: string }> = {
  gateway: { report: 'Ticket 1: "I cannot reach server."', hint: 'Compare your default route with the router that answers ping.', why: 'The PC points to 192.168.1.254, but the router is 192.168.1.1. Local traffic works; anything off the subnet is lost. Fix the gateway in the static settings or DHCP scope.' },
  dns: { report: 'Ticket 2: "web.lab will not load."', hint: 'Try the address 10.0.0.80, then check which DNS server is configured.', why: 'The PC uses 192.168.1.53, which does not answer. IP connectivity works but names fail. Set the DNS server to 192.168.1.1.' },
  mask: { report: 'Ticket 3: "Nothing works, not even the gateway."', hint: 'Work out the address range of the PC’s subnet. Is the gateway inside it?', why: 'The mask is /26, so the PC’s subnet is 192.168.1.64 to .127. The gateway 192.168.1.1 is outside it and cannot be reached. Restore /24 (255.255.255.0).' },
  port: { report: 'Ticket 4: "server answers ping but its website will not open."', hint: 'Ping uses ICMP. Test the TCP port the website uses, then try another port.', why: 'Routing works and port 22 answers, but TCP 80 times out: a firewall is dropping it. A stopped service would usually refuse the connection instead. Allow TCP 80 on the server.' },
};
const CAUSES: [Fault, string][] = [['gateway', 'Wrong default gateway'], ['dns', 'Unreachable DNS server'], ['mask', 'Wrong subnet mask'], ['port', 'Firewall blocking TCP 80'], ['none', 'Unplugged cable']];
const KEY = 'netacademy:missions';
const load = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };

export function Terminal() {
  const [os, setOs] = useState<OS>('linux'), [fault, setFault] = useState<Fault>('none'), [pick, setPick] = useState<Fault>();
  const [log, setLog] = useState<string[]>([]), [cmd, setCmd] = useState(''), [last, setLast] = useState('');
  const [done, setDone] = useState(load), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [log]);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch {} }, [done]);
  const prompt = os === 'linux' ? 'student@lab:~$' : 'C:\\Users\\student>';
  const reset = (o: OS, f: Fault) => { setOs(o); setFault(f); setPick(undefined); setLog([]); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const c = cmd.trim().toLowerCase().replace(/\s+/g, ' ');
    if (c === (os === 'linux' ? 'clear' : 'cls')) setLog([]);
    else setLog([...log, `${prompt} ${cmd}`, run(os, cmd, fault)]);
    if (fault === 'none') MISSIONS.forEach((m, i) => { if (m[os === 'linux' ? 2 : 3].test(c)) setDone(d => d.includes(os + i) ? d : [...d, os + i]); });
    setLast(cmd); setCmd('');
  };
  const ticket = fault === 'none' ? null : TICKETS[fault];
  return <section><h1>Terminal practice</h1><p>A simulated lab: your PC, a gateway, <code>server</code> (web and SSH) and <code>web.lab</code>. Type <code>help</code> to list commands.</p>
    <div role="group" aria-label="Operating system">{(['linux', 'windows'] as OS[]).map(o => <button key={o} aria-pressed={os === o} onClick={() => reset(o, fault)}>{o === 'linux' ? 'Linux' : 'Windows'}</button>)}</div>
    <div role="group" aria-label="Scenario">{([['none', 'Missions'], ...Object.keys(TICKETS).map((f, i) => [f, `${done.includes('t' + f) ? '✅ ' : ''}Ticket ${i + 1}`])] as [Fault, string][]).map(([f, t]) => <button key={f} aria-pressed={fault === f} onClick={() => reset(os, f)}>{t}</button>)}</div>
    {ticket && <p><b>{ticket.report}</b> Investigate, then choose the cause.</p>}
    <div className="term" ref={box}><div role="log">{log.join('\n')}</div>
      <form onSubmit={submit}><span>{prompt}</span><input aria-label="Command" autoCapitalize="off" autoComplete="off" spellCheck={false} value={cmd} onChange={e => setCmd(e.target.value)} onKeyDown={e => { if (e.key === 'ArrowUp') { e.preventDefault(); setCmd(last); } }} /></form></div>
    {ticket ? <><details key={fault}><summary>Hint</summary>{ticket.hint}</details>
      {CAUSES.map(([f, t]) => <button key={t} aria-pressed={pick === f} onClick={() => { setPick(f); if (f === fault) setDone(d => d.includes('t' + f) ? d : [...d, 't' + f]); }}>{t}</button>)}
      {pick && <p role="status" className={pick === fault ? 'ok' : 'no'}>{pick === fault ? `Correct. ${ticket.why}` : 'Not this one. Gather more evidence and try again.'}</p>}</>
    : <><h2>Missions ({MISSIONS.filter((_, i) => done.includes(os + i)).length} of {MISSIONS.length})</h2>
      {MISSIONS.map(([t, tool, , , why], i) => <details key={t}><summary>{done.includes(os + i) ? '✅ ' : '⬜ '}{t}</summary>Hint: {tool}.{done.includes(os + i) && <p className="ok">{why}</p>}</details>)}</>}
  </section>;
}
