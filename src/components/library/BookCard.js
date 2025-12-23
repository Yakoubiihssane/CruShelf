import { Book, Music } from 'lucide-react'
import '../../styles/BookCard.css'

export default function BookCard({ book, onClick }) {
    const statusLabels = {
        not_started: 'Pas commencé',
        reading: 'En cours',
        finished: 'Lu',
        abandoned: 'Abandonné'
    }

    return (
        <div className="book-card" onClick={() => onClick(book)}>
            <div className="book-cover-container">
                {book.couverture ? (
                    <img 
                        src={book.couverture} 
                        alt={book.titre}
                        className="book-cover"
                    />
                ) : (
                    <div className="book-cover-placeholder">
                        {book.type === 'audio' ? (
                        <Music size={32} className="book-cover-placeholder-icon" />
                        ) : (
                        <Book size={32} className="book-cover-placeholder-icon" />
                        )}
                        <p className="book-cover-placeholder-title">{book.titre}</p>
                    </div>
                )}
                
                {book.status !== 'not_started' && (
                <div className="book-status-badge">
                    {statusLabels[book.status]}
                </div>
                )}
            </div>

            <div className="book-info">
                <h3 className="book-title">{book.titre}</h3>
                <p className="book-author">{book.auteur}</p>
            </div>
        </div>
    )
}