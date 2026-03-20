export interface Template {
  id: string;
  name: string;
  category: string;
  cover: string;
  prompt: string;
  negativePrompt: string;
  aspectRatio: string;
  outputSize: string;
  gradient: string; // For placeholder cover display
}

export const CATEGORIES = ['全部', '证件照', '商务', '职业', '通用'] as const;

export const templates: Template[] = [
  {
    id: 'tpl_001',
    name: '白底证件照',
    category: '证件照',
    cover: '/covers/tpl_001.jpg',
    prompt: 'A standard Chinese ID photo of a young professional, pure white background (#FFFFFF), wearing a dark navy formal suit with white shirt and subtle tie, facing directly forward with neutral composed expression, shoulders straight and centered, even soft flat studio lighting with no shadows on background, skin retouched naturally, sharp focus on face, passport photo style framing from chest up, 8K resolution, photorealistic',
    negativePrompt: 'blurry, distorted face, extra fingers, cartoon, anime, painting, low quality, dark background, shadows on background, tilted head, accessories, sunglasses, hat',
    aspectRatio: '3:4',
    outputSize: '1024x1024',
    gradient: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 50%, #f0f2f5 100%)',
  },
  {
    id: 'tpl_002',
    name: '蓝底证件照',
    category: '证件照',
    cover: '/covers/tpl_002.jpg',
    prompt: 'A standard Chinese ID photo of a young professional, solid medium blue background (#438EDB), wearing a dark formal suit with white collared shirt, facing directly forward with calm professional expression, shoulders straight and centered, even flat studio lighting with no shadows on blue background, natural skin tone, sharp focus on face, passport photo style framing from chest up, 8K resolution, photorealistic',
    negativePrompt: 'blurry, distorted face, extra fingers, cartoon, anime, painting, low quality, gradient background, shadows on background, tilted head, accessories, sunglasses',
    aspectRatio: '3:4',
    outputSize: '1024x1024',
    gradient: 'linear-gradient(135deg, #4a90d9 0%, #357abd 50%, #5a9de0 100%)',
  },
  {
    id: 'tpl_003',
    name: '商务正装',
    category: '商务',
    cover: '/covers/tpl_003.jpg',
    prompt: 'A premium corporate executive portrait of a confident professional, wearing a tailored charcoal black suit with crisp white shirt and silk tie, dark navy gradient studio background with subtle vignette, Rembrandt studio lighting with soft key light from 45 degrees and gentle fill light, sharp focus on face with slight bokeh on shoulders, composed confident expression with slight smile, half body shot from waist up, magazine editorial quality, 8K photorealistic',
    negativePrompt: 'blurry, distorted face, extra fingers, cartoon, anime, low quality, casual clothing, t-shirt, outdoor, harsh shadows, overexposed',
    aspectRatio: '4:5',
    outputSize: '1024x1024',
    gradient: 'linear-gradient(135deg, #2c3e50 0%, #34495e 50%, #3d566e 100%)',
  },
  {
    id: 'tpl_004',
    name: '高级灰背景',
    category: '商务',
    cover: '/covers/tpl_004.jpg',
    prompt: 'An elegant professional portrait on a smooth premium grey gradient background transitioning from light silver to medium grey, wearing smart business casual attire with blazer and open collar shirt, soft cinematic rim lighting with gentle hair light creating depth separation from background, approachable warm expression with natural smile, half body composition, shallow depth of field, fashion photography style, clean modern aesthetic, 8K photorealistic',
    negativePrompt: 'blurry, distorted face, extra fingers, cartoon, anime, low quality, harsh lighting, flat lighting, busy background, wrinkled clothes',
    aspectRatio: '4:5',
    outputSize: '1024x1024',
    gradient: 'linear-gradient(135deg, #667085 0%, #8896aa 50%, #9aa5b4 100%)',
  },
  {
    id: 'tpl_005',
    name: '教师形象照',
    category: '职业',
    cover: '/covers/tpl_005.jpg',
    prompt: 'A warm approachable portrait of a professional teacher or educator, wearing smart casual attire with a neat collared shirt or light cardigan, soft warm-toned background in beige and light brown tones like a library or study setting, warm golden hour style studio lighting with soft diffusion, kind gentle smile with approachable eyes, half body shot, natural skin tones, bookish intellectual atmosphere, 8K photorealistic, soft and inviting mood',
    negativePrompt: 'blurry, distorted face, extra fingers, cartoon, anime, low quality, harsh lighting, cold tones, formal suit, stern expression, dark background',
    aspectRatio: '4:5',
    outputSize: '1024x1024',
    gradient: 'linear-gradient(135deg, #e8d5b7 0%, #d4b896 50%, #c9a882 100%)',
  },
  {
    id: 'tpl_006',
    name: '医生形象照',
    category: '职业',
    cover: '/covers/tpl_006.jpg',
    prompt: 'A professional medical doctor portrait, wearing a clean pressed white lab coat over a light blue collared shirt with a stethoscope around the neck, clean bright white to light blue gradient clinical background, bright even studio lighting suggesting a clean medical environment, trustworthy reassuring expression with composed gentle smile, half body shot from waist up, crisp sharp focus, medical professional photography style, 8K photorealistic',
    negativePrompt: 'blurry, distorted face, extra fingers, cartoon, anime, low quality, dark background, casual clothing, wrinkled coat, messy hair, harsh shadows',
    aspectRatio: '4:5',
    outputSize: '1024x1024',
    gradient: 'linear-gradient(135deg, #e8f4f8 0%, #d1ecf1 50%, #bee5eb 100%)',
  },
  {
    id: 'tpl_007',
    name: '简历头像',
    category: '通用',
    cover: '/covers/tpl_007.jpg',
    prompt: 'A clean professional LinkedIn-style headshot portrait, wearing a modern business casual outfit with neat blazer and collared shirt, light neutral grey background with subtle gradient, professional studio lighting with soft box from front creating even illumination, confident approachable smile, shoulders up tight framing centered composition, clean and polished look suitable for resume and professional profiles, sharp focus on eyes, 8K photorealistic',
    negativePrompt: 'blurry, distorted face, extra fingers, cartoon, anime, low quality, full body, dark background, dramatic lighting, heavy makeup, casual t-shirt',
    aspectRatio: '1:1',
    outputSize: '1024x1024',
    gradient: 'linear-gradient(135deg, #dfe6ed 0%, #c8d6e5 50%, #b8c9db 100%)',
  },
  {
    id: 'tpl_008',
    name: '社交头像',
    category: '通用',
    cover: '/covers/tpl_008.jpg',
    prompt: 'A modern stylish social media profile portrait, wearing a trendy casual yet polished outfit, soft dreamy bokeh background with blurred warm city lights or nature greenery, natural golden hour lighting with lens flare, friendly charismatic expression with genuine warm smile, shoulders up composition slightly off-center for dynamic feel, shallow depth of field, lifestyle photography aesthetic, Instagram influencer style, vibrant yet natural colors, 8K photorealistic',
    negativePrompt: 'blurry face, distorted face, extra fingers, cartoon, anime, low quality, full body, studio background, formal suit, stiff pose, flat lighting, dull colors',
    aspectRatio: '1:1',
    outputSize: '1024x1024',
    gradient: 'linear-gradient(135deg, #a18cd1 0%, #9b8ec4 50%, #7c83c4 100%)',
  },
];
