import FppGamingRoom from "@/components/room/FppGamingRoom";
import { BOOK_CATALOG } from "@/data/books";

export default function HomePage() {
  return <FppGamingRoom books={BOOK_CATALOG} />;
}
