import { useState } from 'react';
import { X, Edit, Book, User, Building2, FileText, Image, Save, AlertCircle } from 'lucide-react';
import { updateBook } from '../../utils/storage';
import '../../styles/EditBookDetails.css';

export default function EditBookDetails({ book, isOpen, onClose, onUpdate }) {
  const [formData, setFormData] = useState({
    titre: book.titre || '',
    auteur: book.auteur || '',
    editeur: book.editeur || '',
    description: book.description || '',
    couverture: book.couverture || ''
  });

  const [newCover, setNewCover] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Effacer l'erreur quand l'utilisateur tape
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Vérifier le type
    if (!file.type.startsWith('image/')) {
      setErrors({ cover: 'Veuillez sélectionner une image' });
      return;
    }

    // Vérifier la taille (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrors({ cover: 'L\'image ne doit pas dépasser 5MB' });
      return;
    }

    // Convertir en base64
    const reader = new FileReader();
    reader.onload = (e) => {
      setNewCover(e.target.result);
      setFormData(prev => ({
        ...prev,
        couverture: e.target.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.titre.trim()) {
      newErrors.titre = 'Le titre est requis';
    }

    if (!formData.auteur.trim()) {
      newErrors.auteur = 'L\'auteur est requis';
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSaving(true);

    // Mettre à jour le livre
    const result = updateBook(book.id, formData);

    if (result.success) {
      if (onUpdate) onUpdate();
      setTimeout(() => {
        setIsSaving(false);
        onClose();
      }, 500);
    } else {
      setErrors({ submit: result.error || 'Erreur lors de la sauvegarde' });
      setIsSaving(false);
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
            <Edit size={28} />
            Modifier le livre
          </h2>
        </div>

        <div className="edit-modal-body">
          <form onSubmit={handleSubmit} className="edit-form">
            {/* Titre */}
            <div className="edit-form-group">
              <label htmlFor="titre" className="edit-label">
                <Book size={16} />
                Titre *
              </label>
              <input
                type="text"
                id="titre"
                name="titre"
                value={formData.titre}
                onChange={handleChange}
                className="edit-input"
                placeholder="Le titre du livre"
              />
              {errors.titre && (
                <span className="edit-error">
                  <AlertCircle size={14} />
                  {errors.titre}
                </span>
              )}
            </div>

            {/* Auteur */}
            <div className="edit-form-group">
              <label htmlFor="auteur" className="edit-label">
                <User size={16} />
                Auteur *
              </label>
              <input
                type="text"
                id="auteur"
                name="auteur"
                value={formData.auteur}
                onChange={handleChange}
                className="edit-input"
                placeholder="Nom de l'auteur"
              />
              {errors.auteur && (
                <span className="edit-error">
                  <AlertCircle size={14} />
                  {errors.auteur}
                </span>
              )}
            </div>

            {/* Éditeur */}
            <div className="edit-form-group">
              <label htmlFor="editeur" className="edit-label">
                <Building2 size={16} />
                Éditeur
              </label>
              <input
                type="text"
                id="editeur"
                name="editeur"
                value={formData.editeur}
                onChange={handleChange}
                className="edit-input"
                placeholder="Nom de l'éditeur"
              />
            </div>

            {/* Description */}
            <div className="edit-form-group">
              <label htmlFor="description" className="edit-label">
                <FileText size={16} />
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="edit-textarea"
                placeholder="Description ou résumé du livre..."
              />
            </div>

            {/* Couverture */}
            <div className="edit-form-group">
              <label className="edit-label">
                <Image size={16} />
                Couverture
              </label>
              <div className="edit-cover-section">
                <div className="edit-cover-preview">
                  {(newCover || formData.couverture) ? (
                    <img src={newCover || formData.couverture} alt="Couverture" />
                  ) : (
                    <div className="edit-cover-placeholder">
                      <Book size={40} style={{ color: 'seashell' }} />
                    </div>
                  )}
                </div>
                <div className="edit-cover-input-group">
                  <input
                    type="file"
                    id="cover-upload"
                    className="edit-file-input"
                    accept="image/*"
                    onChange={handleCoverChange}
                  />
                  <label htmlFor="cover-upload" className="edit-file-label">
                    <Image size={18} />
                    Choisir une image
                  </label>
                  <p className="edit-hint">JPG, PNG (max 5MB)</p>
                  {errors.cover && (
                    <span className="edit-error">
                      <AlertCircle size={14} />
                      {errors.cover}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Erreur générale */}
            {errors.submit && (
              <div className="edit-error" style={{ justifyContent: 'center' }}>
                <AlertCircle size={16} />
                {errors.submit}
              </div>
            )}

            {/* Actions */}
            <div className="edit-actions">
              <button 
                type="button" 
                className="edit-btn edit-btn-secondary"
                onClick={onClose}
              >
                Annuler
              </button>
              <button 
                type="submit" 
                className="edit-btn edit-btn-primary"
                disabled={isSaving}
              >
                <Save size={18} />
                {isSaving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}