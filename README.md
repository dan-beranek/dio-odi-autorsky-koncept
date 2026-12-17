# DIO/ODI – autorský koncept Daniela Beránka

Veřejný, statický a plně dvojjazyčný web představující Digital Identity Optimization (DIO) a Ontology of Digital Identity (ODI), jejich společný mechanismus, tři realizační větve, publikační základ a možnosti partnerství.

---

## DIO/ODI — Reference infrastructure

The current archived Reference Model release is v0.9.0. It integrates the SKOS-first Reference Vocabulary v0.2.2, derived non-normative Application Mappings and the append-only Semantic Change Feed snapshot v0.1.1 (JSON Schema v0.2.0; 45 documented events through 9 November 2026). The live SCF is maintained independently and is now v0.1.4 with 50 events. SCF is a component of the Reference Model, not a separately DOI-identified work.

- **Current archived Reference Model v0.9.0:** https://doi.org/10.5281/zenodo.24085589
- **Reference Model source repository:** https://github.com/dan-beranek/dio-odi-reference-model/
- **Reference Vocabulary:** https://vocab.danielberanek.cz/dio-odi/
- **Semantic Change Feed:** https://vocab.danielberanek.cz/semantic-change-feed/
- **SCF event registry (JSON):** https://vocab.danielberanek.cz/semantic-change-feed/events.json
- **SCF JSON Schema:** https://vocab.danielberanek.cz/semantic-change-feed/schema.json

---

## Identita hlavní stránky

Česká a anglická hlavní stránka používají samostatně formulované H1 podle svého jazyka a kontextu. Správa těchto nadpisů se řídí společným [DIO/ODI doporučením pro identitu hlavních stránek a H1](https://github.com/dan-beranek/dio-odi-reference-model/blob/main/docs/project-landing-page-identity-and-h1-guidance.md). Nejde o povinnost doslovně kopírovat název entity ani o šablonu pro H1 všech podstránek.

## Veřejný web

Po aktivaci GitHub Pages bude web dostupný na:

<https://concept.danielberanek.cz/>

## Obsah

- `index.html` – hlavní rozcestník DIO/ODI
- `dio-viditelnost/` – DIO pro firmy, osoby a projekty
- `dio-ai-data/` – DIO pro AI a entitní data
- `odi/` – ODI jako teoretická, výzkumná a IP vrstva
- `partnerstvi/` – formy spolupráce a pilotů
- `dukazy/` – vývojová linie, publikace, aplikační architektury a další kroky
- `autor/` – Daniel Beránek, geneze konceptu a autorská vrstva
- `en/` – anglický rozcestník a šest anglických protějšků českých podstránek
- `assets/dio-odi-social-v1.png` – univerzální social-preview obrázek 1200 × 630 px
- `llms.txt` a `llms-full.txt` – stručný a rozšířený kontext pro AI systémy
- `robots.txt`, `sitemap.xml` a `humans.txt` – strojově čitelné doprovodné soubory
- `scripts/build-site.mjs` – reprodukovatelná lokalizace, metadata a společné rozhraní
- `scripts/validate-site.mjs` – kontrola všech 14 stránek, metadat, sitemap a sociálního obrázku

## Primární zdroje

1. [Manifest of Digital Identity Optimization (DIO) and Ontology of Digital Identity (ODI): Canonical Multilingual Edition (Version 1.0.0; Version DOI)](https://doi.org/10.5281/zenodo.21610934) — Concept DOI (all versions): https://doi.org/10.5281/zenodo.21610933
2. [Digital Identity Optimization (DIO): A Conceptual Framework for Entity-Based Visibility in the Age of AI-Mediated Search](https://doi.org/10.2139/ssrn.7247578)
3. [The Crisis of Entity Resolution in Heterogeneous AI Environments: Data, Financial, and Semantic Dimensions](https://doi.org/10.2139/ssrn.7396398)
4. [Minimum Viable Digital Identity Optimization (DIO)](https://doi.org/10.2139/ssrn.7582778)
5. [From Entity Resolution Anomalies to Reconstruction Failure Modes: A Taxonomic Note Following Minimum Viable Digital Identity Optimization (DIO)](https://doi.org/10.5281/zenodo.23269323) (SSRN version: https://doi.org/10.2139/ssrn.7590979)
6. [DIO/ODI Reference Model v0.9.0](https://doi.org/10.5281/zenodo.24085589)
7. [DIO/ODI Reference Vocabulary v0.2.1](https://vocab.danielberanek.cz/dio-odi/)
8. [Semantic Change Feed](https://vocab.danielberanek.cz/semantic-change-feed/)
9. [DIO/ODI Application Mappings](https://vocab.danielberanek.cz/mappings/)
10. [Constraining the Commit Boundary: A DIO/ODI-Informed Authorization Guardrail for Agentic Entity Resolution](https://arxiv.org/abs/2610.37407)
11. [DIO/ODI MCP v0.1.5 — read-only Model Context Protocol server](https://doi.org/10.5281/zenodo.24883911) (previous v0.1.1: https://doi.org/10.5281/zenodo.24123229; Concept DOI: https://doi.org/10.5281/zenodo.24123228)\n12. [Živý český manifest a changelog](https://danielberanek.cz/manifest-dio/)

## Publikovaný Agentic ER produkt

Agentic Entity Resolution Guardrail Planner je publikovaný design-time Agent Skill pro přípravu přezkoumatelného engineering plánu identity-changing operací. Neprovádí produkční mutace ani je neautorizuje.

[Otevřít Agentic Entity Resolution Guardrail Planner na Agensi](https://www.agensi.io/r/DANIELBERANEK?to=/skills/agentic-entity-resolution-guardrail-planner)

## Lokální spuštění

Web nemá externí závislosti. Po obsahové úpravě lze z kořene repozitáře znovu vygenerovat statické HTML a spustit kontrolu:

```bash
node scripts/build-site.mjs
node scripts/validate-site.mjs
```

Pro lokální náhled spusťte z nadřazené složky například:

```bash
python3 -m http.server 8000
```

Poté otevřete:

<http://localhost:8000/>

## Publikování

Workflow `.github/workflows/pages.yml` automaticky nasadí obsah na GitHub Pages při každém pushi do větve `main`. V nastavení repozitáře je potřeba jednorázově vybrat **Settings → Pages → Source → GitHub Actions**.

## Důkazní stav

Repozitář dokumentuje vývoj DIO/ODI od manifestu a konceptuálních prací přes MVDIO a taxonomii Reconstruction Failure Modes k aktuální referenční infrastruktuře: Reference Vocabulary v0.2.2, archivní Reference Model v0.9.0 a integrovaný Semantic Change Feed. Samostatná read-only distribuce DIO/ODI MCP v0.1.5 (DOI: https://doi.org/10.5281/zenodo.24883911; předchozí archivní v0.1.1: https://doi.org/10.5281/zenodo.24123229; Concept DOI: https://doi.org/10.5281/zenodo.24123228) zpřístupňuje referenční snapshot a vybraná mapování přes Model Context Protocol. Odvozená Application Mappings propojují referenční vrstvu s externími technickými doménami. Paper na arXiv představuje jeden konkrétní návrh technické aplikace pro Agentic ER; implementace, piloty a další aplikační směry zůstávají otevřené.

## Autorství a práva

© 2026 Daniel Beránek. DIO/ODI, jeho základní terminologie a autorské IP zůstávají Danielu Beránkovi, pokud konkrétní dohoda neurčí jinak. Podrobnosti uvádí `NOTICE.txt`.
