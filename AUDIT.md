# NetAcademy audit (1 January 2027)

## In place
- All 41 modules have at least three data-driven visuals (diagrams, flows, packet or box layouts), checked by `npm run check:visuals`.
- All 41 modules gained extra explanation, worked examples and five practice questions with hints and answers.
- 17 written labs, each with a topology diagram.
- Real screenshots (Linux commands, FRRouting and Wireshark) in 38 of 41 modules, made by `scripts/capture_lab.py`. None shows Cisco IOS.
- MIT licence for code; CC BY-SA 4.0 for original content.
- 49 unit tests, ESLint, a browser smoke test and `scripts/qa.py` (204 page loads at phone and desktop width, both themes; external fonts stubbed).

## Open, in priority order
1. **Accuracy:** new lessons and diagrams have not had an independent source review. No command has been verified on Cisco equipment.
2. **Labs:** none has been run in Packet Tracer and there are no `.pkt` files.
3. **Images:** modules 26, 27 and 33 have no real image; there are no hardware photos or Cisco screenshots, and many topics have diagrams only.
4. **Visual depth:** many visuals are labelled boxes. Image galleries are not built. Annotated screenshots, before/after tables and step-through flows exist. See [verification notes](docs/VERIFICATION.md).
5. **Testing:** no component tests. Light theme and desktop layouts are only partly checked.
6. **Deployment:** not verified after these changes.
