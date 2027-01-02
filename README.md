<div align="center">
  <img src="public/og.png" alt="NetAcademy — learn computer networking with 41 modules, quizzes, and terminal practice" width="900">

  <p><strong>A practical, self-paced path from networking fundamentals to design and troubleshooting.</strong></p>

  <p>
    <a href="https://bhaktabsharma.github.io/netacademy/"><strong>Open NetAcademy →</strong></a>
    ·
    <a href="#how-to-learn">How to learn</a>
    ·
    <a href="#features">Explore features</a>
  </p>
</div>

NetAcademy is a free-to-use, browser-based learning app for computer networking. It brings a structured **41-module curriculum**, short lessons and quizzes together with interactive tools for subnetting and troubleshooting. Start at the beginning or use the recommended prerequisites to jump into a topic you already know.

> **No account or setup is needed to learn online.** Your study progress and best quiz scores are saved in your browser. Export a JSON backup from the roadmap if you want to move or preserve your progress.

## Screenshots

**Roadmap**

<img src="docs/screenshots/roadmap.png" alt="NetAcademy roadmap" width="800">

**Lesson workspace**

<img src="docs/screenshots/lesson.png" alt="NetAcademy lesson workspace" width="800">

**Subnet tools**

<img src="docs/screenshots/subnet.png" alt="NetAcademy subnet tools" width="800">

**Network playground**

<img src="docs/screenshots/playground.png" alt="NetAcademy network playground" width="800">

**Cisco CLI emulator**

<img src="docs/screenshots/cisco-cli.png" alt="NetAcademy cisco cli emulator" width="800">

**Packet capture centre**

<img src="docs/screenshots/captures.png" alt="NetAcademy packet capture centre" width="800">

**Packet Tracer labs**

<img src="docs/screenshots/labs.png" alt="NetAcademy packet tracer labs" width="800">

**Practice exam**

<img src="docs/screenshots/exam.png" alt="NetAcademy practice exam" width="800">

**Terminal practice**

<img src="docs/screenshots/terminal.png" alt="NetAcademy terminal practice" width="800">

## How to learn

1. **Start with the roadmap.** Open [NetAcademy](https://bhaktabsharma.github.io/netacademy/) and choose **Continue module 1**, or pick a phase or topic that interests you.
2. **Follow the suggested prerequisites.** Each module points to earlier modules that can help; use the in-page section list to navigate its lesson.
3. **Check your understanding.** Take the module quiz, mark the module as studied, and use your best quiz score to spot topics to revisit.
4. **Practice the ideas.** Use the subnet calculator for IPv4/CIDR work and the terminal for commands, network checks, and troubleshooting scenarios.
5. **Review and repeat.** Try a new set in the practice exam, look up terms or use glossary flashcards, and search for a topic with `/` or `Ctrl+K` (`⌘K` on Mac).

## Features

- **A guided networking roadmap** with phase filters, module prerequisites, overall study progress, and per-phase progress.
- **Lessons and quizzes across all 41 modules.** Scores are retained as your best result; modules with a best score below 70% are surfaced for review.
- **Lesson visuals and practice** in every module: diagrams, packet layouts, and questions with hints and answers.
- **Seventeen written labs** with topology diagrams. They have not been run in Packet Tracer.
- **VLSM, summarisation and ACL tools, a Cisco CLI model, a network playground and synthetic packet captures.** See [simulator limits](docs/SIMULATORS.md).
- **IPv4 subnet calculator** with selectable prefixes, a network/host bit view, and copyable subnet results.
- **Simulated Linux and Windows terminal** with seven guided command missions and four troubleshooting tickets. It is an educational simulator, not a connection to a real shell or network.
- **Ten-question practice exams** drawn from across the curriculum, with a fresh randomized set when you start another exam.
- **Search and glossary** with searchable definitions and a flashcard view.
- **Local progress controls** to export or import your roadmap progress and quiz scores as JSON.
- **Light and dark themes** with a keyboard shortcut to open search.

## Curriculum

| Phase | Modules | Topics include |
|---|---:|---|
| Networking foundations | 10 | Network basics, IPv4/IPv6, subnetting, OSI/TCP-IP, devices, ARP, ICMP, and packet flow |
| Routing and switching | 13 | Static and dynamic routing, RIP, EIGRP, OSPF, DHCP, ACLs, VLANs, STP, and EtherChannel |
| Services and connectivity | 6 | DNS, NAT/PAT, wireless, WAN, TCP/UDP, and VPNs |
| Advanced engineering | 8 | Security architecture, monitoring, Wireshark, advanced IPv6, BGP, QoS, cloud, and automation |
| Networking for cybersecurity | 3 | Reconnaissance, defenses, forensics, DFIR, and SOC fundamentals |
| Design and capstone | 1 | Network design, troubleshooting, and capstone practice |

## Run locally

You need a recent version of Node.js and npm.

```bash
git clone https://github.com/bhaktabsharma/netacademy.git
cd netacademy
npm install
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173`). To run the checks and build the production bundle:

```bash
npm test
npm run check:visuals
npm run lint
npm run build
```

## Support

If NetAcademy is useful to you, you can support its development:

[![Sponsor on GitHub](https://img.shields.io/badge/Sponsor-GitHub%20Sponsors-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/bhaktabsharma)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://www.buymeacoffee.com/bhaktabsharma)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and the [current audit](AUDIT.md). The Cisco CLI and playground are training models, and the labs have not been run in Packet Tracer.

## Licence

Code: [MIT](LICENSE). Original content: [CC BY-SA 4.0](LICENSE-CONTENT.md).
