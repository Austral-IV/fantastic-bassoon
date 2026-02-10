(() => {
  const root = document.documentElement;
  const companyListEl = document.getElementById("company-list");
  const customRuleListEl = document.getElementById("custom-rule-list");
  const statusEl = document.getElementById("status");
  const customForm = document.getElementById("custom-rule-form");
  const customLabelEl = document.getElementById("custom-label");
  const customDomainEl = document.getElementById("custom-domain");
  const themeToggle = document.getElementById("theme-toggle");
  const quickCompanySelect = document.getElementById("quick-company-select");
  const quickBlockBtn = document.getElementById("quick-block-btn");
  const quickUnblockBtn = document.getElementById("quick-unblock-btn");
  const dataSourceText = document.getElementById("data-source-text");
  const dataSourceLink = document.getElementById("data-source-link");

  function setStatus(message) {
    statusEl.textContent = message;
    window.setTimeout(() => {
      if (statusEl.textContent === message) {
        statusEl.textContent = "";
      }
    }, 1800);
  }

  function renderSourceInfo() {
    const meta = VINEGAR_DATA.meta || {};
    const generatedAt = meta.generatedAt ? new Date(meta.generatedAt).toLocaleString() : "unknown time";
    const provider = meta.source || "manual list";
    dataSourceText.textContent = `Dataset source: ${provider}. Last generated: ${generatedAt}. We merge automated data with manual review.`;
    dataSourceLink.href = meta.sourceUrl || "https://query.wikidata.org";
  }

  async function applyTheme() {
    const isDark = await VINEGAR_STORAGE.getThemeDark();
    themeToggle.checked = isDark;
    root.dataset.theme = isDark ? "dark" : "light";
  }

  async function toggleCompany(companyId, enabled) {
    const blockedMap = await VINEGAR_STORAGE.getBlockedMap();
    blockedMap[companyId] = enabled;
    await VINEGAR_STORAGE.setBlockedMap(blockedMap);
  }

  function setupQuickActions() {
    quickCompanySelect.innerHTML = "";
    VINEGAR_DATA.companies.forEach((company) => {
      const option = document.createElement("option");
      option.value = company.id;
      option.textContent = company.name;
      quickCompanySelect.appendChild(option);
    });

    quickBlockBtn.addEventListener("click", async () => {
      const id = quickCompanySelect.value;
      if (!id) {
        return;
      }
      await toggleCompany(id, true);
      await renderCompanies();
      setStatus("Corporation vinegared");
    });

    quickUnblockBtn.addEventListener("click", async () => {
      const id = quickCompanySelect.value;
      if (!id) {
        return;
      }
      await toggleCompany(id, false);
      await renderCompanies();
      setStatus("Corporation un-vinegared");
    });
  }

  themeToggle.addEventListener("change", async () => {
    const isDark = Boolean(themeToggle.checked);
    await VINEGAR_STORAGE.setThemeDark(isDark);
    root.dataset.theme = isDark ? "dark" : "light";
    setStatus(isDark ? "Dark mode enabled" : "Light mode enabled");
  });

  async function renderCompanies() {
    const blockedMap = await VINEGAR_STORAGE.getBlockedMap();
    companyListEl.innerHTML = "";

    VINEGAR_DATA.companies.forEach((company) => {
      const li = document.createElement("li");
      const label = document.createElement("label");
      const checkbox = document.createElement("input");

      checkbox.type = "checkbox";
      checkbox.checked = Boolean(blockedMap[company.id]);
      checkbox.addEventListener("change", async () => {
        blockedMap[company.id] = checkbox.checked;
        await VINEGAR_STORAGE.setBlockedMap(blockedMap);
        setStatus(`Updated: ${company.name}`);
      });

      label.appendChild(checkbox);
      label.append(` ${company.name}`);

      const notes = document.createElement("p");
      notes.className = "company-hint";
      notes.textContent = `Subsidiaries/brands: ${company.subsidiaries.join(", ")}.`;

      li.appendChild(label);
      li.appendChild(notes);
      companyListEl.appendChild(li);
    });
  }

  async function renderCustomRules() {
    const rules = await VINEGAR_STORAGE.getCustomRules();
    customRuleListEl.innerHTML = "";

    rules.forEach((rule, index) => {
      const li = document.createElement("li");
      const row = document.createElement("div");
      row.className = "rule-row";

      const text = document.createElement("span");
      text.textContent = `${rule.label || rule.domain} (${rule.domain})`;

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Delete";
      remove.addEventListener("click", async () => {
        const nextRules = rules.filter((_, i) => i !== index);
        await VINEGAR_STORAGE.setCustomRules(nextRules);
        await renderCustomRules();
        setStatus("Custom rule removed");
      });

      row.appendChild(text);
      row.appendChild(remove);
      li.appendChild(row);
      customRuleListEl.appendChild(li);
    });
  }

  customForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const label = customLabelEl.value.trim();
    const domain = customDomainEl.value.trim().toLowerCase();

    if (!domain) {
      return;
    }

    const rules = await VINEGAR_STORAGE.getCustomRules();
    rules.push({ label, domain, enabled: true });
    await VINEGAR_STORAGE.setCustomRules(rules);

    customForm.reset();
    await renderCustomRules();
    setStatus("Custom rule added");
  });

  renderSourceInfo();
  setupQuickActions();
  void Promise.all([applyTheme(), renderCompanies(), renderCustomRules()]);
})();
