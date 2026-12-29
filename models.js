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

const MODELS = [
  // DeepSeek
  { name: "DeepSeek V4.1 Flash 1214", company: "DeepSeek", score: 40, deprecated: false },
  { name: "DeepSeek V4.1 Flash 1017", company: "DeepSeek", score: 31, deprecated: true },
  // Anthropic
  { name: "Claude Opus 5.6", company: "Anthropic", score: 65, deprecated: false },
  { name: "Claude Fable 5.2", company: "Anthropic", score: 62, deprecated: false },
  { name: "Claude Opus 5", company: "Anthropic", score: 61, deprecated: true },
  { name: "Claude Sonnet 5", company: "Anthropic", score: 53, deprecated: true },
  // NVIDIA
  { name: "Nemotron 3.5 Super VL", company: "NVIDIA", score: 13, deprecated: false },
  { name: "Nemotron 3.5 Lightning", company: "NVIDIA", score: 24, deprecated: true },
  { name: "Nemotron 3 Ultra 550B A55B", company: "NVIDIA", score: 47.7, deprecated: true },
  // OpenAI
  { name: "GPT-6.3 Astra", company: "OpenAI", score: 61, deprecated: false },
  { name: "GPT-6.2 Sol", company: "OpenAI", score: 54, deprecated: false },
  { name: "GPT-5.4", company: "OpenAI", score: 57, deprecated: true },
  { name: "GPT-5.4 mini", company: "OpenAI", score: 48, deprecated: true },
  // Google
  { name: "Gemini 4 Neon", company: "Google", score: 59, deprecated: false },
  { name: "Gemini 3.5 Flash", company: "Google", score: 55, deprecated: true },
  // SpaceXAI
  { name: "Grok 4.7", company: "SpaceXAI", score: 34, deprecated: false },
  // Alibaba
  { name: "Qwen 4 Max", company: "Alibaba", score: 39, deprecated: false },
  // Mistral
  { name: "Mistral Large 4", company: "Mistral AI", score: 24, deprecated: false },
];
