// Downloads freely licensed photo candidates from Wikimedia Commons (Node 18+).
// Nothing shows in the app until approved: node scripts/fetch-images.mjs approve ID [ID...]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const DB = 'src/content/photos.json', photos = JSON.parse(readFileSync(DB, 'utf8'));
const save = () => writeFileSync(DB, JSON.stringify(photos, null, 1));
const [cmd, ...ids] = process.argv.slice(2);
if (cmd === 'approve') { for (const p of photos) if (ids.includes(p.id)) p.ok = true; save(); process.exit(); }

// module, section heading, search words, caption
const wanted = [
  [1, 'Network types', 'office network cabling', 'Equipment in a local network'],
  [1, 'Topologies', 'patch panel rack', 'Cabling at a patch panel'],
  [8, 'Devices', 'ethernet switch front ports', 'An Ethernet switch'],
  [8, 'Pinouts', 'RJ45 modular connector', 'RJ45 (8P8C) connector'],
  [8, 'Choosing a cable', 'optical fiber patch cord', 'A fibre patch cable'],
  [10, 'Router decisions', 'Cisco router', 'A hardware router'],
  [20, 'Ethernet frames', 'Ethernet network interface card', 'A network interface card'],
  [22, 'Why EtherChannel', 'SFP transceiver', 'SFP transceiver module'],
  [26, 'Standards and channels', 'wireless access point ceiling', 'A wireless access point'],
  [27, 'WAN services', 'DSL modem', 'A broadband modem'],
  [30, 'Zones and firewalls', 'firewall appliance', 'A hardware firewall'],
  [35, 'QoS', 'VoIP desk phone', 'An IP phone'],
  [36, 'Data centre', 'data center server racks', 'Server racks in a data centre'],
  [40, 'Evidence handling', 'forensic write blocker', 'A hardware write blocker'],
];
const headers = { 'User-Agent': 'NetAcademyImageFetch/1.0 (https://github.com/bhaktabsharma/netacademy)' };
const plain = s => (s ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
mkdirSync('public/images', { recursive: true });

for (const [module, heading, words, caption] of wanted) {
  const query = new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrsearch: `filetype:bitmap ${words}`, gsrnamespace: '6', gsrlimit: '10', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '960' });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${query}`, { headers });
  if (!res.ok) { console.log(`${words}: HTTP ${res.status}`); continue; }
  const found = Object.values((await res.json()).query?.pages ?? {}).sort((a, b) => a.index - b.index).map(p => p.imageinfo[0])
    .filter(i => /^(cc0|public domain|cc by(-sa)? \d)/i.test(i.extmetadata.LicenseShortName?.value ?? '')).slice(0, 3);
  for (const [n, i] of found.entries()) {
    const id = `m${module}-${words.split(' ').pop().toLowerCase()}-${n + 1}`;
    const ext = i.thumburl.match(/\.(jpe?g|png|webp)(?=$|\?)/i)?.[1].toLowerCase();
    if (!ext || photos.some(p => p.id === id)) continue;
    const file = await fetch(i.thumburl, { headers });
    if (!file.ok) continue;
    const src = `images/${id}.${ext}`;
    writeFileSync(`public/${src}`, Buffer.from(await file.arrayBuffer()));
    photos.push({ id, ok: false, module, heading, src, width: i.thumbwidth, height: i.thumbheight, alt: caption, caption,
      credit: `${plain(i.extmetadata.Artist?.value) || 'Unknown author'}, ${i.extmetadata.LicenseShortName.value}, ${i.descriptionurl}` });
  }
  console.log(`${words}: ${found.length} candidate(s)`);
}
save();
writeFileSync('image-review.html', photos.filter(p => !p.ok).map(p => `<figure><img src="public/${p.src}" width="320"><figcaption>${p.id}: ${p.caption}<br>${p.credit}</figcaption></figure>`).join('\n'));
console.log('Open image-review.html, then approve the IDs you accept.');
