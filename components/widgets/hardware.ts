// Shared numbers for the Module 4 widgets. Model shapes are typical open
// models of each size; device figures are vendor specs as of December 2026.

export const models = [
  { name: "1B", params: 1.24, kvKiB: 32, example: "Llama 3.2 1B" },
  { name: "3B", params: 3.21, kvKiB: 112, example: "Llama 3.2 3B" },
  { name: "8B", params: 8.03, kvKiB: 128, example: "Llama 3.1 8B" },
  { name: "14B", params: 14.7, kvKiB: 192, example: "Qwen2.5 14B" },
  { name: "32B", params: 32.5, kvKiB: 256, example: "Qwen2.5 32B" },
  { name: "70B", params: 70.6, kvKiB: 320, example: "Llama 3.1 70B" },
];

// Bits per weight. Q4_K_M and Q8_0 are llama.cpp (GGUF) formats; their
// averages include the per-block scales.
export const formats = [
  { name: "FP16", bits: 16 },
  { name: "Q8_0", bits: 8.5 },
  { name: "Q4_K_M", bits: 4.9 },
];

export const devices = [
  { name: "16 GB laptop, CPU only (DDR5)", memoryGB: 16, usableGB: 11, bandwidth: 90 },
  { name: "MacBook M5, 16 GB", memoryGB: 16, usableGB: 11, bandwidth: 153 },
  { name: "MacBook M5 Pro, 48 GB", memoryGB: 48, usableGB: 36, bandwidth: 307 },
  { name: "RTX 5060 Ti, 16 GB VRAM", memoryGB: 16, usableGB: 15, bandwidth: 448 },
  { name: "RTX 5090, 32 GB VRAM", memoryGB: 32, usableGB: 31, bandwidth: 1792 },
];

export const GB = 1e9;
export const weightsGB = (params: number, bits: number) => (params * 1e9 * bits) / 8 / GB;
export const kvGB = (kvKiB: number, tokens: number) => (kvKiB * 1024 * tokens) / GB;
