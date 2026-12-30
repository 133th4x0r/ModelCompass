// Model Compass logic: pick one model and one company, then find the
// model from that company with the closest score.

const modelSearch = document.getElementById("model-search");
const modelOptions = document.getElementById("model-options");
const modelPicker = document.getElementById("model-picker");
const companySearch = document.getElementById("company-search");
const companyOptions = document.getElementById("company-options");
const companyPicker = document.getElementById("company-picker");
const modelScore = document.getElementById("model-score");
const modelDeprecated = document.getElementById("model-deprecated");
const result = document.getElementById("result");
const resultName = document.getElementById("result-name");
const resultScore = document.getElementById("result-score");
const resultGap = document.getElementById("result-gap");
const resultOthers = document.getElementById("result-others");
const resultOthersList = document.getElementById("result-others-list");
const resultDeprecated = document.getElementById("result-deprecated");
const resultWarning = document.getElementById("result-warning");
const message = document.getElementById("message");
const connector = document.querySelector(".connector");
const swapButton = document.getElementById("swap");

// If the closest model is further away than this, show a warning.
const SUBSTANTIAL_GAP = 15;

// Other models from the company show only if their gap from your model is
// at most this many points larger than the gap of the closest model.
const CLOSE_MARGIN = 5;

let selectedModelIndex = -1;
let selectedCompany = null;

// Indexes of the model options that are currently visible in the list.
let visibleModels = [];
// Position of the active option in the model list. -1 means no active option.
let activeModelPos = -1;
// Names of the company options that are currently visible in the list.
let visibleCompanies = [];
// Position of the active option in the company list. -1 means no active option.
let activeCompanyPos = -1;

// Companies in alphabetical order, built from the model list.
function getCompanies(models) {
  const names = new Set(models.map((m) => m.company));
  return [...names].sort((a, b) => a.localeCompare(b));
}

// Companies the user can compare with. The selected model's company is
// left out, so the two models never come from the same company.
// Before a model is picked, every company is available.
function getAvailableCompanies() {
  const model = MODELS[selectedModelIndex];
  if (!model) return getCompanies(MODELS);
  return getCompanies(MODELS).filter((company) => company !== model.company);
}

