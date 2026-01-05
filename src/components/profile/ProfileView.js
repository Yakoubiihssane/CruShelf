import { Calendar, BarChart3, Book, Heart, Clock } from 'lucide-react';
import { getUserBooks, updateGoalProgress } from '../../utils/storage';
import StatisticsCharts from './StatisticsCharts';
import GoalsSection from './GoalsSection';
import { useEffect } from 'react';
import '../../styles/ProfileView.css';
import '../../styles/Statistics.css';

export default function ProfileView({ user, onUpdate }) {
  const allBooks = getUserBooks();

  // Mettre à jour les objectifs à chaque affichage
  useEffect(() => {
    updateGoalProgress();
  }, [])

  // Calculer les statistiques
  const stats = {
    total: allBooks.length,
    finished: allBooks.filter(b => b.status === 'finished').length,
    reading: allBooks.filter(b => b.status === 'reading').length,
    favorites: allBooks.filter(b => b.rating === 'heart').length,
  };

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
            Membre depuis le {new Date(user.createdAt).toLocaleDateString('fr-FR', { 
              year: 'numeric', 
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="stats-section">
        <h2 className="stats-title">
          <BarChart3 size={24} />
          Vue d'ensemble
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

      {/* Objectifs */}
      <GoalsSection onUpdate={onUpdate} />

      {/* Graphiques */}
      <StatisticsCharts books={allBooks} />
    </div>
  );
}