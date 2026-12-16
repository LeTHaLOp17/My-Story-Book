import type { StorySceneId } from "@/lib/suspenseAudio";

export interface ClueHotspotData {
  id: string;
  xPercent: number;
  yPercent: number;
  label: string;
  note: string;
}

export interface ChapterPlateConfig {
  imageSrc: string;
  comicSrc: string;
  comicSfx: string;
  comicCaption: string;
  midComicSrc: string;
  midComicSfx: string;
  midComicCaption: string;
  sceneId: StorySceneId;
  plateTitle: string;
  caption: string;
  hotspots: ClueHotspotData[];
}

export interface StoryData {
  meta: {
    title: string;
    subtitle: string;
    author: string;
    protagonist: string;
    readingLevel: string;
    inspiredBy: string[];
  };
  protagonistProfile?: {
    id: string;
    name: string;
    title: string;
    hometown: string;
    fatherName: string;
    specialty: string;
    bio: string;
    signatureGear: string[];
  };
  partnerProfile?: {
    id: string;
    name: string;
    title: string;
    hometown: string;
    diplomaticStatus: string;
    specialty: string;
    bio: string;
    signatureAssets: string[];
  };
  caseBrief: {
    location: string;
    timeOfCrime: string;
    storySetup?: { question: string; answer: string }[];
    impossibleFacts: string[];
    cipherChallenge: {
      etchedText: string;
      hint: string;
      solution: string;
    };
  };
  suspects: {
    id: string;
    name: string;
    role: string;
    alibi: string;
    clue: string;
  }[];
  supportingCast?: {
    id: string;
    name: string;
    relation: string;
    backstory: string;
  }[];
  chapters: {
    number: number;
    title: string;
    scene3d: string;
    gapQuote: string;
    paragraphs: string[];
    vocab: { word: string; meaning: string }[];
  }[];
  craftLessons: {
    title: string;
    badExample: string;
    goodExample: string;
    rule: string;
  }[];
  handwritingSheets: {
    sheetTitle: string;
    instruction: string;
    lines: string[];
  }[];
}

export interface BookCatalogEntry {
  slug: string;
  volumeNumber: string;
  title: string;
  subtitle: string;
  tagline: string;
  genreBadge: string;
  blurb: string;
  coverImage: string;
  backCoverImage: string;
  spineBg: string;
  spineAccent: string;
  chaptersCount: number;
  data: StoryData;
  plates: Record<number, ChapterPlateConfig>;
}
