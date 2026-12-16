import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StoryExperience from "@/components/book/StoryExperience";
import { BOOK_CATALOG, getBookBySlug } from "@/data/books";

interface BookPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BOOK_CATALOG.map((book) => ({
    slug: book.slug,
  }));
}

export async function generateMetadata({
  params,
}: BookPageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = getBookBySlug(slug);
  if (!book) {
    return { title: "Book Not Found — Reading Studio" };
  }
  return {
    title: `${book.title} — Reading Studio`,
    description: book.blurb,
  };
}

export default async function BookReaderPage({ params }: BookPageProps) {
  const { slug } = await params;
  const book = getBookBySlug(slug);
  if (!book) {
    notFound();
  }

  return (
    <StoryExperience
      data={book.data}
      plates={book.plates}
      coverImage={book.coverImage}
      backCoverImage={book.backCoverImage}
      shelfHref="/"
    />
  );
}
