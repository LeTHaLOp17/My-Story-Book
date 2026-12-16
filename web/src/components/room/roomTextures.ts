import * as THREE from "three";

/**
 * Creates a tileable hardwood plank texture + roughness map using Canvas2D
 * so floor planks catch room lighting and lamp reflections realistically.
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

      // Subtle wood grain fibers along plank length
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
    // Horizontal plank seam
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
 * Generates an authentic hardcover cloth book spine texture with gold foil ribs
 * and lengthwise serif spine typography so on the shelf only the binding faces out.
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

  // Rich cloth-bound royal plum leather gradient across rounded spine curvature
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, "#1c0a33");
  grad.addColorStop(0.22, "#421873");
  grad.addColorStop(0.5, "#592296");
  grad.addColorStop(0.78, "#3e166b");
  grad.addColorStop(1, "#18082b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine linen bookcloth weave lines
  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 1.5;
  for (let y = 0; y < h; y += 5) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Gold foil raised binding ribs top & bottom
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

  // Volume Crest Plate at Top of Spine
  ctx.fillStyle = "#ffe59e";
  ctx.font = "800 42px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(volLabel, w / 2, 160);

  // Subtle gold diamond rule
  ctx.strokeStyle = "#f2c15a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 64, 186);
  ctx.lineTo(w / 2 + 64, 186);
  ctx.stroke();

  // Crisp 2-line Stacked Lengthwise Gold-Embossed Title (Ultra-Legible in 3D!)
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

  // Crisp Author / Edition Footer at bottom spine
  ctx.fillStyle = "#f3e8ff";
  ctx.font = "700 32px Georgia, serif";
  ctx.fillText(authorLine.toUpperCase(), w / 2, h - 54);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates realistic cream stacked paper edge texture for hardcover fore-edge & top.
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

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an understated dark ultrawide monitor screen UI texture
 * (tactical radar & ambient code workspace — clean, non-cartoonish).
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

  // Soft purple-blue desktop ambient orb
  const glow = ctx.createRadialGradient(w * 0.6, h * 0.45, 20, w * 0.6, h * 0.45, 360);
  glow.addColorStop(0, "rgba(139, 92, 246, 0.34)");
  glow.addColorStop(0.5, "rgba(56, 189, 248, 0.12)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Clean topographic contour rings
  ctx.strokeStyle = "rgba(167, 139, 250, 0.14)";
  ctx.lineWidth = 1.5;
  for (let r = 60; r <= 300; r += 44) {
    ctx.beginPath();
    ctx.ellipse(w * 0.6, h * 0.48, r * 1.45, r * 0.72, -0.15, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dark window frame left side (code/notes workspace)
  ctx.fillStyle = "rgba(15, 20, 34, 0.88)";
  ctx.fillRect(46, 52, 410, 420);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
  ctx.strokeRect(46, 52, 410, 420);

  // Subtle muted syntax bars
  const lineCols = ["#a78bfa", "#38bdf8", "#94a3b8", "#fbbf24", "#cbd5e1"];
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = lineCols[i % lineCols.length];
    ctx.globalAlpha = 0.55;
    const indent = (i % 3) * 18;
    const barW = 90 + ((i * 53) % 210);
    ctx.fillRect(72 + indent, 92 + i * 24, barW, 6);
  }
  ctx.globalAlpha = 1;

  // Minimal dock taskbar
  ctx.fillStyle = "rgba(10, 14, 24, 0.92)";
  ctx.fillRect(w * 0.25, h - 42, w * 0.5, 26);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates vertical secondary monitor screen (subtle frequency & telemetry display).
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

  // Subtle audio spectrum & system load bars
  for (let i = 0; i < 16; i++) {
    const barH = 40 + ((i * 67) % 190);
    const g = ctx.createLinearGradient(0, 340, 0, 340 - barH);
    g.addColorStop(0, "rgba(139, 92, 246, 0.8)");
    g.addColorStop(1, "rgba(56, 189, 248, 0.9)");
    ctx.fillStyle = g;
    ctx.fillRect(48 + i * 26, 340 - barH, 16, barH);
  }

  // Lower log lines
  for (let j = 0; j < 11; j++) {
    ctx.fillStyle = j % 4 === 0 ? "rgba(167, 139, 250, 0.6)" : "rgba(148, 163, 184, 0.35)";
    ctx.fillRect(44, 410 + j * 28, 180 + ((j * 47) % 210), 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates warm smoked white/red oak millwork texture for the bookshelf
 * so 2700K shelf LED strips highlight crisp wood grain instead of dark silhouettes.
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

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a plush woven wool rug texture for grounding the workspace.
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

  // Subtle woven inner border frame
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates realistic mechanical keyboard keycaps + warm soft underglow spacing.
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

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
