import { getUserBooks } from './../../../utils/storage';
import BookGrid from './../../library/BookGrid';
import { CheckCircle } from 'lucide-react';

export default function Finished({ onBookClick }) {
  const finishedBooks = getUserBooks().filter(b => b.status === 'finished');
  const books = finishedBooks.filter(b => b.type === 'book');
  const audiobooks = finishedBooks.filter(b => b.type === 'audiobook');

  if (finishedBooks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <CheckCircle size={40} />
        </div>
        <p className="empty-state-message">
          Votre aventure est toujours en cours !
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