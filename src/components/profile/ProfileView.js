import { Calendar, BarChart3, Book, Heart, Clock, Target, History } from 'lucide-react'
import { getUserBooks, updateGoalProgress } from '../../utils/storage'
import StatisticsCharts from './StatisticsCharts'
import GoalsSection from './GoalsSection'
import ReadingHistory from './ReadingHistory'  // ✅ Nouveau composant
import { useEffect, useState } from 'react'
import '../../styles/ProfileView.css'
import '../../styles/Statistics.css'

export default function ProfileView({ user, onUpdate }) {
  const allBooks = getUserBooks()
  
  // ✅ État pour gérer les onglets
  const [activeTab, setActiveTab] = useState('overview')  // 'overview', 'goals', 'history'

  // Mettre à jour les objectifs à chaque affichage
  useEffect(() => {
    updateGoalProgress()
  }, [])

  // Calculer les statistiques
  const stats = {
    total: allBooks.length,
    finished: allBooks.filter(b => b.status === 'finished').length,
    reading: allBooks.filter(b => b.status === 'reading').length,
    favorites: allBooks.filter(b => b.rating === 'heart').length,
  }

  // Obtenir l'initiale du nom d'utilisateur
  const userInitial = user.username.charAt(0).toUpperCase()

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

      {/* ✅ Onglets de navigation */}
      <div className="profile-tabs">
        <button
          className={`profile-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <BarChart3 size={20} />
          Vue d'ensemble
        </button>
        <button
          className={`profile-tab ${activeTab === 'goals' ? 'active' : ''}`}
          onClick={() => setActiveTab('goals')}
        >
          <Target size={20} />
          Objectifs
        </button>
        <button
          className={`profile-tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <History size={20} />
          Historique
        </button>
      </div>

      {/* ✅ Contenu selon l'onglet actif */}
      <div className="profile-content">
        
        {/* ONGLET VUE D'ENSEMBLE */}
        {activeTab === 'overview' && (
          <>
            {/* Statistiques rapides */}
            <div className="stats-section">
              <h2 className="stats-title">
                <BarChart3 size={24} />
                Statistiques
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

            {/* Graphiques */}
            <StatisticsCharts books={allBooks} />
          </>
        )}

        {/* ONGLET OBJECTIFS */}
        {activeTab === 'goals' && (
          <GoalsSection onUpdate={onUpdate} />
        )}

        {/* ONGLET HISTORIQUE */}
        {activeTab === 'history' && (
          <ReadingHistory />
        )}
      </div>
    </div>
  )
}