import { getUserBooks } from './../../../utils/storage';
import BookGrid from './../../library/BookGrid';
import { Minus } from 'lucide-react';

export default function Neutral({ onBookClick }) {
  const neutralBooks = getUserBooks().filter(b => b.rating === 'neutral');
  const books = neutralBooks.filter(b => b.type === 'book');
  const audiobooks = neutralBooks.filter(b => b.type === 'audiobook');

  if (neutralBooks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Minus size={40} />
        </div>
        <p className="empty-state-message">
          Les œuvres dont vous ne saurez rien penser s'afficheront ici !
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