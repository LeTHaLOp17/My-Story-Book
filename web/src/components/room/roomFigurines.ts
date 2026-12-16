import * as THREE from "three";

export type TrackFn = <T extends { dispose: () => void }>(res: T) => T;

function createPedestal(track: TrackFn, radius = 0.055): THREE.Group {
  const g = new THREE.Group();
  const baseMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x151821,
      roughness: 0.45,
      metalness: 0.55,
    })
  );
  const rimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4a44a,
      roughness: 0.3,
      metalness: 0.85,
    })
  );
  const base = new THREE.Mesh(
    track(new THREE.CylinderGeometry(radius, radius * 1.06, 0.016, 24)),
    baseMat
  );
  base.position.y = 0.008;
  base.castShadow = true;

  const rim = new THREE.Mesh(
    track(new THREE.TorusGeometry(radius, 0.0025, 8, 24)),
    rimMat
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.016;
  g.add(base, rim);
  return g;
}

/**
 * Straw Hat Pirate Captain Figurine (One Piece inspired)
 */
export function buildLuffyFigurine(track: TrackFn): THREE.Group {
  const fig = createPedestal(track, 0.052);
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2b18c, roughness: 0.7 })
  );
  const redCoatMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.65 })
  );
  const denimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.8 })
  );
  const strawMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf4c44e, roughness: 0.72 })
  );
  const hairMat = track(
    new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.85 })
  );

  const legs = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.016, 0.02, 0.065, 12)),
    denimMat
  );
  legs.position.y = 0.048;
  legs.castShadow = true;

  const torso = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.018, 0.062, 12)),
    redCoatMat
  );
  torso.position.y = 0.11;
  torso.castShadow = true;

  const head = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.02, 16, 16)),
    skinMat
  );
  head.position.y = 0.158;

  const hair = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.021, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    hairMat
  );
  hair.position.set(0, 0.16, -0.002);

  // Iconic wide-brimmed golden straw hat + crimson band
  const brim = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.046, 0.048, 0.004, 24)),
    strawMat
  );
  brim.position.set(0, 0.175, 0);
  brim.rotation.x = -0.15;

  const crown = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.021, 0.024, 0.018, 20)),
    strawMat
  );
  crown.position.set(0, 0.184, -0.002);
  crown.rotation.x = -0.15;

  const ribbon = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0245, 0.0245, 0.0055, 20)),
    redCoatMat
  );
  ribbon.position.set(0, 0.178, -0.001);
  ribbon.rotation.x = -0.15;

  fig.add(legs, torso, head, hair, brim, crown, ribbon);
  return fig;
}

/**
 * Three-Sword Pirate Swordsman Figurine (One Piece Zoro inspired)
 */
export function buildSwordsmanFigurine(track: TrackFn): THREE.Group {
  const fig = createPedestal(track, 0.055);
  const mossGreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.68 })
  );
  const sashRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.75 })
  );
  const hairGreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.72 })
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdeb08c, roughness: 0.7 })
  );
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.85 })
  );

  const legs = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.022, 0.072, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 }))
  );
  legs.position.y = 0.052;
  fig.add(legs);

  const coat = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.025, 0.02, 0.07, 12)),
    mossGreenMat
  );
  coat.position.y = 0.118;
  coat.castShadow = true;
  fig.add(coat);

  const sash = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.023, 0.023, 0.018, 14)),
    sashRedMat
  );
  sash.position.y = 0.095;
  fig.add(sash);

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.019, 14, 14)), skinMat);
  head.position.y = 0.168;
  fig.add(head);

  const hair = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.022, 0.026, 8)),
    hairGreenMat
  );
  hair.position.y = 0.184;
  fig.add(hair);

  // Triple Katanas angled crisply on his right hip!
  [-0.08, 0, 0.08].forEach((offset, idx) => {
    const blade = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.0022, 0.0022, 0.13, 8)),
      steelMat
    );
    blade.position.set(0.024, 0.1 + idx * 0.012, 0.005);
    blade.rotation.z = -0.95 + offset;
    blade.rotation.x = 0.22;
    fig.add(blade);
  });

  return fig;
}

