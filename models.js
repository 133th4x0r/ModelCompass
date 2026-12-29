// Model Compass data.
//
// Scores come from the Artificial Analysis Intelligence Index.
// Edit this list by hand: add, remove or change models here.
// The company dropdown is built from this list. Do not add a
// separate company list.
//
// Format:
//   { name: "Model name", company: "Company", score: 61, deprecated: false }
//
// name        the model name. It must be unique.
// company     the company name. The company dropdown is built from this field.
// score       a single number from Artificial Analysis.
// deprecated  true if Artificial Analysis no longer lists the model.
//             The page then shows a note under the score.
//
// The sample values below are placeholders. Replace them with the
// scores you read from Artificial Analysis.

const MODELS = [
  { name: "DeepSeek V4.1 Flash 1214", company: "DeepSeek", score: 61 },
  { name: "Claude Opus 5", company: "Anthropic", score: 65 },
  { name: "Claude Sonnet 5", company: "Anthropic", score: 58 },
  { name: "GPT-5.4", company: "OpenAI", score: 66 },
  { name: "GPT-5.4 mini", company: "OpenAI", score: 57 },
  { name: "Gemini 3.5 Pro", company: "Google", score: 67 },
  { name: "Gemini 3.5 Flash", company: "Google", score: 56 },
  { name: "Grok 5", company: "xAI", score: 62 },
  { name: "Qwen 4 Max", company: "Alibaba", score: 59 },
  { name: "Mistral Large 3", company: "Mistral AI", score: 54 },
];
