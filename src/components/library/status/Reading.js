import { getUserBooks } from './../../../utils/storage';
import BookGrid from './../../library/BookGrid';
import { BookOpen } from 'lucide-react';

export default function Reading({ onBookClick }) {
  const currentBooks = getUserBooks().filter(b => b.status === 'reading');
  const books = currentBooks.filter(b => b.type === 'book');
  const audiobooks = currentBooks.filter(b => b.type === 'audiobook');

  if (currentBooks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <BookOpen size={40} />
        </div>
        <p className="empty-state-message">
          Vous avez triomphé de toutes vos conquêtes !
        </p>
      </div>
    )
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