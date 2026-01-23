import { getUserBooks } from './../../../utils/storage';
import BookGrid from './../../library/BookGrid';
import { Book } from 'lucide-react';

export default function Tbr({ onBookClick }) {
  const tbrBooks = getUserBooks().filter(b => b.status === 'not_started');
  const books = tbrBooks.filter(b => b.type === 'book');
  const audiobooks = tbrBooks.filter(b => b.type === 'audiobook');

  if (tbrBooks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Book size={40} />
        </div>
        <p className="empty-state-message">
          Vos univers ont tous été explorés !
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