import { getUserBooks } from './../../../utils/storage';
import BookGrid from './../../library/BookGrid';
import { X } from 'lucide-react';

export default function Stopped({ onBookClick }) {
  const stoppedBooks = getUserBooks().filter(b => b.status === 'abandoned');
  const books = stoppedBooks.filter(b => b.type === 'book');
  const audiobooks = stoppedBooks.filter(b => b.type === 'audiobook');

  if (stoppedBooks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <X size={40} />
        </div>
        <p className="empty-state-message">
          Espérons que rien ne vous décevra !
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