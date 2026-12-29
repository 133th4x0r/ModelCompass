// Model Compass logic: pick one model and one company, then find the
// model from that company with the closest score.

const modelSelect = document.getElementById("model-select");
const companySelect = document.getElementById("company-select");
const modelScore = document.getElementById("model-score");
const modelDeprecated = document.getElementById("model-deprecated");
const result = document.getElementById("result");
const resultName = document.getElementById("result-name");
const resultScore = document.getElementById("result-score");
const resultDeprecated = document.getElementById("result-deprecated");
const message = document.getElementById("message");

// Companies in alphabetical order, built from the model list.
function getCompanies(models) {
  const names = new Set(models.map((m) => m.company));
  return [...names].sort((a, b) => a.localeCompare(b));
}

// Fill the model dropdown. Models are grouped by company.
function fillModelSelect() {
  modelSelect.innerHTML = "";
  for (const company of getCompanies(MODELS)) {
    const group = document.createElement("optgroup");
    group.label = company;

    const models = MODELS
      .map((model, index) => ({ model, index }))
      .filter(({ model }) => model.company === company)
      .sort((a, b) => b.model.score - a.model.score || a.model.name.localeCompare(b.model.name));

    for (const { model, index } of models) {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = model.name;
      group.appendChild(option);
    }
    modelSelect.appendChild(group);
  }
}

// Fill the company dropdown. The selected model's company is left out,
// so the two models in the comparison never come from the same company.
function fillCompanySelect(selectedModel) {
  const previous = companySelect.value;
  companySelect.innerHTML = "";

  for (const company of getCompanies(MODELS)) {
    if (company === selectedModel.company) continue;
    const option = document.createElement("option");
    option.value = company;
    option.textContent = company;
    companySelect.appendChild(option);
  }

  // Keep the previous company if it is still in the list.
  if ([...companySelect.options].some((o) => o.value === previous)) {
    companySelect.value = previous;
  }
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

function update() {
  const model = MODELS[Number(modelSelect.value)];
  if (!model) {
    modelScore.textContent = "";
    modelDeprecated.hidden = true;
    result.hidden = true;
    message.hidden = false;
    message.textContent = "No models in the list. Add models to models.js.";
    return;
  }

  modelScore.textContent = model.score;
  modelDeprecated.hidden = !model.deprecated;

  const company = companySelect.value;
  const closest = company ? findClosest(model, company) : null;

  if (!closest) {
    result.hidden = true;
    message.hidden = false;
    message.textContent = "No other company to compare with.";
    return;
  }

  message.hidden = true;
  result.hidden = false;
  resultName.textContent = closest.name;
  resultScore.textContent = closest.score;
  resultDeprecated.hidden = !closest.deprecated;
}

function onModelChange() {
  const model = MODELS[Number(modelSelect.value)];
  if (!model) return;
  fillCompanySelect(model);
  update();
}

fillModelSelect();
if (MODELS.length > 0) {
  modelSelect.value = "0";
  onModelChange();
} else {
  update();
}

modelSelect.addEventListener("change", onModelChange);
companySelect.addEventListener("change", update);
