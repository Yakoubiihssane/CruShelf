import { getUserBooks } from './../../../utils/storage';
import BookGrid from './../../library/BookGrid';
import { Heart } from 'lucide-react';

export default function Loved({ onBookClick }) {
  const favBooks = getUserBooks().filter(b => b.rating === 'heart');
  const books = favBooks.filter(b => b.type === 'book');
  const audiobooks = favBooks.filter(b => b.type === 'audiobook');

  if (favBooks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Heart size={40} />
        </div>
        <p className="empty-state-message">
          Votre cœur n'a pas encore été conquis !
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