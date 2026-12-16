import { renderCharacterCanvas } from "./standeeArt";

export const ROOM_W = 1920;
export const ROOM_H = 1080;

export interface RoomOverlayCoords {
  /** Center shelf book slot in % of 1920x1080 stage */
  bookSlot: { leftPct: number; bottomPct: number; widthPct: number; heightPct: number };
  /** Separate reading desk coffee spot in % of 1920x1080 stage */
  coffeeSlot: { leftPct: number; topPct: number; sizePct: number };
  /** Gaming PC 3-fan glass window in % of 1920x1080 stage */
  pcFansSlot: { leftPct: number; topPct: number; widthPct: number; heightPct: number };
}

export const ROOM_SLOTS: RoomOverlayCoords = {
  bookSlot: {
    leftPct: 50.0,
    bottomPct: 44.6, // y = 598 / 1080 -> 44.6% from bottom
    widthPct: 5.2,   // ~100px wide crisp clickable 3D spine!
    heightPct: 16.5, // ~178px tall in hero cubby
  },
  coffeeSlot: {
    leftPct: 90.2,
    topPct: 62.6,
    sizePct: 5.4,
  },
  pcFansSlot: {
    leftPct: 26.8,
    topPct: 40.2,
    widthPct: 5.2,
    heightPct: 16.2,
  },
};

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

