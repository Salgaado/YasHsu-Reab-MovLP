// Gera versões .webp redimensionadas das fotos usadas na página.
// Uso: npm run optimize-images
// Saída: public/assets/optimized/*.webp (os originais não são alterados)
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const SRC = 'public/assets/Clinica Yasmim';
const OUT = 'public/assets/optimized';

const IMAGES = [
  // Hero / ambiente
  { src: 'ambiente/WhatsApp Image 2026-04-24 at 12.53.56 (1).jpeg', out: 'hero-ambiente', width: 1600 },
  { src: 'ambiente/WhatsApp Image 2026-04-24 at 12.53.55 (2).jpeg', out: 'ambiente-pilates', width: 900 },
  { src: 'ambiente/WhatsApp Image 2026-04-24 at 12.53.57 (1).jpeg', out: 'ambiente-fisioterapia', width: 700 },
  { src: 'ambiente/WhatsApp Image 2026-04-24 at 12.53.48 (1).jpeg', out: 'ambiente-atendimento', width: 700 },
  { src: 'ambiente/WhatsApp Image 2026-04-24 at 12.53.56 (4).jpeg', out: 'recepcao', width: 1600 },
  // Atendimentos / especialidades
  { src: 'sequência/WhatsApp Image 2026-05-04 at 01.06.57 (1).jpeg', out: 'quiropraxia-atendimento', width: 900 },
  { src: 'sequência/WhatsApp Image 2026-05-04 at 01.06.57 (2).jpeg', out: 'pilates-cadillac', width: 800 },
  { src: 'sequência/WhatsApp Image 2026-05-04 at 01.07.49.jpeg', out: 'pilates-fortalecimento', width: 800 },
  { src: 'sequência/WhatsApp Image 2026-05-04 at 01.06.57.jpeg', out: 'pilates-grupo', width: 800 },
  { src: 'exemplares/WhatsApp Image 2026-05-04 at 23.57.35 (1).jpeg', out: 'pilates-reformer', width: 800 },
  { src: 'exemplares/WhatsApp Image 2026-05-04 at 23.57.35.jpeg', out: 'pilates-exercicio', width: 800 },
  { src: 'exemplares/WhatsApp Image 2026-05-04 at 23.57.34.jpeg', out: 'quiropraxia-clinica', width: 800 },
  { src: 'exemplares/WhatsApp Image 2026-05-04 at 23.57.34 (1).jpeg', out: 'quiropraxia-cervical', width: 800 },
  // Antes e depois
  { src: 'antes e depois/WhatsApp Image 2026-05-04 at 23.40.12.jpeg', out: 'resultado-postural-antes', width: 800 },
  { src: 'antes e depois/WhatsApp Image 2026-05-04 at 23.40.12 (1).jpeg', out: 'resultado-postural-depois', width: 800 },
  { src: 'antes e depois/WhatsApp Image 2026-05-04 at 23.40.24 (1).jpeg', out: 'resultado-pes-antes', width: 800 },
  { src: 'antes e depois/WhatsApp Image 2026-05-04 at 23.40.24.jpeg', out: 'resultado-pes-depois', width: 800 },
  // Equipe
  { src: 'profissionais/ChatGPT Image 4 de mai. de 2026, 23_28_18.png', out: 'equipe-yasmim', width: 800 },
  { src: 'profissionais/563366015_18087746434921189_6093845745536285007_n.jpg', out: 'equipe-luciana', width: 800 },
];

await mkdir(OUT, { recursive: true });

for (const { src, out, width } of IMAGES) {
  const info = await sharp(path.join(SRC, src))
    .rotate() // respeita orientação EXIF (fotos de WhatsApp)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(path.join(OUT, `${out}.webp`));
  console.log(`${out}.webp\t${info.width}x${info.height}\t${Math.round(info.size / 1024)} KB`);
}
