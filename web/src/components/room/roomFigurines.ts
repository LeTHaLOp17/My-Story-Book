import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type TrackFn = <T extends { dispose: () => void }>(res: T) => T;

function createCollectorPedestal(
  track: TrackFn,
  width = 0.125,
  depth = 0.115,
  caseHeight = 0.22
): THREE.Group {
  const g = new THREE.Group();

  const plinthMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x16141a,
      roughness: 0.38,
      metalness: 0.45,
    })
  );
  const brassTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4a44a,
      roughness: 0.25,
      metalness: 0.88,
    })
  );
  const acrylicGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.12,
      roughness: 0.05,
      metalness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      ior: 1.49,
      depthWrite: false,
    })
  );

  // Beveled collector base
  const plinth = new THREE.Mesh(
    track(new RoundedBoxGeometry(width, 0.02, depth, 3, 0.004)),
    plinthMat
  );
  plinth.position.y = 0.01;
  plinth.castShadow = true;
  plinth.receiveShadow = true;

  // Front brushed brass nameplate strip
  const plaque = new THREE.Mesh(
    track(new THREE.BoxGeometry(width * 0.56, 0.009, 0.003)),
    brassTrimMat
  );
  plaque.position.set(0, 0.01, depth / 2 + 0.001);

  // Clear acrylic museum display enclosure catching realistic indoor reflections
  const hood = new THREE.Mesh(
    track(new THREE.BoxGeometry(width * 0.92, caseHeight, depth * 0.9)),
    acrylicGlassMat
  );
  hood.position.y = 0.02 + caseHeight / 2;

  g.add(plinth, plaque, hood);
  return g;
}

/**
 * Straw Hat Pirate Captain Collectible Statue (One Piece inspired)
 */
export function buildLuffyFigurine(track: TrackFn): THREE.Group {
  const fig = createCollectorPedestal(track, 0.12, 0.11, 0.21);
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdfb08e, roughness: 0.58 })
  );
  const crimsonMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 })
  );
  const denimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.72 })
  );
  const strawMat = track(
    new THREE.MeshStandardMaterial({ color: 0xebb948, roughness: 0.65 })
  );
  const hairMat = track(
    new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.75 })
  );

  // Contoured cape/coat flare using LatheGeometry
  const coatPts = [
    new THREE.Vector2(0.026, 0),
    new THREE.Vector2(0.023, 0.03),
    new THREE.Vector2(0.018, 0.075),
    new THREE.Vector2(0.022, 0.092),
  ];
  const coat = new THREE.Mesh(
    track(new THREE.LatheGeometry(coatPts, 24)),
    crimsonMat
  );
  coat.position.y = 0.068;
  coat.castShadow = true;

  // Dual sculpted legs in athletic stance
  [-0.01, 0.01].forEach((lx, i) => {
    const leg = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.008, 0.042, 6, 12)),
      denimMat
    );
    leg.position.set(lx, 0.048, i === 0 ? 0.004 : -0.004);
    leg.rotation.z = lx < 0 ? 0.12 : -0.12;
    fig.add(leg);
  });

  // Articulated arms (right fist raised slightly)
  const armR = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(0.006, 0.04, 6, 10)),
    skinMat
  );
  armR.position.set(0.025, 0.132, 0.006);
  armR.rotation.z = -0.55;

  const armL = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(0.006, 0.038, 6, 10)),
    skinMat
  );
  armL.position.set(-0.022, 0.118, -0.002);
  armL.rotation.z = 0.32;

  const head = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.018, 20, 20)),
    skinMat
  );
  head.position.y = 0.162;

  const hair = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.0195, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hair.position.set(0, 0.164, -0.002);

  // Curved Lathe Straw Hat Brim + Dome Crown + Red Ribbon
  const hatPts = [
    new THREE.Vector2(0.046, 0),
    new THREE.Vector2(0.036, 0.004),
    new THREE.Vector2(0.022, 0.006),
    new THREE.Vector2(0.02, 0.022),
    new THREE.Vector2(0.0, 0.025),
  ];
  const hat = new THREE.Mesh(track(new THREE.LatheGeometry(hatPts, 32)), strawMat);
  hat.position.set(0, 0.174, 0);
  hat.rotation.x = -0.14;

  const ribbon = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0225, 0.0228, 0.005, 24)),
    crimsonMat
  );
  ribbon.position.set(0, 0.18, -0.001);
  ribbon.rotation.x = -0.14;

  fig.add(coat, armR, armL, head, hair, hat, ribbon);
  return fig;
}

/**
 * Three-Sword Swordsman Statue (One Piece Zoro inspired)
 */
