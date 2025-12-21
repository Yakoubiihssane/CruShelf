import { BookOpen, Upload } from 'lucide-react';
import '../../styles/EmptyLibrary.css';

export default function EmptyLibrary({ type, onAddBook }) {
  const messages = {
    books: {
      title: "Ta bibliothèque est vide",
      subtitle: "Commence ton aventure littéraire en ajoutant ton premier livre. Chaque page tournée est un nouveau monde à découvrir."
    },
    audiobooks: {
      title: "Aucun audiobook pour le moment",
      subtitle: "Ajoute tes premiers audiobooks et profite de tes histoires préférées en déplacement."
    }
  };

  const message = messages[type] || messages.books;

  return (
    <div className="empty-library">
      <BookOpen className="empty-library-icon"/>
      
      <h2 className="empty-library-title">
        {message.title}
      </h2>
      
      <p className="empty-library-subtitle">
        {message.subtitle}
      </p>

      <div className="empty-library-actions">
        <button className="btn-add-book" onClick={onAddBook}>
          <Upload size={20} />
          Ajouter {type === 'books' ? 'un livre' : 'un audiobook'}
        </button>
      </div>
    </div>
  );
}