// Find the models from `company` with the closest scores to `model.score`,
// nearest first. Models with the same gap keep their order from the list.
function findClosestModels(model, company, limit) {
  return MODELS
    .filter((candidate) => candidate.company === company)
    .map((candidate, index) => ({ candidate, index, gap: Math.abs(candidate.score - model.score) }))
    .sort((a, b) => a.gap - b.gap || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

// ----- Model picker -----

// Fill the model list with the models that match `query`.
// An empty query shows all models.
function renderModelList(query) {
  const q = query.trim().toLowerCase();
  visibleModels = [];
  modelOptions.innerHTML = "";

  for (const company of getCompanies(MODELS)) {
    const matches = MODELS
      .map((model, index) => ({ model, index }))
      .filter(({ model }) =>
        model.company === company &&
        (q === "" || model.name.toLowerCase().includes(q) || company.toLowerCase().includes(q))
      )
      .sort((a, b) => b.model.score - a.model.score || a.model.name.localeCompare(b.model.name));

    if (matches.length === 0) continue;

    const header = document.createElement("li");
    header.className = "picker-group";
    header.setAttribute("role", "presentation");
    header.textContent = company;
    modelOptions.appendChild(header);

    for (const { model, index } of matches) {
      const item = document.createElement("li");
      item.className = "picker-option";
      item.id = "model-option-" + index;
      if (index === selectedModelIndex) item.classList.add("selected");
      item.textContent = model.name;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", index === selectedModelIndex ? "true" : "false");
      item.addEventListener("click", () => chooseModel(index));
      modelOptions.appendChild(item);
      visibleModels.push(index);
    }
  }

  if (visibleModels.length === 0) {
    const empty = document.createElement("li");
    empty.className = "picker-empty";
    empty.setAttribute("role", "presentation");
    empty.textContent = "No models found";
    modelOptions.appendChild(empty);
  }
}

// Mark one model option as the active option for the keyboard.
// A position below 0 or above the end wraps around the list.
function setActiveModel(pos) {
  if (visibleModels.length === 0) {
    activeModelPos = -1;
    modelSearch.removeAttribute("aria-activedescendant");
    return;
  }
  activeModelPos = ((pos % visibleModels.length) + visibleModels.length) % visibleModels.length;
  const id = "model-option-" + visibleModels[activeModelPos];
  for (const item of modelOptions.querySelectorAll(".picker-option")) {
    item.classList.toggle("active", item.id === id);
  }
  modelSearch.setAttribute("aria-activedescendant", id);
  const activeItem = document.getElementById(id);
  if (activeItem) activeItem.scrollIntoView({ block: "nearest" });
}

// Set the active option to the chosen model if it is shown, else the first.
function resetActiveModel() {
  const selectedPos = visibleModels.indexOf(selectedModelIndex);
  setActiveModel(selectedPos >= 0 ? selectedPos : 0);
}

function openModelList(query) {
  modelOptions.hidden = false;
  modelSearch.setAttribute("aria-expanded", "true");
  renderModelList(query);
  resetActiveModel();
}

// Remove the active option marks and the screen reader link.
function clearActiveModel() {
  modelSearch.removeAttribute("aria-activedescendant");
  activeModelPos = -1;
  for (const item of modelOptions.querySelectorAll(".picker-option.active")) {
    item.classList.remove("active");
  }
}

function closeModelList() {
  if (modelOptions.hidden) return;
  modelOptions.hidden = true;
  modelSearch.setAttribute("aria-expanded", "false");
  clearActiveModel();
  modelSearch.value = selectedModelIndex >= 0 ? MODELS[selectedModelIndex].name : "";
}

function chooseModel(index) {
  selectedModelIndex = index;
  const model = MODELS[index];

  modelOptions.hidden = true;
  modelSearch.setAttribute("aria-expanded", "false");
  clearActiveModel();
  modelSearch.value = model.name;

  // Keep the selected company if it is still valid for the new model.
  // Otherwise, clear it and let the user pick a company.
  const available = getAvailableCompanies();
  if (!available.includes(selectedCompany)) {
    selectedCompany = null;
  }
  companySearch.value = selectedCompany ?? "";

  update();
  updateUrl();
}

// ----- Company picker -----

// Fill the company list with the companies that match `query`.
// An empty query shows all companies.
function renderCompanyList(query) {
  const q = query.trim().toLowerCase();
  visibleCompanies = [];
  companyOptions.innerHTML = "";

  for (const company of getAvailableCompanies()) {
    if (q !== "" && !company.toLowerCase().includes(q)) continue;

    const item = document.createElement("li");
    item.className = "picker-option";
    item.id = "company-option-" + visibleCompanies.length;
    if (company === selectedCompany) item.classList.add("selected");
    item.textContent = company;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", company === selectedCompany ? "true" : "false");
    item.addEventListener("click", () => chooseCompany(company));
    companyOptions.appendChild(item);
    visibleCompanies.push(company);
  }

  if (visibleCompanies.length === 0) {
    const empty = document.createElement("li");
    empty.className = "picker-empty";
    empty.setAttribute("role", "presentation");
    empty.textContent = getAvailableCompanies().length === 0 ? "No other company to compare with" : "No companies found";
    companyOptions.appendChild(empty);
  }
}

// Mark one company option as the active option for the keyboard.
// A position below 0 or above the end wraps around the list.
function setActiveCompany(pos) {
  if (visibleCompanies.length === 0) {
    activeCompanyPos = -1;
    companySearch.removeAttribute("aria-activedescendant");
    return;
  }
  activeCompanyPos = ((pos % visibleCompanies.length) + visibleCompanies.length) % visibleCompanies.length;
  const id = "company-option-" + activeCompanyPos;
  for (const item of companyOptions.querySelectorAll(".picker-option")) {
    item.classList.toggle("active", item.id === id);
  }
  companySearch.setAttribute("aria-activedescendant", id);
  const activeItem = document.getElementById(id);
  if (activeItem) activeItem.scrollIntoView({ block: "nearest" });
}

// Set the active option to the chosen company if it is shown, else the first.
function resetActiveCompany() {
  const selectedPos = visibleCompanies.indexOf(selectedCompany);
  setActiveCompany(selectedPos >= 0 ? selectedPos : 0);
}

function openCompanyList(query) {
  companyOptions.hidden = false;
  companySearch.setAttribute("aria-expanded", "true");
  renderCompanyList(query);
  resetActiveCompany();
}

// Remove the active option marks and the screen reader link.
function clearActiveCompany() {
  companySearch.removeAttribute("aria-activedescendant");
  activeCompanyPos = -1;
  for (const item of companyOptions.querySelectorAll(".picker-option.active")) {
    item.classList.remove("active");
  }
}

function closeCompanyList() {
  if (companyOptions.hidden) return;
  companyOptions.hidden = true;
  companySearch.setAttribute("aria-expanded", "false");
  clearActiveCompany();
  companySearch.value = selectedCompany ?? "";
}

function chooseCompany(company) {
  selectedCompany = company;
  companyOptions.hidden = true;
  companySearch.setAttribute("aria-expanded", "false");
  clearActiveCompany();
  companySearch.value = company;
  update();
  updateUrl();
}

// ----- Results -----

// Put "is most like" at the same height as the score on the left.
function alignConnector() {
  if (window.innerWidth <= 760) {
    connector.style.marginTop = "";
    return;
  }
  const scoreRect = modelScore.getBoundingClientRect();
  const compareRect = connector.parentElement.getBoundingClientRect();
  const center = scoreRect.top - compareRect.top + scoreRect.height / 2;
  connector.style.marginTop = Math.round(center - connector.offsetHeight / 2) + "px";
}

function update() {
  const model = MODELS[selectedModelIndex];
  if (MODELS.length === 0) {
    modelScore.textContent = "";
    modelDeprecated.hidden = true;
    resultWarning.hidden = true;
    result.hidden = true;
    message.hidden = false;
    message.textContent = "No models in the list. Add models to models.js.";
    swapButton.disabled = true;
    alignConnector();
    return;
  }

  modelScore.textContent = model ? model.score : "";
  modelDeprecated.hidden = !model || !model.deprecated;

  const closestModels = model && selectedCompany ? findClosestModels(model, selectedCompany, 3) : [];
  const closest = closestModels[0] || null;

  if (!closest) {
    result.hidden = true;
    message.hidden = false;
    if (!model && !selectedCompany) message.textContent = "Pick a model and a company to compare.";
    else if (!model) message.textContent = "Pick a model to compare.";
    else message.textContent = "Pick a company to compare.";
    swapButton.disabled = true;
    alignConnector();
    return;
  }

  message.hidden = true;
  result.hidden = false;
  swapButton.disabled = false;
  resultName.textContent = closest.name;
  resultName.title = closest.name;
  resultScore.textContent = closest.score;
  const difference = closest.score - model.score;
  const gap = Math.round(Math.abs(difference) * 10) / 10;
  if (gap === 0) {
    resultGap.textContent = "Same score";
  } else {
    resultGap.textContent = (gap === 1 ? "1 point" : gap + " points") + (difference > 0 ? " higher" : " lower");
  }
  resultWarning.hidden = gap <= SUBSTANTIAL_GAP;
  resultDeprecated.hidden = !closest.deprecated;

  // Show up to two more close models from the same company.
  // Leave out models that are much further away than the closest model.
  const others = closestModels
    .slice(1)
    .filter((other) => Math.abs(other.score - model.score) <= Math.abs(closest.score - model.score) + CLOSE_MARGIN);
  resultOthersList.innerHTML = "";
  resultOthers.hidden = others.length === 0;
  for (const other of others) {
    const item = document.createElement("li");
    item.title = other.name + " (score " + other.score + ")";
    const name = document.createElement("span");
    name.className = "other-name";
    name.textContent = other.name;
    const score = document.createElement("span");
    score.className = "other-score";
    score.textContent = other.score;
    item.appendChild(name);
    item.appendChild(score);
    resultOthersList.appendChild(item);
  }
  alignConnector();
}

// ----- Events -----

modelSearch.addEventListener("focus", () => {
  openModelList("");
  modelSearch.select();
});

modelSearch.addEventListener("input", () => {
  openModelList(modelSearch.value);
});

modelSearch.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    if (modelOptions.hidden) {
      openModelList("");
    } else {
      setActiveModel(activeModelPos + (event.key === "ArrowDown" ? 1 : -1));
    }
  } else if (event.key === "Enter") {
    event.preventDefault();
    if (modelOptions.hidden) {
      openModelList("");
    } else if (visibleModels.length > 0) {
      chooseModel(visibleModels[activeModelPos >= 0 ? activeModelPos : 0]);
    }
  } else if (event.key === "Escape") {
    closeModelList();
    modelSearch.select();
  }
});

