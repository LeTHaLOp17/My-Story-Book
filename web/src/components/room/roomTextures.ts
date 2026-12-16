import * as THREE from "three";

/**
 * Tileable hardwood plank color + roughness maps so floor boards catch
 * lamp reflections and desk shadow gradients naturally.
 */
export function createWoodFloorTextures(night: boolean): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d")!;

  cCtx.fillStyle = night ? "#1b1410" : "#5c402c";
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#888888";
  rCtx.fillRect(0, 0, size, size);

  const plankRows = 8;
  const plankH = size / plankRows;

  for (let row = 0; row < plankRows; row++) {
    const y = row * plankH;
    const cols = 3;
    const offset = (row % 2) * (size / (cols * 2));

    for (let col = -1; col <= cols; col++) {
      const x = col * (size / cols) + offset;
      const w = size / cols;
      const shadeJitter = ((row * 37 + col * 19) % 18) - 9;

      const baseR = (night ? 36 : 98) + shadeJitter;
      const baseG = (night ? 26 : 69) + Math.round(shadeJitter * 0.7);
      const baseB = (night ? 21 : 47) + Math.round(shadeJitter * 0.5);

      cCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
      cCtx.fillRect(x + 2, y + 2, w - 4, plankH - 4);

      const roughTone = 115 + ((row * 23 + col * 11) % 35);
      rCtx.fillStyle = `rgb(${roughTone},${roughTone},${roughTone})`;
      rCtx.fillRect(x + 2, y + 2, w - 4, plankH - 4);

      for (let g = 0; g < 18; g++) {
        const gy = y + 6 + ((g * 7.3 + row * 11) % (plankH - 12));
        cCtx.strokeStyle =
          g % 2 === 0 ? "rgba(0,0,0,0.16)" : "rgba(255,215,175,0.045)";
        cCtx.lineWidth = 1 + (g % 2);
        cCtx.beginPath();
        cCtx.moveTo(x + 3, gy);
        cCtx.bezierCurveTo(
          x + w * 0.35,
          gy + ((g % 3) - 1) * 3,
          x + w * 0.68,
          gy - ((g % 3) - 1) * 3,
          x + w - 3,
          gy
        );
        cCtx.stroke();
      }
    }
    cCtx.fillStyle = "rgba(0,0,0,0.55)";
    cCtx.fillRect(0, y, size, 3);
    rCtx.fillStyle = "#e0e0e0";
    rCtx.fillRect(0, y, size, 3);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3.2, 3.2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3.2, 3.2);

  return { map, roughnessMap };
}

/**
 * High-contrast 384x1024 gold-embossed cloth spine texture so the book binding
 * is crisp and readable on the walnut/oak shelf.
 */
export function createBookSpineTexture(
  title: string,
  volLabel: string,
  authorLine: string
): THREE.CanvasTexture {
  const w = 384;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, "#1c0a33");
  grad.addColorStop(0.22, "#421873");
  grad.addColorStop(0.5, "#592296");
  grad.addColorStop(0.78, "#3e166b");
  grad.addColorStop(1, "#18082b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 1.5;
  for (let y = 0; y < h; y += 5) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const drawRib = (y: number, thick = 14) => {
    const rGrad = ctx.createLinearGradient(0, y, w, y);
    rGrad.addColorStop(0, "#7c5816");
    rGrad.addColorStop(0.35, "#ffd97d");
    rGrad.addColorStop(0.55, "#fff2c2");
    rGrad.addColorStop(1, "#704d10");
    ctx.fillStyle = rGrad;
    ctx.fillRect(16, y, w - 32, thick);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(16, y + thick, w - 32, 5);
  };

  drawRib(56, 14);
  drawRib(88, 8);
  drawRib(h - 148, 8);
  drawRib(h - 118, 14);

  ctx.fillStyle = "#ffe59e";
  ctx.font = "800 42px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(volLabel, w / 2, 160);

  ctx.strokeStyle = "#f2c15a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 64, 186);
  ctx.lineTo(w / 2 + 64, 186);
  ctx.stroke();

  const words = title.toUpperCase().split(/\s+/);
  const mid = Math.ceil(words.length / 2);
  const line1 = words.slice(0, mid).join(" ");
  const line2 = words.slice(mid).join(" ");

  ctx.save();
  ctx.translate(w / 2, h / 2 - 8);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = "#fff1c1";
  if (line2) {
    ctx.font = "800 66px Georgia, serif";
    ctx.fillText(line1, 0, -40);
    ctx.font = "800 54px Georgia, serif";
    ctx.fillStyle = "#f5cf76";
    ctx.fillText(line2, 0, 38);
  } else {
    ctx.font = "800 68px Georgia, serif";
    ctx.fillText(line1, 0, 0);
  }
  ctx.restore();

  ctx.fillStyle = "#f3e8ff";
  ctx.font = "700 32px Georgia, serif";
  ctx.fillText(authorLine.toUpperCase(), w / 2, h - 54);

  const spineTex = new THREE.CanvasTexture(canvas);
  spineTex.colorSpace = THREE.SRGBColorSpace;
  spineTex.anisotropy = 8;
  return spineTex;
}

