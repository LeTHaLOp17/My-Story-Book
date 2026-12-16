import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createCharacterStandeeTexture } from "./standeeArt";

export type TrackFn = <T extends { dispose: () => void }>(res: T) => T;

function createAcrylicStandee(
  track: TrackFn,
  kind: "luffy" | "zoro" | "iron" | "asta",
  accentHex: number,
  width = 0.16,
  height = 0.21
): THREE.Group {
  const g = new THREE.Group();

  const plinthMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x16141a,
      roughness: 0.36,
      metalness: 0.45,
    })
  );
  const brassTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4a44a,
      roughness: 0.24,
      metalness: 0.88,
    })
  );

  // Heavy beveled collector wood/metal pedestal base
  const plinth = new THREE.Mesh(
    track(new RoundedBoxGeometry(width * 0.92, 0.022, 0.072, 3, 0.005)),
    plinthMat
  );
  plinth.position.y = 0.011;
  plinth.castShadow = true;
  plinth.receiveShadow = true;

  // Brushed brass collector plaque + subtle colored slot groove strip
  const plaque = new THREE.Mesh(
    track(new THREE.BoxGeometry(width * 0.52, 0.009, 0.003)),
    brassTrimMat
  );
  plaque.position.set(0, 0.011, 0.0365);

  const slotGlow = new THREE.Mesh(
    track(new THREE.BoxGeometry(width * 0.84, 0.003, 0.014)),
    track(new THREE.MeshBasicMaterial({ color: accentHex }))
  );
  slotGlow.position.set(0, 0.0225, 0.002);

  // Clear 3D Acrylic Slab Thickness Envelope (2D-in-3D Physical Display Block!)
  const acrylicMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.16,
      roughness: 0.04,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      ior: 1.49,
      depthWrite: false,
    })
  );
  const acrylicSlab = new THREE.Mesh(
    track(new RoundedBoxGeometry(width, height, 0.009, 2, 0.002)),
    acrylicMat
  );
  acrylicSlab.position.set(0, 0.022 + height / 2, 0);

  // High-DPI Crisp 2D Ink & Cel-Shaded Character Cutout Embedded Inside Acrylic Slab
  const artTex = track(createCharacterStandeeTexture(kind));
  const artMat = track(
    new THREE.MeshStandardMaterial({
      map: artTex,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.42,
      metalness: 0.04,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: artTex,
      emissiveIntensity: 0.24,
      side: THREE.DoubleSide,
    })
  );
  const artPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(width * 0.94, height * 0.96)),
    artMat
  );
  artPlane.position.set(0, 0.022 + height / 2, 0.001);
  artPlane.castShadow = true;

  g.add(plinth, plaque, slotGlow, acrylicSlab, artPlane);
  return g;
}

export function buildLuffyFigurine(track: TrackFn): THREE.Group {
  return createAcrylicStandee(track, "luffy", 0xfacc15, 0.165, 0.215);
}

export function buildSwordsmanFigurine(track: TrackFn): THREE.Group {
  return createAcrylicStandee(track, "zoro", 0x4ade80, 0.165, 0.215);
}

export function buildIronAvengerFigurine(track: TrackFn): THREE.Group {
  return createAcrylicStandee(track, "iron", 0x38bdf8, 0.165, 0.215);
}

export function buildAstaFigurine(track: TrackFn): THREE.Group {
  return createAcrylicStandee(track, "asta", 0xef4444, 0.175, 0.225);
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
