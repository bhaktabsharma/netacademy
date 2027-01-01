# NetAcademy audit (1 January 2027)

## In place
- All 41 modules have at least three data-driven visuals (diagrams, flows, packet or box layouts), checked by `npm run check:visuals`.
- All 41 modules gained extra explanation, worked examples and five practice questions with hints and answers.
- 17 written labs, each with a topology diagram.
- Four Wireshark screenshots from a real loopback capture (`public/captures/loopback-lab.pcap`).
- 49 unit tests, ESLint, a browser smoke test and `scripts/qa.py` (204 page loads at phone and desktop width, both themes; external fonts stubbed).

## Open, in priority order
1. **Licence:** there is no LICENSE file. Proposed, not applied: MIT for code, CC BY-SA 4.0 for original content.
2. **Accuracy:** new lessons and diagrams have not had an independent source review. No command has been verified on Cisco equipment.
3. **Labs:** none has been run in Packet Tracer and there are no `.pkt` files.
4. **Images:** no hardware photos or Cisco screenshots yet. `scripts/fetch-images.mjs` has not been run against Wikimedia Commons.
5. **Visual depth:** many visuals are labelled boxes. Image galleries are not built. Annotated screenshots, before/after tables and step-through flows exist. See [verification notes](docs/VERIFICATION.md).
6. **Testing:** no component tests. Light theme and desktop layouts are only partly checked.
7. **Deployment:** not verified after these changes.