export function buildSwordsmanFigurine(track: TrackFn): THREE.Group {
  const fig = createCollectorPedestal(track, 0.12, 0.11, 0.21);
  const mossGreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.58 })
  );
  const sashMat = track(
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 })
  );
  const hairGreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 })
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdeb08c, roughness: 0.58 })
  );
  const bladeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.92 })
  );

  // Flowing sculpted kimono hem via LatheGeometry
  const robePts = [
    new THREE.Vector2(0.027, 0),
    new THREE.Vector2(0.02, 0.048),
    new THREE.Vector2(0.024, 0.095),
  ];
  const robe = new THREE.Mesh(
    track(new THREE.LatheGeometry(robePts, 24)),
    mossGreenMat
  );
  robe.position.y = 0.045;
  robe.castShadow = true;

  const sash = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0215, 0.0215, 0.018, 20)),
    sashMat
  );
  sash.position.y = 0.092;

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.017, 18, 18)), skinMat);
  head.position.y = 0.16;

  const hairCrown = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.0185, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    hairGreenMat
  );
  hairCrown.position.y = 0.162;

  // Triple Sculpted Katanas with golden tsuba guards angled on waist
  [-0.07, 0, 0.07].forEach((angOffset, idx) => {
    const blade = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.0022, 0.0018, 0.14, 10)),
      bladeMat
    );
    blade.position.set(0.024, 0.102 + idx * 0.011, 0.006);
    blade.rotation.z = -1.0 + angOffset;
    blade.rotation.x = 0.22;
    fig.add(blade);
  });

  fig.add(robe, sash, head, hairCrown);
  return fig;
}

/**
 * Armored Avenger Collector Statue with Glowing Arc Reactor (Marvel Iron-inspired)
 */
export function buildIronAvengerFigurine(track: TrackFn): THREE.Group {
  const fig = createCollectorPedestal(track, 0.12, 0.11, 0.21);
  const crimsonArmor = track(
    new THREE.MeshStandardMaterial({
      color: 0xa31621,
      roughness: 0.2,
      metalness: 0.88,
    })
  );
  const goldArmor = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.18,
      metalness: 0.92,
    })
  );
  const arcGlowMat = track(new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));

  [-0.011, 0.011].forEach((lx) => {
    const leg = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.009, 0.052, 6, 12)),
      crimsonArmor
    );
    leg.position.set(lx, 0.055, 0);
    fig.add(leg);
  });

  // Sculpted beveled V-tapered chestplate
  const chest = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.048, 0.064, 0.028, 3, 0.006)),
    crimsonArmor
  );
  chest.position.y = 0.122;
  chest.castShadow = true;
  fig.add(chest);

  // Gold shoulder pauldrons + outstretched repulsor arm
  [-0.03, 0.03].forEach((px, i) => {
    const sh = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.013, 14, 14)),
      goldArmor
    );
    sh.position.set(px, 0.145, 0);

    const arm = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.0065, 0.04, 6, 10)),
      crimsonArmor
    );
    arm.position.set(px * 1.15, i === 1 ? 0.132 : 0.115, i === 1 ? 0.018 : 0);
    arm.rotation.x = i === 1 ? 0.85 : 0;
    fig.add(sh, arm);
  });

  const arcCore = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0085, 0.0085, 0.006, 20)),
    arcGlowMat
  );
  arcCore.rotation.x = Math.PI / 2;
  arcCore.position.set(0, 0.128, 0.015);
  fig.add(arcCore);

  // Rounded Helmet + Faceted Gold Faceplate + Visor Slits
  const helmet = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.032, 0.04, 0.034, 3, 0.008)),
    crimsonArmor
  );
  helmet.position.y = 0.176;
  fig.add(helmet);

  const faceplate = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.024, 0.032, 0.008, 2, 0.003)),
    goldArmor
  );
  faceplate.position.set(0, 0.175, 0.015);
  fig.add(faceplate);

  [-0.006, 0.006].forEach((ex) => {
    const eye = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.007, 0.0025, 0.002)),
      arcGlowMat
    );
    eye.position.set(ex, 0.181, 0.02);
    fig.add(eye);
  });

  return fig;
}

/**
 * Anti-Magic Swordsman Statue inside Showcase (Black Clover Asta inspired)
 */
