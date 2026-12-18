import BookshelfView from "@/components/shelf/BookshelfView";
import { BOOK_CATALOG } from "@/data/books";

export default function HomePage() {
  return <BookshelfView books={BOOK_CATALOG} />;
}
