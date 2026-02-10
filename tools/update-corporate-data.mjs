import { readFile, writeFile } from "node:fs/promises";

const configPath = new URL("../data/corporate-config.json", import.meta.url);
const generatedPath = new URL("../data/corporate-map.generated.json", import.meta.url);
const chromeDataJsPath = new URL("../extension/chrome/common/data.js", import.meta.url);
const firefoxDataJsPath = new URL("../extension/firefox/common/data.js", import.meta.url);

const SPARQL_ENDPOINT = "https://query.wikidata.org/sparql";

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function normalizeKeyword(value) {
  return value.trim().toLowerCase();
}

function sanitizeLabel(label) {
  return label
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchWikidataSubsidiaries(qid) {
  const query = `
SELECT DISTINCT ?childLabel WHERE {
  VALUES ?parent { wd:${qid} }
  {
    ?child wdt:P749 ?parent .
  }
  UNION
  {
    ?child wdt:P127 ?parent .
  }
  OPTIONAL { ?child wdt:P31 ?instance . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

  const url = `${SPARQL_ENDPOINT}?format=json&query=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    headers: {
      "accept": "application/sparql-results+json",
      "user-agent": "vinegar-list-data-sync/0.2"
    }
  });

  if (!response.ok) {
    throw new Error(`Wikidata request failed (${response.status}) for ${qid}`);
  }

  const payload = await response.json();
  const labels = payload?.results?.bindings?.map((row) => row.childLabel?.value) || [];

  return uniqueSorted(
    labels
      .map(sanitizeLabel)
      .filter((name) => name.length > 1 && name.length < 45)
  );
}

function buildDataModule(companies, meta) {
  return `(() => {\n  const VINEGAR_COMPANIES = ${JSON.stringify(companies, null, 2)};\n\n  globalThis.VINEGAR_DATA = {\n    companies: VINEGAR_COMPANIES,\n    storageKey: "vinegarBlocked",\n    customRulesKey: "vinegarCustomRules",\n    themeKey: "vinegarThemeDark",\n    meta: ${JSON.stringify(meta, null, 2)}\n  };\n})();\n`;
}

async function main() {
  const config = JSON.parse(await readFile(configPath, "utf8"));

  const companies = [];
  for (const company of config.companies) {
    let discoveredSubsidiaries = [];
    try {
      discoveredSubsidiaries = await fetchWikidataSubsidiaries(company.wikidataQid);
    } catch (error) {
      console.warn(`[warn] ${company.name}: ${error.message}`);
    }

    const subsidiaries = uniqueSorted([
      ...company.manualSubsidiaries,
      ...discoveredSubsidiaries
    ]);

    const keywords = uniqueSorted([
      ...company.seedKeywords.map(normalizeKeyword),
      ...subsidiaries.map(normalizeKeyword)
    ]);

    companies.push({
      id: company.id,
      name: company.name,
      domains: company.domains,
      keywords,
      subsidiaries,
      alternatives: company.alternatives
    });
  }

  const generatedPayload = {
    generatedAt: new Date().toISOString(),
    source: "wikidata+manual-overrides",
    sourceUrl: SPARQL_ENDPOINT,
    companies
  };

  await writeFile(generatedPath, `${JSON.stringify(generatedPayload, null, 2)}\n`);

  const dataModule = buildDataModule(companies, {
    generatedAt: generatedPayload.generatedAt,
    source: generatedPayload.source,
    sourceUrl: generatedPayload.sourceUrl
  });
  await writeFile(chromeDataJsPath, dataModule);
  await writeFile(firefoxDataJsPath, dataModule);

  console.log(`Updated ${companies.length} companies.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
