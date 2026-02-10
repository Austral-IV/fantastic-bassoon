(() => {
  const VINEGAR_COMPANIES = [
  {
    "id": "amazon",
    "name": "Amazon",
    "domains": [
      "amazon.com",
      "amazon.co.uk",
      "amazon.de",
      "amazon.ca",
      "amazon.in"
    ],
    "keywords": [
      "amazon",
      "audible",
      "fulfilled by amazon",
      "sold by amazon",
      "whole foods",
      "zappos"
    ],
    "subsidiaries": [
      "Audible",
      "Whole Foods",
      "Zappos"
    ],
    "alternatives": [
      {
        "name": "Bookshop.org",
        "url": "https://bookshop.org"
      },
      {
        "name": "Thrive Market",
        "url": "https://thrivemarket.com"
      },
      {
        "name": "Etsy",
        "url": "https://www.etsy.com"
      }
    ]
  },
  {
    "id": "nestle",
    "name": "Nestlé",
    "domains": [
      "nestle.com",
      "nestleusa.com"
    ],
    "keywords": [
      "gerber",
      "hot pocket",
      "kitkat",
      "nespresso",
      "nesquik",
      "nestle",
      "nestlé",
      "purina",
      "stouffer's"
    ],
    "subsidiaries": [
      "Gerber",
      "Hot Pocket",
      "KitKat",
      "Nespresso",
      "Purina",
      "Stouffer's"
    ],
    "alternatives": [
      {
        "name": "Equal Exchange",
        "url": "https://www.equalexchange.coop"
      },
      {
        "name": "Tony's Chocolonely",
        "url": "https://tonyschocolonely.com"
      },
      {
        "name": "Numi Organic Tea",
        "url": "https://numitea.com"
      }
    ]
  },
  {
    "id": "walmart",
    "name": "Walmart",
    "domains": [
      "walmart.com"
    ],
    "keywords": [
      "jet.com",
      "sam's club",
      "sold and shipped by walmart",
      "walmart"
    ],
    "subsidiaries": [
      "Jet.com",
      "Sam's Club"
    ],
    "alternatives": [
      {
        "name": "Public Goods",
        "url": "https://www.publicgoods.com"
      },
      {
        "name": "Hive Brands",
        "url": "https://hivebrands.com"
      },
      {
        "name": "Cost Plus World Market",
        "url": "https://www.worldmarket.com"
      }
    ]
  }
];

  globalThis.VINEGAR_DATA = {
    companies: VINEGAR_COMPANIES,
    storageKey: "vinegarBlocked",
    customRulesKey: "vinegarCustomRules",
    themeKey: "vinegarThemeDark",
    meta: {
  "generatedAt": "2026-02-10T20:38:44.871Z",
  "source": "wikidata+manual-overrides",
  "sourceUrl": "https://query.wikidata.org/sparql"
}
  };
})();