export function buildAstaFigurine(track: TrackFn): THREE.Group {
  const fig = createCollectorPedestal(track, 0.13, 0.115, 0.22);
  const obsidianMat = track(
    new THREE.MeshStandardMaterial({ color: 0x16181f, roughness: 0.65 })
  );
  const silverHairMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 })
  );
  const crimsonMat = track(
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 })
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe5b793, roughness: 0.58 })
  );
  const demonSteel = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e222d,
      roughness: 0.3,
      metalness: 0.85,
    })
  );

  // Sculpted flowing Black Bulls mantle cloak
  const capePts = [
    new THREE.Vector2(0.032, 0),
    new THREE.Vector2(0.025, 0.045),
    new THREE.Vector2(0.021, 0.09),
  ];
  const cloak = new THREE.Mesh(
    track(new THREE.LatheGeometry(capePts, 24)),
    obsidianMat
  );
  cloak.position.y = 0.05;
  cloak.castShadow = true;

  const cloakTrim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.021, 0.0035, 8, 20)),
    track(new THREE.MeshStandardMaterial({ color: 0xd4a44a, roughness: 0.28, metalness: 0.85 }))
  );
  cloakTrim.rotation.x = Math.PI / 2;
  cloakTrim.position.y = 0.14;

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.017, 18, 18)), skinMat);
  head.position.y = 0.16;

  const headband = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0182, 0.0182, 0.007, 20)),
    obsidianMat
  );
  headband.position.y = 0.166;

  [-0.01, 0, 0.01].forEach((hx, i) => {
    const spike = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.01, 0.026, 8)),
      silverHairMat
    );
    spike.position.set(hx, 0.18, i === 1 ? 0.002 : -0.004);
    spike.rotation.z = -hx * 16;
    fig.add(spike);
  });

  // Sculpted Demon-Slayer Greatsword with beveled fuller edge & crimson crossguard
  const swordGroup = new THREE.Group();
  swordGroup.position.set(0.03, 0.105, 0.012);
  swordGroup.rotation.z = -0.38;
  swordGroup.rotation.y = 0.25;

  const broadBlade = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.026, 0.165, 0.006, 2, 0.0015)),
    demonSteel
  );
  broadBlade.position.y = 0.042;
  broadBlade.castShadow = true;

  const hiltGuard = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.04, 0.008, 0.011, 2, 0.002)),
    crimsonMat
  );
  hiltGuard.position.y = -0.038;

  const grip = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0038, 0.0038, 0.036, 10)),
    obsidianMat
  );
  grip.position.y = -0.058;

  swordGroup.add(broadBlade, hiltGuard, grip);

  // Miniature beveled Five-Leaf Crimson Grimoire tome on plinth left
  const grimoire = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.02, 0.038, 0.028, 2, 0.002)),
    crimsonMat
  );
  grimoire.position.set(-0.034, 0.04, 0.016);
  grimoire.rotation.y = 0.28;

  fig.add(cloak, cloakTrim, head, headband, swordGroup, grimoire);
  return fig;
}

/**
 * Hero Concentric Star Shield Wall Plaque (Marvel Shield-inspired)
 */
export function buildStarShieldPlaque(track: TrackFn): THREE.Group {
  const shield = new THREE.Group();
  const ringData: Array<[number, number]> = [
    [0.24, 0xa31621],
    [0.19, 0xe2e8f0],
    [0.14, 0xa31621],
    [0.09, 0x1d4ed8],
  ];

  ringData.forEach(([r, col], idx) => {
    const disc = new THREE.Mesh(
      track(new THREE.CylinderGeometry(r, r, 0.012, 48)),
      track(
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: idx === 1 ? 0.18 : 0.3,
          metalness: 0.85,
        })
      )
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.z = idx * 0.004;
    disc.castShadow = true;
    shield.add(disc);
  });

  const starMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.18, metalness: 0.9 })
  );
  const star = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.048, 0.048, 0.008, 5)),
    starMat
  );
  star.rotation.x = Math.PI / 2;
  star.position.z = 0.018;
  shield.add(star);

  return shield;
}

/**
 * Brushed-Steel Norse Hammer Prop on Leather Stand
 */
export function buildNorseHammerProp(track: TrackFn): THREE.Group {
  const g = new THREE.Group();
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.22, metalness: 0.9 })
  );
  const leatherMat = track(
    new THREE.MeshStandardMaterial({ color: 0x452818, roughness: 0.78 })
  );

  const head = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.095, 0.056, 0.06, 3, 0.006)),
    steelMat
  );
  head.position.set(0, 0.032, 0);
  head.castShadow = true;

  const handle = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(0.008, 0.13, 6, 12)),
    leatherMat
  );
  handle.rotation.z = -1.1;
  handle.position.set(0.065, 0.045, 0);

  g.add(head, handle);
  return g;
}

/**
 * Ergonomic Wireless Gamepad Controller resting on Charging Dock
 */
export function buildGamepadProp(track: TrackFn): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1b1e28, roughness: 0.4, metalness: 0.3 })
  );
  const stickMat = track(
    new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.45 })
  );

  const bridge = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.11, 0.025, 0.064, 3, 0.008)),
    bodyMat
  );
  bridge.position.y = 0.022;
  bridge.castShadow = true;

  [-0.048, 0.048].forEach((gx) => {
    const grip = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.014, 0.045, 6, 12)),
      bodyMat
    );
    grip.position.set(gx, 0.015, 0.025);
    grip.rotation.x = 0.65;
    grip.rotation.z = gx < 0 ? 0.25 : -0.25;
    g.add(grip);

    const stick = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 16)),
      stickMat
    );
    stick.position.set(gx * 0.46, 0.037, 0.005);
    g.add(stick);
  });

  g.add(bridge);
  return g;
}
