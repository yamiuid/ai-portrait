/**
 * AI Portrait Generation API Service
 *
 * Uses the nano-banana-pro model via api.gpt.ge for image generation.
 * Supports image-to-image (edits) with fallback to text-to-image (generations).
 * Falls back to mock mode if the API is unreachable.
 */

import { templates } from '../data/templates';

export interface GenerateRequest {
  photo: File;
  templateId: string;
}

export interface GenerateResponse {
  images: string[];
  taskId: string;
}

export interface GenerationError {
  code: string;
  message: string;
}

// ============================================================
// Configuration
// ============================================================
const API_CONFIG = {
  baseUrl: 'https://api.gpt.ge',
  apiKey: 'sk-GCypf01ZHhGwYsZP034d9d7dC4De416dA0F71f693a2336A1',
  model: 'nano-banana-2',
  size: '1024x1024' as const,
  timeout: 60000,
};

// ============================================================
// Helper: get template prompt by ID
// ============================================================
function getTemplatePrompt(templateId: string): string {
  const tpl = templates.find((t) => t.id === templateId);
  return tpl?.prompt || 'professional portrait photo, studio lighting, high quality';
}

// ============================================================
// API call: Image-to-Image (edits endpoint)
// ============================================================
async function callImageEdit(
  photo: File,
  prompt: string,
  signal: AbortSignal
): Promise<string> {
  const formData = new FormData();
  formData.append('model', API_CONFIG.model);
  formData.append('image', photo);
  formData.append('prompt', prompt);
  formData.append('n', '1');
  formData.append('size', API_CONFIG.size);
  formData.append('response_format', 'url');

  const response = await fetch(`${API_CONFIG.baseUrl}/v1/images/edits`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${API_CONFIG.apiKey}` },
    body: formData,
    signal,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.data[0].url;
}

// ============================================================
// API call: Text-to-Image (generations endpoint, fallback)
// ============================================================
async function callImageGeneration(
  prompt: string,
  signal: AbortSignal
): Promise<string> {
  const response = await fetch(`${API_CONFIG.baseUrl}/v1/images/generations`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_CONFIG.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: API_CONFIG.model,
      prompt,
      n: 1,
      size: API_CONFIG.size,
      response_format: 'url',
    }),
    signal,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.data[0].url;
}

// ============================================================
// Generate a single image with edits → generations fallback
// ============================================================
async function generateSingleImage(
  photo: File,
  prompt: string,
  variationIndex: number,
  signal: AbortSignal
): Promise<string> {
  // Add slight variation to each prompt so we get different results
  const variations = [
    '',
    ', slight smile, warm tone',
    ', confident expression, cool tone',
    ', natural look, soft lighting',
  ];
  const fullPrompt = prompt + (variations[variationIndex] || '');

  try {
    // Try image-to-image first (preserves user's face)
    return await callImageEdit(photo, fullPrompt, signal);
  } catch (editErr) {
    console.warn('Image edit failed, falling back to text-to-image:', editErr);
    // Fall back to text-to-image
    return await callImageGeneration(fullPrompt, signal);
  }
}

// ============================================================
// Public API
// ============================================================

/**
 * Generate portrait images from a photo and template.
 * Makes 4 parallel API calls for 4 image variations.
 */
export async function generatePortrait(
  request: GenerateRequest
): Promise<GenerateResponse> {
  const prompt = getTemplatePrompt(request.templateId);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

  try {
    // Launch 4 parallel generation requests
    const promises = Array.from({ length: 4 }, (_, i) =>
      generateSingleImage(request.photo, prompt, i, controller.signal)
    );

    const images = await Promise.all(promises);

    return {
      images,
      taskId: `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw { code: 'TIMEOUT', message: '请求超时，请重试' } as GenerationError;
    }
    if (err instanceof Error) {
      throw {
        code: 'GENERATION_FAILED',
        message: err.message || '生成失败，请重试',
      } as GenerationError;
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Download an image as a JPG file.
 */
export function downloadImage(imageUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = imageUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
