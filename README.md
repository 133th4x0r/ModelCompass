# Model Compass 🧭

Model Compass helps you compare AI models by using companies you're already familiar with as a reference. Pick any model in the first box and a company in the second box. Model Compass will show you the model from that company with the closest score.

Scores come from the [Epoch Capabilities Index](https://epoch.ai/eci). You enter them by hand in `models.js`.

## Run the site

Open `index.html` in a browser. Or start a local server:

```sh
python -m http.server 8123
```

Then open http://127.0.0.1:8123/.

## Share a result

The address bar always shows the current pick, for example `?model=GPT-6.3+Astra&company=Anthropic`. Copy the link to share the result or bookmark it. A link with an unknown model or company name still opens the site and ignores the bad name.

## Add or change models

Edit `models.js`. Each model is one object:

```js
{ name: "DeepSeek V4.1 Flash 1214", company: "DeepSeek", score: 61, deprecated: false, inputPrice: 0.15 },
```

- `name` is the model name. It must be unique.
- `company` is the company name. The company picker is built from this field.
- `score` is a single number.
- `deprecated` is `true` or `false`. Set it to `true` if a newer version of the same model exists. The page then shows a note under the score: "Disclaimer: This model is considered deprecated by Model Compass. This score may be outdated."
- `inputPrice` is the price in US dollars per million input tokens, for example `1.25`. Enter a number, not text. Use `null` while the price is not known. The price line shows "No listed price" when the price is `null`. The price comparison hides itself until both compared models have a price. The price line shows every digit of the number you enter, so enter only the digits you want to show.
- When you change a price, also bump `models.js?v=1` in `index.html`, so browsers load the new prices.

## How the match works

- The company picker hides the company of the selected model. The two models in a comparison never come from the same company.
- The site picks the model from the selected company with the smallest difference in score.
- The site shows the closest model as the main result. It also lists up to two more close models from that company, nearest first. If two models have the same score difference, they are listed in their order from the list.
- A model is listed as another close model only if its gap from your model is no more than 8 points larger than the gap of the closest model. Change `CLOSE_MARGIN` in `app.js` to adjust this.
- If the closest model is more than 24 points away from the chosen model, the page shows a warning that suggests another company. Change `SUBSTANTIAL_GAP` in `app.js` to adjust the threshold.