/**
 * Armored Avenger Figurine with Glowing Arc Reactor (Marvel Iron-inspired)
 */
export function buildIronAvengerFigurine(track: TrackFn): THREE.Group {
  const fig = createPedestal(track, 0.054);
  const crimsonMetal = track(
    new THREE.MeshStandardMaterial({
      color: 0xa31621,
      roughness: 0.24,
      metalness: 0.85,
    })
  );
  const goldMetal = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.22,
      metalness: 0.9,
    })
  );
  const arcGlowMat = track(new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));

  const legs = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.022, 0.075, 12)),
    crimsonMetal
  );
  legs.position.y = 0.054;
  fig.add(legs);

  const chest = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.054, 0.068, 0.032)),
    crimsonMetal
  );
  chest.position.y = 0.122;
  chest.castShadow = true;
  fig.add(chest);

  // Pauldrons
  [-0.032, 0.032].forEach((px) => {
    const sh = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.015, 12, 12)),
      goldMetal
    );
    sh.position.set(px, 0.145, 0);
    fig.add(sh);
  });

  // Glowing Cyan Arc Reactor
  const arcCore = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 16)),
    arcGlowMat
  );
  arcCore.rotation.x = Math.PI / 2;
  arcCore.position.set(0, 0.128, 0.017);
  fig.add(arcCore);

  // Helmet + Gold Faceplate + Glowing Eyes
  const helmet = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.036, 0.042, 0.036)),
    crimsonMetal
  );
  helmet.position.y = 0.178;
  fig.add(helmet);

  const faceplate = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.028, 0.034)),
    goldMetal
  );
  faceplate.position.set(0, 0.178, 0.019);
  fig.add(faceplate);

  [-0.007, 0.007].forEach((ex) => {
    const eye = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.008, 0.003, 0.002)),
      arcGlowMat
    );
    eye.position.set(ex, 0.184, 0.02);
    fig.add(eye);
  });

  return fig;
}

/**
 * Anti-Magic Swordsman Figurine with Demon-Slayer Greatsword & 5-Leaf Grimoire (Asta - Black Clover inspired)
 */
export function buildAstaFigurine(track: TrackFn): THREE.Group {
  const fig = createPedestal(track, 0.058);
  const obsidianMat = track(
    new THREE.MeshStandardMaterial({ color: 0x16181f, roughness: 0.7 })
  );
  const silverHairMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
  );
  const crimsonEdgeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 })
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe5b793, roughness: 0.7 })
  );
  const demonSteel = track(
    new THREE.MeshStandardMaterial({
      color: 0x1c1f29,
      roughness: 0.35,
      metalness: 0.8,
    })
  );

  // Black Bulls Cloak + Boots
  const legs = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.017, 0.02, 0.068, 12)),
    obsidianMat
  );
  legs.position.y = 0.05;
  fig.add(legs);

  const torsoCloak = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.026, 0.022, 0.066, 12)),
    obsidianMat
  );
  torsoCloak.position.y = 0.114;
  torsoCloak.castShadow = true;
  fig.add(torsoCloak);

  const cloakTrim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.024, 0.004, 8, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0xd4a44a, roughness: 0.35, metalness: 0.8 }))
  );
  cloakTrim.rotation.x = Math.PI / 2;
  cloakTrim.position.y = 0.145;
  fig.add(cloakTrim);

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.019, 14, 14)), skinMat);
  head.position.y = 0.165;
  fig.add(head);

  const headband = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0205, 0.0205, 0.008, 16)),
    obsidianMat
  );
  headband.position.y = 0.172;
  fig.add(headband);

  // Spiky Ash-Blonde/Silver Hair
  [-0.012, 0, 0.012].forEach((hx, i) => {
    const spike = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.011, 0.028, 6)),
      silverHairMat
    );
    spike.position.set(hx, 0.186, i === 1 ? 0.002 : -0.005);
    spike.rotation.z = -hx * 16;
    fig.add(spike);
  });

  // Broad Black Demon-Slayer Greatsword held diagonally!
  const swordGroup = new THREE.Group();
  swordGroup.position.set(0.036, 0.11, 0.014);
  swordGroup.rotation.z = -0.45;
  swordGroup.rotation.y = 0.25;

  const broadBlade = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.028, 0.175, 0.006)),
    demonSteel
  );
  broadBlade.position.y = 0.045;
  broadBlade.castShadow = true;

  const hiltGuard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.044, 0.009, 0.012)),
    crimsonEdgeMat
  );
  hiltGuard.position.y = -0.04;

  const grip = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.004, 0.004, 0.038, 8)),
    obsidianMat
  );
  grip.position.y = -0.062;

  swordGroup.add(broadBlade, hiltGuard, grip);
  fig.add(swordGroup);

  // Miniature Five-Leaf Crimson & Black Grimoire standing beside left foot
  const grimoire = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.022, 0.042, 0.03)),
    crimsonEdgeMat
  );
  grimoire.position.set(-0.034, 0.036, 0.018);
  grimoire.rotation.y = 0.3;
  fig.add(grimoire);

  return fig;
}

