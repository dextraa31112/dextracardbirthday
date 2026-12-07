import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { CardData, THEME_CONFIGS } from '../types/card';

export function slugifyFilename(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return cleaned || 'kartu-ulang-tahun';
}

export function resizeImageFileToDataUrl(file: File, maxDim = 1280, quality = 0.86): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file audio.'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

async function resolveImageToDataUrl(src: string): Promise<string> {
  if (src.startsWith('data:')) return src;
  try {
    const res = await fetch(src);
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Gagal mengonversi gambar.'));
      reader.readAsDataURL(blob);
    });
  } catch {
    return src;
  }
}

export async function generateCardPdf(
  element: HTMLElement,
  recipient: string,
  pageBgHex: string
): Promise<void> {
  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: pageBgHex,
    filter: (node) => {
      if (node instanceof HTMLElement && node.dataset.pdfIgnore === 'true') {
        return false;
      }
      return true;
    },
  });

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Gagal merender pratinjau kartu ke PDF.'));
    img.src = dataUrl;
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Fill A4 background with the active card theme canvas color
  pdf.setFillColor(pageBgHex);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  const margin = 10;
  const maxW = pageWidth - margin * 2;
  const maxH = pageHeight - margin * 2;
  const imgRatio = img.width / img.height;

  let drawW = maxW;
  let drawH = drawW / imgRatio;

  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * imgRatio;
  }

  const offsetX = (pageWidth - drawW) / 2;
  const offsetY = (pageHeight - drawH) / 2;

  pdf.addImage(dataUrl, 'PNG', offsetX, offsetY, drawW, drawH, undefined, 'FAST');
  pdf.save(`kartu-ulang-tahun-${slugifyFilename(recipient)}.pdf`);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function exportStandaloneHtml(data: CardData): Promise<void> {
  const theme = THEME_CONFIGS[data.theme];
  const resolvedPhotos = await Promise.all(
    data.photos.map(async (photo) => ({
      ...photo,
      src: await resolveImageToDataUrl(photo.src),
    }))
  );

  const paragraphsHtml = data.letter
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p class="letter-paragraph">${escapeHtml(p)}</p>`)
    .join('\n');

  const galleryHtml = data.showGallery
    ? `
      <section class="gallery-grid" aria-label="Galeri Foto Kenangan">
        ${resolvedPhotos
          .map(
            (photo, idx) => `
          <figure class="polaroid" style="transform: rotate(${photo.tiltDeg}deg);" onclick="openLightbox(${idx})">
            <img src="${photo.src}" alt="${escapeHtml(photo.caption)}" />
            <figcaption class="polaroid-caption font-script">${escapeHtml(photo.caption)}</figcaption>
          </figure>
        `
          )
          .join('')}
      </section>
    `
    : '';

  const musicBarHtml = data.showMusicBar
    ? `
      <div class="music-bar">
        <button type="button" id="music-toggle-btn" class="music-btn" onclick="toggleMusic()">
          <span id="music-icon">&#9654;</span>
          <span id="music-label">Putar Musik</span>
        </button>
        <div class="music-info">
          <span class="music-title">${
            data.customAudioName
              ? escapeHtml(data.customAudioName)
              : 'Kotak Musik: Happy Birthday'
          }</span>
        </div>
        <div id="eq-bars" class="eq eq-paused" aria-hidden="true">
          <span class="bar bar-1"></span>
          <span class="bar bar-2"></span>
          <span class="bar bar-3"></span>
        </div>
      </div>
    `
    : '';

  const audioElementHtml = data.customAudioDataUrl
    ? `<audio id="custom-audio" loop src="${data.customAudioDataUrl}"></audio>`
    : '';

  const htmlContent = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Selamat Ulang Tahun, ${escapeHtml(data.recipient)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js"><\/script>
  <style>
    :root {
      --bg-page: ${theme.pageBg};
      --bg-card: ${theme.surfaceBg};
      --bg-soft: ${theme.softBg};
      --text-main: ${theme.textMain};
      --text-muted: ${theme.textMuted};
      --accent: ${theme.accent};
      --accent-hover: ${theme.accentHover};
      --border-card: ${theme.borderColor};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      background-color: var(--bg-page);
      color: var(--text-main);
      min-height: 100vh;
      padding: 32px 16px 56px;
      line-height: 1.6;
    }
    .font-serif { font-family: 'Playfair Display', Georgia, serif; }
    .font-script { font-family: 'Dancing Script', cursive; }
    .card-wrap {
      max-width: 780px;
      margin: 0 auto;
      background: var(--bg-card);
      border: 1px solid var(--border-card);
      border-radius: 24px;
      padding: 40px 36px;
      box-shadow: 0 24px 50px -16px rgba(15, 23, 42, 0.14);
    }
    .music-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 14px;
      background: var(--bg-soft);
      border: 1px solid var(--border-card);
      margin-bottom: 32px;
    }
    .music-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      border-radius: 10px;
      border: none;
      background: var(--accent);
      color: #ffffff;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
      white-space: nowrap;
    }
    .music-btn:hover { background: var(--accent-hover); }
    .music-info { flex: 1; min-width: 0; }
    .music-title {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: var(--text-main);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .eq { display: flex; align-items: flex-end; gap: 3px; height: 18px; }
    .bar {
      width: 3px;
      height: 16px;
      border-radius: 99px;
      background: var(--accent);
      transform-origin: bottom;
    }
    @keyframes eqB { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
    .eq-playing .bar-1 { animation: eqB 0.7s infinite ease-in-out; }
    .eq-playing .bar-2 { animation: eqB 0.52s infinite ease-in-out 0.18s; }
    .eq-playing .bar-3 { animation: eqB 0.78s infinite ease-in-out 0.34s; }
    .eq-paused .bar { transform: scaleY(0.35); }

    .hero { text-align: center; margin-bottom: 36px; }
    .meta-line { font-size: 13px; color: var(--text-muted); margin-bottom: 12px; font-weight: 500; }
    .recipient { font-size: 32px; color: var(--accent); margin-bottom: 8px; }
    .headline {
      font-size: clamp(28px, 4vw, 42px);
      line-height: 1.2;
      margin-bottom: 14px;
      text-wrap: balance;
    }
    .subtitle {
      font-size: 16px;
      color: var(--text-muted);
      max-width: 560px;
      margin: 0 auto;
    }
    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin: 32px 0 36px;
    }
    .polaroid {
      background: #ffffff;
      color: #1e293b;
      padding: 10px 10px 20px;
      border-radius: 6px;
      border: 1px solid rgba(15, 23, 42, 0.08);
      box-shadow: 0 12px 24px -6px rgba(15, 23, 42, 0.14);
      cursor: pointer;
      transition: transform 0.25s ease;
    }
    .polaroid:hover { transform: scale(1.04) rotate(0deg) !important; }
    .polaroid img {
      width: 100%;
      aspect-ratio: 4 / 3;
      object-fit: cover;
      border-radius: 3px;
      display: block;
    }
    .polaroid-caption {
      margin-top: 10px;
      font-size: 20px;
      text-align: center;
      color: #1e293b;
      line-height: 1.2;
    }
    .letter-box {
      padding-top: 28px;
      border-top: 1px solid var(--border-card);
      margin-bottom: 32px;
    }
    .letter-paragraph {
      font-size: 15.5px;
      line-height: 1.8;
      margin-bottom: 16px;
      color: var(--text-main);
    }
    .signature { margin-top: 24px; text-align: right; }
    .signature-label { font-size: 13px; color: var(--text-muted); }
    .signature-name { font-size: 32px; color: var(--accent); margin-top: 2px; }

    .gift-section {
      text-align: center;
      padding-top: 24px;
      border-top: 1px solid var(--border-card);
    }
    .gift-btn {
      padding: 12px 26px;
      border-radius: 12px;
      border: none;
      background: var(--accent);
      color: #ffffff;
      font-weight: 700;
      font-size: 15px;
      cursor: pointer;
      transition: background-color 0.2s ease, transform 0.15s ease;
    }
    .gift-btn:hover { background: var(--accent-hover); transform: translateY(-1px); }
    .wish-box {
      display: none;
      margin-top: 20px;
      padding: 20px 24px;
      border-radius: 16px;
      background: var(--bg-soft);
      border: 1px solid var(--border-card);
    }
    .wish-box.open { display: block; }
    .wish-kicker { font-size: 12px; font-weight: 700; color: var(--accent); margin-bottom: 6px; }
    .wish-text { font-size: 16px; font-weight: 600; color: var(--text-main); }

    .card-footer {
      margin-top: 28px;
      text-align: center;
      font-size: 12px;
      color: var(--text-muted);
    }

    .lightbox {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.85);
      align-items: center;
      justify-content: center;
      padding: 24px;
      z-index: 50;
    }
    .lightbox.open { display: flex; }
    .lightbox-inner {
      background: #ffffff;
      padding: 14px 14px 24px;
      border-radius: 10px;
      max-width: 640px;
      width: 100%;
      text-align: center;
      position: relative;
    }
    .lightbox-inner img {
      width: 100%;
      max-height: 70vh;
      object-fit: contain;
      border-radius: 6px;
    }
    .lightbox-cap { margin-top: 12px; font-size: 24px; color: #1e293b; }
    .lightbox-close {
      position: absolute;
      top: -14px;
      right: -14px;
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: none;
      background: #0f172a;
      color: #ffffff;
      font-weight: 700;
      cursor: pointer;
    }

    @media (max-width: 720px) {
      .card-wrap { padding: 24px 18px; }
      .gallery-grid { grid-template-columns: 1fr; gap: 22px; max-width: 320px; margin-left: auto; margin-right: auto; }
    }
  </style>
</head>
<body>
  <main class="card-wrap">
    ${musicBarHtml}
    <header class="hero">
      <p class="meta-line">${escapeHtml(data.date)}</p>
      <p class="recipient font-script">Untuk ${escapeHtml(data.recipient)},</p>
      <h1 class="headline font-serif">${escapeHtml(data.headline)}</h1>
      <p class="subtitle">${escapeHtml(data.subtitle)}</p>
    </header>

    ${galleryHtml}

    <section class="letter-box">
      ${paragraphsHtml}
      <div class="signature">
        <p class="signature-label">Dengan penuh kasih,</p>
        <p class="signature-name font-script">${escapeHtml(data.sender)}</p>
      </div>
    </section>

    <section class="gift-section">
      <button type="button" class="gift-btn" onclick="revealGift()">Buka Kado Kejutan</button>
      <div id="wish-box" class="wish-box">
        <p class="wish-kicker">Kejutan Spesial Untukmu</p>
        <p class="wish-text">${escapeHtml(data.wish)}</p>
      </div>
    </section>

    <footer class="card-footer">
      Dibuat khusus untuk ${escapeHtml(data.recipient)} &middot; ${escapeHtml(data.date)}
    </footer>
  </main>

  <div id="lightbox" class="lightbox" onclick="closeLightbox(event)">
    <div class="lightbox-inner">
      <button type="button" class="lightbox-close" onclick="closeLightbox(event, true)">&times;</button>
      <img id="lb-img" src="" alt="" />
      <p id="lb-cap" class="lightbox-cap font-script"></p>
    </div>
  </div>

  ${audioElementHtml}

  <script>
    var photos = ${JSON.stringify(resolvedPhotos.map((p) => ({ src: p.src, caption: p.caption })))};
    var confettiColors = ${JSON.stringify(theme.confettiColors)};
    var hasCustomAudio = ${Boolean(data.customAudioDataUrl)};
    var isPlaying = false;
    var ctx = null;
    var timer = null;
    var noteIdx = 0;
    var notes = [
      [261.63, 340], [261.63, 220], [293.66, 520], [261.63, 520], [349.23, 520], [329.63, 920],
      [261.63, 340], [261.63, 220], [293.66, 520], [261.63, 520], [392.00, 520], [349.23, 920],
      [261.63, 340], [261.63, 220], [523.25, 520], [440.00, 520], [349.23, 520], [329.63, 520], [293.66, 850],
      [466.16, 340], [466.16, 220], [440.00, 520], [349.23, 520], [392.00, 520], [349.23, 1100]
    ];

    function playStep() {
      if (!isPlaying || !ctx) return;
      var item = notes[noteIdx];
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(item[0], now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + item[1] / 1000 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + item[1] / 1000 + 0.3);
      noteIdx = (noteIdx + 1) % notes.length;
      timer = setTimeout(playStep, item[1] + (noteIdx === 0 ? 450 : 0));
    }

    function toggleMusic() {
      var eq = document.getElementById('eq-bars');
      var lbl = document.getElementById('music-label');
      var icon = document.getElementById('music-icon');
      if (hasCustomAudio) {
        var audio = document.getElementById('custom-audio');
        if (!isPlaying) {
          audio.play();
          isPlaying = true;
        } else {
          audio.pause();
          isPlaying = false;
        }
      } else {
        if (!isPlaying) {
          var AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!ctx) ctx = new AudioCtx();
          if (ctx.state === 'suspended') ctx.resume();
          isPlaying = true;
          noteIdx = 0;
          playStep();
        } else {
          isPlaying = false;
          if (timer) clearTimeout(timer);
        }
      }
      if (eq) eq.className = isPlaying ? 'eq eq-playing' : 'eq eq-paused';
      if (lbl) lbl.textContent = isPlaying ? 'Jeda Musik' : 'Putar Musik';
      if (icon) icon.innerHTML = isPlaying ? '&#10074;&#10074;' : '&#9654;';
    }

    function revealGift() {
      var box = document.getElementById('wish-box');
      if (box) box.classList.add('open');
      if (typeof confetti === 'function') {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 }, colors: confettiColors });
      }
    }

    function openLightbox(idx) {
      var p = photos[idx];
      if (!p) return;
      document.getElementById('lb-img').src = p.src;
      document.getElementById('lb-cap').textContent = p.caption;
      document.getElementById('lightbox').classList.add('open');
    }

    function closeLightbox(e, force) {
      if (force || e.target.id === 'lightbox') {
        document.getElementById('lightbox').classList.remove('open');
      }
    }
  <\/script>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kartu-ulang-tahun-${slugifyFilename(data.recipient)}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
