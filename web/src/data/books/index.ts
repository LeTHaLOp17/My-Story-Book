import type { BookCatalogEntry, StoryData } from "@/types/book";
import midnightContent from "./midnight-at-meridian/content.json";
import { MIDNIGHT_CHAPTER_PLATES } from "./midnight-at-meridian/plates";

export const BOOK_CATALOG: BookCatalogEntry[] = [
  {
    slug: "midnight-at-meridian",
    volumeNumber: "VOL. 01",
    title: "Midnight at Meridian",
    subtitle: "Case File 007-M: The Geneva Cipher",
    tagline: "Starring Ayush Kumar Patel & Rajkumari Prerna Verma",
    genreBadge: "CRIME • ACTION • ROMANCE",
    blurb:
      "Beneath stormy Lake Geneva, a 14-ton titanium vault never opened—yet a courier lies murdered, sniper glass explodes in the library, and $40M in royal Golconda diamonds have vanished alongside the Chimera Red Drive.",
    coverImage: "/images/comic-cover.jpg",
    backCoverImage: "/images/comic-ch5-jasmine.jpg",
    spineBg: "linear-gradient(180deg, #3b1764 0%, #1c1033 55%, #0b0914 100%)",
    spineAccent: "#fbbf24",
    chaptersCount: 5,
    data: midnightContent as StoryData,
    plates: MIDNIGHT_CHAPTER_PLATES,
  },
];

export function getBookBySlug(slug: string): BookCatalogEntry | undefined {
  return BOOK_CATALOG.find((book) => book.slug === slug);
}
