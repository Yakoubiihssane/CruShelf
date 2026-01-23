import { getUserBooks } from './../../../utils/storage';
import BookGrid from './../../library/BookGrid';
import { Meh } from 'lucide-react';

export default function Meuh({ onBookClick }) {
  const mehBooks = getUserBooks().filter(b => b.rating === 'meh');
  const books = mehBooks.filter(b => b.type === 'book');
  const audiobooks = mehBooks.filter(b => b.type === 'audiobook');

  if (mehBooks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Meh size={40} />
        </div>
        <p className="empty-state-message">
          Les œuvres dont vous penserez « Meh » s'afficheront ici !
        </p>
      </div>
    );
  }

  return (
    <>
      {books.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <BookGrid type='books' onBookClick={onBookClick} preFilteredBooks={books} />
        </div>
      )}
      
      {audiobooks.length > 0 && (
        <BookGrid type='audiobooks' onBookClick={onBookClick} preFilteredBooks={audiobooks} />
      )}
    </>
  );
}