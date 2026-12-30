# Model Compass

Compare AI models from different companies by score. Pick a model and a company. Model Compass shows the model from that company with the closest score. Both pickers have a search bar: type to filter the list, then click a result or press Enter for the first match.

Scores come from the [Artificial Analysis](https://artificialanalysis.ai/) Intelligence Index. You enter them by hand in `models.js`.

## Run the site

Open `index.html` in a browser. Or start a local server:

```sh
python -m http.server 8123
```

Then open http://127.0.0.1:8123/.

## Add or change models

Edit `models.js`. Each model is one object:

```js
{ name: "DeepSeek V4.1 Flash 1214", company: "DeepSeek", score: 61, deprecated: false },
```

- `name` is the model name. It must be unique.
- `company` is the company name. The company dropdown is built from this field.
- `score` is a single number.
- `deprecated` is `true` or `false`. Set it to `true` if Artificial Analysis no longer lists the model, or if a newer version exists. The page then shows a note under the score: "Disclaimer: This model is considered deprecated by Artificial Analysis. This score may be outdated."

## How the match works

- The company picker hides the company of the selected model. The two models in a comparison never come from the same company.
- The site picks the model from the selected company with the smallest difference in score.
- If two models in that company have the same score difference, the site shows the first one in the list.
- If the closest model is more than 15 points away from the chosen model, the page shows a warning that suggests another company. Change `SUBSTANTIAL_GAP` in `app.js` to adjust the threshold.