/**
 * Hero Concentric Star Shield Wall Plaque (Marvel Shield-inspired)
 */
export function buildStarShieldPlaque(track: TrackFn): THREE.Group {
  const shield = new THREE.Group();
  const ringData: Array<[number, number, number]> = [
    [0.24, 0.99, 0xa31621],
    [0.19, 0.98, 0xe2e8f0],
    [0.14, 0.97, 0xa31621],
    [0.09, 0.96, 0x1d4ed8],
  ];

  ringData.forEach(([r, _, col], idx) => {
    const disc = new THREE.Mesh(
      track(new THREE.CylinderGeometry(r, r, 0.012, 32)),
      track(
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: idx === 1 ? 0.22 : 0.35,
          metalness: 0.82,
        })
      )
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.z = idx * 0.004;
    disc.castShadow = true;
    shield.add(disc);
  });

  // Silver center star crest
  const starMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.9 })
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
 * Norse Collector Hammer Prop + Charging Gamepad Controller Props
 */
export function buildNorseHammerProp(track: TrackFn): THREE.Group {
  const g = new THREE.Group();
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.88 })
  );
  const leatherMat = track(
    new THREE.MeshStandardMaterial({ color: 0x452818, roughness: 0.8 })
  );

  const head = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.095, 0.056, 0.06)),
    steelMat
  );
  head.position.set(0, 0.032, 0);
  head.castShadow = true;

  const handle = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.008, 0.01, 0.14, 12)),
    leatherMat
  );
  handle.rotation.z = -1.1;
  handle.position.set(0.065, 0.045, 0);

  g.add(head, handle);
  return g;
}

export function buildGamepadProp(track: TrackFn): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1b1e28, roughness: 0.45, metalness: 0.3 })
  );
  const stickMat = track(
    new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.5 })
  );

  const bridge = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.11, 0.025, 0.065)),
    bodyMat
  );
  bridge.position.y = 0.02;

  [-0.048, 0.048].forEach((gx) => {
    const grip = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.015, 0.018, 0.06, 10)),
      bodyMat
    );
    grip.position.set(gx, 0.014, 0.025);
    grip.rotation.x = 0.65;
    grip.rotation.z = gx < 0 ? 0.25 : -0.25;
    g.add(grip);

    const stick = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.008, 0.008, 0.014, 12)),
      stickMat
    );
    stick.position.set(gx * 0.48, 0.035, 0.005);
    g.add(stick);
  });

  g.add(bridge);
  return g;
}
