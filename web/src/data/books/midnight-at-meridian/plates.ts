import type { ChapterPlateConfig } from "@/types/book";

export const MIDNIGHT_CHAPTER_PLATES: Record<number, ChapterPlateConfig> = {
  1: {
    imageSrc: "/images/plate-vault.jpg",
    comicSrc: "/images/comic-ch1-storm.jpg",
    comicSfx: "00:08 CET • MERIDIAN PIER",
    comicCaption:
      "12:08 AM • Courier murder, harbour storm crossing & 68°C espresso forensics",
    midComicSrc: "/images/comic-ch1-watch.jpg",
    midComicSfx: "00:18 CET • BOX 09",
    midComicCaption:
      "Ayush & Prerna test the cracked Swiss watch, thermometer & cloudy cut glass",
    sceneId: "chapter-1",
    plateTitle: "Plate I • Sub-Level Vault",
    caption: "The 14-ton titanium door remained sealed while Box 09 stood empty.",
    hotspots: [
      {
        id: "door",
        xPercent: 52,
        yPercent: 38,
        label: "14-Ton Titanium Door",
        note: "Zero biometric openings recorded between 9:00 PM and 12:15 AM.",
      },
      {
        id: "lasers",
        xPercent: 72,
        yPercent: 55,
        label: "Crimson Laser Matrix",
        note: "Every floor beam stayed unbroken—proving nobody walked through the doorway.",
      },
      {
        id: "pedestal",
        xPercent: 50,
        yPercent: 84,
        label: "Box 09 Scale (1,600.0 g)",
        note: "The total weight stayed locked at 1,600 grams using cut glass + 400g lead.",
      },
    ],
  },
  2: {
    imageSrc: "/images/plate-library.jpg",
    comicSrc: "/images/comic-ch2-library.jpg",
    comicSfx: "23:42 CET • OAK LIBRARY",
    comicCaption:
      "11:42 PM • Sniper ambush through terrace glass & courtyard fountain discrepancy",
    midComicSrc: "/images/comic-ch2-dust.jpg",
    midComicSfx: "FORENSIC TRACE",
    midComicCaption:
      "Ayush traps Chief Mayank Patel with white ceiling powder in his boot tread",
    sceneId: "chapter-2",
    plateTitle: "Plate II • The Mansion Library",
    caption:
      "Four suspects wait beside the fireplace while Camera 4 betrays a dry fountain.",
    hotspots: [
      {
        id: "monitor",
        xPercent: 48,
        yPercent: 46,
        label: "Camera 4 Courtyard Feed",
        note: "The stone fountain behind Mahek is OFF—proving the footage was looped from 10:25 PM.",
      },
      {
        id: "violinist",
        xPercent: 72,
        yPercent: 52,
        label: "Mahek Kapoor",
        note: "Former cyber-operative posing as tonight’s concert violinist.",
      },
      {
        id: "chief",
        xPercent: 84,
        yPercent: 60,
        label: "Chief Mayank Patel",
        note: "Fine white gypsum ceiling dust hides in his left sleeve cuff and shoe tread.",
      },
    ],
  },
  3: {
    imageSrc: "/images/plate-shaft.jpg",
    comicSrc: "/images/comic-ch3-cryo.jpg",
    comicSfx: "SUB-LEVEL • NITROGEN SHAFT",
    comicCaption:
      "Blast doors seal the corridor as liquid nitrogen floods the granite chamber",
    midComicSrc: "/images/comic-ch3-cipher.jpg",
    midComicSfx: "CIPHER ALIGNED • D → A",
    midComicCaption:
      "Side by side in frost, Ayush cracks GENEVA DOCK FOUR before oxygen runs out",
    sceneId: "chapter-3",
    plateTitle: "Plate III • 18cm Cryo Shaft",
    caption:
      "No human could fit inside 18 centimeters—so Rook sent a silent machine.",
    hotspots: [
      {
        id: "cable",
        xPercent: 50,
        yPercent: 22,
        label: "Carbon-Fiber Winch Line",
        note: "Fresh micro-scratches on the upper rim match a thin tether lowered during fireworks.",
      },
      {
        id: "crawler",
        xPercent: 50,
        yPercent: 52,
        label: "Magnetic Micro-Crawler",
        note: "Guided down the freezing pipe straight into Box 09’s roof service chute.",
      },
      {
        id: "drive",
        xPercent: 50,
        yPercent: 72,
        label: "Project Chimera Red Drive",
        note: "400 grams—swapped smoothly for a 400-gram lead counterweight cylinder.",
      },
    ],
  },
  4: {
    imageSrc: "/images/plate-dock.jpg",
    comicSrc: "/images/comic-ch4-dock.jpg",
    comicSfx: "00:38 CET • DOCK FOUR",
    comicCaption:
      "12:38 AM • Halogen searchlights across black swells at Geneva Dock Four",
    midComicSrc: "/images/comic-ch4-capsule.jpg",
    midComicSfx: "PROJECT CHIMERA",
    midComicCaption:
      "Inside the waterproof capsule: the crimson Red Drive & Mahek's warning note",
    sceneId: "chapter-4",
    plateTitle: "Plate IV • Geneva Dock Four",
    caption:
      "Where the underground lake cooling outflow pipe meets gunfire in midnight rain.",
    hotspots: [
      {
        id: "lantern",
        xPercent: 68,
        yPercent: 24,
        label: "Dock Four Lantern",
        note: "Decoded from JHQHYD GRFN IRXU using the +3 East cipher ring.",
      },
      {
        id: "capsule",
        xPercent: 56,
        yPercent: 74,
        label: "Waterproof Torpedo Capsule",
        note: "Flushed through the lake outflow pipe carrying the untouched Red Drive and a note for Ayush.",
      },
    ],
  },
  5: {
    imageSrc: "/images/plate-evidence.jpg",
    comicSrc: "/images/comic-ch5-reveal.jpg",
    comicSfx: "01:15 CET • RECKONING",
    comicCaption:
      "1:15 AM • The Caliber 440 breakthrough breaks Ashish Patel's alibi",
    midComicSrc: "/images/comic-ch5-jasmine.jpg",
    midComicSfx: "DAWN • LAKE GENEVA",
    midComicCaption:
      "Cruiser three stands empty with a white jasmine flower—next flight: Mumbai at noon",
    sceneId: "chapter-5",
    plateTitle: "Plate V • Evidence on Mahogany",
    caption:
      "Murder and stolen royal diamonds unravelled by coffee heat and watch gears.",
    hotspots: [
      {
        id: "watch",
        xPercent: 32,
        yPercent: 56,
        label: "Swiss Watch (11:39 PM)",
        note: "Hands wound back to 11:39, but the slow-drag date wheel is trapped between 14 and 15.",
      },
      {
        id: "espresso",
        xPercent: 68,
        yPercent: 44,
        label: "68°C Porcelain Espresso",
        note: "Still piping hot at 12:15 AM—brewed minutes before midnight, not at 11:35 PM.",
      },
      {
        id: "gems",
        xPercent: 45,
        yPercent: 74,
        label: "Cloudy Cut-Glass Stones",
        note: "Real Golconda diamonds shine crisply under water. Ashish swapped them 6 months ago.",
      },
    ],
  },
};