export function drawArchitecturalRoom2D(
  canvas: HTMLCanvasElement,
  night: boolean,
  readingDeskWoodImg: HTMLImageElement | null
) {
  canvas.width = ROOM_W;
  canvas.height = ROOM_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const vpX = 960;
  const vpY = 495;

  // =========================================================================
  // 1. CEILING, MOODY SIDE/BACK WALLS & CORNICE TRIM
  // =========================================================================
  const backTopY = 132;
  const backBotY = 804;

  // Side walls receding toward center
  const sideGradL = ctx.createLinearGradient(0, 0, 220, 0);
  sideGradL.addColorStop(0, night ? "#080a12" : "#2b241f");
  sideGradL.addColorStop(1, night ? "#121625" : "#40352d");
  ctx.fillStyle = sideGradL;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(140, backTopY);
  ctx.lineTo(140, backBotY);
  ctx.lineTo(0, ROOM_H);
  ctx.closePath();
  ctx.fill();

  const sideGradR = ctx.createLinearGradient(1920, 0, 1740, 0);
  sideGradR.addColorStop(0, night ? "#080a12" : "#2b241f");
  sideGradR.addColorStop(1, night ? "#121625" : "#40352d");
  ctx.fillStyle = sideGradR;
  ctx.beginPath();
  ctx.moveTo(ROOM_W, 0);
  ctx.lineTo(1780, backTopY);
  ctx.lineTo(1780, backBotY);
  ctx.lineTo(ROOM_W, ROOM_H);
  ctx.closePath();
  ctx.fill();

  // Ceiling slab
  const ceilGrad = ctx.createLinearGradient(0, 0, 0, backTopY);
  ceilGrad.addColorStop(0, night ? "#070910" : "#241d19");
  ceilGrad.addColorStop(1, night ? "#141827" : "#42362e");
  ctx.fillStyle = ceilGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(ROOM_W, 0);
  ctx.lineTo(1780, backTopY);
  ctx.lineTo(140, backTopY);
  ctx.closePath();
  ctx.fill();

  // Main Back Wall
  const backGrad = ctx.createLinearGradient(0, backTopY, 0, backBotY);
  backGrad.addColorStop(0, night ? "#131726" : "#473b33");
  backGrad.addColorStop(0.65, night ? "#101421" : "#3b3029");
  backGrad.addColorStop(1, night ? "#0b0e17" : "#2c231e");
  ctx.fillStyle = backGrad;
  ctx.fillRect(140, backTopY, 1640, backBotY - backTopY);

  // Subtle Cove LED Strip along Top of Back Wall
  ctx.save();
  ctx.fillStyle = night ? "rgba(139, 92, 246, 0.55)" : "rgba(254, 240, 138, 0.65)";
  ctx.shadowColor = night ? "#8b5cf6" : "#fde68a";
  ctx.shadowBlur = 24;
  ctx.fillRect(180, backTopY + 4, 1560, 4);
  ctx.restore();

  // 3 Recessed Architectural Ceiling Downlights
  [440, 960, 1480].forEach((cx) => {
    const beam = ctx.createRadialGradient(cx, 62, 6, cx, 120, 150);
    beam.addColorStop(0, night ? "rgba(255, 224, 165, 0.45)" : "rgba(255, 248, 220, 0.6)");
    beam.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = beam;
    ctx.fillRect(cx - 150, 0, 300, 260);

    ctx.fillStyle = "#181b24";
    ctx.beginPath();
    ctx.ellipse(cx, 58, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffefc8";
    ctx.beginPath();
    ctx.ellipse(cx, 59, 17, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Baseboard Molding across Back Wall
  ctx.fillStyle = night ? "#080a10" : "#1f1712";
  ctx.fillRect(140, backBotY - 22, 1640, 22);

  // =========================================================================
  // 2. PERSPECTIVE HARDWOOD PLANK FLOOR + CHARCOAL WOVEN RUG
  // =========================================================================
  const floorGrad = ctx.createLinearGradient(0, backBotY, 0, ROOM_H);
  floorGrad.addColorStop(0, night ? "#18120e" : "#4d3625");
  floorGrad.addColorStop(0.5, night ? "#221812" : "#61442f");
  floorGrad.addColorStop(1, night ? "#110c09" : "#3a271a");
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.moveTo(140, backBotY);
  ctx.lineTo(1780, backBotY);
  ctx.lineTo(ROOM_W, ROOM_H);
  ctx.lineTo(0, ROOM_H);
  ctx.closePath();
  ctx.fill();

  // Perspective Oak Floor Plank Seams converging to vanishing point
  ctx.strokeStyle = "rgba(0,0,0,0.42)";
  ctx.lineWidth = 2;
  for (let i = -14; i <= 14; i++) {
    const bx = vpX + i * 74;
    const t = (ROOM_H - vpY) / (backBotY - vpY);
    const fx = vpX + (bx - vpX) * t;
    ctx.beginPath();
    ctx.moveTo(bx, backBotY);
    ctx.lineTo(fx, ROOM_H);
    ctx.stroke();
  }
  [842, 895, 962, 1035].forEach((ry) => {
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(ROOM_W, ry);
    ctx.stroke();
  });

  // Plush Charcoal Woven Rug in Perspective
  ctx.fillStyle = night ? "#191c25" : "#2a282e";
  ctx.beginPath();
  ctx.moveTo(310, 845);
  ctx.lineTo(1560, 845);
  ctx.lineTo(1700, 1045);
  ctx.lineTo(190, 1045);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(148,163,184,0.16)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // =========================================================================
  // 3. LEFT WALL DECOR: OAK ACOUSTIC SLATS + MARVEL STAR SHIELD WALL PLAQUE
  // =========================================================================
  ctx.fillStyle = "#11131a";
  ctx.fillRect(160, 200, 445, 365);
  for (let x = 172; x < 595; x += 22) {
    ctx.fillStyle = night ? "#4f3220" : "#704930";
    ctx.fillRect(x, 204, 12, 357);
    ctx.fillStyle = "rgba(255,220,170,0.12)";
    ctx.fillRect(x, 204, 3, 357);
  }

  // Marvel Vibranium-Style Star Shield Wall Plaque
  const sX = 650;
  const sY = 278;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.75)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 8;
  [
    [54, "#a31621"],
    [43, "#e2e8f0"],
    [32, "#a31621"],
    [21, "#1d4ed8"],
  ].forEach(([r, col]) => {
    ctx.fillStyle = col as string;
    ctx.beginPath();
    ctx.arc(sX, sY, r as number, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
  ctx.fillStyle = "#f8fafc";
  drawStar(ctx, sX, sY, 5, 16, 7);
  ctx.fill();

  // =========================================================================
  // 4. LEFT STATION: GAMING DESK, MONITORS, PC CHASSIS & ERGONOMIC CHAIR
  // =========================================================================
  // Ambient monitor/PC violet wall wash
  const gWash = ctx.createRadialGradient(380, 520, 20, 380, 520, 340);
  gWash.addColorStop(0, night ? "rgba(139, 92, 246, 0.3)" : "rgba(139, 92, 246, 0.12)");
  gWash.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gWash;
  ctx.fillRect(60, 250, 640, 550);

  // Steel A-Frame Gaming Desk Legs grounded at y = 875
  ctx.fillStyle = "#11141c";
  ctx.fillRect(110, 660, 20, 215);
  ctx.fillRect(625, 660, 20, 215);
  ctx.fillRect(92, 865, 58, 12);
  ctx.fillRect(605, 865, 58, 12);

  // Dark Carbon Gaming Tabletop Slab + Violet LED Lip
  ctx.fillStyle = "#1a1d26";
  ctx.beginPath();
  ctx.moveTo(85, 632);
  ctx.lineTo(665, 632);
  ctx.lineTo(678, 668);
  ctx.lineTo(72, 668);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#0e1016";
  ctx.fillRect(72, 668, 606, 14);
  ctx.fillStyle = "#8b5cf6";
  ctx.fillRect(95, 668, 550, 3);

  // Secondary Vertical Terminal Monitor (Left)
  ctx.fillStyle = "#0a0d16";
  ctx.fillRect(128, 415, 92, 165);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 4;
  ctx.strokeRect(128, 415, 92, 165);
  for (let bar = 0; bar < 7; bar++) {
    const bh = 28 + ((bar * 37) % 62);
    ctx.fillStyle = bar % 2 === 0 ? "#8b5cf6" : "#38bdf8";
    ctx.fillRect(142 + bar * 10, 505 - bh, 6, bh);
  }
  ctx.fillStyle = "rgba(148,163,184,0.35)";
  for (let l = 0; l < 4; l++) ctx.fillRect(140, 522 + l * 10, 62 - l * 8, 4);

  // Main Curved Ultrawide Monitor + Stand + Screen Lightbar
  ctx.fillStyle = "#1e222e";
  ctx.fillRect(344, 578, 28, 56);
  ctx.fillRect(310, 628, 96, 8);

  ctx.fillStyle = "#090d18";
  ctx.fillRect(236, 408, 250, 174);
  const scrGrad = ctx.createLinearGradient(236, 408, 486, 582);
  scrGrad.addColorStop(0, "#0b1122");
  scrGrad.addColorStop(0.5, "#191534");
  scrGrad.addColorStop(1, "#090e1c");
  ctx.fillStyle = scrGrad;
  ctx.fillRect(243, 415, 236, 160);
  // Subtle desktop window & radar arcs
  ctx.strokeStyle = "rgba(167,139,250,0.22)";
  ctx.lineWidth = 1.5;
  [45, 78].forEach((r) => {
    ctx.beginPath();
    ctx.ellipse(395, 495, r * 1.1, r * 0.65, -0.15, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = "rgba(15, 22, 38, 0.9)";
  ctx.fillRect(256, 430, 108, 118);
  for (let ln = 0; ln < 6; ln++) {
    ctx.fillStyle = ln % 2 === 0 ? "#a78bfa" : "#38bdf8";
    ctx.fillRect(268, 444 + ln * 16, 68 - (ln % 3) * 14, 4);
  }
  // Monitor Light Bar casting warm downward illumination onto keycaps
  ctx.fillStyle = "#272b38";
  ctx.fillRect(298, 401, 126, 7);
  ctx.fillStyle = "#ffedd5";
  ctx.fillRect(306, 408, 110, 2);

  // ATX Tempered-Glass PC Case on Gaming Desk Right (x = 502..624, y = 405..632)
  // Leaves clear window interior where our 3D spinning fans mount smoothly!
  ctx.fillStyle = "#10131c";
  ctx.fillRect(502, 405, 124, 227);
  ctx.strokeStyle = "#3b4254";
  ctx.lineWidth = 4;
  ctx.strokeRect(502, 405, 124, 227);
  // Subtle interior glass chamber & motherboard/GPU lines
  ctx.fillStyle = "#080a10";
  ctx.fillRect(512, 417, 104, 202);
  ctx.fillStyle = "rgba(168,85,247,0.16)";
  ctx.fillRect(512, 417, 104, 202);
  ctx.fillStyle = "#2b3042";
  ctx.fillRect(525, 540, 78, 14);
  ctx.fillStyle = "#a855f7";
  ctx.fillRect(525, 540, 78, 3);

  // Desk Mat, Sculpted Keyboard & Mouse on Gaming Desk
  ctx.fillStyle = "#141720";
  ctx.fillRect(200, 640, 260, 20);
  ctx.fillStyle = "#262b3a";
  ctx.fillRect(245, 642, 130, 12);
  ctx.fillStyle = "rgba(168,85,247,0.75)";
  ctx.fillRect(247, 653, 126, 2);
  // Curved mouse silhouette
  ctx.fillStyle = "#2c3140";
  ctx.beginPath();
  ctx.ellipse(416, 648, 14, 7, 0, Math.PI, 0);
  ctx.fill();

  // Foreground Ergonomic High-Back Gaming Chair Silhouette
  ctx.fillStyle = "#101219";
  ctx.fillRect(306, 800, 14, 110);
  ctx.fillRect(250, 905, 128, 10);
  ctx.fillStyle = "#181a24";
  ctx.beginPath();
  ctx.roundRect(246, 565, 134, 185, 28);
  ctx.fill();
  ctx.strokeStyle = "#5b21b6";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#202331";
  ctx.beginPath();
  ctx.roundRect(236, 745, 154, 42, 14);
  ctx.fill();

  // =========================================================================
  // 5. CENTER WALL: ILLUMINATED SMOKED-OAK BUILT-IN BOOKSHELF (710..1210)
  // =========================================================================
  const shX = 710;
  const shW = 500;
  const shTop = 192;
  const shBot = 804;

  // Shelf outer carcass cast shadow onto wall
  ctx.fillStyle = "rgba(0,0,0,0.48)";
  ctx.fillRect(shX - 10, shTop + 8, shW + 20, shBot - shTop);

  // Smoked Oak Frame & Interior Backboard
  const oakGrad = ctx.createLinearGradient(shX, shTop, shX + shW, shBot);
  oakGrad.addColorStop(0, "#754d32");
  oakGrad.addColorStop(0.5, "#603d27");
  oakGrad.addColorStop(1, "#492d1b");
  ctx.fillStyle = oakGrad;
  ctx.fillRect(shX, shTop, shW, shBot - shTop);

  // Recessed Darker Oak Back Panels inside 3 Cubby Tiers
  const cubbies: Array<[number, number]> = [
    [216, 392], // Tier 1: Anime & Marvel Collectors
    [412, 602], // Tier 2: HERO BOOK SHELF (3D Midnight at Meridian + Asta)
    [622, 774], // Tier 3: Leather Folios & Norse Hammer
  ];
  cubbies.forEach(([y1, y2]) => {
    const cGrad = ctx.createLinearGradient(0, y1, 0, y2);
    cGrad.addColorStop(0, "#3d2618");
    cGrad.addColorStop(0.25, "#503321");
    cGrad.addColorStop(1, "#331e12");
    ctx.fillStyle = cGrad;
    ctx.fillRect(shX + 20, y1, shW - 40, y2 - y1);

    // Warm 2700K Diffused LED Strip Wash Down from Cubby Top Lip
    const ledGlow = ctx.createLinearGradient(0, y1, 0, y1 + 110);
    ledGlow.addColorStop(0, night ? "rgba(255, 224, 155, 0.48)" : "rgba(255, 232, 180, 0.38)");
    ledGlow.addColorStop(1, "rgba(255, 224, 155, 0)");
    ctx.fillStyle = ledGlow;
    ctx.fillRect(shX + 20, y1, shW - 40, 110);

    // Diffuser lens bar
    ctx.fillStyle = "#ffebc0";
    ctx.fillRect(shX + 28, y1 + 1, shW - 56, 4);

    // Oak shelf plank front highlight below cubby
    ctx.fillStyle = "#7a5136";
    ctx.fillRect(shX + 12, y2, shW - 24, 18);
    ctx.fillStyle = "rgba(255,220,180,0.18)";
    ctx.fillRect(shX + 12, y2, shW - 24, 3);
  });

  // Draw High-Res 2D Collector Characters onto Shelf Tiers cleanly!
  const drawShelfCollectible = (
    kind: "luffy" | "iron" | "zoro" | "asta",
    cx: number,
    floorY: number,
    drawW: number,
    drawH: number,
    accent: string
  ) => {
    const charCanvas = renderCharacterCanvas(kind);
    // Pedestal base on shelf wood
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(cx, floorY - 2, drawW * 0.42, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#171923";
    ctx.fillRect(cx - drawW * 0.36, floorY - 12, drawW * 0.72, 10);
    ctx.fillStyle = accent;
    ctx.fillRect(cx - drawW * 0.32, floorY - 13, drawW * 0.64, 2);

    ctx.drawImage(charCanvas, cx - drawW / 2, floorY - 11 - drawH, drawW, drawH);
  };

  // Tier 1 (Upper Shelf): One Piece Luffy + Marvel Iron Avenger + 3-Sword Zoro
  drawShelfCollectible("luffy", 805, 392, 116, 145, "#facc15");
  drawShelfCollectible("iron", 960, 392, 116, 145, "#38bdf8");
  drawShelfCollectible("zoro", 1115, 392, 116, 145, "#4ade80");

  // Tier 2 (Hero Shelf y=602): Asta on Left + Empty Brass-Bookend Center Slot for 3D Book + Brass Clock on Right
  drawShelfCollectible("asta", 805, 602, 124, 155, "#ef4444");

  // Brushed Brass L-Bookends flanking Center 3D Book Spine Slot (x = 910..1010)!
  const brassGrad = ctx.createLinearGradient(0, 520, 0, 602);
  brassGrad.addColorStop(0, "#ffe89e");
  brassGrad.addColorStop(1, "#a67c2e");
  ctx.fillStyle = brassGrad;
  ctx.fillRect(884, 528, 12, 74);
  ctx.fillRect(1024, 528, 12, 74);

  // Brass Chronometer & Loupe on Right Side of Hero Shelf
  ctx.fillStyle = "#d4a44a";
  ctx.beginPath();
  ctx.arc(1122, 560, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#141822";
  ctx.beginPath();
  ctx.arc(1122, 560, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1122, 560);
  ctx.lineTo(1122, 546);
  ctx.moveTo(1122, 560);
  ctx.lineTo(1133, 566);
  ctx.stroke();

  // Tier 3 (Lower Shelf): Closed Linen Archival Folios + Brushed Steel Norse Hammer
  ctx.fillStyle = "#221e2b";
  ctx.fillRect(755, 748, 155, 24);
  ctx.fillStyle = "#362722";
  ctx.fillRect(765, 728, 138, 20);
  // Steel Hammer collectible
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(1070, 744, 58, 28);
  ctx.fillStyle = "#5c341d";
  ctx.save();
  ctx.translate(1118, 748);
  ctx.rotate(0.5);
  ctx.fillRect(0, -6, 68, 10);
  ctx.restore();

  // =========================================================================
  // 6. RIGHT ZONE: LAKESIDE SKYLINE WINDOW, VELVET DRAPES & SNAKE PLANT
  // =========================================================================
  const wX = 1340;
  const wY = 175;
  const wW = 365;
  const wH = 445;

  const skyG = ctx.createLinearGradient(0, wY, 0, wY + wH);
  if (night) {
    skyG.addColorStop(0, "#070b18");
    skyG.addColorStop(0.58, "#121f3d");
    skyG.addColorStop(1, "#0a1020");
  } else {
    skyG.addColorStop(0, "#6d9ac9");
    skyG.addColorStop(0.58, "#bdd6ec");
    skyG.addColorStop(1, "#87a4bf");
  }
  ctx.fillStyle = skyG;
  ctx.fillRect(wX, wY, wW, wH);

  // Moon / Sun Orb + Distant Mountains + Bokeh Lights
  const moonG = ctx.createRadialGradient(1590, 275, 4, 1590, 275, 75);
  moonG.addColorStop(0, night ? "rgba(226,232,240,0.9)" : "rgba(255,249,219,0.95)");
  moonG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = moonG;
  ctx.fillRect(wX, wY, wW, wH);

  ctx.fillStyle = night ? "#080d1a" : "#647d96";
  ctx.beginPath();
  ctx.moveTo(wX, wY + 320);
  ctx.lineTo(wX + 120, wY + 270);
  ctx.lineTo(wX + 235, wY + 295);
  ctx.lineTo(wX + wW, wY + 260);
  ctx.lineTo(wX + wW, wY + wH);
  ctx.lineTo(wX, wY + wH);
  ctx.closePath();
  ctx.fill();

  if (night) {
    for (let b = 0; b < 28; b++) {
      const bx = wX + 24 + ((b * 47) % (wW - 48));
      const by = wY + 295 + ((b * 13) % 45);
      ctx.fillStyle = b % 3 === 0 ? "rgba(251,191,36,0.75)" : "rgba(186,230,253,0.7)";
      ctx.beginPath();
      ctx.arc(bx, by, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Dark Aluminum Window Frame & Crossbars
  ctx.strokeStyle = "#14171f";
  ctx.lineWidth = 10;
  ctx.strokeRect(wX, wY, wW, wH);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(wX + wW / 2, wY);
  ctx.lineTo(wX + wW / 2, wY + wH);
  ctx.moveTo(wX, wY + wH * 0.54);
  ctx.lineTo(wX + wW, wY + wH * 0.54);
  ctx.stroke();

  // Floor-to-Ceiling Pleated Charcoal Velvet Drapes
  const drawDrape = (startX: number, width: number) => {
    for (let dx = 0; dx < width; dx += 18) {
      const dg = ctx.createLinearGradient(startX + dx, 0, startX + dx + 18, 0);
      dg.addColorStop(0, "#12151d");
      dg.addColorStop(0.5, "#242938");
      dg.addColorStop(1, "#0f1219");
      ctx.fillStyle = dg;
      ctx.fillRect(startX + dx, 145, 18, 675);
    }
  };
  drawDrape(1265, 92);
  drawDrape(1685, 92);

  // Framed Gallery Print Hanging Far Right
  ctx.fillStyle = "#3a2518";
  ctx.fillRect(1788, 255, 86, 130);
  ctx.fillStyle = "#e8e2d5";
  ctx.fillRect(1795, 263, 72, 114);
  ctx.fillStyle = "#3c1a54";
  ctx.fillRect(1805, 275, 52, 86);

  // Ceramic Potted Snake Plant Grounded beside Bookshelf
  ctx.fillStyle = "rgba(0,0,0,0.48)";
  ctx.beginPath();
  ctx.ellipse(1258, 822, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2b5e3f";
  [-18, -6, 6, 18].forEach((ox, idx) => {
    ctx.beginPath();
    ctx.moveTo(1258 + ox - 8, 745);
    ctx.lineTo(1258 + ox, 645 - (idx % 2) * 26);
    ctx.lineTo(1258 + ox + 8, 745);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillStyle = "#262a34";
  ctx.beginPath();
  ctx.moveTo(1224, 738);
  ctx.lineTo(1292, 738);
  ctx.lineTo(1280, 820);
  ctx.lineTo(1236, 820);
  ctx.closePath();
  ctx.fill();

  // =========================================================================
  // 7. RIGHT FOREGROUND ZONE: SEPARATE SOLID-WOOD READING DESK + BRASS LAMP
  // =========================================================================
  // Cast floor contact shadow
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.beginPath();
  ctx.ellipse(1585, 912, 275, 32, 0, 0, Math.PI * 2);
  ctx.fill();

  // Four Solid Turned Wood Legs Grounded on Floor
  ctx.fillStyle = "#2b1910";
  ctx.fillRect(1360, 710, 22, 188);
  ctx.fillRect(1795, 710, 22, 188);
  ctx.fillRect(1425, 675, 16, 180);
  ctx.fillRect(1745, 675, 16, 180);

  // Perspective Solid Wood Reading Tabletop (Matches Reader Desk Texture!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1365, 615);
  ctx.lineTo(1820, 615);
  ctx.lineTo(1885, 738);
  ctx.lineTo(1305, 738);
  ctx.closePath();
  ctx.clip();

  if (readingDeskWoodImg && readingDeskWoodImg.complete) {
    ctx.drawImage(readingDeskWoodImg, 1300, 610, 595, 135);
    ctx.fillStyle = night ? "rgba(10, 6, 4, 0.25)" : "rgba(255, 240, 210, 0.1)";
    ctx.fillRect(1300, 610, 595, 135);
  } else {
    ctx.fillStyle = night ? "#4a2c1d" : "#8b5d3b";
    ctx.fillRect(1300, 610, 595, 135);
  }

  // Warm Lamp Light Pool Across Wood Surface
  const lampCone = ctx.createRadialGradient(1590, 665, 25, 1590, 665, 240);
  lampCone.addColorStop(0, "rgba(255, 220, 145, 0.34)");
  lampCone.addColorStop(1, "rgba(255, 220, 145, 0)");
  ctx.fillStyle = lampCone;
  ctx.fillRect(1300, 610, 595, 135);
  ctx.restore();

  // Solid Wood Front Apron Bevel
  ctx.fillStyle = "#3a2216";
  ctx.fillRect(1305, 738, 580, 20);
  ctx.fillStyle = "rgba(255,215,175,0.22)";
  ctx.fillRect(1305, 738, 580, 3);

  // Leather Reading Blotter Mat + Closed Burgundy Journal + Fountain Pen
  ctx.fillStyle = "#18151d";
  ctx.beginPath();
  ctx.moveTo(1415, 648);
  ctx.lineTo(1645, 648);
  ctx.lineTo(1660, 712);
  ctx.lineTo(1400, 712);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(212,164,74,0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Wine Leather Notebook + Brass Pen
  ctx.save();
  ctx.translate(1475, 682);
  ctx.rotate(-0.18);
  ctx.fillStyle = "#4c1d2b";
  ctx.fillRect(-38, -22, 76, 44);
  ctx.restore();

  ctx.strokeStyle = "#e6b85c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1532, 685);
  ctx.lineTo(1585, 672);
  ctx.stroke();

  // Brass Architect Desk Lamp Standing on Reading Table Right Rear
  ctx.fillStyle = "#c9983b";
  ctx.beginPath();
  ctx.ellipse(1775, 632, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#d4a44a";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(1775, 630);
  ctx.lineTo(1788, 515);
  ctx.lineTo(1705, 495);
  ctx.stroke();

  // Spun Brass Shade + Glowing Bulb
  ctx.fillStyle = "#f4c96b";
  ctx.beginPath();
  ctx.moveTo(1685, 492);
  ctx.lineTo(1725, 492);
  ctx.lineTo(1744, 526);
  ctx.lineTo(1666, 526);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff1c1";
  ctx.beginPath();
  ctx.arc(1705, 526, 12, 0, Math.PI);
  ctx.fill();

  // Soft golden downward beam cone
  const coneRay = ctx.createLinearGradient(1705, 526, 1650, 685);
  coneRay.addColorStop(0, "rgba(255, 224, 145, 0.25)");
  coneRay.addColorStop(1, "rgba(255, 224, 145, 0)");
  ctx.fillStyle = coneRay;
  ctx.beginPath();
  ctx.moveTo(1672, 526);
  ctx.lineTo(1738, 526);
  ctx.lineTo(1820, 695);
  ctx.lineTo(1520, 695);
  ctx.closePath();
  ctx.fill();

  // Stitched Round Leather Coaster Waiting Under the 3D Coffee Cup (cx=1732, cy=676)
  ctx.fillStyle = "#261a14";
  ctx.beginPath();
  ctx.ellipse(1732, 676, 46, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(212,164,74,0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
}
