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
const modelPrice = document.getElementById("model-price");
const result = document.getElementById("result");
const resultName = document.getElementById("result-name");
const resultScore = document.getElementById("result-score");
const resultPrice = document.getElementById("result-price");
const resultGap = document.getElementById("result-gap");
const resultOthers = document.getElementById("result-others");
const resultOthersList = document.getElementById("result-others-list");
const resultDeprecated = document.getElementById("result-deprecated");
const resultWarning = document.getElementById("result-warning");
const message = document.getElementById("message");
const connector = document.querySelector(".connector");
const priceSection = document.getElementById("price");
const priceCompare = document.getElementById("price-compare");
const swapButton = document.getElementById("swap");
const themeToggle = document.getElementById("theme-toggle");

// If the closest model is further away than this, show a warning.
const SUBSTANTIAL_GAP = 24;

// Other models from the company show only if their gap from your model is
// at most this many points larger than the gap of the closest model.
const CLOSE_MARGIN = 8;

// The current pick. A model index of -1 means no model is picked.
let selectedModelIndex = -1;
let selectedCompany = null;

// ----- Data helpers -----

// Companies in alphabetical order, built from the model list.
function getCompanies() {
  const names = new Set(MODELS.map((model) => model.company));
  return [...names].sort((a, b) => a.localeCompare(b));
}

// Companies the user can compare with. The selected model's company is
// left out, so the two models never come from the same company.
// Before a model is picked, every company is available.
function getAvailableCompanies() {
  const model = MODELS[selectedModelIndex];
  if (!model) return getCompanies();
  return getCompanies().filter((company) => company !== model.company);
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

// ----- Pickers -----

// Close functions of all pickers. Only one list stays open at a time.
const pickerClosers = [];

// Build a searchable picker: an input, a list, keyboard use, and the
// screen reader link between them.
// `getRows(query)` returns the rows to show:
//   { group: "Name" } for a group header,
//   { empty: "Text" } for a message when nothing matches,
//   { value, label, selected } for an option.
// `onPick(value)` runs after the user picks an option.
// `format(value)` gives the text to show in the input.
// `getValue()` gives the current pick, so a closed list can restore the text.
function createPicker({ input, list, wrapper, idPrefix, getRows, format, getValue, onPick }) {
  let options = [];
  let values = [];
  let activePos = -1;

  // Mark one option as the active option for the keyboard.
  // A position below 0 or above the end wraps around the list.
  function setActive(pos) {
    if (options.length === 0) {
      activePos = -1;
      input.removeAttribute("aria-activedescendant");
      return;
    }
    if (activePos >= 0) options[activePos].classList.remove("active");
    activePos = ((pos % options.length) + options.length) % options.length;
    options[activePos].classList.add("active");
    input.setAttribute("aria-activedescendant", options[activePos].id);
    options[activePos].scrollIntoView({ block: "nearest" });
  }

  function clearActive() {
    for (const option of options) option.classList.remove("active");
    activePos = -1;
    input.removeAttribute("aria-activedescendant");
  }

  function pick(value) {
    close();
    input.value = format(value);
    onPick(value);
  }

  function open(query) {
    for (const closeOther of pickerClosers) {
      if (closeOther !== close) closeOther();
    }
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    list.innerHTML = "";
    options = [];
    values = [];
    activePos = -1;
    let selectedPos = -1;

    for (const row of getRows(query)) {
      const item = document.createElement("li");
      if (row.group !== undefined) {
        item.className = "picker-group";
        item.setAttribute("role", "presentation");
        item.textContent = row.group;
      } else if (row.empty !== undefined) {
        item.className = "picker-empty";
        item.setAttribute("role", "presentation");
        item.textContent = row.empty;
      } else {
        item.className = "picker-option";
        item.id = idPrefix + "-" + options.length;
        item.textContent = row.label;
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", row.selected ? "true" : "false");
        if (row.selected) {
          item.classList.add("selected");
          selectedPos = options.length;
        }
        item.addEventListener("click", () => pick(row.value));
        options.push(item);
        values.push(row.value);
      }
      list.appendChild(item);
    }

    // Start on the current pick if it is shown, else on the first match.
    setActive(selectedPos >= 0 ? selectedPos : 0);
  }

  function close() {
    if (list.hidden) return;
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    clearActive();
    input.value = format(getValue());
  }

  input.addEventListener("focus", () => {
    open("");
    input.select();
  });

  input.addEventListener("input", () => open(input.value));

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (list.hidden) {
        open("");
      } else {
        setActive(activePos + (event.key === "ArrowDown" ? 1 : -1));
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (list.hidden) {
        open("");
      } else if (options.length > 0) {
        pick(values[activePos >= 0 ? activePos : 0]);
      }
    } else if (event.key === "Escape") {
      close();
      input.select();
    }
  });

  // Close the list when the user clicks somewhere else.
  document.addEventListener("mousedown", (event) => {
    if (!wrapper.contains(event.target)) close();
  });

  pickerClosers.push(close);
}

