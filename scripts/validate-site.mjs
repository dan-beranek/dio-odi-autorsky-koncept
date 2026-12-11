import { access, readFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { exposedAttributeTranslations, translations } from "./translations.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const siteUrl = "https://concept.danielberanek.cz/";
const projectPath = "/";
const imageUrl = `${siteUrl}assets/social/dio-odi-symbol-og.png`;
const robots = "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
const citations = [
  "https://doi.org/10.5281/zenodo.21610934", // Version DOI (v1.0.0)
  "https://doi.org/10.5281/zenodo.21610933", // Concept DOI (all versions)
  "https://doi.org/10.2139/ssrn.7247578",
  "https://doi.org/10.2139/ssrn.7396398",
  "https://doi.org/10.2139/ssrn.7582778",
  "https://doi.org/10.5281/zenodo.23269323",
  "https://doi.org/10.5281/zenodo.24085589",
  "https://vocab.danielberanek.cz/semantic-change-feed/",
  "https://arxiv.org/abs/2610.37407",
  "https://doi.org/10.5281/zenodo.24123229",
  "https://doi.org/10.5281/zenodo.24123228",
];
const imageAlt = {
  cs: "Výrazný síťový symbol DIO/ODI se šesti uzly na tmavém pozadí",
  en: "The DIO/ODI six-node network symbol on a dark background.",
};

const artifactMetadata = JSON.parse(await readFile(join(root, "metadata/artifact-metadata.json"), "utf8"));
const entityRegistryLock = JSON.parse(await readFile(join(root, "metadata/entity-registry.lock.json"), "utf8"));
const entityRegistry = JSON.parse(await readFile(join(root, entityRegistryLock.snapshot_path), "utf8"));
if (entityRegistry.status !== "canonical-approved" || entityRegistry.registry_version !== entityRegistryLock.registry_version) {
  throw new Error("Pinned Entity Registry is missing or inconsistent.");
}
const personIdentity = entityRegistry.entities.find((entity) => entity.key === "person-daniel-beranek");
const frameworkIdentity = entityRegistry.entities.find((entity) => entity.key === "framework-dio-odi-author-led");
const frameworkStableId = "https://dan-beranek.github.io/dio-odi-autorsky-koncept/#framework";
if (!personIdentity || !frameworkIdentity || frameworkIdentity.url !== siteUrl || frameworkIdentity["@id"] !== frameworkStableId) {
  throw new Error("Required author/framework identities are missing, or the canonical URL/stable @id is inconsistent.");
}
const keywordManifest = JSON.parse(await readFile(join(root, artifactMetadata.site.metadata_output), "utf8"));
const resolvedRegistryText = await readFile(join(root, keywordManifest.keyword_registry.resolved_snapshot_path), "utf8");
const resolvedKeywordRegistry = JSON.parse(resolvedRegistryText);
const pageArtifactsByKey = new Map((keywordManifest.artifacts ?? []).map((artifact) => [artifact.page_key, artifact]));
const keywordRegistrySha256 = createHash("sha256").update(resolvedRegistryText).digest("hex");

const pairs = [
  {
    key: "home",
    cs: ["index.html", "", "DIO/ODI: autorský koncept – AI visibility a entity resolution", "DIO/ODI pomáhá digitálním systémům správně poznat, spojit a popsat firmy, lidi, produkty a projekty. Otevřeno pilotům, společnému vývoji a strategickému kapitálu.", "DIO/ODI: IP pro AI visibility a entity resolution", "DIO/ODI pomáhá digitálním systémům správně poznat, spojit a popsat firmy, lidi, produkty a projekty. Pro piloty, partnerství a strategický kapitál."],
    en: ["en/index.html", "en/", "DIO/ODI: Author-Led IP – AI Visibility & Entity Resolution", "DIO/ODI is author-led IP for AI visibility, entity resolution and knowledge infrastructure—open to pilots, co-development and strategic capital.", "DIO/ODI: IP for AI Visibility & Entity Resolution", "Three connected value tracks: market visibility, entity data and the ontology of digital identity—open to pilots, partnerships and strategic capital."],
  },
  {
    key: "visibility",
    cs: ["dio-viditelnost/index.html", "dio-viditelnost/", "AI visibility: optimalizace digitální identity | DIO", "DIO řídí, jak jsou firmy, lidé a projekty rozpoznávány napříč webem, vyhledávači a AI – od analýzy výchozího stavu po měřitelnou intervenci.", "DIO pro AI visibility: řídit, jak systémy rozpoznají entitu", "Od analýzy výchozího stavu přes diagnostiku k měřitelné intervenci napříč webem, vyhledávači a AI."],
    en: ["en/ai-visibility/index.html", "en/ai-visibility/", "AI Visibility & Digital Identity Optimization | DIO", "DIO shapes how companies, people and projects are recognized across the web, search and AI—from an identity baseline to a measurable intervention.", "DIO for AI Visibility: Shape How Systems Recognize an Entity", "From identity baseline and diagnosis to measurable intervention across the web, search and AI."],
  },
  {
    key: "entity",
    cs: ["dio-ai-data/index.html", "dio-ai-data/", "Entity resolution a znalostní grafy pro AI | DIO", "DIO pro entity resolution, znalostní grafy, RAG a diagnostiku rekonstrukce entit. Jeden z možných směrů aplikace vede k Agentic ER.", "DIO pro entity resolution a znalostní grafy", "Diagnostická taxonomie, aplikační mapování a návrh sémantického jističe pro Agentic ER jako jedna z možných cest."],
    en: ["en/entity-resolution/index.html", "en/entity-resolution/", "Entity Resolution & Knowledge Graphs for AI | DIO", "DIO for entity resolution, knowledge graphs, RAG and entity-reconstruction diagnosis. One possible application direction is Agentic ER.", "DIO for Entity Resolution & Knowledge Graphs", "A diagnostic taxonomy, application mappings and a proposed semantic guardrail for Agentic ER as one possible path."],
  },
  {
    key: "odi",
    cs: ["odi/index.html", "odi/", "Ontology of Digital Identity a znalostní infrastruktura | ODI", "ODI propojuje kanonický Reference Vocabulary a Reference Model s odvozenými aplikačními mapováními a integrovaným Semantic Change Feed pro další využití v AI a znalostních systémech.", "ODI: ontologie digitální identity", "Teoretická, terminologická a IP vrstva pro ontologie, znalostní grafy, výzkum AI a standardizaci."],
    en: ["en/ontology-of-digital-identity/index.html", "en/ontology-of-digital-identity/", "Ontology of Digital Identity & Knowledge Infrastructure | ODI", "ODI connects the canonical Reference Vocabulary and Reference Model with derived application mappings and an integrated Semantic Change Feed for AI and knowledge systems.", "ODI: An Ontology of Digital Identity", "A theoretical, terminological and IP layer for ontologies, knowledge graphs, AI research and standards."],
  },
  {
    key: "partnerships",
    cs: ["partnerstvi/index.html", "partnerstvi/", "Investiční teze, partnerství a licence | DIO/ODI", "Piloty, licence, společný vývoj a investiční vstup do DIO/ODI: AI visibility, entity resolution a znalostní infrastruktura.", "DIO/ODI hledá piloty, partnery a strategický kapitál", "Vyberte konkrétní vstup: pilot, společný vývoj, výzkumné partnerství, licence nebo investice."],
    en: ["en/partnerships/index.html", "en/partnerships/", "Investment Thesis, Partnerships & Licensing | DIO/ODI", "Pilots, licensing, co-development and investment paths across DIO/ODI: AI visibility, entity resolution and knowledge infrastructure.", "DIO/ODI Is Open to Pilots, Partners & Strategic Capital", "Choose a concrete path: pilot, co-development, research partnership, licensing or investment."],
  },
  {
    key: "evidence",
    cs: ["dukazy/index.html", "dukazy/", "DIO/ODI: od teorie k aplikacím | Vývoj a důkazy", "Od ontologického základu DIO/ODI k referenční architektuře a návrhům konkrétních aplikací včetně sémantického jističe pro Agentic ER.", "DIO/ODI: od teorie k aplikacím", "Ontologický a diagnostický základ, strojově čitelný model a návrh sémantického jističe pro Agentic ER."],
    en: ["en/evidence/index.html", "en/evidence/", "DIO/ODI: From Theory to Applications | Development & Evidence", "From the DIO/ODI ontological foundation to a reference architecture and concrete application designs, including a semantic guardrail for Agentic ER.", "DIO/ODI: From Theory to Applications", "An ontological and diagnostic foundation, a machine-readable model and a proposed semantic guardrail for Agentic ER."],
  },
  {
    key: "author",
    cs: ["autor/index.html", "autor/", "Daniel Beránek – autor DIO a ODI", "Daniel Beránek je autorem Digital Identity Optimization a Ontology of Digital Identity. Geneze obou konceptů, odborné zázemí a autorská IP.", "Daniel Beránek, autor konceptů DIO a ODI", "Geneze Digital Identity Optimization a Ontology of Digital Identity, odborné zázemí a autorská IP vrstva."],
    en: ["en/author/index.html", "en/author/", "Daniel Beránek – Author of DIO and ODI", "Daniel Beránek is the author of Digital Identity Optimization and Ontology of Digital Identity. Explore the concepts’ origins, expertise and IP layer.", "Daniel Beránek, Author of DIO and ODI", "The origins of Digital Identity Optimization and Ontology of Digital Identity, the author’s background and the IP layer."],
  },
];

const failures = [];
const descriptions = new Set();

function fail(scope, message) {
  failures.push(`${scope}: ${message}`);
}

function decode(value = "") {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

const exposedTextAttributes = new Set([
  "alt",
  "aria-description",
  "aria-label",
  "aria-placeholder",
  "aria-roledescription",
  "aria-valuetext",
  "placeholder",
  "title",
]);
const czechDiacritics = /[áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/u;
const czechInterface = /\b(?:Autor|Autorské|Další|Důkazy|Hlavní|Kontakt|Kontaktovat|Mobilní|Navrhnout|Otevřít|Partnerství|Přejít|Přineste|Připraveno|Projekt|Prozkoumat|Prověřit|Volba|Větve|Vyberte)\b/iu;

function normalizeFragment(value) {
  return decode(value).replace(/\s+/gu, " ").trim();
}

function withoutAllowedNames(value) {
  return value
    .replaceAll("Daniel Beránek", "Daniel Beranek")
    .replaceAll("Beránek", "Beranek");
}

function findTagEnd(markup, start) {
  let quote = "";
  for (let index = start + 1; index < markup.length; index += 1) {
    const character = markup[index];
    if (quote) {
      if (character === quote) quote = "";
    } else if (character === '"' || character === "'") {
      quote = character;
    } else if (character === ">") {
      return index;
    }
  }
  return -1;
}

function localizedContent(html) {
  const body = html.match(/<body\b[\s\S]*?<\/body>/iu)?.[0] ?? "";
  const textNodes = [];
  const exposedAttributes = [];
  let cursor = 0;
  let rawTextElement = "";

  while (cursor < body.length) {
    if (rawTextElement) {
      const closing = new RegExp(`</${rawTextElement}\\s*>`, "iu").exec(body.slice(cursor));
      if (!closing) break;
      cursor += closing.index + closing[0].length;
      rawTextElement = "";
      continue;
    }

    if (body[cursor] !== "<") {
      const nextTag = body.indexOf("<", cursor);
      const end = nextTag === -1 ? body.length : nextTag;
      if (!rawTextElement) {
        const fragment = decode(body.slice(cursor, end)).trim();
        if (fragment) textNodes.push(fragment);
      }
      cursor = end;
      continue;
    }

    const tagEnd = findTagEnd(body, cursor);
    if (tagEnd === -1) break;
    const tag = body.slice(cursor, tagEnd + 1);
    for (const match of tag.matchAll(/\b([:\w-]+)\s*=\s*(["'])([\s\S]*?)\2/gu)) {
      const name = match[1].toLowerCase();
      if (!exposedTextAttributes.has(name)) continue;
      const fragment = decode(match[3]).trim();
      if (fragment) exposedAttributes.push({ name, fragment });
    }

    const tagName = tag.match(/^<\/?\s*([\w:-]+)/u)?.[1]?.toLowerCase();
    if (tagName === "script" || tagName === "style") {
      if (/^<\//u.test(tag)) rawTextElement = "";
      else if (!/\/\s*>$/u.test(tag)) rawTextElement = tagName;
    }
    cursor = tagEnd + 1;
  }

  return { exposedAttributes, textNodes };
}

function translationLookup(...records) {
  const lookup = new Map();
  for (const record of records) {
    for (const [source, target] of Object.entries(record)) {
      lookup.set(normalizeFragment(source), normalizeFragment(target));
    }
  }
  return lookup;
}

function validateEnglishLocalization(scope, html, key) {
  const pageTranslations = translations[key] ?? {};
  const textLookup = translationLookup(pageTranslations);
  const attributeLookup = translationLookup(pageTranslations, exposedAttributeTranslations);
  const { exposedAttributes, textNodes } = localizedContent(html);

  for (const fragment of textNodes) {
    const normalized = normalizeFragment(fragment);
    const expected = textLookup.get(normalized);
    const inspectable = withoutAllowedNames(fragment);
    if (expected !== undefined && expected !== normalized) {
      fail(scope, `untranslated Czech text node: ${JSON.stringify(fragment)}`);
    } else if (czechDiacritics.test(inspectable)) {
      fail(scope, `visible text contains Czech diacritics: ${JSON.stringify(fragment)}`);
    } else if (czechInterface.test(inspectable)) {
      fail(scope, `visible text contains Czech navigation/interface wording: ${JSON.stringify(fragment)}`);
    }
  }

  for (const { name, fragment } of exposedAttributes) {
    const normalized = normalizeFragment(fragment);
    const expected = attributeLookup.get(normalized);
    const inspectable = withoutAllowedNames(fragment);
    if (expected !== undefined && expected !== normalized) {
      fail(scope, `untranslated exposed attribute ${name}: ${JSON.stringify(fragment)}`);
    } else if (czechDiacritics.test(inspectable)) {
      fail(scope, `exposed attribute ${name} contains Czech diacritics: ${JSON.stringify(fragment)}`);
    } else if (czechInterface.test(inspectable)) {
      fail(scope, `exposed attribute ${name} contains Czech navigation/interface wording: ${JSON.stringify(fragment)}`);
    }
  }
}

function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([:\w-]+)=(?:"([^"]*)"|'([^']*)')/g)].map((match) => [match[1], decode(match[2] ?? match[3] ?? "")]));
}

function metas(html) {
  return [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => attrs(match[0]));
}

function links(html) {
  return [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => attrs(match[0]));
}

function one(values, scope, label) {
  if (values.length !== 1) {
    fail(scope, `${label} must occur exactly once (found ${values.length})`);
    return undefined;
  }
  return values[0];
}

function expect(scope, actual, expected, label) {
  if (actual !== expected) fail(scope, `${label} mismatch\n  expected: ${expected}\n  actual:   ${actual}`);
}

const publicFiles = new Map();
for (const pair of pairs) {
  const csUrl = `${siteUrl}${pair.cs[1]}`;
  const enUrl = `${siteUrl}${pair.en[1]}`;
  for (const lang of ["cs", "en"]) {
    const [file, path, title, description, socialTitle, socialDescription] = pair[lang];
    const scope = `/${path}`;
    const fullPath = join(root, file);
    const html = await readFile(fullPath, "utf8");
    const sectionBands = [...html.matchAll(/<section\b([^>]*)>/giu)]
      .map((match) => {
        const className = match[1].match(/\bclass="([^"]*)"/u)?.[1] ?? "";
        if (!className.split(/\s+/u).includes("section")) return null;
        if (className.split(/\s+/u).includes("section-blue")) return null;
        if (className.split(/\s+/u).includes("section-dark")) return "dark";
        return "light";
      })
      .filter(Boolean);
    for (let index = 1; index < sectionBands.length; index += 1) {
      if (sectionBands[index] === sectionBands[index - 1]) {
        fail(`/${path}`, `adjacent content sections share the "${sectionBands[index]}" background`);
      }
    }
    const url = `${siteUrl}${path}`;
    publicFiles.set(`${projectPath}${path}`, fullPath);

    expect(scope, html.match(/<html\s+lang="([^"]+)"/)?.[1], lang, "html lang");
    const titleTags = [...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)].map((match) => decode(match[1].trim()));
    expect(scope, one(titleTags, scope, "title"), title, "title");

    const meta = metas(html);
    const pageArtifact = pageArtifactsByKey.get(pair.key);
    if (!pageArtifact) fail(scope, "missing resolved keyword artifact profile");
    const expectedKeywords = pageArtifact?.keywords ?? [];
    expect(scope, one(meta.filter((item) => item.name === "keywords").map((item) => item.content), scope, "meta keywords"), expectedKeywords.join(", "), "meta keywords");
    expect(scope, one(meta.filter((item) => item.name === "dio-odi:keyword-profile").map((item) => item.content), scope, "keyword profile meta"), pageArtifact?.keyword_profile_id, "keyword profile ID");
    expect(scope, one(meta.filter((item) => item.name === "dio-odi:keyword-registry-version").map((item) => item.content), scope, "keyword registry version meta"), keywordManifest.keyword_registry.registry_version, "keyword registry version");
    const descriptionValues = meta.filter((item) => item.name === "description").map((item) => item.content);
    const actualDescription = one(descriptionValues, scope, "meta description");
    expect(scope, actualDescription, description, "description");
    if (descriptions.has(actualDescription)) fail(scope, "description is not unique");
    descriptions.add(actualDescription);
    if (meta.some((item) => item.name === "title")) fail(scope, "redundant meta name=title found");
    expect(scope, one(meta.filter((item) => item.name === "robots").map((item) => item.content), scope, "robots meta"), robots, "robots meta");

    const link = links(html);
    expect(scope, one(link.filter((item) => item.rel === "canonical").map((item) => item.href), scope, "canonical"), url, "canonical");
    const alternates = Object.fromEntries(link.filter((item) => item.rel === "alternate" && item.hreflang).map((item) => [item.hreflang, item.href]));
    expect(scope, Object.keys(alternates).length, 3, "hreflang count");
    expect(scope, alternates["cs-CZ"], csUrl, "cs-CZ hreflang");
    expect(scope, alternates.en, enUrl, "en hreflang");
    expect(scope, alternates["x-default"], csUrl, "x-default hreflang");
    expect(scope, one(link.filter((item) => item.rel === "ard").map((item) => item.href), scope, "ARD link"), "https://vocab.danielberanek.cz/.well-known/ard.json", "ARD manifest link");

    const byProperty = Object.fromEntries(meta.filter((item) => item.property).map((item) => [item.property, item.content]));
    const byName = Object.fromEntries(meta.filter((item) => item.name).map((item) => [item.name, item.content]));
    expect(scope, byProperty["og:type"], "website", "og:type");
    expect(scope, byProperty["og:site_name"], "DIO/ODI", "og:site_name");
    expect(scope, byProperty["og:title"], socialTitle, "og:title");
    expect(scope, byProperty["og:description"], socialDescription, "og:description");
    expect(scope, byProperty["og:url"], url, "og:url");
    expect(scope, byProperty["og:image"], imageUrl, "og:image");
    expect(scope, byProperty["og:image:width"], "1200", "og:image:width");
    expect(scope, byProperty["og:image:height"], "630", "og:image:height");
    expect(scope, byProperty["og:image:type"], "image/png", "og:image:type");
    expect(scope, byProperty["og:image:alt"], imageAlt[lang], "og:image:alt");
    expect(scope, byProperty["og:locale"], lang === "cs" ? "cs_CZ" : "en_US", "og:locale");
    expect(scope, byProperty["og:locale:alternate"], lang === "cs" ? "en_US" : "cs_CZ", "og:locale:alternate");
    expect(scope, byName["twitter:card"], "summary_large_image", "twitter:card");
    expect(scope, byName["twitter:title"], socialTitle, "twitter:title");
    expect(scope, byName["twitter:description"], socialDescription, "twitter:description");
    expect(scope, byName["twitter:image"], imageUrl, "twitter:image");
    expect(scope, byName["twitter:image:alt"], imageAlt[lang], "twitter:image:alt");

    const jsonScripts = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
    const json = one(jsonScripts, scope, "JSON-LD block");
    if (json) {
      try {
        const data = JSON.parse(json);
        const graph = data["@graph"];
        if (!Array.isArray(graph)) throw new Error("Expected a JSON-LD @graph");
        const nodes = graph.filter((node) => node && node["@id"]);
        if (nodes.length !== graph.length) throw new Error("Every JSON-LD graph node must have an @id");
        const byId = new Map(nodes.map((node) => [node["@id"], node]));
        if (byId.size !== nodes.length) throw new Error("Duplicate JSON-LD @id");
        const pageNode = byId.get(url + "#webpage");
        const website = byId.get(siteUrl + "#website");
        const person = byId.get("https://danielberanek.cz/#person");
        expect(scope, pageNode?.url, url, "JSON-LD page url");
        expect(scope, pageNode?.name, title, "JSON-LD page name");
        expect(scope, pageNode?.inLanguage, lang === "cs" ? "cs-CZ" : "en", "JSON-LD page inLanguage");
        expect(scope, JSON.stringify(pageNode?.keywords), JSON.stringify(expectedKeywords), "JSON-LD page keywords");
        expect(scope, person?.["@type"], "Person", "JSON-LD author type");
        expect(scope, person?.name, personIdentity.name, "JSON-LD author name from Entity Registry");
        expect(scope, person?.url, personIdentity.url, "JSON-LD canonical author URL from Entity Registry");

        expect(scope, pageNode?.isPartOf?.["@id"], website?.["@id"], "JSON-LD page → WebSite");
        const pageCitations = (pageNode?.citation ?? []).map((item) => item["@id"]);
        expect(scope, JSON.stringify(pageCitations), JSON.stringify(citations), "JSON-LD citations");
        if (pair.key === "author") {
          expect(scope, pageNode?.["@type"], "ProfilePage", "JSON-LD author page type");
          expect(scope, pageNode?.mainEntity?.["@id"], person?.["@id"], "JSON-LD ProfilePage mainEntity");
        } else if (pair.key === "home") {
          expect(scope, pageNode?.mainEntity?.["@id"], frameworkIdentity["@id"], "JSON-LD homepage mainEntity");
          const framework = byId.get(frameworkIdentity["@id"]);
          expect(scope, framework?.url, siteUrl, "JSON-LD framework canonical landing URL");
          expect(scope, framework?.mainEntityOfPage?.["@id"], pageNode?.["@id"], "JSON-LD framework mainEntityOfPage");
        }
        if (JSON.stringify(data).includes('"Organization"')) fail(scope, "DIO/ODI must not be represented as an Organization");
      } catch (error) {
        fail(scope, `invalid JSON-LD: ${error.message}`);
      }
    }

    const switchBlock = html.match(/<nav class="language-switch"[\s\S]*?<\/nav>/)?.[0] ?? "";
    if (!switchBlock.includes(`href="${projectPath}${lang === "cs" ? pair.en[1] : pair.cs[1]}"`)) fail(scope, "language switch does not point to the direct counterpart");
    if (!switchBlock.includes("CZ") || !switchBlock.includes("EN")) fail(scope, "language switch must show CZ and EN");

    if (lang === "en") {
      validateEnglishLocalization(scope, html, pair.key);
    }
  }
}

for (const [publicPath, sourceFile] of publicFiles) {
  const html = await readFile(sourceFile, "utf8");
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1].split("#")[0]).filter((href) => href.startsWith(projectPath));
  for (const href of hrefs) {
    if (href === projectPath) continue;
    const relative = href.slice(projectPath.length);
    let target = join(root, relative);
    if (relative.endsWith("/")) target = join(target, "index.html");
    try {
      await access(target, constants.R_OK);
    } catch {
      fail(publicPath, `broken internal target: ${href}`);
    }
  }
}

const requiredExternalLinks = new Map([
  ["/dio-ai-data/", [
    "https://vocab.danielberanek.cz/mappings/rag-pipeline/",
    "https://vocab.danielberanek.cz/mappings/hem-dio/",
    "https://vocab.danielberanek.cz/mappings/commit-boundary-policy/",
    "https://arxiv.org/abs/2610.37407",
  ]],
  ["/en/entity-resolution/", [
    "https://vocab.danielberanek.cz/mappings/rag-pipeline/",
    "https://vocab.danielberanek.cz/mappings/hem-dio/",
    "https://vocab.danielberanek.cz/mappings/commit-boundary-policy/",
    "https://arxiv.org/abs/2610.37407",
  ]],
  ["/odi/", ["https://vocab.danielberanek.cz/mappings/", "https://vocab.danielberanek.cz/mappings/commit-boundary-policy/", "https://arxiv.org/abs/2610.37407", "https://doi.org/10.5281/zenodo.24085589", "https://vocab.danielberanek.cz/semantic-change-feed/", "https://vocab.danielberanek.cz/semantic-change-feed/schema.json"]],
  ["/en/ontology-of-digital-identity/", ["https://vocab.danielberanek.cz/mappings/", "https://vocab.danielberanek.cz/mappings/commit-boundary-policy/", "https://arxiv.org/abs/2610.37407", "https://doi.org/10.5281/zenodo.24085589", "https://vocab.danielberanek.cz/semantic-change-feed/", "https://vocab.danielberanek.cz/semantic-change-feed/schema.json"]],
  ["/dukazy/", ["https://vocab.danielberanek.cz/mappings/", "https://vocab.danielberanek.cz/mappings/commit-boundary-policy/", "https://arxiv.org/abs/2610.37407", "https://doi.org/10.5281/zenodo.24085589",  "https://mcp.danielberanek.cz/mcp", "https://github.com/dan-beranek/dio-odi-mcp", "https://doi.org/10.5281/zenodo.24123229", "https://doi.org/10.5281/zenodo.24123228", "https://vocab.danielberanek.cz/semantic-change-feed/"]],
  ["/en/evidence/", ["https://vocab.danielberanek.cz/mappings/", "https://vocab.danielberanek.cz/mappings/commit-boundary-policy/", "https://arxiv.org/abs/2610.37407", "https://doi.org/10.5281/zenodo.24085589",  "https://mcp.danielberanek.cz/mcp", "https://github.com/dan-beranek/dio-odi-mcp", "https://doi.org/10.5281/zenodo.24123229", "https://doi.org/10.5281/zenodo.24123228", "https://vocab.danielberanek.cz/semantic-change-feed/"]],
]);

for (const [path, requiredLinks] of requiredExternalLinks) {
  const fullPath = publicFiles.get(`${projectPath}${path.slice(1)}`);
  const html = await readFile(fullPath, "utf8");
  for (const href of requiredLinks) {
    if (!html.includes(`href="${href}"`)) fail(path, `missing required external link: ${href}`);
  }
}

const expectedUrls = pairs.flatMap((pair) => [pair.cs, pair.en]).map((entry) => `${siteUrl}${entry[1]}`);
if (keywordManifest.schema_version !== "1.1.0") fail("keyword manifest", "unsupported schema version");
if (keywordManifest.entity_registry?.version !== entityRegistry.registry_version || keywordManifest.entity_registry?.commit !== entityRegistryLock.registry_commit) fail("keyword manifest", "Entity Registry provenance is missing or inconsistent with the pinned snapshot");
if (keywordManifest.keyword_registry.status !== "canonical-approved") fail("keyword manifest", "keyword registry is not canonical-approved");
expect("keyword manifest", keywordManifest.keyword_registry.registry_version, resolvedKeywordRegistry.registry_version, "registry version");
expect("keyword manifest", keywordManifest.keyword_registry.sha256, keywordRegistrySha256, "registry SHA-256");
if (keywordManifest.artifacts?.length !== pairs.length) fail("keyword manifest", `expected ${pairs.length} logical page profiles`);
if (pageArtifactsByKey.size !== pairs.length) fail("keyword manifest", "logical page profile keys are not unique or complete");

const canonicalChunkOrder = resolvedKeywordRegistry.export_policy?.chunk_order ?? [];
const canonicalChunks = resolvedKeywordRegistry.chunks ?? {};
for (const pair of pairs) {
  const artifact = pageArtifactsByKey.get(pair.key);
  const configuredArtifact = artifactMetadata.artifacts.find((item) => item.page_key === pair.key);
  if (!artifact || !configuredArtifact) {
    fail("keyword manifest", `missing profile mapping for ${pair.key}`);
    continue;
  }
  expect(pair.key, artifact.id, configuredArtifact.id, "artifact ID");
  expect(pair.key, artifact.keyword_profile_id, configuredArtifact.keyword_profile_id, "profile ID");
  expect(pair.key, JSON.stringify(artifact.urls), JSON.stringify(configuredArtifact.urls), "localized URLs");
  const profile = resolvedKeywordRegistry.surface_profiles?.[artifact.keyword_profile_id];
  if (!profile || profile.status !== "canonical-approved") {
    fail(pair.key, "referenced canonical surface profile is missing or unapproved");
    continue;
  }
  if (profile.surface?.repository !== "dan-beranek/dio-odi-autorsky-koncept" || profile.surface?.page_key !== pair.key) {
    fail(pair.key, "canonical surface identity does not match the page");
  }
  const calculated = [];
  const chunks = {};
  const seen = new Set();
  for (const chunkName of canonicalChunkOrder) {
    const sourceTerms = canonicalChunks[chunkName]?.terms ?? [];
    const selection = profile.chunks?.[chunkName];
    let selected;
    if (selection === "all") selected = sourceTerms;
    else if (selection === "none") selected = [];
    else if (Array.isArray(selection)) selected = selection;
    else {
      fail(pair.key, `invalid canonical selector for ${chunkName}`);
      selected = [];
    }
    chunks[chunkName] = selected;
    for (const term of selected) {
      const folded = term.toLowerCase();
      if (!seen.has(folded)) { seen.add(folded); calculated.push(term); }
    }
  }
  expect(pair.key, JSON.stringify(artifact.keywords), JSON.stringify(calculated), "resolved canonical keywords");
  expect(pair.key, JSON.stringify(artifact.keyword_chunks), JSON.stringify(chunks), "resolved keyword chunks");
  const c0 = new Set(canonicalChunks.C0_identity_invariant?.terms ?? []);
  const requiredRationales = new Set(calculated.filter((term) => !c0.has(term)));
  const rationales = artifact.keyword_rationales ?? {};
  if (Object.keys(rationales).length !== requiredRationales.size
    || [...requiredRationales].some((term) => !rationales[term]?.trim())
    || Object.keys(rationales).some((term) => !requiredRationales.has(term))) {
    fail(pair.key, "rationale coverage differs from the resolved non-C0 keyword set");
  }
}
const sitemap = await readFile(join(root, "sitemap.xml"), "utf8");
const sitemapLocs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
expect("sitemap.xml", sitemapLocs.length, 14, "canonical URL count");
expect("sitemap.xml", new Set(sitemapLocs).size, 14, "unique canonical URL count");
for (const url of expectedUrls) if (!sitemapLocs.includes(url)) fail("sitemap.xml", `missing canonical URL ${url}`);
for (const pair of pairs) {
  const csUrl = `${siteUrl}${pair.cs[1]}`;
  const enUrl = `${siteUrl}${pair.en[1]}`;
  for (const url of [csUrl, enUrl]) {
    const escapedUrl = url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const block = sitemap.match(new RegExp(`<url>\\s*<loc>${escapedUrl}<\/loc>([\\s\\S]*?)<\/url>`))?.[1] ?? "";
    if (!block.includes(`hreflang="cs-CZ" href="${csUrl}"`)) fail("sitemap.xml", `${url} missing cs-CZ alternate`);
    if (!block.includes(`hreflang="en" href="${enUrl}"`)) fail("sitemap.xml", `${url} missing en alternate`);
    if (!block.includes(`hreflang="x-default" href="${csUrl}"`)) fail("sitemap.xml", `${url} missing x-default alternate`);
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (!lastmod || !/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) fail("sitemap.xml", `${url} missing ISO lastmod date`);
    const parsedLastmod = new Date(`${lastmod}T00:00:00Z`);
    if (Number.isNaN(parsedLastmod.getTime()) || parsedLastmod.toISOString().slice(0, 10) !== lastmod) fail("sitemap.xml", `${url} has invalid lastmod date`);
    if (lastmod > new Date().toISOString().slice(0, 10)) fail("sitemap.xml", `${url} has a future lastmod date`);
  }
}

const imagePath = join(root, "assets/social/dio-odi-symbol-og.png");
const image = await readFile(imagePath);
const imageInfo = await stat(imagePath);
if (image.subarray(1, 4).toString("ascii") !== "PNG") fail("social image", "file is not PNG");
expect("social image", image.readUInt32BE(16), 1200, "width");
expect("social image", image.readUInt32BE(20), 630, "height");
if (imageInfo.size >= 1_000_000) fail("social image", `file should remain below 1 MB (found ${imageInfo.size} bytes)`);

const avatarPath = join(root, "assets/social/dio-odi-symbol-avatar.png");
const avatar = await readFile(avatarPath);
const avatarInfo = await stat(avatarPath);
if (avatar.subarray(1, 4).toString("ascii") !== "PNG") fail("social avatar", "file is not PNG");
expect("social avatar", avatar.readUInt32BE(16), 512, "width");
expect("social avatar", avatar.readUInt32BE(20), 512, "height");
if (avatarInfo.size >= 500_000) fail("social avatar", `file should remain below 500 KB (found ${avatarInfo.size} bytes)`);

const robotsText = await readFile(join(root, "robots.txt"), "utf8");
if (!robotsText.includes("User-agent: *")) fail("robots.txt", "missing wildcard user agent");
if (!robotsText.includes("Allow: /")) fail("robots.txt", "missing allow rule");
if (!robotsText.includes(`Sitemap: ${siteUrl}sitemap.xml`)) fail("robots.txt", "missing canonical sitemap URL");
if (!robotsText.includes(`Agentmap: https://vocab.danielberanek.cz/.well-known/ard.json`)) fail("robots.txt", "missing canonical ARD Agentmap directive");

if (failures.length) {
  console.error(`Validation failed with ${failures.length} issue(s):\n\n${failures.map((item) => `- ${item}`).join("\n")}`);
  process.exit(1);
}

console.log("Validation passed for 14 localized HTML pages.");
