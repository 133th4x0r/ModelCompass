// Model Compass data.
//
// Scores come from the Epoch Capabilities Index.
// Edit this list by hand: add, remove or change models here.
// The company dropdown is built from this list. Do not add a
// separate company list.
//
// Order: by company name (A to Z), then by score (highest first).
//
// Format:
//   { name: "Model name", company: "Company", score: 61, deprecated: false, inputPrice: null }
//
// name        the model name. It must be unique.
// company     the company name. The company dropdown is built from this field.
// score       a single number from Epoch.
// deprecated  true if a newer version of the same model exists.
//             The page then shows a note under the score.
// inputPrice  price in US dollars per million input tokens.
//             Use null while the price is not known. The price
//             comparison is hidden until both models have a price.

const MODELS = [
  // Alibaba
  { name: "Qwen4 Max", company: "Alibaba", score: 160, deprecated: false, inputPrice: 1.425 },
  { name: "Qwen4 35B A3B", company: "Alibaba", score: 151, deprecated: false, inputPrice: 0.06 },
  // Amazon
  { name: "Amazon Ergo", company: "Amazon", score: 157, deprecated: false, inputPrice: 1 },
  // Anthropic
  { name: "Claude Opus 5.6", company: "Anthropic", score: 176, deprecated: false, inputPrice: 4 },
  { name: "Claude Fable 5.2", company: "Anthropic", score: 173, deprecated: false, inputPrice: 8 },
  { name: "Claude Sonnet 5.6", company: "Anthropic", score: 170, deprecated: false, inputPrice: 2 },
  { name: "Claude Opus 5.5", company: "Anthropic", score: 169, deprecated: true, inputPrice: 4 },
  { name: "Claude Sonnet 5.5", company: "Anthropic", score: 166, deprecated: true, inputPrice: 2 },
  { name: "Claude Opus 5", company: "Anthropic", score: 165, deprecated: true, inputPrice: 5 },
  { name: "Claude Haiku 5.5", company: "Anthropic", score: 160, deprecated: false, inputPrice: 0.10 },
  { name: "Claude Sonnet 5", company: "Anthropic", score: 157, deprecated: true, inputPrice: 2 },
  // ByteDance
  { name: "Doubao-Seed-2.0 Pro", company: "ByteDance", score: 150, deprecated: false, inputPrice: null },
  // DeepSeek
  { name: "DeepSeek V4.1 Flash 1214", company: "DeepSeek", score: 160, deprecated: false, inputPrice: 0.15 },
  { name: "DeepSeek V4.1 Flash 1017", company: "DeepSeek", score: 159, deprecated: true, inputPrice: 0.15 },
  // Google
  { name: "Gemini 4 Neon", company: "Google", score: 171, deprecated: false, inputPrice: 3 },
  { name: "Gemini 4 Carbon", company: "Google", score: 170, deprecated: false, inputPrice: 4 },
  { name: "Gemini Helium", company: "Google", score: 167, deprecated: false, inputPrice: 1.50 },
  { name: "Gemini 4 Argon", company: "Google", score: 167, deprecated: true, inputPrice: 4 },
  { name: "Gemini 3.5 Flash", company: "Google", score: 155, deprecated: false, inputPrice: 1.50 },
  // Kimi
  { name: "Kimi K3.1 Pro", company: "Kimi", score: 161, deprecated: false, inputPrice: 2.00 },
  { name: "Kimi K3", company: "Kimi", score: 158, deprecated: true, inputPrice: 3.00 },
  // Meta
  { name: "Muse Wonder", company: "Meta", score: 162, deprecated: false, inputPrice: 4 },
  { name: "Muse Ember 1.1", company: "Meta", score: 160, deprecated: false, inputPrice: 0.07 },
  { name: "Muse Spark 1.3", company: "Meta", score: 158, deprecated: false, inputPrice: 1.25 },
  { name: "Muse Glimmer 1.5", company: "Meta", score: 156, deprecated: false, inputPrice: 0.30 },
  // MiniMax
  { name: "MiniMax-M3", company: "MiniMax", score: 149, deprecated: false, inputPrice: 0.30 },
  // Mistral
  { name: "Mistral 5 Flash Preview", company: "Mistral", score: 160, deprecated: false, inputPrice: 0.21 },
  { name: "Mistral 5 Nano Preview", company: "Mistral", score: 157, deprecated: false, inputPrice: 0.105 },
  { name: "Mistral Large 4", company: "Mistral", score: 154, deprecated: false, inputPrice: 0.70 },
  // NVIDIA
  { name: "Nemotron 3 Ultra", company: "NVIDIA", score: 147, deprecated: false, inputPrice: 0.50 },
  // OpenAI
  { name: "GPT-Ada", company: "OpenAI", score: 178, deprecated: false, inputPrice: null },
  { name: "GPT-6.3 Astra", company: "OpenAI", score: 175, deprecated: false, inputPrice: 8 },
  { name: "GPT-6.2 Astra", company: "OpenAI", score: 171, deprecated: true, inputPrice: 8 },
  { name: "GPT-6.2 Sol", company: "OpenAI", score: 170, deprecated: false, inputPrice: 2 },
  { name: "GPT-6 Astra", company: "OpenAI", score: 170, deprecated: true, inputPrice: 10 },
  { name: "GPT-6.1 Sol", company: "OpenAI", score: 168, deprecated: true, inputPrice: 2 },
  { name: "GPT-6.1 Terra", company: "OpenAI", score: 168, deprecated: false, inputPrice: 1 },
  { name: "GPT-5.4", company: "OpenAI", score: 158, deprecated: true, inputPrice: 2.50 },
  { name: "GPT-6 Luna", company: "OpenAI", score: 157, deprecated: false, inputPrice: 0.10 },
  { name: "GPT-5.4 Mini", company: "OpenAI", score: 149, deprecated: true, inputPrice: 0.75 },
  // Reflection
  { name: "Beam 1.0", company: "Reflection", score: 151, deprecated: false, inputPrice: 0.40 },
  // SpaceXAI
  { name: "Grok 4.6", company: "SpaceXAI", score: 158, deprecated: true, inputPrice: 2 },
  { name: "Grok 4.7", company: "SpaceXAI", score: 156, deprecated: false, inputPrice: 2 },
  // Tencent
  { name: "Tencent Hy4", company: "Tencent", score: 160, deprecated: false, inputPrice: 0.834 },
  // Thinking Machines
  { name: "Inkling 2 Small", company: "Thinking Machines", score: 158, deprecated: false, inputPrice: 0.30 },
  // Xiaomi
  { name: "MiMo-V2.6 Pro", company: "Xiaomi", score: 158, deprecated: false, inputPrice: 0.435 },
  // Z.ai
  { name: "GLM-5.4", company: "Z.ai", score: 157, deprecated: false, inputPrice: 1.40 },
  { name: "GLM-5.3 Flash", company: "Z.ai", score: 153, deprecated: false, inputPrice: 0.15 },
];
