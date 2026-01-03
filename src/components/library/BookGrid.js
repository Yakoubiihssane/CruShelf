import { useState } from 'react'
import { getUserBooks } from '../../utils/storage'
import BookCard from './BookCard'
import LibraryFilters from './LibraryFilters'
import '../../styles/BookGrid.css'
import { Plus } from 'lucide-react'

export default function BookGrid({ type, onBookClick, preFilteredBooks = null, onAddBook }) {
  const [statusFilter, setStatusFilter] = useState('all')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Si des livres pré-filtrés sont fournis, les utiliser
  let books = preFilteredBooks
  
  // Sinon, récupérer et filtrer selon le type
  if (!books) {
    const allBooks = getUserBooks()
    console.log('Tous les livres récupérés :', allBooks)
    
    if (type === 'audio') {
      books = allBooks.filter(book => book.type === 'audio')
      console.log('Audiobooks filtrés :', books)
    } else {
      books = allBooks.filter(book => book.type === 'pdf' || book.type === 'epub')
      console.log('Livres PDF/EPUB filtrés :', books)
    }
  }

  // Appliquer les filtres supplémentaires
  let filteredBooks = books

  // Filtre par statut
  if (statusFilter !== 'all') {
    filteredBooks = filteredBooks.filter(book => book.status === statusFilter)
    console.log(`Filtre statut = ${statusFilter}`, filteredBooks)
  }

  // Filtre par note
  if (ratingFilter !== 'all') {
    filteredBooks = filteredBooks.filter(book => book.rating === ratingFilter)
    console.log(`Filtre note = ${ratingFilter}`, filteredBooks)
  }

  // Filtre par recherche
  if (searchQuery.trim() !== '') {
    const query = searchQuery.toLowerCase()
    filteredBooks = filteredBooks.filter(book => 
      book.titre.toLowerCase().includes(query) || 
      book.auteur.toLowerCase().includes(query)
    )
    console.log(`Recherche = "${searchQuery}"`, filteredBooks)
  }

  return (
    <div className="book-grid-container">
      <div className="book-grid-header">
        <h2 className="book-grid-title">
          {type === 'audio' ? 'Mes audiobooks' : 'Livres'}
          <span className="book-count">
            ({filteredBooks.length}{filteredBooks.length !== books.length ? ` sur ${books.length}` : ''})
          </span>
        </h2>

        {/* Bouton Ajouter */}
        {onAddBook && (
          <button 
            className="btn-add-book-grid"
            onClick={onAddBook}
          >
            <Plus size={20} />
            Ajouter
          </button>
        )}
      </div>

      {/* Filtres */}
      <LibraryFilters 
        statusFilter={statusFilter}
        ratingFilter={ratingFilter}
        searchQuery={searchQuery}
        onStatusChange={setStatusFilter}
        onRatingChange={setRatingFilter}
        onSearchChange={setSearchQuery}
      />

      {/* Grille */}
      {filteredBooks.length > 0 ? (
        <div className="book-grid">
          {filteredBooks.map(book => (
            <BookCard 
              key={book.id} 
              book={book} 
              onClick={onBookClick}
            />
          ))}
        </div>
      ) : (
        <div>
          <p>
            Aucun livre ne correspond à vos filtres
          </p>
        </div>
      )}
    </div>
  )
}