companySearch.addEventListener("focus", () => {
  openCompanyList("");
  companySearch.select();
});

companySearch.addEventListener("input", () => {
  openCompanyList(companySearch.value);
});

companySearch.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    if (companyOptions.hidden) {
      openCompanyList("");
    } else {
      setActiveCompany(activeCompanyPos + (event.key === "ArrowDown" ? 1 : -1));
    }
  } else if (event.key === "Enter") {
    event.preventDefault();
    if (companyOptions.hidden) {
      openCompanyList("");
    } else if (visibleCompanies.length > 0) {
      chooseCompany(visibleCompanies[activeCompanyPos >= 0 ? activeCompanyPos : 0]);
    }
  } else if (event.key === "Escape") {
    closeCompanyList();
    companySearch.select();
  }
});

window.addEventListener("resize", alignConnector);

// Close the lists when the user clicks somewhere else.
document.addEventListener("mousedown", (event) => {
  if (!modelPicker.contains(event.target)) closeModelList();
  if (!companyPicker.contains(event.target)) closeCompanyList();
});

// Swap the sides: the matched model becomes the chosen model, and the
// company of the old chosen model becomes the chosen company.
swapButton.addEventListener("click", () => {
  const model = MODELS[selectedModelIndex];
  if (!model || !selectedCompany) return;
  const closest = findClosestModels(model, selectedCompany, 1)[0];
  if (!closest) return;
  selectedModelIndex = MODELS.indexOf(closest);
  selectedCompany = model.company;
  modelSearch.value = closest.name;
  companySearch.value = selectedCompany;
  update();
  updateUrl();
});

