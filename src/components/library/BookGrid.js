import { getUserBooks } from '../../utils/storage'
import BookCard from './BookCard'

export default function BookGrid({ type, onBookClick }) {
    // Récupérer tous les livres
    const allBooks = getUserBooks();
    
    // Filtrer selon le type
    let books = [];
    if (type === 'audio') {
        books = allBooks.filter(book => book.type === 'audio');
    } else {
        // Pour les livres (pdf et epub)
        books = allBooks.filter(book => book.type === 'pdf' || book.type === 'epub');
    }

    return (
        <div className="book-grid-container">
        <div className="book-grid-header">
            <h2 className="book-grid-title">
            {type === 'audio' ? 'Mes audiobooks' : 'Mes livres'}
            <span className="book-count">({books.length})</span>
            </h2>
        </div>

        <div className="book-grid">
            {books.map(book => (
            <BookCard 
                key={book.id} 
                book={book} 
                onClick={onBookClick}
            />
            ))}
        </div>
        </div>
    )
}