// Rows for the model list: grouped by company, highest score first.
function getModelRows(query) {
  const q = query.trim().toLowerCase();
  const rows = [];

  for (const company of getCompanies()) {
    const matches = MODELS
      .map((model, index) => ({ model, index }))
      .filter(({ model }) =>
        model.company === company &&
        (q === "" || model.name.toLowerCase().includes(q) || company.toLowerCase().includes(q))
      )
      .sort((a, b) => b.model.score - a.model.score || a.model.name.localeCompare(b.model.name));

    if (matches.length === 0) continue;

    rows.push({ group: company });
    for (const { model, index } of matches) {
      rows.push({ value: index, label: model.name, selected: index === selectedModelIndex });
    }
  }

  if (rows.length === 0) rows.push({ empty: "No models found" });
  return rows;
}

// Rows for the company list, in alphabetical order.
function getCompanyRows(query) {
  const q = query.trim().toLowerCase();
  const available = getAvailableCompanies();
  const rows = [];

  for (const company of available) {
    if (q !== "" && !company.toLowerCase().includes(q)) continue;
    rows.push({ value: company, label: company, selected: company === selectedCompany });
  }

  if (rows.length === 0) {
    rows.push({ empty: available.length === 0 ? "No other company to compare with" : "No companies found" });
  }
  return rows;
}

createPicker({
  input: modelSearch,
  list: modelOptions,
  wrapper: modelPicker,
  idPrefix: "model-option",
  getRows: getModelRows,
  format: (index) => (MODELS[index] ? MODELS[index].name : ""),
  getValue: () => selectedModelIndex,
  onPick: chooseModel,
});

createPicker({
  input: companySearch,
  list: companyOptions,
  wrapper: companyPicker,
  idPrefix: "company-option",
  getRows: getCompanyRows,
  format: (company) => company ?? "",
  getValue: () => selectedCompany,
  onPick: chooseCompany,
});

function chooseModel(index) {
  selectedModelIndex = index;
  // Keep the selected company if it is still valid for the new model.
  // Otherwise, clear it and let the user pick a company.
  if (!getAvailableCompanies().includes(selectedCompany)) selectedCompany = null;
  companySearch.value = selectedCompany ?? "";
  sync();
}

function chooseCompany(company) {
  selectedCompany = company;
  sync();
}

// ----- Price comparison -----

// The unit shown after every price.
const PRICE_UNIT = "per million input tokens";

// A price is usable when it is a number of 0 or more.
function hasPrice(model) {
  return typeof model.inputPrice === "number" && isFinite(model.inputPrice) && model.inputPrice >= 0;
}

// Show a price under a score, for example "$0.15 per million input tokens".
// Show every digit of the price, so it always matches the price sentence.
// Show "No listed price" when the price is not known.
function renderPriceNote(element, model) {
  if (!model) {
    element.hidden = true;
    element.textContent = "";
    return;
  }
  if (!hasPrice(model)) {
    element.textContent = "No listed price";
    element.hidden = false;
    return;
  }
  if (model.inputPrice === 0) {
    element.textContent = "Free " + PRICE_UNIT;
  } else {
    const text = String(model.inputPrice);
    const plain = text.includes("e")
      // Very small number: the text form uses exponent notation.
      ? model.inputPrice.toFixed(10).replace(/0+$/, "").replace(/\.$/, "")
      : text;
    const parts = plain.split(".");
    const frac = parts[1] || "";
    const amount = parts[0] + "." + (frac + "00").slice(0, Math.max(2, frac.length));
    element.textContent = "$" + amount + " " + PRICE_UNIT;
  }
  element.hidden = false;
}