// ----- Theme -----

const themeToggle = document.getElementById("theme-toggle");
let currentTheme = document.documentElement.dataset.theme === "light" ? "light" : "dark";

function applyTheme(theme) {
  if (theme === "light") {
    document.documentElement.dataset.theme = "light";
  } else {
    delete document.documentElement.dataset.theme;
  }
  const isDark = theme !== "light";
  themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
}

applyTheme(currentTheme);

themeToggle.addEventListener("click", () => {
  currentTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(currentTheme);
  try {
    localStorage.setItem("theme", currentTheme);
  } catch (error) {}
});

// ----- Share link -----

// Put the current pick in the address bar, so the link can be shared or bookmarked.
function updateUrl() {
  const model = MODELS[selectedModelIndex];
  const params = new URLSearchParams();
  if (model) params.set("model", model.name);
  if (model && selectedCompany) params.set("company", selectedCompany);
  const query = params.toString();
  const url = window.location.pathname + (query ? "?" + query : "") + window.location.hash;
  try {
    history.replaceState(null, "", url);
  } catch (error) {}
}

// Read the picks from the link. Names are not case sensitive.
// Unknown names are ignored.
function readUrl() {
  const params = new URLSearchParams(window.location.search);
  const sharedModel = (params.get("model") || "").trim().toLowerCase();
  const sharedCompany = (params.get("company") || "").trim().toLowerCase();

  if (sharedModel) {
    const index = MODELS.findIndex((model) => model.name.toLowerCase() === sharedModel);
    if (index >= 0) {
      selectedModelIndex = index;
      modelSearch.value = MODELS[index].name;
    }
  }
  if (sharedCompany) {
    const company = getAvailableCompanies().find((name) => name.toLowerCase() === sharedCompany);
    if (company) {
      selectedCompany = company;
      companySearch.value = company;
    }
  }
}

// ----- Start -----

readUrl();
update();
updateUrl();
