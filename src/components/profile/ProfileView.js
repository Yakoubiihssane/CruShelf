import { Calendar, BarChart3, Book, Heart, Clock } from 'lucide-react';
import { getUserBooks } from '../../utils/storage';
import '../../styles/ProfileView.css';

export default function ProfileView({ user }) {
  const allBooks = getUserBooks();

  // Calculer les statistiques
  const stats = {
    total: allBooks.length,
    finished: allBooks.filter(b => b.status === 'finished').length,
    reading: allBooks.filter(b => b.status === 'reading').length,
    favorites: allBooks.filter(b => b.rating === 'heart').length,
  };

  // Distribution par statut
  const statusDistribution = [
    { 
      label: 'Pas commencé', 
      emoji: '📚',
      count: allBooks.filter(b => b.status === 'not_started').length,
      color: '#8B6F66'
    },
    { 
      label: 'En cours', 
      emoji: '📖',
      count: allBooks.filter(b => b.status === 'reading').length,
      color: '#A8857E'
    },
    { 
      label: 'Terminés', 
      emoji: '✅',
      count: allBooks.filter(b => b.status === 'finished').length,
      color: '#4CAF50'
    },
    { 
      label: 'Abandonnés', 
      emoji: '❌',
      count: allBooks.filter(b => b.status === 'abandoned').length,
      color: '#ff6b6b'
    },
  ];

  // Distribution par note
  const ratingDistribution = [
    { 
      label: 'Coup de cœur', 
      emoji: '❤️',
      count: allBooks.filter(b => b.rating === 'heart').length
    },
    { 
      label: 'Pas mal', 
      emoji: '🙂',
      count: allBooks.filter(b => b.rating === 'good').length
    },
    { 
      label: 'Neutre', 
      emoji: '😐',
      count: allBooks.filter(b => b.rating === 'neutral').length
    },
    { 
      label: 'Pas trop', 
      emoji: '😕',
      count: allBooks.filter(b => b.rating === 'meh').length
    },
    { 
      label: 'Big No', 
      emoji: '❌',
      count: allBooks.filter(b => b.rating === 'no').length
    },
  ];

  const maxCount = Math.max(...statusDistribution.map(s => s.count), ...ratingDistribution.map(r => r.count));

  // Obtenir l'initiale du nom d'utilisateur
  const userInitial = user.username.charAt(0).toUpperCase();

  return (
    <div className="profile-container">
      {/* Header */}
      <div className="profile-header">
        <div className="profile-avatar">
          {userInitial}
        </div>
        <div className="profile-info">
          <h1 className="profile-username">{user.username}</h1>
          <p className="profile-email">{user.email}</p>
          <p className="profile-member-since">
            <Calendar size={16} />
            Membre depuis {new Date(user.createdAt).toLocaleDateString('fr-FR', { 
              year: 'numeric', 
              month: 'long' 
            })}
          </p>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="stats-section">
        <h2 className="stats-title">
          <BarChart3 size={24} />
          Mes statistiques
        </h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-header">
              <div className="stat-card-icon">
                <Book size={20} />
              </div>
            </div>
            <p className="stat-card-value">{stats.total}</p>
            <p className="stat-card-label">Livres total</p>
          </div>

          <div className="stat-card">
            <div className="stat-card-header">
              <div className="stat-card-icon">
                <Book size={20} />
              </div>
            </div>
            <p className="stat-card-value">{stats.finished}</p>
            <p className="stat-card-label">Livres lus</p>
          </div>

          <div className="stat-card">
            <div className="stat-card-header">
              <div className="stat-card-icon">
                <Clock size={20} />
              </div>
            </div>
            <p className="stat-card-value">{stats.reading}</p>
            <p className="stat-card-label">En cours</p>
          </div>

          <div className="stat-card">
            <div className="stat-card-header">
              <div className="stat-card-icon">
                <Heart size={20} />
              </div>
            </div>
            <p className="stat-card-value">{stats.favorites}</p>
            <p className="stat-card-label">Coups de cœur</p>
          </div>
        </div>
      </div>

      {/* Distribution par statut */}
      <div className="distribution-section" style={{ marginBottom: '2rem' }}>
        <h3 className="distribution-title">📊 Distribution par statut</h3>
        {statusDistribution.map((item, index) => (
          <div key={index} className="distribution-item">
            <span className="distribution-emoji">{item.emoji}</span>
            <div className="distribution-info">
              <p className="distribution-label">{item.label}</p>
              <div className="distribution-bar-container">
                <div 
                  className="distribution-bar" 
                  style={{ 
                    width: maxCount > 0 ? `${(item.count / maxCount) * 100}%` : '0%'
                  }}
                />
              </div>
            </div>
            <span className="distribution-count">{item.count}</span>
          </div>
        ))}
      </div>

      {/* Distribution par note */}
      <div className="distribution-section">
        <h3 className="distribution-title">⭐ Distribution par note</h3>
        {ratingDistribution.map((item, index) => (
          <div key={index} className="distribution-item">
            <span className="distribution-emoji">{item.emoji}</span>
            <div className="distribution-info">
              <p className="distribution-label">{item.label}</p>
              <div className="distribution-bar-container">
                <div 
                  className="distribution-bar" 
                  style={{ 
                    width: maxCount > 0 ? `${(item.count / maxCount) * 100}%` : '0%'
                  }}
                />
              </div>
            </div>
            <span className="distribution-count">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}