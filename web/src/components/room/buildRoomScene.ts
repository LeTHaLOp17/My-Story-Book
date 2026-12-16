import * as THREE from "three";
import type { BookCatalogEntry } from "@/types/book";
import {
  createBookPagesTexture,
  createBookSpineTexture,
  createMainMonitorTexture,
  createSideMonitorTexture,
  createWoodFloorTextures,
} from "./roomTextures";

export interface BuiltRoomScene {
  scene: THREE.Scene;
  interactiveMeshes: THREE.Object3D[];
  bookGroupMap: Map<string, THREE.Group>;
  fanRotors: THREE.Object3D[];
  steamWisps: THREE.Mesh[];
  hoverLight: THREE.PointLight;
  setTheme: (night: boolean) => void;
  dispose: () => void;
}

export function buildRoomScene(
  books: BookCatalogEntry[],
  initialNight: boolean
): BuiltRoomScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(initialNight ? 0x07080f : 0x261f1a);
  scene.fog = new THREE.FogExp2(initialNight ? 0x07080f : 0x261f1a, 0.075);

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const texLoader = new THREE.TextureLoader();

  // ---------------- LIGHTING ----------------
  const hemiLight = new THREE.HemisphereLight(
    initialNight ? 0x6b5b95 : 0xffeedd,
    initialNight ? 0x161210 : 0x3b2c20,
    initialNight ? 0.85 : 1.35
  );
  scene.add(hemiLight);

  // Subtle architectural ceiling key light
  const ceilingFill = new THREE.DirectionalLight(
    initialNight ? 0xc4b5fd : 0xfff3e0,
    initialNight ? 0.55 : 1.05
  );
  ceilingFill.position.set(-0.5, 2.75, 1.4);
  ceilingFill.castShadow = true;
  ceilingFill.shadow.mapSize.set(1024, 1024);
  ceilingFill.shadow.camera.near = 0.5;
  ceilingFill.shadow.camera.far = 7;
  ceilingFill.shadow.camera.left = -3.2;
  ceilingFill.shadow.camera.right = 3.2;
  ceilingFill.shadow.camera.top = 2.6;
  ceilingFill.shadow.camera.bottom = -2.6;
  ceilingFill.shadow.bias = -0.0008;
  scene.add(ceilingFill);

  // Gaming station ambient violet-blue wash
  const gamingGlow = new THREE.PointLight(0x8b5cf6, initialNight ? 1.55 : 0.45, 3.6);
  gamingGlow.position.set(-1.5, 1.35, -1.45);
  scene.add(gamingGlow);

  // Bookshelf warm gallery accent light
  const shelfWarmLight = new THREE.PointLight(0xfbbf24, initialNight ? 1.4 : 1.0, 2.8);
  shelfWarmLight.position.set(0.08, 1.62, -1.45);
  scene.add(shelfWarmLight);

  // Hover spotlight emphasizing selected shelf spine
  const hoverLight = new THREE.PointLight(0xfde68a, 0, 1.5);
  hoverLight.position.set(0.08, 1.25, -1.45);
  scene.add(hoverLight);

  // Reading desk brass lamp warm cone spot
  const lampSpot = new THREE.SpotLight(
    0xffd599,
    initialNight ? 4.2 : 2.8,
    3.5,
    Math.PI / 4,
    0.55,
    1.2
  );
  lampSpot.position.set(1.88, 1.26, -1.16);
  lampSpot.target.position.set(1.52, 0.74, -0.96);
  lampSpot.castShadow = true;
  lampSpot.shadow.mapSize.set(1024, 1024);
  lampSpot.shadow.bias = -0.0006;
  scene.add(lampSpot);
  scene.add(lampSpot.target);

  // ---------------- MATERIALS ----------------
  const floorTexDark = createWoodFloorTextures(true);
  const floorTexLight = createWoodFloorTextures(false);
  track(floorTexDark.map);
  track(floorTexDark.roughnessMap);
  track(floorTexLight.map);
  track(floorTexLight.roughnessMap);

  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: initialNight ? floorTexDark.map : floorTexLight.map,
      roughnessMap: initialNight
        ? floorTexDark.roughnessMap
        : floorTexLight.roughnessMap,
      roughness: 0.72,
      metalness: 0.06,
    })
  );

  const wallMat = track(
    new THREE.MeshStandardMaterial({
      color: initialNight ? 0x121521 : 0x3b332d,
      roughness: 0.92,
      metalness: 0.04,
    })
  );

  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x161210,
      roughness: 0.65,
      metalness: 0.15,
    })
  );

  const walnutMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2c1d14,
      roughness: 0.56,
      metalness: 0.08,
    })
  );

  const blackSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x171a22,
      roughness: 0.42,
      metalness: 0.72,
    })
  );

  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4a44a,
      roughness: 0.28,
      metalness: 0.88,
    })
  );

  const charcoalClothMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1c1e26,
      roughness: 0.85,
      metalness: 0.05,
    })
  );

  // ---------------- ROOM SHELL (FLOOR, WALLS, COVE, ACOUSTICS) ----------------
  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(8.5, 7.5)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const backWall = new THREE.Mesh(track(new THREE.PlaneGeometry(8.5, 3.0)), wallMat);
  backWall.position.set(0, 1.5, -2.18);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(track(new THREE.PlaneGeometry(7.5, 3.0)), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-3.45, 1.5, 1.2);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(track(new THREE.PlaneGeometry(7.5, 3.0)), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(3.45, 1.5, 1.2);
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  const ceiling = new THREE.Mesh(track(new THREE.PlaneGeometry(8.5, 7.5)), wallMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 2.86, 1.2);
  scene.add(ceiling);

  // Baseboard molding resting cleanly at y = 0
  const baseboard = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.5, 0.11, 0.03)),
    trimMat
  );
  baseboard.position.set(0, 0.055, -2.165);
  scene.add(baseboard);

  // Subtle recessed architectural acoustic slat panel behind Gaming Wall
  const slatGroup = new THREE.Group();
  const slatMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1c202c, roughness: 0.78 })
  );
  for (let i = 0; i < 16; i++) {
    const slat = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.045, 1.35, 0.025)),
      slatMat
    );
    slat.position.set(-2.35 + i * 0.1, 1.55, -2.155);
    slatGroup.add(slat);
  }
  scene.add(slatGroup);

  // Back wall recessed warm cove strip
  const coveMat = track(
    new THREE.MeshBasicMaterial({ color: initialNight ? 0x6d28d9 : 0xfde68a })
  );
  const coveStrip = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.8, 0.025, 0.03)),
    coveMat
  );
  coveStrip.position.set(0, 2.74, -2.14);
  scene.add(coveStrip);

  // =========================================================================
  // ZONE 1 (LEFT): 3D GAMING DESK, DUAL MONITORS, GLASS PC RIG & CHAIR
  // =========================================================================
  const gamingStation = new THREE.Group();
  gamingStation.position.set(-1.58, 0, -1.42);
  gamingStation.rotation.y = 0.28;
  scene.add(gamingStation);

  const gDeskTopY = 0.755;
  const gDeskTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.74, 0.034, 0.78)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x161820,
        roughness: 0.45,
        metalness: 0.25,
      })
    )
  );
  gDeskTop.position.set(0, gDeskTopY - 0.017, 0);
  gDeskTop.castShadow = true;
  gDeskTop.receiveShadow = true;
  gamingStation.add(gDeskTop);

  // Grounded steel T-frame desk legs (y = 0 to y = gDeskTopY - 0.034)
  const legHeight = gDeskTopY - 0.034;
  [-0.78, 0.78].forEach((lx) => {
    const upright = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, legHeight, 0.06)),
      blackSteelMat
    );
    upright.position.set(lx, legHeight / 2, 0.02);
    upright.castShadow = true;
    gamingStation.add(upright);

    const foot = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.06, 0.026, 0.64)),
      blackSteelMat
    );
    foot.position.set(lx, 0.013, 0.02);
    gamingStation.add(foot);
  });

  // Subtle violet LED bar tucked under back lip of gaming desk
  const deskUnderglow = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.62, 0.014, 0.014)),
    track(new THREE.MeshBasicMaterial({ color: 0x8b5cf6 }))
  );
  deskUnderglow.position.set(0, gDeskTopY - 0.04, -0.37);
  gamingStation.add(deskUnderglow);

  // Desk Mat + Mechanical Keyboard + Mouse
  const matMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.86, 0.004, 0.36)),
    charcoalClothMat
  );
  matMesh.position.set(-0.14, gDeskTopY + 0.002, 0.14);
  matMesh.receiveShadow = true;
  gamingStation.add(matMesh);

  const kbBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.36, 0.016, 0.13)),
    blackSteelMat
  );
  kbBase.position.set(-0.2, gDeskTopY + 0.011, 0.15);
  gamingStation.add(kbBase);

  const kbGlowRim = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.34, 0.004, 0.115)),
    track(new THREE.MeshBasicMaterial({ color: 0x7c3aed }))
  );
  kbGlowRim.position.set(-0.2, gDeskTopY + 0.02, 0.15);
  gamingStation.add(kbGlowRim);

  const mouseBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.062, 0.026, 0.105)),
    charcoalClothMat
  );
  mouseBody.position.set(0.11, gDeskTopY + 0.016, 0.16);
  gamingStation.add(mouseBody);

  // Dual Gaming Monitors (Main Wide + Side Vertical)
  const mainScreenTex = track(createMainMonitorTexture());
  const sideScreenTex = track(createSideMonitorTexture());

  const monitorPost = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.02, 0.024, 0.36, 12)),
    blackSteelMat
  );
  monitorPost.position.set(-0.18, gDeskTopY + 0.18, -0.26);
  gamingStation.add(monitorPost);

  const mainMonitorFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.68, 0.39, 0.026)),
    blackSteelMat
  );
  mainMonitorFrame.position.set(-0.14, gDeskTopY + 0.31, -0.19);
  mainMonitorFrame.castShadow = true;
  gamingStation.add(mainMonitorFrame);

  const mainScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.65, 0.36)),
    track(
      new THREE.MeshBasicMaterial({
        map: mainScreenTex,
      })
    )
  );
  mainScreen.position.set(-0.14, gDeskTopY + 0.31, -0.176);
  gamingStation.add(mainScreen);

  // Vertical Left Monitor angled inward
  const sideMonitorGroup = new THREE.Group();
  sideMonitorGroup.position.set(-0.62, gDeskTopY + 0.32, -0.11);
  sideMonitorGroup.rotation.y = 0.36;
  const sideFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.27, 0.42, 0.024)),
    blackSteelMat
  );
  sideFrame.castShadow = true;
  sideMonitorGroup.add(sideFrame);
  const sideScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.245, 0.395)),
    track(new THREE.MeshBasicMaterial({ map: sideScreenTex }))
  );
  sideScreen.position.z = 0.013;
  sideMonitorGroup.add(sideScreen);
  gamingStation.add(sideMonitorGroup);

  // Tempered-Glass Mid-Tower ATX PC Case sitting flush at gDeskTopY
  const pcGroup = new THREE.Group();
  pcGroup.position.set(0.57, gDeskTopY, -0.05);
  gamingStation.add(pcGroup);

  const pcBackChassis = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.46, 0.45)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x101218,
        roughness: 0.45,
        metalness: 0.65,
      })
    )
  );
  pcBackChassis.position.set(0, 0.23, 0);
  pcBackChassis.castShadow = true;
  pcGroup.add(pcBackChassis);

  // Interior illuminated chamber recess & spinning RGB fans visible through left glass panel
  const pcChamberLight = new THREE.PointLight(0xa855f7, 0.9, 0.85);
  pcChamberLight.position.set(-0.08, 0.24, 0.04);
  pcGroup.add(pcChamberLight);

  const fanRotors: THREE.Object3D[] = [];
  const fanRingMat = track(new THREE.MeshBasicMaterial({ color: 0xa78bfa }));
  const fanBladeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.6 })
  );
  for (let f = 0; f < 3; f++) {
    const fy = 0.1 + f * 0.13;
    const fRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.046, 0.005, 8, 24)),
      fanRingMat
    );
    fRing.rotation.y = Math.PI / 2;
    fRing.position.set(-0.112, fy, 0.12);
    pcGroup.add(fRing);

    const bladeCross = new THREE.Group();
    bladeCross.position.set(-0.112, fy, 0.12);
    bladeCross.rotation.y = Math.PI / 2;
    const b1 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.078, 0.012, 0.004)),
      fanBladeMat
    );
    const b2 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.012, 0.078, 0.004)),
      fanBladeMat
    );
    bladeCross.add(b1, b2);
    fanRotors.push(bladeCross);
    pcGroup.add(bladeCross);
  }

  // Tempered Glass Side Panel
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.36,
      roughness: 0.08,
      metalness: 0.15,
    })
  );
  const glassPanel = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.41, 0.42)),
    glassMat
  );
  glassPanel.rotation.y = -Math.PI / 2;
  glassPanel.position.set(-0.114, 0.23, 0);
  pcGroup.add(glassPanel);

  // Anodized Headphone Stand & Over-Ear Headphones
  const hsStand = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.008, 0.045, 0.26, 12)),
    blackSteelMat
  );
  hsStand.position.set(-0.62, gDeskTopY + 0.13, 0.2);
  gamingStation.add(hsStand);

  const hsBand = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.055, 0.011, 8, 20, Math.PI)),
    charcoalClothMat
  );
  hsBand.position.set(-0.62, gDeskTopY + 0.23, 0.2);
  gamingStation.add(hsBand);

  // Grounded Ergonomic Desk Chair at y = 0
  const chair = new THREE.Group();
  chair.position.set(-1.38, 0, -0.74);
  chair.rotation.y = 0.42;
  scene.add(chair);

  const chairBaseHub = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 12)),
    blackSteelMat
  );
  chairBaseHub.position.y = 0.06;
  chair.add(chairBaseHub);

  for (let spoke = 0; spoke < 5; spoke++) {
    const ang = (spoke * Math.PI * 2) / 5;
    const arm = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.032, 0.025, 0.27)),
      blackSteelMat
    );
    arm.position.set(Math.sin(ang) * 0.135, 0.05, Math.cos(ang) * 0.135);
    arm.rotation.y = ang;
    chair.add(arm);

    const wheel = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10)),
      charcoalClothMat
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(ang) * 0.25, 0.022, Math.cos(ang) * 0.25);
    chair.add(wheel);
  }

  const piston = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.024, 0.028, 0.36, 10)),
    blackSteelMat
  );
  piston.position.y = 0.26;
  chair.add(piston);

  const seatCushion = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.5, 0.075, 0.48)),
    charcoalClothMat
  );
  seatCushion.position.set(0, 0.46, 0);
  seatCushion.castShadow = true;
  chair.add(seatCushion);

  const backrest = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.72, 0.075)),
    charcoalClothMat
  );
  backrest.position.set(0, 0.84, 0.22);
  backrest.rotation.x = 0.12;
  backrest.castShadow = true;
  chair.add(backrest);

  // Subtle purple lumbar accent seam on chair backrest
  const chairAccent = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 0.04, 0.082)),
    track(new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.75 }))
  );
  chairAccent.position.set(0, 1.05, 0.23);
  chairAccent.rotation.x = 0.12;
  chair.add(chairAccent);

  // =========================================================================
  // ZONE 2 (CENTER BACK WALL): TALL WALNUT BOOKSHELF + BOOK SPINES ONLY
  // =========================================================================
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(0.08, 0, -1.96);
  scene.add(shelfGroup);

  const sW = 1.24;
  const sH = 2.16;
  const sD = 0.36;

  // Backboard + Left/Right Gables + Plinth + Crown
  const sBack = new THREE.Mesh(
    track(new THREE.BoxGeometry(sW, sH, 0.024)),
    walnutMat
  );
  sBack.position.set(0, sH / 2, -sD / 2 + 0.012);
  sBack.receiveShadow = true;
  shelfGroup.add(sBack);

  [-sW / 2 + 0.016, sW / 2 - 0.016].forEach((sx) => {
    const gable = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.032, sH, sD)),
      walnutMat
    );
    gable.position.set(sx, sH / 2, 0);
    gable.castShadow = true;
    gable.receiveShadow = true;
    shelfGroup.add(gable);
  });

  const plinth = new THREE.Mesh(
    track(new THREE.BoxGeometry(sW - 0.06, 0.09, sD - 0.02)),
    walnutMat
  );
  plinth.position.set(0, 0.045, 0);
  shelfGroup.add(plinth);

  const shelfHeights = [0.09, 0.57, 1.05, 1.56, 2.13];
  shelfHeights.forEach((sy) => {
    const board = new THREE.Mesh(
      track(new THREE.BoxGeometry(sW - 0.04, 0.03, sD - 0.01)),
      walnutMat
    );
    board.position.set(0, sy, 0);
    board.castShadow = true;
    board.receiveShadow = true;
    shelfGroup.add(board);
  });

  // Subtle decorative ceramics / stacked notebooks on lower & upper shelves (NO emojis!)
  const vase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.038, 0.055, 0.16, 18)),
    track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 }))
  );
  vase.position.set(-0.36, 1.575 + 0.08, 0.02);
  vase.castShadow = true;
  shelfGroup.add(vase);

  const deskClock = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.052, 0.052, 0.028, 24)),
    brassMat
  );
  deskClock.rotation.x = Math.PI / 2;
  deskClock.position.set(0.35, 1.575 + 0.054, 0.04);
  shelfGroup.add(deskClock);

  // Stacked closed horizontal archival box on bottom shelf
  const archiveBox = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.28, 0.055, 0.22)),
    charcoalClothMat
  );
  archiveBox.position.set(-0.24, 0.585 + 0.028, 0.02);
  shelfGroup.add(archiveBox);

  // HERO EYE-LEVEL SHELF (y = 1.065m): ONLY BOUND BOOK SPINES FACING CAMERA!
  const heroShelfTopY = 1.065;
  const pageEdgeTex = track(createBookPagesTexture());
  const bookGroupMap = new Map<string, THREE.Group>();
  const interactiveMeshes: THREE.Object3D[] = [];

  // Brushed brass left bookend
  const bookendL = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.014, 0.16, 0.16)),
    brassMat
  );
  bookendL.position.set(-0.22, heroShelfTopY + 0.08, 0.04);
  shelfGroup.add(bookendL);

  books.forEach((book, idx) => {
    const bGroup = new THREE.Group();
    const bW = 0.052; // Book spine width
    const bH = 0.285; // Book tall height
    const bD = 0.21;  // Depth into shelf

    bGroup.position.set(-0.14 + idx * 0.065, heroShelfTopY, 0.055);
    shelfGroup.add(bGroup);

    const spineTex = track(
      createBookSpineTexture(book.title, book.volumeNumber, "AYUSH PATEL")
    );
    const clothMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x22103b,
        roughness: 0.78,
        metalness: 0.06,
      })
    );
    const spineMat = track(
      new THREE.MeshStandardMaterial({
        map: spineTex,
        roughness: 0.62,
        metalness: 0.18,
      })
    );
    const pagesMat = track(
      new THREE.MeshStandardMaterial({
        map: pageEdgeTex,
        roughness: 0.88,
      })
    );

    // Front-to-back left board & right board enclosing cream pages (real physical binding!)
    const boardThick = 0.0055;
    const leftBoard = new THREE.Mesh(
      track(new THREE.BoxGeometry(boardThick, bH, bD)),
      clothMat
    );
    leftBoard.position.set(-bW / 2 + boardThick / 2, bH / 2, 0);
    leftBoard.castShadow = true;

    const rightBoard = new THREE.Mesh(
      track(new THREE.BoxGeometry(boardThick, bH, bD)),
      clothMat
    );
    rightBoard.position.set(bW / 2 - boardThick / 2, bH / 2, 0);
    rightBoard.castShadow = true;

    // Cream stacked paper block slightly inset inside boards
    const pageBlock = new THREE.Mesh(
      track(new THREE.BoxGeometry(bW - boardThick * 2 - 0.001, bH - 0.012, bD - 0.012)),
      pagesMat
    );
    pageBlock.position.set(0, bH / 2, -0.003);

    // Rounded spine binding facing OUT toward FPP camera (+Z)!
    const spineCap = new THREE.Mesh(
      track(new THREE.BoxGeometry(bW, bH, 0.01)),
      spineMat
    );
    spineCap.position.set(0, bH / 2, bD / 2 - 0.003);
    spineCap.castShadow = true;

    // Invisible slightly wider raycast hit target on the spine for responsive hover/click
    const hitMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(bW + 0.03, bH + 0.02, bD + 0.03)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    hitMesh.position.set(0, bH / 2, 0);
    hitMesh.userData = { bookSlug: book.slug };

    bGroup.add(leftBoard, rightBoard, pageBlock, spineCap, hitMesh);
    interactiveMeshes.push(hitMesh);
    bookGroupMap.set(book.slug, bGroup);
  });

  // Brushed brass right bookend flanking the single stocked book cleanly
  const bookendR = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.014, 0.16, 0.16)),
    brassMat
  );
  bookendR.position.set(-0.14 + books.length * 0.065 + 0.015, heroShelfTopY + 0.08, 0.04);
  shelfGroup.add(bookendR);

  // =========================================================================
  // ZONE 3 (RIGHT): SEPARATE SOLID-WOOD READING TABLE + LAMP + 68°C COFFEE
  // =========================================================================
  const readingStation = new THREE.Group();
  readingStation.position.set(1.56, 0, -0.98);
  readingStation.rotation.y = -0.34;
  scene.add(readingStation);

  const darkDeskTex = track(texLoader.load("/images/desk-wood-dark.jpg"));
  darkDeskTex.colorSpace = THREE.SRGBColorSpace;
  darkDeskTex.anisotropy = 8;

  const lightDeskTex = track(texLoader.load("/images/desk-wood-light.jpg"));
  lightDeskTex.colorSpace = THREE.SRGBColorSpace;
  lightDeskTex.anisotropy = 8;

  const readingTopMat = track(
    new THREE.MeshStandardMaterial({
      map: initialNight ? darkDeskTex : lightDeskTex,
      roughness: 0.44,
      metalness: 0.08,
    })
  );

  const rDeskTopY = 0.74;
  const rSlab = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.16, 0.038, 0.72)),
    readingTopMat
  );
  rSlab.position.set(0, rDeskTopY - 0.019, 0);
  rSlab.castShadow = true;
  rSlab.receiveShadow = true;
  readingStation.add(rSlab);

  // Four solid wood legs touching floor at y = 0
  const rLegH = rDeskTopY - 0.038;
  [
    [-0.51, -0.29],
    [0.51, -0.29],
    [-0.51, 0.29],
    [0.51, 0.29],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.024, 0.018, rLegH, 12)),
      walnutMat
    );
    leg.position.set(lx, rLegH / 2, lz);
    leg.castShadow = true;
    readingStation.add(leg);
  });

  // Subtle dark leather reading desk blotter ready for placing selected book
  const blotter = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.56, 0.004, 0.4)),
    track(new THREE.MeshStandardMaterial({ color: 0x18151d, roughness: 0.82 }))
  );
  blotter.position.set(-0.14, rDeskTopY + 0.002, 0.04);
  blotter.receiveShadow = true;
  readingStation.add(blotter);

  // Brass Articulated Desk Lamp (right rear of reading table)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.36, rDeskTopY, -0.2);
  readingStation.add(lampGroup);

  const lBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.075, 0.082, 0.018, 24)),
    brassMat
  );
  lBase.position.y = 0.009;
  lampGroup.add(lBase);

  const lStem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 12)),
    brassMat
  );
  lStem.position.set(0, 0.18, 0);
  lampGroup.add(lStem);

  const lArm = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 12)),
    brassMat
  );
  lArm.position.set(-0.08, 0.37, 0.05);
  lArm.rotation.z = 0.95;
  lArm.rotation.y = 0.4;
  lampGroup.add(lArm);

  const lShade = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.082, 0.1, 24, 1, false)),
    brassMat
  );
  lShade.position.set(-0.16, 0.39, 0.1);
  lShade.rotation.z = 0.42;
  lampGroup.add(lShade);

  const bulbGlow = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.025, 12, 12)),
    track(new THREE.MeshBasicMaterial({ color: 0xffe4a0 }))
  );
  bulbGlow.position.set(-0.17, 0.35, 0.1);
  lampGroup.add(bulbGlow);

  // Realistic 3D Porcelain Coffee Cup & Saucer with Top-View Espresso Surface
  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(0.32, rDeskTopY, 0.11);
  readingStation.add(coffeeGroup);

  const coaster = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.068, 0.068, 0.005, 28)),
    track(new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.85 }))
  );
  coaster.position.y = 0.0025;
  coffeeGroup.add(coaster);

  const ceramicMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf6f3ee,
      roughness: 0.18,
      metalness: 0.05,
    })
  );
  const saucer = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.062, 0.036, 0.012, 28)),
    ceramicMat
  );
  saucer.position.y = 0.011;
  saucer.castShadow = true;
  coffeeGroup.add(saucer);

  const cupBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.04, 0.029, 0.058, 28)),
    ceramicMat
  );
  cupBody.position.y = 0.044;
  cupBody.castShadow = true;
  coffeeGroup.add(cupBody);

  const cupHandle = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.018, 0.005, 8, 18, Math.PI)),
    ceramicMat
  );
  cupHandle.rotation.z = -Math.PI / 2;
  cupHandle.position.set(0.039, 0.046, 0);
  coffeeGroup.add(cupHandle);

  const coffeeTex = track(texLoader.load("/images/coffee-topview.jpg"));
  coffeeTex.colorSpace = THREE.SRGBColorSpace;
  const coffeeLiquid = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.037, 28)),
    track(
      new THREE.MeshStandardMaterial({
        map: coffeeTex,
        roughness: 0.25,
      })
    )
  );
  coffeeLiquid.rotation.x = -Math.PI / 2;
  coffeeLiquid.position.y = 0.0735;
  coffeeGroup.add(coffeeLiquid);

  // Delicate translucent 3D steam wisps rising above cup
  const steamWisps: THREE.Mesh[] = [];
  const steamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  for (let s = 0; s < 3; s++) {
    const wisp = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.004, 0.014, 0.09, 8)),
      steamMat
    );
    wisp.position.set((s - 1) * 0.01, 0.11 + s * 0.035, 0);
    coffeeGroup.add(wisp);
    steamWisps.push(wisp);
  }

  // ---------------- THEME SWITCHER ----------------
  const setTheme = (night: boolean) => {
    const bgHex = night ? 0x07080f : 0x261f1a;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.075);

    hemiLight.color.setHex(night ? 0x6b5b95 : 0xffeedd);
    hemiLight.groundColor.setHex(night ? 0x161210 : 0x3b2c20);
    hemiLight.intensity = night ? 0.85 : 1.35;

    ceilingFill.color.setHex(night ? 0xc4b5fd : 0xfff3e0);
    ceilingFill.intensity = night ? 0.55 : 1.05;

    gamingGlow.intensity = night ? 1.55 : 0.45;
    shelfWarmLight.intensity = night ? 1.4 : 1.0;
    lampSpot.intensity = night ? 4.2 : 2.8;

    wallMat.color.setHex(night ? 0x121521 : 0x3b332d);
    coveMat.color.setHex(night ? 0x6d28d9 : 0xfde68a);

    floorMat.map = night ? floorTexDark.map : floorTexLight.map;
    floorMat.roughnessMap = night
      ? floorTexDark.roughnessMap
      : floorTexLight.roughnessMap;
    floorMat.needsUpdate = true;

    readingTopMat.map = night ? darkDeskTex : lightDeskTex;
    readingTopMat.needsUpdate = true;
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    scene,
    interactiveMeshes,
    bookGroupMap,
    fanRotors,
    steamWisps,
    hoverLight,
    setTheme,
    dispose,
  };
}
