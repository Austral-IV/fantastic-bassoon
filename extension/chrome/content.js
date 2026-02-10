(() => {
  const BANNER_ID = "vinegar-warning-banner";
  const host = window.location.hostname.toLowerCase();

  function normalizeText(value) {
    return (value || "").toLowerCase();
  }

  function hostMatches(hostname, domain) {
    return hostname === domain || hostname.endsWith(`.${domain}`);
  }

  function createBanner(matches, isDark) {
    if (document.getElementById(BANNER_ID)) {
      return;
    }

    const wrapper = document.createElement("aside");
    wrapper.id = BANNER_ID;
    wrapper.style.cssText = [
      "position:fixed",
      "bottom:16px",
      "right:16px",
      "z-index:2147483647",
      "width:380px",
      "max-height:64vh",
      "overflow:auto",
      "padding:16px",
      "border-radius:14px",
      "font-family:Inter,Arial,sans-serif",
      "font-size:14px",
      "box-shadow:0 20px 50px rgba(0,0,0,.35)",
      isDark
        ? "background:linear-gradient(180deg,#111827,#0f172a);border:1px solid #334155;color:#f8fafc"
        : "background:linear-gradient(180deg,#fff7ed,#ffffff);border:1px solid #fdba74;color:#1f2937"
    ].join(";");

    const heading = document.createElement("h2");
    heading.textContent = "Vinegar alert";
    heading.style.margin = "0 0 8px";
    heading.style.fontSize = "18px";
    wrapper.appendChild(heading);

    matches.forEach((entry) => {
      const item = document.createElement("div");
      item.style.marginBottom = "12px";
      item.style.padding = "10px";
      item.style.borderRadius = "10px";
      item.style.background = isDark ? "rgba(30,41,59,.65)" : "rgba(255,255,255,.85)";

      const reason = document.createElement("p");
      reason.style.margin = "0 0 6px";
      reason.innerHTML = `<strong>${entry.name}</strong> matched (${entry.reason}${entry.keyword ? `: ${entry.keyword}` : ""}).`;
      item.appendChild(reason);

      if (entry.subsidiaries?.length) {
        const rel = document.createElement("p");
        rel.style.margin = "0 0 6px";
        rel.style.fontSize = "12px";
        rel.style.opacity = "0.9";
        rel.textContent = `Known brands/subsidiaries: ${entry.subsidiaries.join(", ")}`;
        item.appendChild(rel);
      }

      if (entry.alternatives.length) {
        const altTitle = document.createElement("p");
        altTitle.textContent = "Alternatives:";
        altTitle.style.margin = "0 0 4px";
        item.appendChild(altTitle);

        const list = document.createElement("ul");
        list.style.margin = "0";
        list.style.paddingLeft = "16px";

        entry.alternatives.forEach((alt) => {
          const li = document.createElement("li");
          const link = document.createElement("a");
          link.href = alt.url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = alt.name;
          link.style.color = isDark ? "#93c5fd" : "#1d4ed8";
          li.appendChild(link);
          list.appendChild(li);
        });

        item.appendChild(list);
      }

      wrapper.appendChild(item);
    });

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Dismiss";
    close.style.cssText = "margin-top:4px;padding:8px 12px;border:none;border-radius:8px;background:#ea580c;color:#fff;cursor:pointer;";
    close.addEventListener("click", () => wrapper.remove());
    wrapper.appendChild(close);

    document.body.appendChild(wrapper);
  }

  function buildRuleMatches(blockedMap, customRules, pageText) {
    const matches = [];

    VINEGAR_DATA.companies.forEach((company) => {
      if (!blockedMap[company.id]) {
        return;
      }

      const byDomain = company.domains.some((domain) => hostMatches(host, domain));
      const keywordHit = company.keywords.find((keyword) => pageText.includes(normalizeText(keyword)));

      if (byDomain || keywordHit) {
        matches.push({
          name: company.name,
          reason: byDomain ? "domain" : "keyword",
          keyword: keywordHit || "",
          subsidiaries: company.subsidiaries || [],
          alternatives: company.alternatives
        });
      }
    });

    customRules.filter((rule) => rule && rule.enabled).forEach((rule) => {
      const domain = normalizeText(rule.domain);
      if (!domain) {
        return;
      }

      if (hostMatches(host, domain) || pageText.includes(domain)) {
        matches.push({
          name: rule.label || domain,
          reason: "custom rule",
          keyword: domain,
          subsidiaries: [],
          alternatives: []
        });
      }
    });

    return matches;
  }

  async function main() {
    const blockedMap = await VINEGAR_STORAGE.getBlockedMap();
    const customRules = await VINEGAR_STORAGE.getCustomRules();
    const isDark = await VINEGAR_STORAGE.getThemeDark();
    const pageText = normalizeText(document.body?.innerText || "").slice(0, 120000);
    const matches = buildRuleMatches(blockedMap, customRules, pageText);

    if (matches.length > 0) {
      createBanner(matches, isDark);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void main(), { once: true });
  } else {
    void main();
  }
})();