/**
 * Cream stacked paper edge texture for hardcover page block edges.
 */
export function createBookPagesTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#ece3d0";
  ctx.fillRect(0, 0, 256, 512);

  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle =
      x % 8 === 0 ? "rgba(92,74,52,0.12)" : "rgba(255,255,255,0.22)";
    ctx.fillRect(x, 0, 1.5, 512);
  }

  const pagesTex = new THREE.CanvasTexture(canvas);
  pagesTex.colorSpace = THREE.SRGBColorSpace;
  return pagesTex;
}

/**
 * Understated dark ultrawide monitor desktop texture (topographic contour + workspace).
 */
export function createMainMonitorTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 576;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#090c16");
  bg.addColorStop(0.55, "#111629");
  bg.addColorStop(1, "#070a12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.6, h * 0.45, 20, w * 0.6, h * 0.45, 360);
  glow.addColorStop(0, "rgba(139, 92, 246, 0.34)");
  glow.addColorStop(0.5, "rgba(56, 189, 248, 0.12)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(167, 139, 250, 0.14)";
  ctx.lineWidth = 1.5;
  for (let r = 60; r <= 300; r += 44) {
    ctx.beginPath();
    ctx.ellipse(w * 0.6, h * 0.48, r * 1.45, r * 0.72, -0.15, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(15, 20, 34, 0.88)";
  ctx.fillRect(46, 52, 410, 420);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
  ctx.strokeRect(46, 52, 410, 420);

  const lineCols = ["#a78bfa", "#38bdf8", "#94a3b8", "#fbbf24", "#cbd5e1"];
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = lineCols[i % lineCols.length];
    ctx.globalAlpha = 0.55;
    const indent = (i % 3) * 18;
    const barW = 90 + ((i * 53) % 210);
    ctx.fillRect(72 + indent, 92 + i * 24, barW, 6);
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = "rgba(10, 14, 24, 0.92)";
  ctx.fillRect(w * 0.25, h - 42, w * 0.5, 26);

  const mainMonTex = new THREE.CanvasTexture(canvas);
  mainMonTex.colorSpace = THREE.SRGBColorSpace;
  mainMonTex.anisotropy = 8;
  return mainMonTex;
}

/**
 * Vertical secondary monitor texture (audio spectrum & system telemetry).
 */
export function createSideMonitorTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 800;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#080c14";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
  for (let y = 60; y < 740; y += 46) {
    ctx.beginPath();
    ctx.moveTo(36, y);
    ctx.lineTo(w - 36, y);
    ctx.stroke();
  }

  for (let i = 0; i < 16; i++) {
    const barH = 40 + ((i * 67) % 190);
    const g = ctx.createLinearGradient(0, 340, 0, 340 - barH);
    g.addColorStop(0, "rgba(139, 92, 246, 0.8)");
    g.addColorStop(1, "rgba(56, 189, 248, 0.9)");
    ctx.fillStyle = g;
    ctx.fillRect(48 + i * 26, 340 - barH, 16, barH);
  }

  for (let j = 0; j < 11; j++) {
    ctx.fillStyle = j % 4 === 0 ? "rgba(167, 139, 250, 0.6)" : "rgba(148, 163, 184, 0.35)";
    ctx.fillRect(44, 410 + j * 28, 180 + ((j * 47) % 210), 8);
  }

  const sideMonTex = new THREE.CanvasTexture(canvas);
  sideMonTex.colorSpace = THREE.SRGBColorSpace;
  sideMonTex.anisotropy = 8;
  return sideMonTex;
}

/**
 * Smoked white/red oak millwork texture for the bookshelf.
 */
export function createOakCabinetTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#6e4930";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 95; i++) {
    const y = (i * size) / 95;
    ctx.strokeStyle =
      i % 3 === 0
        ? "rgba(42, 24, 14, 0.28)"
        : i % 3 === 1
        ? "rgba(182, 128, 86, 0.14)"
        : "rgba(65, 40, 24, 0.18)";
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      size * 0.3,
      y + Math.sin(i * 0.7) * 5,
      size * 0.7,
      y - Math.cos(i * 0.5) * 5,
      size,
      y
    );
    ctx.stroke();
  }

  const oakTex = new THREE.CanvasTexture(canvas);
  oakTex.wrapS = THREE.RepeatWrapping;
  oakTex.wrapT = THREE.RepeatWrapping;
  oakTex.colorSpace = THREE.SRGBColorSpace;
  oakTex.anisotropy = 8;
  return oakTex;
}

