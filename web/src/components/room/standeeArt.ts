import * as THREE from "three";

type StandeeTheme = "luffy" | "zoro" | "iron" | "asta";

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

/**
 * Generates crisp 512x640 alpha-transparent 2D cel-shaded ink artwork
 * mounted inside 3D beveled acrylic display standees on the room bookshelf.
 */
export function createCharacterStandeeTexture(
  kind: StandeeTheme
): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);

  // Subtle etched acrylic aura silhouette glow behind figure
  const aura = ctx.createRadialGradient(w / 2, h * 0.48, 30, w / 2, h * 0.48, 220);
  if (kind === "luffy") {
    aura.addColorStop(0, "rgba(251, 191, 36, 0.35)");
    aura.addColorStop(1, "rgba(251, 191, 36, 0)");
  } else if (kind === "zoro") {
    aura.addColorStop(0, "rgba(34, 197, 94, 0.32)");
    aura.addColorStop(1, "rgba(34, 197, 94, 0)");
  } else if (kind === "iron") {
    aura.addColorStop(0, "rgba(56, 189, 248, 0.36)");
    aura.addColorStop(1, "rgba(56, 189, 248, 0)");
  } else {
    aura.addColorStop(0, "rgba(220, 38, 38, 0.34)");
    aura.addColorStop(1, "rgba(220, 38, 38, 0)");
  }
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (kind === "luffy") {
    // Ground standee plate shadow
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.ellipse(w / 2, h - 42, 110, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Denim shorts & muscular legs + sandals
    ctx.strokeStyle = "#0b0c12";
    ctx.lineWidth = 7;
    ctx.fillStyle = "#dfb08e";
    [w / 2 - 42, w / 2 + 42].forEach((lx) => {
      ctx.fillRect(lx - 14, h * 0.66, 28, 128);
      ctx.strokeRect(lx - 14, h * 0.66, 28, 128);
      // Straw sandals
      ctx.fillStyle = "#c9964c";
      ctx.fillRect(lx - 20, h * 0.85, 42, 18);
      ctx.strokeRect(lx - 20, h * 0.85, 42, 18);
      ctx.fillStyle = "#dfb08e";
    });

    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 74, h * 0.56, 148, 86, 14);
    ctx.fill();
    ctx.stroke();

    // Golden Waist Sash
    ctx.fillStyle = "#facc15";
    ctx.fillRect(w / 2 - 72, h * 0.53, 144, 24);
    ctx.strokeRect(w / 2 - 72, h * 0.53, 144, 24);

    // Open Chest + X-Scar
    ctx.fillStyle = "#dfb08e";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 64, h * 0.34, 128, 130, 18);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#8c3b2b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 22, h * 0.39);
    ctx.lineTo(w / 2 + 22, h * 0.47);
    ctx.moveTo(w / 2 + 22, h * 0.39);
    ctx.lineTo(w / 2 - 22, h * 0.47);
    ctx.stroke();

    // Iconic Crimson Open Cardigan Vest & Billowing Sleeves
    ctx.strokeStyle = "#0b0c12";
    ctx.lineWidth = 7;
    ctx.fillStyle = "#dc2626";
    // Left vest panel & raised arm
    ctx.beginPath();
    ctx.moveTo(w / 2 - 76, h * 0.34);
    ctx.lineTo(w / 2 - 26, h * 0.34);
    ctx.lineTo(w / 2 - 34, h * 0.54);
    ctx.lineTo(w / 2 - 82, h * 0.54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right vest panel
    ctx.beginPath();
    ctx.moveTo(w / 2 + 26, h * 0.34);
    ctx.lineTo(w / 2 + 76, h * 0.34);
    ctx.lineTo(w / 2 + 82, h * 0.54);
    ctx.lineTo(w / 2 + 34, h * 0.54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raised Fist Arm & Draped Arm
    ctx.fillStyle = "#dfb08e";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 122, h * 0.2, 34, 118, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2 - 105, h * 0.19, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face + Wide Grin + Eye Scar
    ctx.fillStyle = "#dfb08e";
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.25, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spiky Black Hair under Straw Hat
    ctx.fillStyle = "#0f1016";
    ctx.beginPath();
    ctx.moveTo(w / 2 - 52, h * 0.24);
    ctx.lineTo(w / 2 - 22, h * 0.21);
    ctx.lineTo(w / 2, h * 0.245);
    ctx.lineTo(w / 2 + 22, h * 0.21);
    ctx.lineTo(w / 2 + 52, h * 0.24);
    ctx.arc(w / 2, h * 0.24, 52, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();

    // Eyes + Scar + Big Grin
    ctx.fillStyle = "#0b0c12";
    ctx.beginPath();
    ctx.arc(w / 2 - 18, h * 0.255, 6, 0, Math.PI * 2);
    ctx.arc(w / 2 + 18, h * 0.255, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.285, 22, 0.1, Math.PI - 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Iconic Golden Straw Hat + Crimson Band
    ctx.lineWidth = 7;
    ctx.fillStyle = "#f4c44e";
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.185, 118, 28, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w / 2, h * 0.175, 58, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#dc2626";
    ctx.fillRect(w / 2 - 55, h * 0.158, 110, 18);
    ctx.strokeRect(w / 2 - 55, h * 0.158, 110, 18);
  } else if (kind === "zoro") {
    ctx.strokeStyle = "#0b0c12";
    ctx.lineWidth = 7;

    // 3 Iconic Diagonal Katanas behind Hip/Back!
    const drawSword = (x1: number, y1: number, x2: number, y2: number, scabbardCol: string) => {
      ctx.strokeStyle = "#0b0c12";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = scabbardCol;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      // Brass hilt guard
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(x1, y1, 13, 0, Math.PI * 2);
      ctx.fill();
    };
    drawSword(w * 0.25, h * 0.45, w * 0.85, h * 0.62, "#f8fafc");
    drawSword(w * 0.22, h * 0.5, w * 0.82, h * 0.68, "#7f1d1d");
    drawSword(w * 0.28, h * 0.56, w * 0.86, h * 0.74, "#1e1b2e");

    // Dark Boots & Pants
    ctx.strokeStyle = "#0b0c12";
    ctx.lineWidth = 7;
    ctx.fillStyle = "#18181b";
    ctx.fillRect(w / 2 - 54, h * 0.61, 42, 165);
    ctx.strokeRect(w / 2 - 54, h * 0.61, 42, 165);
    ctx.fillRect(w / 2 + 12, h * 0.61, 42, 165);
    ctx.strokeRect(w / 2 + 12, h * 0.61, 42, 165);

    // Emerald Coat + Red Haramaki Waist Sash
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 74, h * 0.34, 148, 185, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#991b1b";
    ctx.fillRect(w / 2 - 70, h * 0.51, 140, 36);
    ctx.strokeRect(w / 2 - 70, h * 0.51, 140, 36);

    // Head + Scarred Left Eye + Spiky Green Hair
    ctx.fillStyle = "#deb08c";
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.24, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.moveTo(w / 2 - 56, h * 0.24);
    ctx.lineTo(w / 2 - 44, h * 0.14);
    ctx.lineTo(w / 2 - 14, h * 0.17);
    ctx.lineTo(w / 2, h * 0.11);
    ctx.lineTo(w / 2 + 22, h * 0.16);
    ctx.lineTo(w / 2 + 48, h * 0.14);
    ctx.lineTo(w / 2 + 56, h * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Left eye scar line
    ctx.strokeStyle = "#7f1d1d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 18, h * 0.215);
    ctx.lineTo(w / 2 - 12, h * 0.27);
    ctx.stroke();
  } else if (kind === "iron") {
    ctx.strokeStyle = "#090a0f";
    ctx.lineWidth = 7;

    // Crimson & Gold Armored Legs + Boots
    [w / 2 - 42, w / 2 + 42].forEach((lx) => {
      ctx.fillStyle = "#a31621";
      ctx.beginPath();
      ctx.roundRect(lx - 22, h * 0.56, 44, 185, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(lx - 18, h * 0.63, 36, 42);
      ctx.strokeRect(lx - 18, h * 0.63, 36, 42);
    });

    // Outstretched Left Repulsor Blast Palm Glow
    ctx.fillStyle = "#a31621";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 135, h * 0.36, 68, 34, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath();
    ctx.arc(w / 2 - 140, h * 0.388, 22, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted Crimson Torso & Gold Shoulder Pauldrons
    ctx.fillStyle = "#a31621";
    ctx.beginPath();
    ctx.moveTo(w / 2 - 84, h * 0.33);
    ctx.lineTo(w / 2 + 84, h * 0.33);
    ctx.lineTo(w / 2 + 62, h * 0.57);
    ctx.lineTo(w / 2 - 62, h * 0.57);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(w / 2 - 78, h * 0.35, 28, 0, Math.PI * 2);
    ctx.arc(w / 2 + 78, h * 0.35, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing Cyan Triangular Arc Reactor Chest Core
    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath();
    ctx.moveTo(w / 2 - 26, h * 0.39);
    ctx.lineTo(w / 2 + 26, h * 0.39);
    ctx.lineTo(w / 2, h * 0.47);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iconic Armored Helmet + Gold Faceplate + Glowing Eyes
    ctx.fillStyle = "#a31621";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 46, h * 0.145, 92, 114, 34);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 34, h * 0.17, 68, 80, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(w / 2 - 26, h * 0.215, 20, 9);
    ctx.fillRect(w / 2 + 6, h * 0.215, 20, 9);
  } else {
    // ASTA (Black Clover Anti-Magic + Demon-Slayer Sword + 5-Leaf Grimoire)
    ctx.strokeStyle = "#090a0f";
    ctx.lineWidth = 7;

    // Massive Black Demon-Slayer Greatsword behind right shoulder
    ctx.save();
    ctx.translate(w * 0.68, h * 0.36);
    ctx.rotate(0.45);
    ctx.fillStyle = "#181a24";
    ctx.beginPath();
    ctx.roundRect(-34, -220, 68, 360, 8);
    ctx.fill();
    ctx.stroke();
    // Crimson anti-magic fuller edge highlight
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(-6, -180, 12, 260);
    // Crossguard
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(-52, 130, 104, 20);
    ctx.strokeRect(-52, 130, 104, 20);
    ctx.restore();

    // Floating 5-Leaf Crimson Grimoire on Left
    ctx.save();
    ctx.translate(w * 0.21, h * 0.5);
    ctx.rotate(-0.18);
    ctx.fillStyle = "#111218";
    ctx.fillRect(-34, -46, 68, 92);
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 4;
    ctx.strokeRect(-34, -46, 68, 92);
    ctx.fillStyle = "#dc2626";
    drawStar(ctx, 0, 0, 5, 18, 8);
    ctx.fill();
    ctx.restore();

    // Boots + Black Bulls Cloak over Tunic
    ctx.strokeStyle = "#090a0f";
    ctx.lineWidth = 7;
    ctx.fillStyle = "#1c1f29";
    ctx.fillRect(w / 2 - 52, h * 0.62, 40, 162);
    ctx.strokeRect(w / 2 - 52, h * 0.62, 40, 162);
    ctx.fillRect(w / 2 + 12, h * 0.62, 40, 162);
    ctx.strokeRect(w / 2 + 12, h * 0.62, 40, 162);

    ctx.fillStyle = "#12131a";
    ctx.beginPath();
    ctx.moveTo(w / 2 - 84, h * 0.34);
    ctx.lineTo(w / 2 + 84, h * 0.34);
    ctx.lineTo(w / 2 + 96, h * 0.62);
    ctx.lineTo(w / 2 - 96, h * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold Clasp Cloak Rim
    ctx.fillStyle = "#facc15";
    ctx.fillRect(w / 2 - 56, h * 0.34, 112, 16);
    ctx.strokeRect(w / 2 - 56, h * 0.34, 112, 16);

    // Head + Black Bulls Headband + Spiky Ash-Silver Hair
    ctx.fillStyle = "#e5b793";
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.25, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(w / 2 - 62, h * 0.22);
    ctx.lineTo(w / 2 - 48, h * 0.11);
    ctx.lineTo(w / 2 - 14, h * 0.14);
    ctx.lineTo(w / 2, h * 0.08);
    ctx.lineTo(w / 2 + 18, h * 0.14);
    ctx.lineTo(w / 2 + 52, h * 0.11);
    ctx.lineTo(w / 2 + 64, h * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#14141a";
    ctx.fillRect(w / 2 - 48, h * 0.195, 96, 22);
    ctx.strokeRect(w / 2 - 48, h * 0.195, 96, 22);

    // Emerald Determined Eyes
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(w / 2 - 17, h * 0.255, 7, 0, Math.PI * 2);
    ctx.arc(w / 2 + 17, h * 0.255, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
