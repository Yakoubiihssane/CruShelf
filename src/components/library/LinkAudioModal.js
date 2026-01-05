import { useState } from 'react';
import { X, Headphones, Link } from 'lucide-react';
import { getUserBooks, linkAudioToBook } from '../../utils/storage';
import { showToast } from '../ui/ToastContainer';
import '../../styles/EditBookDetails.css'; // Réutilise le même style

export default function LinkAudioModal({ book, isOpen, onClose, onUpdate }) {
  const [selectedAudioId, setSelectedAudioId] = useState(book.linkedAudioId || '');
  
  if (!isOpen) return null;

  // Récupérer tous les audiobooks
  const allBooks = getUserBooks();
  const audiobooks = allBooks.filter(b => b.type === 'audio');

  const handleLink = () => {
    if (!selectedAudioId) {
      showToast('error', 'Erreur', 'Sélectionne un audiobook');
      return;
    }

    const result = linkAudioToBook(book.id, selectedAudioId);
    
    if (result.success) {
      showToast('success', 'Audiobook lié !', 'Tu pourras écouter en lisant');
      if (onUpdate) onUpdate();
      onClose();
    }
  };

  return (
    <div className="edit-modal-overlay" onClick={onClose}>
      <div className="edit-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="edit-modal-close" onClick={onClose}>
          <X size={24} />
        </button>

        <div className="edit-modal-header">
          <h2 className="edit-modal-title">
            <Link size={28} />
            Lier un audiobook
          </h2>
        </div>

        <div className="edit-modal-body">
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Lie un audiobook pour pouvoir lire et écouter en même temps.
          </p>

          {audiobooks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-tertiary)' }}>
              <Headphones size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p>Aucun audiobook disponible</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                Ajoute d'abord un audiobook à ta bibliothèque
              </p>
            </div>
          ) : (
            <div className="edit-form">
              <div className="edit-form-group">
                <label className="edit-label">
                  <Headphones size={16} />
                  Sélectionne un audiobook
                </label>
                <select
                  className="edit-input"
                  value={selectedAudioId}
                  onChange={(e) => setSelectedAudioId(e.target.value)}
                  style={{ cursor: 'pointer' }}
                >
                  <option value="">-- Choisis un audiobook --</option>
                  {audiobooks.map(audio => (
                    <option key={audio.id} value={audio.id}>
                      {audio.titre} - {audio.auteur}
                    </option>
                  ))}
                </select>
              </div>

              <div className="edit-actions">
                <button 
                  type="button" 
                  className="edit-btn edit-btn-secondary"
                  onClick={onClose}
                >
                  Annuler
                </button>
                <button 
                  type="button" 
                  className="edit-btn edit-btn-primary"
                  onClick={handleLink}
                  disabled={!selectedAudioId}
                >
                  <Link size={18} />
                  Lier
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}