/**
 * Woven charcoal wool rug texture.
 */
export function createWovenRugTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#191c25";
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 6) {
      const n = ((x * 13 + y * 29) % 14) - 7;
      const v = 30 + n;
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 9})`;
      ctx.fillRect(x, y, 4, 2);
    }
  }

  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  const rugTex = new THREE.CanvasTexture(canvas);
  rugTex.wrapS = THREE.RepeatWrapping;
  rugTex.wrapT = THREE.RepeatWrapping;
  rugTex.colorSpace = THREE.SRGBColorSpace;
  return rugTex;
}

/**
 * Sculpted mechanical keycap deck texture.
 */
export function createKeycapGridTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 192;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0e1018";
  ctx.fillRect(0, 0, w, h);

  const rows = 5;
  const cols = 15;
  const kw = (w - 24) / cols;
  const kh = (h - 20) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 4 && c >= 4 && c <= 9) {
        if (c === 4) {
          ctx.fillStyle = "#222634";
          ctx.fillRect(12 + c * kw + 2, 10 + r * kh + 2, kw * 6 - 4, kh - 4);
        }
        continue;
      }
      ctx.fillStyle = r === 0 && c === 0 ? "#6d28d9" : "#252938";
      ctx.fillRect(12 + c * kw + 2, 10 + r * kh + 2, kw - 4, kh - 4);
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fillRect(12 + c * kw + 4, 10 + r * kh + 3, kw - 8, 2);
    }
  }

  const keyTex = new THREE.CanvasTexture(canvas);
  keyTex.colorSpace = THREE.SRGBColorSpace;
  keyTex.anisotropy = 8;
  return keyTex;
}

/**
 * Subtle matte micro-plaster bump relief so walls catch oblique light naturally.
 */
export function createWallPlasterBump(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % size;
    const y = (i * 137) % size;
    const shade = 112 + (i % 32);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const bumpTex = new THREE.CanvasTexture(canvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(4, 2);
  return bumpTex;
}

/**
 * Atmospheric lakeside window glass texture (night city bokeh or soft daytime mist).
 */
export function createCityWindowTexture(night: boolean): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  if (night) {
    sky.addColorStop(0, "#070b18");
    sky.addColorStop(0.55, "#111b36");
    sky.addColorStop(0.75, "#1b2848");
    sky.addColorStop(1, "#090f20");
  } else {
    sky.addColorStop(0, "#6d9ac9");
    sky.addColorStop(0.55, "#b7d3ea");
    sky.addColorStop(0.78, "#dce8f2");
    sky.addColorStop(1, "#87a4bf");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const orb = ctx.createRadialGradient(w * 0.72, h * 0.24, 6, w * 0.72, h * 0.24, 110);
  orb.addColorStop(0, night ? "rgba(226, 232, 240, 0.9)" : "rgba(255, 249, 224, 0.95)");
  orb.addColorStop(0.25, night ? "rgba(147, 197, 253, 0.3)" : "rgba(254, 240, 138, 0.4)");
  orb.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = night ? "#080c17" : "#647d96";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.68);
  const heights = [0.62, 0.56, 0.64, 0.52, 0.59, 0.63, 0.55, 0.61, 0.65];
  heights.forEach((hf, idx) => {
    ctx.lineTo((idx / (heights.length - 1)) * w, h * hf);
  });
  ctx.lineTo(w, h * 0.76);
  ctx.lineTo(0, h * 0.76);
  ctx.closePath();
  ctx.fill();

  if (night) {
    for (let i = 0; i < 42; i++) {
      const bx = ((i * 59) % (w - 40)) + 20;
      const by = h * 0.64 + ((i * 17) % 36);
      ctx.fillStyle = i % 3 === 0 ? "rgba(251, 191, 36, 0.8)" : "rgba(186, 230, 253, 0.7)";
      ctx.beginPath();
      ctx.arc(bx, by, i % 4 === 0 ? 2.4 : 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const glass = ctx.createLinearGradient(0, 0, w, h);
  glass.addColorStop(0, "rgba(255,255,255,0.06)");
  glass.addColorStop(0.5, "rgba(255,255,255,0)");
  glass.addColorStop(1, "rgba(255,255,255,0.08)");
  ctx.fillStyle = glass;
  ctx.fillRect(0, 0, w, h);

  const winTex = new THREE.CanvasTexture(canvas);
  winTex.colorSpace = THREE.SRGBColorSpace;
  return winTex;
}

/**
 * Radial soft contact ambient occlusion shadow plane for grounded realism.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, "rgba(0,0,0,0.68)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.28)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Generates high-frequency wood grain bump relief for oak shelving & walnut slats.
 */
export function createOakBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const y = (i * size) / 160;
    const tone = i % 2 === 0 ? 105 : 150;
    ctx.strokeStyle = `rgb(${tone},${tone},${tone})`;
    ctx.lineWidth = 1 + (i % 2);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      size * 0.35,
      y + Math.sin(i * 0.6) * 4,
      size * 0.65,
      y - Math.cos(i * 0.4) * 4,
      size,
      y
    );
    ctx.stroke();
  }

  const bump = new THREE.CanvasTexture(canvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  return bump;
}

/**
 * Generates an architectural gallery poster with warm passe-partout mat border.
 */
export function createFramedArtTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // Matte off-white museum passe-partout border
  ctx.fillStyle = "#ece6da";
  ctx.fillRect(0, 0, w, h);

  // Recessed abstract nocturnal alpine art window
  const innerX = 56;
  const innerY = 64;
  const innerW = w - 112;
  const innerH = h - 128;

  const grad = ctx.createLinearGradient(0, innerY, 0, innerY + innerH);
  grad.addColorStop(0, "#17142b");
  grad.addColorStop(0.55, "#4c1d68");
  grad.addColorStop(0.85, "#b4533b");
  grad.addColorStop(1, "#0f101a");
  ctx.fillStyle = grad;
  ctx.fillRect(innerX, innerY, innerW, innerH);

  // Subtle gold sun circle & layered peaks
  ctx.fillStyle = "rgba(253, 224, 141, 0.88)";
  ctx.beginPath();
  ctx.arc(w / 2, innerY + innerH * 0.42, 62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#110f1b";
  ctx.beginPath();
  ctx.moveTo(innerX, innerY + innerH);
  ctx.lineTo(innerX, innerY + innerH * 0.68);
  ctx.lineTo(w * 0.38, innerY + innerH * 0.48);
  ctx.lineTo(w * 0.56, innerY + innerH * 0.6);
  ctx.lineTo(w * 0.74, innerY + innerH * 0.44);
  ctx.lineTo(innerX + innerW, innerY + innerH * 0.64);
  ctx.lineTo(innerX + innerW, innerY + innerH);
  ctx.closePath();
  ctx.fill();

  const artTex = new THREE.CanvasTexture(canvas);
  artTex.colorSpace = THREE.SRGBColorSpace;
  return artTex;
}
