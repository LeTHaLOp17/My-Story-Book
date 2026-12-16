import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { BookCatalogEntry } from "@/types/book";
import {
  createBookPagesTexture,
  createBookSpineTexture,
  createCityWindowTexture,
  createContactShadowTexture,
  createFramedArtTexture,
  createKeycapGridTexture,
  createMainMonitorTexture,
  createOakBumpTexture,
  createOakCabinetTexture,
  createSideMonitorTexture,
  createWallPlasterBump,
  createWoodFloorTextures,
  createWovenRugTexture,
} from "./roomTextures";
import {
  buildAstaFigurine,
  buildGamepadProp,
  buildIronAvengerFigurine,
  buildLuffyFigurine,
  buildNorseHammerProp,
  buildStarShieldPlaque,
  buildSwordsmanFigurine,
} from "./roomFigurines";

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
  initialNight: boolean,
  renderer: THREE.WebGLRenderer
): BuiltRoomScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(initialNight ? 0x07080f : 0x261f1a);
  scene.fog = new THREE.FogExp2(initialNight ? 0x07080f : 0x261f1a, 0.065);

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // Physically based interior Image-Based Lighting (makes brass, glass, ceramic, gold foil gleam!)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envSrc = new RoomEnvironment();
  const envRT = pmrem.fromScene(envSrc, 0.04);
  envSrc.dispose();
  pmrem.dispose();
  track(envRT);
  scene.environment = envRT.texture;
  scene.environmentIntensity = initialNight ? 0.45 : 0.85;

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
  ceilingFill.shadow.mapSize.set(2048, 2048);
  ceilingFill.shadow.normalBias = 0.02;
  ceilingFill.shadow.radius = 3;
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

  // Bookshelf warm gallery & direct front hero-spine illumination
  const shelfWarmLight = new THREE.PointLight(0xffcf82, initialNight ? 2.2 : 1.6, 3.2);
  shelfWarmLight.position.set(0.05, 1.55, -0.95);
  scene.add(shelfWarmLight);

  const shelfHeroLight = new THREE.PointLight(0xffe7b3, initialNight ? 2.6 : 1.7, 2.0);
  shelfHeroLight.position.set(0.05, 1.28, -0.82);
  scene.add(shelfHeroLight);

  // Hover spotlight emphasizing selected shelf spine
  const hoverLight = new THREE.PointLight(0xfde68a, 0, 1.6);
  hoverLight.position.set(0.05, 1.22, -0.85);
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

  const plasterBump = track(createWallPlasterBump());
  const wallMat = track(
    new THREE.MeshStandardMaterial({
      color: initialNight ? 0x121521 : 0x3b332d,
      bumpMap: plasterBump,
      bumpScale: 0.008,
      roughness: 0.9,
      metalness: 0.03,
    })
  );

  const contactTex = track(createContactShadowTexture());
  const addContactShadow = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    opacity = 0.65
  ) => {
    const sh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(w, d)),
      track(
        new THREE.MeshBasicMaterial({
          map: contactTex,
          transparent: true,
          opacity,
          depthWrite: false,
        })
      )
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(x, y, z);
    parent.add(sh);
  };

  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x161210,
      roughness: 0.65,
      metalness: 0.15,
    })
  );

  const oakTex = track(createOakCabinetTexture());
  const oakBump = track(createOakBumpTexture());
  const oakCabinetMat = track(
    new THREE.MeshStandardMaterial({
      map: oakTex,
      bumpMap: oakBump,
      bumpScale: 0.004,
      roughness: 0.52,
      metalness: 0.06,
    })
  );

  const walnutMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b261a,
      roughness: 0.56,
      metalness: 0.08,
    })
  );

  const rugTex = track(createWovenRugTexture());
  const rugMat = track(
    new THREE.MeshStandardMaterial({
      map: rugTex,
      roughness: 0.94,
      metalness: 0.02,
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

  // Real Oak Acoustic Wood Slat Panel over dark charcoal acoustic felt behind Gaming Wall
  const acousticFelt = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.75, 1.45, 0.014)),
    charcoalClothMat
  );
  acousticFelt.position.set(-1.55, 1.56, -2.168);
  scene.add(acousticFelt);

  const slatGroup = new THREE.Group();
  for (let i = 0; i < 18; i++) {
    const slat = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.042, 1.44, 0.024, 2, 0.004)),
      oakCabinetMat
    );
    slat.position.set(-2.36 + i * 0.095, 1.56, -2.152);
    slat.castShadow = true;
    slatGroup.add(slat);
  }
  scene.add(slatGroup);

  // Recessed architectural ceiling downlight cans casting subtle warm pools
  [-1.55, 0.05, 1.55].forEach((cx) => {
    const canRim = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.068, 0.068, 0.015, 24)),
      blackSteelMat
    );
    canRim.position.set(cx, 2.852, -0.8);
    const canBulb = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.048, 24)),
      track(new THREE.MeshBasicMaterial({ color: 0xffefc8 }))
    );
    canBulb.rotation.x = Math.PI / 2;
    canBulb.position.set(cx, 2.842, -0.8);
    scene.add(canRim, canBulb);
  });

  // Gallery framed art print with off-white passe-partout mat & glass reflection on wall right
  const framedArtTex = track(createFramedArtTexture());
  const frameGroup = new THREE.Group();
  frameGroup.position.set(2.85, 1.62, -1.35);
  frameGroup.rotation.y = -Math.PI / 2;
  const frameOuter = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.54, 0.68, 0.028, 3, 0.004)),
    walnutMat
  );
  const framePrint = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.47, 0.61)),
    track(new THREE.MeshStandardMaterial({ map: framedArtTex, roughness: 0.35 }))
  );
  framePrint.position.z = 0.015;
  frameGroup.add(frameOuter, framePrint);
  scene.add(frameGroup);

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

  // Architectural Star Shield Wall Plaque mounted above left-center acoustic wall
  const shieldPlaque = buildStarShieldPlaque(track);
  shieldPlaque.position.set(-0.78, 1.66, -2.14);
  scene.add(shieldPlaque);

  // Plush charcoal woven wool rug grounded flush on hardwood floor
  const areaRug = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.6, 0.008, 2.2)),
    rugMat
  );
  areaRug.position.set(-0.2, 0.004, -0.75);
  areaRug.receiveShadow = true;
  scene.add(areaRug);

  // Architectural skyline window & multi-fold pleated blackout velvet drapes
  const winTexNight = track(createCityWindowTexture(true));
  const winTexDay = track(createCityWindowTexture(false));
  const winPaneMat = track(
    new THREE.MeshBasicMaterial({
      map: initialNight ? winTexNight : winTexDay,
    })
  );
  const winPane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.16, 1.58)),
    winPaneMat
  );
  winPane.position.set(1.74, 1.56, -2.162);
  scene.add(winPane);

  // Dark aluminum window mullions + center crossbar
  const mullionV = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.025, 1.58, 0.035)),
    trimMat
  );
  mullionV.position.set(1.74, 1.56, -2.145);
  const mullionH = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.16, 0.025, 0.035)),
    trimMat
  );
  mullionH.position.set(1.74, 1.56, -2.145);
  scene.add(mullionV, mullionH);

  const winFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.24, 0.04, 0.05)),
    trimMat
  );
  winFrame.position.set(1.74, 2.36, -2.145);
  scene.add(winFrame);

  const drapeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1c212d, roughness: 0.92 })
  );
  [1.06, 2.42].forEach((dx) => {
    for (let fold = -2; fold <= 2; fold++) {
      const cylinderFold = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.048, 0.052, 2.54, 12)),
        drapeMat
      );
      cylinderFold.position.set(dx + fold * 0.055, 1.27, -2.12 + (fold % 2) * 0.015);
      cylinderFold.castShadow = true;
      scene.add(cylinderFold);
    }
  });

  // Ground contact ambient shadows under potted plant & main shelf
  addContactShadow(scene, 0.92, 0.003, -1.72, 0.42, 0.42, 0.72);
  addContactShadow(scene, 0.04, 0.003, -1.46, 1.65, 0.65, 0.7);

  // Sculpted Lathe Ceramic Planter Pot & Curved Leaves beside Bookshelf
  const plantGroup = new THREE.Group();
  plantGroup.position.set(0.92, 0, -1.72);
  scene.add(plantGroup);
  const potProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.095, 0),
    new THREE.Vector2(0.118, 0.1),
    new THREE.Vector2(0.132, 0.24),
    new THREE.Vector2(0.128, 0.285),
    new THREE.Vector2(0.116, 0.285),
    new THREE.Vector2(0.105, 0.23),
    new THREE.Vector2(0, 0.23),
  ];
  const potMesh = new THREE.Mesh(
    track(new THREE.LatheGeometry(potProfile, 32)),
    track(new THREE.MeshStandardMaterial({ color: 0x2a2e38, roughness: 0.58 }))
  );
  potMesh.castShadow = true;
  potMesh.receiveShadow = true;
  plantGroup.add(potMesh);

  const leafMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2f5e3e, roughness: 0.65 })
  );
  for (let l = 0; l < 8; l++) {
    const angle = (l / 8) * Math.PI * 2;
    const h = 0.28 + (l % 3) * 0.09;
    const blade = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.036, h, 0.008)),
      leafMat
    );
    blade.position.set(
      Math.cos(angle) * 0.045,
      0.24 + h / 2,
      Math.sin(angle) * 0.045
    );
    blade.rotation.y = -angle;
    blade.rotation.z = ((l % 2 === 0 ? 1 : -1) * 0.12);
    blade.castShadow = true;
    plantGroup.add(blade);
  }

  // =========================================================================
  // ZONE 1 (LEFT): 3D GAMING DESK, DUAL MONITORS, GLASS PC RIG & CHAIR
  // =========================================================================
  const gamingStation = new THREE.Group();
  gamingStation.position.set(-1.58, 0, -1.42);
  gamingStation.rotation.y = 0.28;
  scene.add(gamingStation);

  const gDeskTopY = 0.755;
  const gDeskTop = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.74, 0.036, 0.78, 4, 0.008)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x161820,
        roughness: 0.42,
        metalness: 0.22,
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

  // Subtle violet LED bar tucked under back lip of gaming desk + Wireless Gamepad Prop
  const deskUnderglow = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.62, 0.014, 0.014)),
    track(new THREE.MeshBasicMaterial({ color: 0x8b5cf6 }))
  );
  deskUnderglow.position.set(0, gDeskTopY - 0.04, -0.37);
  gamingStation.add(deskUnderglow);

  const gamepad = buildGamepadProp(track);
  gamepad.position.set(0.28, gDeskTopY, 0.17);
  gamepad.rotation.y = -0.35;
  gamingStation.add(gamepad);

  // Desk Mat + Mechanical Keyboard + Mouse
  const matMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.86, 0.004, 0.36)),
    charcoalClothMat
  );
  matMesh.position.set(-0.14, gDeskTopY + 0.002, 0.14);
  matMesh.receiveShadow = true;
  gamingStation.add(matMesh);

  const kbTex = track(createKeycapGridTexture());
  const kbBase = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.365, 0.016, 0.135, 3, 0.004)),
    blackSteelMat
  );
  kbBase.position.set(-0.2, gDeskTopY + 0.011, 0.15);
  gamingStation.add(kbBase);

  const kbKeys = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.34, 0.115)),
    track(new THREE.MeshStandardMaterial({ map: kbTex, roughness: 0.55 }))
  );
  kbKeys.rotation.x = -Math.PI / 2;
  kbKeys.position.set(-0.2, gDeskTopY + 0.02, 0.15);
  gamingStation.add(kbKeys);

  // Physical 3D Instanced Mechanical Keycaps (70 sculpted key blocks!)
  const keyGeo = track(new RoundedBoxGeometry(0.0165, 0.007, 0.016, 2, 0.002));
  const keyCapMat = track(
    new THREE.MeshStandardMaterial({ color: 0x282c3a, roughness: 0.48, metalness: 0.1 })
  );
  const keyInst = new THREE.InstancedMesh(keyGeo, keyCapMat, 70);
  const dummy = new THREE.Object3D();
  let ki = 0;
  for (let kr = 0; kr < 5; kr++) {
    for (let kc = 0; kc < 14; kc++) {
      dummy.position.set(
        -0.352 + kc * 0.0235,
        gDeskTopY + 0.022,
        0.104 + kr * 0.022
      );
      dummy.updateMatrix();
      keyInst.setMatrixAt(ki++, dummy.matrix);
    }
  }
  keyInst.instanceMatrix.needsUpdate = true;
  gamingStation.add(keyInst);

  // Braided Coiled USB-C Aviator Cable running from keyboard rear onto desk pad
  const cablePts: THREE.Vector3[] = [];
  for (let ci = 0; ci <= 36; ci++) {
    const u = ci / 36;
    const tx = -0.22 - u * 0.14;
    const coilA = u * Math.PI * 16;
    const ty = gDeskTopY + 0.011 + Math.sin(coilA) * 0.006;
    const tz = 0.065 + Math.cos(coilA) * 0.006 - u * 0.02;
    cablePts.push(new THREE.Vector3(tx, ty, tz));
  }
  cablePts.push(new THREE.Vector3(-0.36, gDeskTopY + 0.008, -0.14));
  const usbCable = new THREE.Mesh(
    track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 64, 0.0032, 8, false)),
    track(new THREE.MeshStandardMaterial({ color: 0x5b21b6, roughness: 0.6 }))
  );
  gamingStation.add(usbCable);

  // Pair of compact beveled studio speakers flanking main monitor
  [-0.56, 0.28].forEach((sx) => {
    const spk = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.11, 0.19, 0.13, 3, 0.008)),
      charcoalClothMat
    );
    spk.position.set(sx, gDeskTopY + 0.095, -0.2);
    spk.castShadow = true;
    gamingStation.add(spk);

    const woofer = new THREE.Mesh(
      track(new THREE.RingGeometry(0.018, 0.032, 24)),
      brassMat
    );
    woofer.position.set(sx, gDeskTopY + 0.075, -0.134);
    gamingStation.add(woofer);
  });

  // Sculpted Curved Ergonomic Wireless Gaming Mouse (dome arc + scroll wheel)
  const mouseDome = new THREE.Mesh(
    track(
      new THREE.SphereGeometry(0.036, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)
    ),
    charcoalClothMat
  );
  mouseDome.scale.set(0.84, 0.8, 1.48);
  mouseDome.position.set(0.11, gDeskTopY + 0.004, 0.16);
  mouseDome.castShadow = true;
  gamingStation.add(mouseDome);

  const scrollWheel = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.005, 0.005, 0.007, 14)),
    brassMat
  );
  scrollWheel.rotation.z = Math.PI / 2;
  scrollWheel.position.set(0.11, gDeskTopY + 0.028, 0.138);
  gamingStation.add(scrollWheel);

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

  // Monitor Top LED Task Light Bar casting warm downward wash onto keyboard
  const lightBarBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.011, 0.011, 0.42, 12)),
    blackSteelMat
  );
  lightBarBody.rotation.z = Math.PI / 2;
  lightBarBody.position.set(-0.14, gDeskTopY + 0.515, -0.15);
  gamingStation.add(lightBarBody);

  const monitorKeySpot = new THREE.PointLight(0xffedd5, 0.65, 1.1);
  monitorKeySpot.position.set(-0.16, gDeskTopY + 0.46, -0.05);
  gamingStation.add(monitorKeySpot);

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

  // Interior Motherboard, GPU shroud, illuminated RAM sticks & curved AIO Liquid Tubes
  const moboPlate = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.015, 0.34, 0.28)),
    track(new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.5, metalness: 0.4 }))
  );
  moboPlate.position.set(0.02, 0.24, -0.04);
  pcGroup.add(moboPlate);

  const gpuShroud = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.11, 0.044, 0.24)),
    track(new THREE.MeshStandardMaterial({ color: 0x262936, roughness: 0.32, metalness: 0.78 }))
  );
  gpuShroud.position.set(-0.045, 0.19, -0.02);
  pcGroup.add(gpuShroud);

  const gpuEdgeLed = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.008, 0.01, 0.2)),
    track(new THREE.MeshBasicMaterial({ color: 0xa855f7 }))
  );
  gpuEdgeLed.position.set(-0.1, 0.195, -0.02);
  pcGroup.add(gpuEdgeLed);

  [-0.03, -0.015].forEach((rz) => {
    const ramStick = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.02, 0.085, 0.006)),
      track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
    );
    ramStick.position.set(-0.015, 0.295, rz);
    pcGroup.add(ramStick);
  });

  const aioCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.28, -0.06),
    new THREE.Vector3(-0.06, 0.34, 0.02),
    new THREE.Vector3(-0.06, 0.36, 0.12),
  ]);
  const aioTube = new THREE.Mesh(
    track(new THREE.TubeGeometry(aioCurve, 12, 0.006, 8, false)),
    charcoalClothMat
  );
  pcGroup.add(aioTube);

  // Tempered Glass Side Panel (realistic IOR physical sheen)
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.28,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      ior: 1.5,
      reflectivity: 0.9,
    })
  );
  const glassPanel = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.41, 0.42)),
    glassMat
  );
  glassPanel.rotation.y = -Math.PI / 2;
  glassPanel.position.set(-0.114, 0.23, 0);
  pcGroup.add(glassPanel);

  // Padded Studio Headphone Stand with Oval Earcups & Cushioned Arch
  const hsStand = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.007, 0.045, 0.26, 16)),
    blackSteelMat
  );
  hsStand.position.set(-0.62, gDeskTopY + 0.13, 0.2);
  gamingStation.add(hsStand);

  const hsBand = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.056, 0.011, 10, 24, Math.PI)),
    charcoalClothMat
  );
  hsBand.position.set(-0.62, gDeskTopY + 0.23, 0.2);
  gamingStation.add(hsBand);

  [-0.056, 0.056].forEach((ex) => {
    const earCup = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 20)),
      charcoalClothMat
    );
    earCup.rotation.z = Math.PI / 2;
    earCup.position.set(-0.62 + ex, gDeskTopY + 0.195, 0.2);
    earCup.scale.set(1.18, 1, 0.9);
    gamingStation.add(earCup);
  });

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

  // Padded Armrests + Lumbar Bolster + Floor Contact Shadow
  [-0.27, 0.27].forEach((ax) => {
    const post = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.028, 0.22, 0.036)),
      blackSteelMat
    );
    post.position.set(ax, 0.56, -0.02);
    const pad = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.06, 0.025, 0.24)),
      charcoalClothMat
    );
    pad.position.set(ax, 0.67, -0.04);
    chair.add(post, pad);
  });
  addContactShadow(chair, 0, 0.004, 0, 0.72, 0.72, 0.72);
  addContactShadow(gamingStation, 0, 0.004, 0, 1.9, 0.95, 0.6);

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
  // ZONE 2 (CENTER BACK WALL): WARM OAK BOOKSHELF + COLLECTOR FIGURINES + SPINES
  // =========================================================================
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(0.04, 0, -1.46);
  scene.add(shelfGroup);

  const sW = 1.38;
  const sH = 2.18;
  const sD = 0.38;

  // Backboard + Left/Right Gables + Plinth + Crown in Warm Smoked Oak
  const sBack = new THREE.Mesh(
    track(new THREE.BoxGeometry(sW, sH, 0.026)),
    oakCabinetMat
  );
  sBack.position.set(0, sH / 2, -sD / 2 + 0.013);
  sBack.receiveShadow = true;
  shelfGroup.add(sBack);

  [-sW / 2 + 0.018, sW / 2 - 0.018].forEach((sx) => {
    const gable = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.036, sH, sD)),
      oakCabinetMat
    );
    gable.position.set(sx, sH / 2, 0);
    gable.castShadow = true;
    gable.receiveShadow = true;
    shelfGroup.add(gable);
  });

  const plinth = new THREE.Mesh(
    track(new THREE.BoxGeometry(sW - 0.06, 0.09, sD - 0.02)),
    oakCabinetMat
  );
  plinth.position.set(0, 0.045, 0);
  shelfGroup.add(plinth);

  const ledDiffuserMat = track(
    new THREE.MeshBasicMaterial({ color: 0xffe0a6 })
  );
  const shelfHeights = [0.09, 0.57, 1.05, 1.56, 2.14];
  shelfHeights.forEach((sy, sIdx) => {
    const board = new THREE.Mesh(
      track(new THREE.BoxGeometry(sW - 0.04, 0.032, sD - 0.01)),
      oakCabinetMat
    );
    board.position.set(0, sy, 0);
    board.castShadow = true;
    board.receiveShadow = true;
    shelfGroup.add(board);

    // Milky diffused 2700K LED aluminum strip recessed under upper shelf lips
    if (sIdx >= 1) {
      const diffuser = new THREE.Mesh(
        track(new THREE.BoxGeometry(sW - 0.12, 0.008, 0.016)),
        ledDiffuserMat
      );
      diffuser.position.set(0, sy - 0.02, 0.14);
      shelfGroup.add(diffuser);
    }
  });

  // UPPER SHELF (y = 1.576m): Anime & Avenger Collector Figurines (One Piece & Marvel)
  const upperShelfY = 1.576;
  const luffyFig = buildLuffyFigurine(track);
  luffyFig.position.set(-0.42, upperShelfY, 0.04);
  luffyFig.rotation.y = 0.25;
  shelfGroup.add(luffyFig);

  const ironFig = buildIronAvengerFigurine(track);
  ironFig.position.set(0.02, upperShelfY, 0.05);
  shelfGroup.add(ironFig);

  const zoroFig = buildSwordsmanFigurine(track);
  zoroFig.position.set(0.42, upperShelfY, 0.04);
  zoroFig.rotation.y = -0.25;
  shelfGroup.add(zoroFig);

  // LOWER SHELF (y = 0.586m): Archival Folios + Collectible Norse Hammer
  const archiveBox = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 0.058, 0.24)),
    charcoalClothMat
  );
  archiveBox.position.set(-0.28, 0.586 + 0.029, 0.03);
  shelfGroup.add(archiveBox);

  const hammerProp = buildNorseHammerProp(track);
  hammerProp.position.set(0.28, 0.586, 0.05);
  hammerProp.rotation.y = -0.35;
  shelfGroup.add(hammerProp);

  // HERO EYE-LEVEL SHELF (y = 1.066m): ASTA FIGURINE + LARGE READABLE HERO BOOK SPINE
  const heroShelfTopY = 1.066;
  const pageEdgeTex = track(createBookPagesTexture());
  const bookGroupMap = new Map<string, THREE.Group>();
  const interactiveMeshes: THREE.Object3D[] = [];

  // Anti-Magic Asta Figurine with Demon-Slayer Sword & Grimoire on Hero Left
  const astaFig = buildAstaFigurine(track);
  astaFig.position.set(-0.42, heroShelfTopY, 0.04);
  astaFig.rotation.y = 0.22;
  shelfGroup.add(astaFig);

  // Brass pocket clock display on Hero Right
  const deskClock = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.056, 0.056, 0.032, 24)),
    brassMat
  );
  deskClock.rotation.x = Math.PI / 2;
  deskClock.position.set(0.42, heroShelfTopY + 0.058, 0.04);
  shelfGroup.add(deskClock);

  // Brushed brass left bookend
  const bookendL = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.016, 0.18, 0.18)),
    brassMat
  );
  bookendL.position.set(-0.1, heroShelfTopY + 0.09, 0.04);
  shelfGroup.add(bookendL);

  books.forEach((book, idx) => {
    const bGroup = new THREE.Group();
    const bW = 0.09;  // Wide embossed cloth binding for crystal-clear title legibility
    const bH = 0.33;  // Prominent hardcover height
    const bD = 0.23;  // Depth into shelf

    bGroup.position.set(-0.01 + idx * 0.1, heroShelfTopY, 0.075);
    bGroup.rotation.y = -0.12;
    shelfGroup.add(bGroup);

    const spineTex = track(
      createBookSpineTexture(book.title, book.volumeNumber, "AYUSH PATEL")
    );
    const clothMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x311457,
        roughness: 0.72,
        metalness: 0.08,
      })
    );
    const spineMat = track(
      new THREE.MeshStandardMaterial({
        map: spineTex,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: spineTex,
        emissiveIntensity: 0.34,
        roughness: 0.48,
        metalness: 0.22,
      })
    );
    const pagesMat = track(
      new THREE.MeshStandardMaterial({
        map: pageEdgeTex,
        roughness: 0.85,
      })
    );

    // Front-to-back left board & right board enclosing cream pages (real physical binding!)
    const boardThick = 0.0075;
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
      track(new THREE.BoxGeometry(bW - boardThick * 2 - 0.001, bH - 0.014, bD - 0.014)),
      pagesMat
    );
    pageBlock.position.set(0, bH / 2, -0.003);

    // Genuine curved cylindrical cloth spine facing OUT toward FPP camera (+Z)!
    const spineCap = new THREE.Mesh(
      track(
        new THREE.CylinderGeometry(
          bW / 2,
          bW / 2,
          bH,
          20,
          1,
          true,
          -Math.PI / 2,
          Math.PI
        )
      ),
      spineMat
    );
    spineCap.position.set(0, bH / 2, bD / 2 - bW * 0.28);
    spineCap.scale.set(1, 1, 0.45);
    spineCap.castShadow = true;

    // Invisible slightly wider raycast hit target on the spine for responsive hover/click
    const hitMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(bW + 0.05, bH + 0.04, bD + 0.05)),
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
    track(new THREE.BoxGeometry(0.016, 0.18, 0.18)),
    brassMat
  );
  bookendR.position.set(-0.01 + books.length * 0.1 + 0.02, heroShelfTopY + 0.09, 0.04);
  shelfGroup.add(bookendR);

  // =========================================================================
  // ZONE 3 (RIGHT): SEPARATE SOLID-WOOD READING TABLE + LAMP + 68°C COFFEE
  // =========================================================================
  const readingStation = new THREE.Group();
  readingStation.position.set(1.56, 0, -0.98);
  readingStation.rotation.y = -0.34;
  scene.add(readingStation);

  // Contact shadows grounding reading desk & coaster
  addContactShadow(readingStation, 0, 0.004, 0, 1.35, 0.9, 0.62);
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
    track(new RoundedBoxGeometry(1.16, 0.04, 0.72, 4, 0.008)),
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

  // Subtle dark leather reading desk blotter + closed journal + fountain pen ready for book
  const blotter = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.56, 0.005, 0.4, 2, 0.002)),
    track(new THREE.MeshStandardMaterial({ color: 0x18151d, roughness: 0.78 }))
  );
  blotter.position.set(-0.14, rDeskTopY + 0.0025, 0.04);
  blotter.receiveShadow = true;
  readingStation.add(blotter);

  const fieldJournal = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.14, 0.014, 0.2, 2, 0.003)),
    track(new THREE.MeshStandardMaterial({ color: 0x3b1f2b, roughness: 0.75 }))
  );
  fieldJournal.position.set(-0.34, rDeskTopY + 0.012, 0.06);
  fieldJournal.rotation.y = 0.24;
  fieldJournal.castShadow = true;
  readingStation.add(fieldJournal);

  const fountainPen = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.005, 0.004, 0.135, 12)),
    brassMat
  );
  fountainPen.rotation.z = Math.PI / 2;
  fountainPen.rotation.y = 0.52;
  fountainPen.position.set(-0.22, rDeskTopY + 0.009, 0.14);
  readingStation.add(fountainPen);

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

  // Spun Lathe Brass Banker/Architect Shade
  const shadeProfile = [
    new THREE.Vector2(0.016, 0.1),
    new THREE.Vector2(0.038, 0.078),
    new THREE.Vector2(0.072, 0.032),
    new THREE.Vector2(0.088, 0),
    new THREE.Vector2(0.084, 0),
    new THREE.Vector2(0.068, 0.03),
    new THREE.Vector2(0.016, 0.095),
  ];
  const lShade = new THREE.Mesh(
    track(new THREE.LatheGeometry(shadeProfile, 36)),
    brassMat
  );
  lShade.position.set(-0.16, 0.34, 0.1);
  lShade.rotation.z = 0.42;
  lShade.castShadow = true;
  lampGroup.add(lShade);

  const bulbGlow = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.025, 16, 16)),
    track(new THREE.MeshBasicMaterial({ color: 0xffe4a0 }))
  );
  bulbGlow.position.set(-0.17, 0.35, 0.1);
  lampGroup.add(bulbGlow);

  // Realistic 48-seg Lathe Porcelain Coffee Cup & Curved Rim Saucer
  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(0.32, rDeskTopY, 0.11);
  readingStation.add(coffeeGroup);

  const coaster = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.068, 0.068, 0.005, 36)),
    track(new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.85 }))
  );
  coaster.position.y = 0.0025;
  coffeeGroup.add(coaster);

  const ceramicMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf6f3ee,
      roughness: 0.12,
      metalness: 0.04,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    })
  );

  const saucerPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.034, 0),
    new THREE.Vector2(0.056, 0.009),
    new THREE.Vector2(0.064, 0.016),
    new THREE.Vector2(0.06, 0.017),
    new THREE.Vector2(0.035, 0.006),
    new THREE.Vector2(0, 0.005),
  ];
  const saucer = new THREE.Mesh(
    track(new THREE.LatheGeometry(saucerPts, 48)),
    ceramicMat
  );
  saucer.position.y = 0.005;
  saucer.castShadow = true;
  saucer.receiveShadow = true;
  coffeeGroup.add(saucer);

  const cupPts = [
    new THREE.Vector2(0, 0.006),
    new THREE.Vector2(0.026, 0.006),
    new THREE.Vector2(0.034, 0.025),
    new THREE.Vector2(0.041, 0.062),
    new THREE.Vector2(0.037, 0.064),
    new THREE.Vector2(0.031, 0.028),
    new THREE.Vector2(0.022, 0.012),
    new THREE.Vector2(0, 0.012),
  ];
  const cupBody = new THREE.Mesh(
    track(new THREE.LatheGeometry(cupPts, 48)),
    ceramicMat
  );
  cupBody.position.y = 0.006;
  cupBody.castShadow = true;
  coffeeGroup.add(cupBody);

  const cupHandle = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.018, 0.005, 12, 24, Math.PI)),
    ceramicMat
  );
  cupHandle.rotation.z = -Math.PI / 2;
  cupHandle.position.set(0.039, 0.046, 0);
  coffeeGroup.add(cupHandle);

  const coffeeTex = track(texLoader.load("/images/coffee-topview.jpg"));
  coffeeTex.colorSpace = THREE.SRGBColorSpace;
  const coffeeLiquid = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.037, 36)),
    track(
      new THREE.MeshPhysicalMaterial({
        map: coffeeTex,
        roughness: 0.16,
        clearcoat: 0.7,
      })
    )
  );
  coffeeLiquid.rotation.x = -Math.PI / 2;
  coffeeLiquid.position.y = 0.065;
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
    shelfWarmLight.intensity = night ? 2.2 : 1.6;
    shelfHeroLight.intensity = night ? 2.6 : 1.7;
    lampSpot.intensity = night ? 4.2 : 2.8;
    winPaneMat.map = night ? winTexNight : winTexDay;
    winPaneMat.needsUpdate = true;
    scene.environmentIntensity = night ? 0.45 : 0.85;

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
