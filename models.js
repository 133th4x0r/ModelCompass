// Model Compass data.
//
// Scores come from the Artificial Analysis Intelligence Index.
// Edit this list by hand: add, remove or change models here.
// The company dropdown is built from this list. Do not add a
// separate company list.
//
// Order: by company name (A to Z), then by score (highest first).
//
// Format:
//   { name: "Model name", company: "Company", score: 61, deprecated: false }
//
// name        the model name. It must be unique.
// company     the company name. The company dropdown is built from this field.
// score       a single number from Artificial Analysis.
// deprecated  true if Artificial Analysis no longer lists the model, or a newer version exists.
//             The page then shows a note under the score.

const MODELS = [
  // Alibaba
  { name: "Qwen4 Max", company: "Alibaba", score: 1164, deprecated: false },
  { name: "Qwen4 35B A3B", company: "Alibaba", score: 1090, deprecated: false },
  // Amazon
  { name: "Amazon Ergo", company: "Amazon", score: 1087, deprecated: false },
  // Anthropic
  { name: "Claude Opus 5.6", company: "Anthropic", score: 1914, deprecated: false },
  { name: "Claude Fable 5.2", company: "Anthropic", score: 1441, deprecated: false },
  { name: "Claude Opus 5", company: "Anthropic", score: 1195, deprecated: true },
  { name: "Claude Sonnet 5.6", company: "Anthropic", score: 1349, deprecated: false },
  { name: "Claude Opus 5.5", company: "Anthropic", score: 1383, deprecated: true },
  { name: "Claude Sonnet 5.5", company: "Anthropic", score: 1308, deprecated: true },
  { name: "Claude Sonnet 5", company: "Anthropic", score: 1103, deprecated: true },
  { name: "Claude Haiku 5.5", company: "Anthropic", score: 1112, deprecated: false },
  // DeepSeek
  { name: "DeepSeek V4.1 Flash 1214", company: "DeepSeek", score: 1154, deprecated: false },
  { name: "DeepSeek V4.1 Flash 1017", company: "DeepSeek", score: 1102, deprecated: true },
  // Google
  { name: "Gemini 4 Neon", company: "Google", score: 59, deprecated: false },
  { name: "Gemini 3.5 Flash", company: "Google", score: 55, deprecated: true },
  { name: "Gemini 4 Carbon", company: "Google", score: 55, deprecated: false },
  { name: "Gemini Helium", company: "Google", score: 55, deprecated: false },
  // InclusionAI
  { name: "Ling 3.3 Flash", company: "InclusionAI", score: 41, deprecated: false },
  // Kimi
  { name: "Kimi K3.1 Pro", company: "Kimi", score: 43, deprecated: false },
  // Meta
  { name: "Muse Wonder Full", company: "Meta", score: 46, deprecated: false },
  { name: "Muse Wonder", company: "Meta", score: 40, deprecated: false },
  { name: "Muse Ember 1.1", company: "Meta", score: 37, deprecated: false },
  { name: "Muse Glimmer 1.5", company: "Meta", score: 31, deprecated: false },
  // MiniMax
  { name: "MiniMax-M4", company: "MiniMax", score: 43, deprecated: false },
  // Mistral
  { name: "Mistral 5 Flash", company: "Mistral", score: 37, deprecated: false },
  { name: "Mistral Large 4", company: "Mistral", score: 24, deprecated: false },
  // NVIDIA
  { name: "Nemotron 3 Ultra", company: "NVIDIA", score: 873, deprecated: true },
  { name: "Nemotron 3 Super 120B A12B", company: "NVIDIA", score: 1360, deprecated: false },
  { name: "Nemotron 3.5 Lightning 30B A3B", company: "NVIDIA", score: 1351, deprecated: true },
  { name: "Nemotron 3.5 Super VL 120B A12B", company: "NVIDIA", score: 880, deprecated: false },
  // OpenAI
  { name: "GPT-6.3 Astra", company: "OpenAI", score: 1395, deprecated: false },
  { name: "GPT-5.4", company: "OpenAI", score: 1475, deprecated: true },
  { name: "GPT-6.2 Sol", company: "OpenAI", score: 1219, deprecated: false },
  { name: "GPT-5.4 Mini", company: "OpenAI", score: 1447, deprecated: true },
  { name: "GPT-6.1 Terra", company: "OpenAI", score: 1237, deprecated: false },
  { name: "GPT-6 Luna", company: "OpenAI", score: 1092, deprecated: false },
  { name: "GPT-4 (0613)", company: "OpenAI", score: 1277, deprecated: true },
  // Reflection
  { name: "Beam 1.0", company: "Reflection", score: 15, deprecated: false },
  // SpaceXAI
  { name: "Grok 4.7", company: "SpaceXAI", score: 34, deprecated: false },
  // Thinking Machines
  { name: "Inkling 2 Small", company: "Thinking Machines", score: 28, deprecated: false },
  // Upstage
  { name: "Solar Mini 4.5", company: "Upstage", score: 23, deprecated: false },
  // Z.ai
  { name: "GLM-5.4", company: "Z.ai", score: 37, deprecated: false },
];