// Text that goes between the cheap model name and the expensive model name.
// `ratio` is expensive price / cheap price, and is more than 1.
function formatPriceRatio(ratio) {
  // Test the exact percent, not the rounded one, so the sentence is true.
  const percent = (1 - 1 / ratio) * 100;
  if (percent < 1) return "less than 1% cheaper than";
  if (percent > 99) return "more than 99% cheaper than";
  return Math.round(percent) + "% cheaper than";
}

// Fill the price sentence. Hide the section until both models have a price.
function renderPrice(model, closest) {
  if (!model || !closest || !hasPrice(model) || !hasPrice(closest)) {
    priceSection.hidden = true;
    priceCompare.textContent = "";
    return;
  }

  let text;
  if (model.inputPrice === closest.inputPrice) {
    text = model.name + " and " + closest.name + " cost the same " + PRICE_UNIT + "!";
  } else {
    const cheap = model.inputPrice < closest.inputPrice ? model : closest;
    const expensive = cheap === model ? closest : model;
    if (cheap.inputPrice === 0) {
      text = cheap.name + " is free " + PRICE_UNIT + "!";
    } else {
      text = cheap.name + " is " + formatPriceRatio(expensive.inputPrice / cheap.inputPrice) + " " + expensive.name + "!";
    }
  }

  priceCompare.textContent = text;
  priceSection.hidden = false;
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

// Text for the gap line, for example "12 points higher" or "Same score".
function formatGap(difference) {
  const gap = Math.round(Math.abs(difference) * 10) / 10;
  if (gap === 0) return "Same score";
  const points = gap === 1 ? "1 point" : gap + " points";
  return points + (difference > 0 ? " higher" : " lower");
}

// Fill the list of other close models. Leave out models that are much
// further away than the closest model.
function renderOtherModels(model, closestModels) {
  const topGap = Math.abs(closestModels[0].score - model.score);
  const others = closestModels
    .slice(1)
    .filter((other) => Math.abs(other.score - model.score) <= topGap + CLOSE_MARGIN);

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
}

function update() {
  const model = MODELS[selectedModelIndex];
  const closestModels = model && selectedCompany ? findClosestModels(model, selectedCompany, 3) : [];
  const closest = closestModels[0] || null;

  modelScore.textContent = model ? model.score : "";
  renderPriceNote(modelPrice, model);
  modelDeprecated.hidden = !model || !model.deprecated;
  swapButton.disabled = !closest;

  if (!closest) {
    result.hidden = true;
    message.hidden = false;
    if (MODELS.length === 0) message.textContent = "No models in the list. Add models to models.js.";
    else if (!model && !selectedCompany) message.textContent = "Pick a model and a company to compare.";
    else if (!model) message.textContent = "Pick a model to compare.";
    else message.textContent = "Pick a company to compare.";
    renderPrice(model, closest);
    alignConnector();
    return;
  }

  message.hidden = true;
  result.hidden = false;
  resultName.textContent = closest.name;
  resultName.title = closest.name;
  resultScore.textContent = closest.score;
  renderPriceNote(resultPrice, closest);

  const difference = closest.score - model.score;
  resultGap.textContent = formatGap(difference);
  resultWarning.hidden = Math.round(Math.abs(difference) * 10) / 10 <= SUBSTANTIAL_GAP;
  resultDeprecated.hidden = !closest.deprecated;

  renderOtherModels(model, closestModels);
  renderPrice(model, closest);
  alignConnector();
}

// Update the page and the share link together.
function sync() {
  update();
  updateUrl();
}

// ----- Events -----

window.addEventListener("resize", alignConnector);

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
  sync();
});

// ----- Theme -----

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
  if (selectedCompany) params.set("company", selectedCompany);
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
sync();
