import { getUserBooks } from './../../../utils/storage'
import BookGrid from './../../library/BookGrid'
import { ThumbsDown } from 'lucide-react'

export default function BigNo({ onBookClick }) {
  const horribleBooks = getUserBooks().filter(b => b.rating === 'no')
  const books = horribleBooks.filter(b => b.type === 'book')
  const audiobooks = horribleBooks.filter(b => b.type === 'audiobook')

  if (horribleBooks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <ThumbsDown size={40} />
        </div>
        <p className="empty-state-message">
          Les œuvres que vous trouverez horribles s'afficheront ici !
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
  )
}