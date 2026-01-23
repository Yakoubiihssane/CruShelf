import { getUserBooks } from './../../../utils/storage';
import BookGrid from './../../library/BookGrid';
import { ThumbsUp } from 'lucide-react';

export default function OK({ onBookClick }) {
  const okBooks = getUserBooks().filter(b => b.rating === 'good');
  const books = okBooks.filter(b => b.type === 'book');
  const audiobooks = okBooks.filter(b => b.type === 'audiobook');

  if (okBooks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <ThumbsUp size={40} />
        </div>
        <p className="empty-state-message">
          Les œuvres que vous trouverez OK s'afficheront ici !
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