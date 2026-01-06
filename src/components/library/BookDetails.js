import { useState, useEffect } from 'react'
import { 
  X, 
  Book, 
  Music, 
  Calendar, 
  FileText, 
  Building2,
  Play,
  Edit,
  Trash2,
  Headphones
} from 'lucide-react'
import { updateBook, deleteBook } from '../../utils/storage'
import '../../styles/BookDetails.css'
import EditBookDetails from './EditBookDetails'
import LinkAudioModal from './LinkAudioModal';

export default function BookDetails({ book, isOpen, onClose, onUpdate, onRead }) {
    const [status, setStatus] = useState(book.status)
    const [rating, setRating] = useState(book.rating)
    const [isEditOpen, setIsEditOpen] = useState(false)

    const [isLinkAudioOpen, setIsLinkAudioOpen] = useState(false);

    // Deux hooks qui écoutent chacun une propriété spécifique du livre
    useEffect(() => {
        setStatus(book.status)
    }, [book.status])

    useEffect(() => {
        setRating(book.rating)
    }, [book.rating])

    
    if (!isOpen) return null

    const statusOptions = [
        { value: 'not_started', label: 'Pas commencé' },
        { value: 'reading', label: 'En cours' },
        { value: 'finished', label: 'Lu' },
        { value: 'abandoned', label: 'Abandonné' }
    ]

    const ratingOptions = [
        { value: 'heart', emoji: '❤️', label: 'Coup de cœur' },
        { value: 'good', emoji: '🙂', label: 'Pas mal' },
        { value: 'neutral', emoji: '😐', label: 'Neutre' },
        { value: 'meh', emoji: '😕', label: 'Pas trop' },
        { value: 'no', emoji: '❌', label: 'Big No' }
    ]

    const handleStatusChange = (newStatus) => {
        setStatus(newStatus)
        const result = updateBook(book.id, { status: newStatus })
        if (result.success && onUpdate) {
            onUpdate()
        }
    }

    const handleRatingChange = (newRating) => {
        setRating(newRating)
        const result = updateBook(book.id, { rating: newRating })
        if (result.success && onUpdate) {
            onUpdate()
        }
    }

    const handleDelete = () => {
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer "${book.titre}" ?`)) {
            const result = deleteBook(book.id)
            if (result.success) {
                if (onUpdate) onUpdate() // Callback pour rafraîchir la liste de livres après suppression
                onClose()
            }
        }
    }

    const handleEdit = () => {
        setIsEditOpen(true)
    }

    const handleRead = () => {
        if (onRead) {
            onRead(book)
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>
                    <X size={24} />
                </button>

                {/* Header avec couverture */}
                <div className="modal-header">
                    <div className="modal-cover">
                        {book.couverture ? (
                            <img src={book.couverture} alt={book.titre} />
                        ) : (
                            <div className="modal-cover-placeholder">
                                {book.type === 'audio' ? <Music size={48} /> : <Book size={48} />}
                            </div>
                        )}
                    </div>

                    <div className="modal-info">
                        <h2 className="modal-title">{book.titre}</h2>
                        <p className="modal-author">par {book.auteur}</p>

                        <div className="modal-meta">
                            {book.nombreDePages && (
                                <div className="modal-meta-item">
                                    <FileText size={16} />
                                    <span>{book.nombreDePages} pages</span>
                                </div>
                            )}
                            
                            {book.duree && (
                                <div className="modal-meta-item">
                                    <Music size={16} />
                                    <span>{Math.floor(book.duree / 60)}h {book.duree % 60}min</span>
                                </div>
                            )}

                            {book.editeur && (
                                <div className="modal-meta-item">
                                    <Building2 size={16} />
                                    <span>{book.editeur}</span>
                                </div>
                            )}

                            <div className="modal-meta-item">
                                <Calendar size={16} />
                                <span>Ajouté le {new Date(book.addedAt).toLocaleDateString('fr-FR')}</span>
                            </div>
                        </div>

                        <div className="modal-status">
                            {statusOptions.find(s => s.value === status)?.label}
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="modal-body">
                    {/* Description */}
                    {book.description && (
                        <div className="modal-section">
                            <h3 className="modal-section-title">
                                <FileText size={20} />
                                Description
                            </h3>
                            <p className="modal-description">{book.description}</p>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="modal-section">
                        <h3 className="modal-section-title">Actions</h3>
                        <div className="modal-actions">
                            <button className="modal-btn modal-btn-primary" onClick={handleRead}>
                                <Play size={18} />
                                {book.type === 'audio' ? 'Écouter' : 'Lire'}
                            </button>
                            <button className="modal-btn modal-btn-secondary" onClick={handleEdit}>
                                <Edit size={18} />
                                Modifier
                            </button>
                            {book.type !== 'audio' && (
                                <button 
                                    className="modal-btn modal-btn-secondary" 
                                    onClick={() => setIsLinkAudioOpen(true)}
                                >
                                    <Headphones size={18} />
                                    {book.linkedAudioId ? 'Changer l\'audio' : 'Lier un audio'}
                                </button>
                            )}
                            <button className="modal-btn modal-btn-danger" onClick={handleDelete}>
                                <Trash2 size={18} />
                                Supprimer
                            </button>
                        </div>
                    </div>

                    {/* Statut */}
                    <div className="modal-section">
                        <h3 className="modal-section-title">Statut</h3>
                        <div className="status-selector">
                            {statusOptions.map(option => (
                                <button
                                    key={option.value}
                                    className={`status-option ${status === option.value ? 'active' : ''}`}
                                    onClick={() => handleStatusChange(option.value)}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Note */}
                    <div className="modal-section">
                        <h3 className="modal-section-title">Ma note</h3>
                        <div className="rating-selector">
                            {ratingOptions.map(option => (
                                <button
                                    key={option.value}
                                    className={`rating-option ${rating === option.value ? 'active' : ''}`}
                                    onClick={() => handleRatingChange(option.value)}
                                >
                                    <span>{option.emoji}</span>
                                    <span className="rating-label">{option.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Modal d'édition */}
                <EditBookDetails 
                    book={book}
                    isOpen={isEditOpen}
                    onClose={() => setIsEditOpen(false)}
                    onUpdate={() => {
                        setIsEditOpen(false)
                        if (onUpdate) onUpdate()
                    }}
                />

                {/* Modal Link Audio */}
                <LinkAudioModal 
                    book={book}
                    isOpen={isLinkAudioOpen}
                    onClose={() => setIsLinkAudioOpen(false)}
                    onUpdate={() => {
                        setIsLinkAudioOpen(false);
                        if (onUpdate) onUpdate();
                    }}
                />
            </div>
        </div>
    )
}