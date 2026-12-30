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
const resultDeprecated = document.getElementById("result-deprecated");
const resultWarning = document.getElementById("result-warning");
const message = document.getElementById("message");
const connector = document.querySelector(".connector");

// If the closest model is further away than this, show a warning.
const SUBSTANTIAL_GAP = 15;

let selectedModelIndex = -1;
let selectedCompany = null;

// Indexes of the model options that are currently visible in the list.
let visibleModels = [];
// Names of the company options that are currently visible in the list.
let visibleCompanies = [];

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

// Find the model from `company` whose score is closest to `model.score`.
function findClosest(model, company) {
  let best = null;
  for (const candidate of MODELS) {
    if (candidate.company !== company) continue;
    if (best === null || Math.abs(candidate.score - model.score) < Math.abs(best.score - model.score)) {
      best = candidate;
    }
  }
  return best;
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
    header.textContent = company;
    modelOptions.appendChild(header);

    for (const { model, index } of matches) {
      const item = document.createElement("li");
      item.className = "picker-option";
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
    empty.textContent = "No models found";
    modelOptions.appendChild(empty);
  }
}

function openModelList(query) {
  modelOptions.hidden = false;
  modelSearch.setAttribute("aria-expanded", "true");
  renderModelList(query);
}

function closeModelList() {
  if (modelOptions.hidden) return;
  modelOptions.hidden = true;
  modelSearch.setAttribute("aria-expanded", "false");
  modelSearch.value = selectedModelIndex >= 0 ? MODELS[selectedModelIndex].name : "";
}

function chooseModel(index) {
  selectedModelIndex = index;
  const model = MODELS[index];

  modelOptions.hidden = true;
  modelSearch.setAttribute("aria-expanded", "false");
  modelSearch.value = model.name;

  // Keep the selected company if it is still valid for the new model.
  // Otherwise, clear it and let the user pick a company.
  const available = getAvailableCompanies();
  if (!available.includes(selectedCompany)) {
    selectedCompany = null;
  }
  companySearch.value = selectedCompany ?? "";

  update();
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
    empty.textContent = getAvailableCompanies().length === 0 ? "No other company to compare with" : "No companies found";
    companyOptions.appendChild(empty);
  }
}

function openCompanyList(query) {
  companyOptions.hidden = false;
  companySearch.setAttribute("aria-expanded", "true");
  renderCompanyList(query);
}

function closeCompanyList() {
  if (companyOptions.hidden) return;
  companyOptions.hidden = true;
  companySearch.setAttribute("aria-expanded", "false");
  companySearch.value = selectedCompany ?? "";
}

function chooseCompany(company) {
  selectedCompany = company;
  companyOptions.hidden = true;
  companySearch.setAttribute("aria-expanded", "false");
  companySearch.value = company;
  update();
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
    alignConnector();
    return;
  }

  modelScore.textContent = model ? model.score : "";
  modelDeprecated.hidden = !model || !model.deprecated;

  const closest = model && selectedCompany ? findClosest(model, selectedCompany) : null;

  if (!closest) {
    result.hidden = true;
    message.hidden = false;
    if (!model && !selectedCompany) message.textContent = "Pick a model and a company to compare.";
    else if (!model) message.textContent = "Pick a model to compare.";
    else message.textContent = "Pick a company to compare.";
    alignConnector();
    return;
  }

  message.hidden = true;
  result.hidden = false;
  resultName.textContent = closest.name;
  resultName.title = closest.name;
  resultScore.textContent = closest.score;
  resultWarning.hidden = Math.abs(closest.score - model.score) <= SUBSTANTIAL_GAP;
  resultDeprecated.hidden = !closest.deprecated;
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
  if (event.key === "Enter" && visibleModels.length > 0) {
    event.preventDefault();
    chooseModel(visibleModels[0]);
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
  if (event.key === "Enter" && visibleCompanies.length > 0) {
    event.preventDefault();
    chooseCompany(visibleCompanies[0]);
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

// ----- Start -----

update();
