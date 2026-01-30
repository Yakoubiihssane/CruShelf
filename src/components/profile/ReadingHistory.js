import { useState, useEffect } from 'react'
import { Clock, Book, Headphones, Calendar } from 'lucide-react'
import { getAllReadingHistory, getTotalReadingTime, getUserBooks } from '../../utils/storage'
import '../../styles/ReadingHistory.css'

export default function ReadingHistory() {
  // Historique de toutes les sessions de lecture
  const [history, setHistory] = useState([])
  
  // Filtre par période
  const [filter, setFilter] = useState('all') // 'all', 'today', 'week', 'month'
  
  // Statistiques globales
  const [stats, setStats] = useState({
    totalTime: 0,        // Temps total en secondes
    totalSessions: 0,    // Nombre de sessions
    booksRead: 0         // Nombre de livres différents lus
  })

  // Charger les données au démarrage
  useEffect(() => {
    loadHistory()
  }, [filter])

  // Charger l'historique
  const loadHistory = () => {
    const allHistory = getAllReadingHistory()
    
    // Filtrer selon la période sélectionnée
    const filtered = filterByPeriod(allHistory, filter)
    
    setHistory(filtered)
    
    // Calculer les statistiques
    calculateStats(filtered)
  }

  // Filtrer l'historique par période
  const filterByPeriod = (data, period) => {
    if (period === 'all') return data

    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    return data.filter(session => {
      const sessionDate = new Date(session.date)

      switch (period) {
        case 'today':
          // Vérifier si la session est aujourd'hui
          return sessionDate >= today

        case 'week':
          // Les 7 derniers jours
          const weekAgo = new Date(today)
          weekAgo.setDate(weekAgo.getDate() - 7)
          return sessionDate >= weekAgo

        case 'month':
          // Les 30 derniers jours
          const monthAgo = new Date(today)
          monthAgo.setDate(monthAgo.getDate() - 30)
          return sessionDate >= monthAgo

        default:
          return true
      }
    })
  }

  // Calculer les statistiques
  const calculateStats = (data) => {
    // Temps total (somme de toutes les durées)
    const totalTime = data.reduce((sum, session) => sum + session.duration, 0)
    
    // Nombre de sessions
    const totalSessions = data.length
    
    // Nombre de livres différents
    const uniqueBooks = new Set(data.map(session => session.bookId))
    const booksRead = uniqueBooks.size

    setStats({
      totalTime,
      totalSessions,
      booksRead
    })
  }

  // Convertir les secondes en format lisible (heures, minutes)
  const formatDuration = (seconds) => {
    if (!seconds || seconds < 60) {
      return `${Math.floor(seconds)}s`
    }

    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)

    if (hours > 0) {
      return `${hours}h ${minutes}min`
    }
    
    if (minutes > 0) {
      return `${minutes}min ${secs}s`
    }

    return `${secs}s`
  }

  // Formater la date
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    // Si c'est aujourd'hui
    if (date >= today) {
      return `Aujourd'hui à ${date.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })}`
    }

    // Si c'est hier
    if (date >= yesterday) {
      return `Hier à ${date.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })}`
    }

    // Sinon, afficher la date complète
    return date.toLocaleDateString('fr-FR', { 
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Grouper les sessions par jour
  const groupByDay = (sessions) => {
    const groups = {}

    sessions.forEach(session => {
      const date = new Date(session.date)
      const dayKey = date.toLocaleDateString('fr-FR', { 
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })

      if (!groups[dayKey]) {
        groups[dayKey] = []
      }

      groups[dayKey].push(session)
    })

    return groups
  }

  // Sessions groupées par jour
  const groupedSessions = groupByDay(history)

  return (
    <div className="reading-history">
      {/* En-tête */}
      <div className="history-header">
        <h2>
          <Clock size={24} />
          Historique de lecture
        </h2>
      </div>

      {/* Statistiques globales */}
      <div className="history-stats">
        <div className="stat-card">
          <Clock size={32} />
          <div className="stat-info">
            <p className="stat-value">{formatDuration(stats.totalTime)}</p>
            <p className="stat-label">Temps total</p>
          </div>
        </div>

        <div className="stat-card">
          <Calendar size={32} />
          <div className="stat-info">
            <p className="stat-value">{stats.totalSessions}</p>
            <p className="stat-label">Sessions</p>
          </div>
        </div>

        <div className="stat-card">
          <Book size={32} />
          <div className="stat-info">
            <p className="stat-value">{stats.booksRead}</p>
            <p className="stat-label">Livres lus</p>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="history-filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Tout
        </button>
        <button
          className={`filter-btn ${filter === 'today' ? 'active' : ''}`}
          onClick={() => setFilter('today')}
        >
          Aujourd'hui
        </button>
        <button
          className={`filter-btn ${filter === 'week' ? 'active' : ''}`}
          onClick={() => setFilter('week')}
        >
          Cette semaine
        </button>
        <button
          className={`filter-btn ${filter === 'month' ? 'active' : ''}`}
          onClick={() => setFilter('month')}
        >
          Ce mois
        </button>
      </div>

      {/* Liste des sessions */}
      <div className="history-list">
        {history.length === 0 ? (
          <div className="empty-history">
            <Clock size={48} />
            <p>Aucune session de lecture pour cette période</p>
          </div>
        ) : (
          Object.entries(groupedSessions).map(([day, sessions]) => (
            <div key={day} className="day-group">
              {/* Titre du jour */}
              <h3 className="day-title">{day}</h3>

              {/* Sessions de ce jour */}
              {sessions.map(session => (
                <div key={session.id} className="session-item">
                  {/* Couverture du livre */}
                  <div className="session-cover">
                    {session.bookCover ? (
                      <img src={session.bookCover} alt={session.bookTitle} />
                    ) : (
                      <div className="session-cover-placeholder">
                        {session.bookType === 'audio' 
                          ? <Headphones size={24} />
                          : <Book size={24} />
                        }
                      </div>
                    )}
                  </div>

                  {/* Infos de la session */}
                  <div className="session-info">
                    <h4 className="session-book-title">{session.bookTitle}</h4>
                    <p className="session-book-author">{session.bookAuthor}</p>
                    
                    <div className="session-details">
                      <span className="session-time">
                        <Clock size={14} />
                        {formatDuration(session.duration)}
                      </span>
                      <span className="session-date">
                        {formatDate(session.date)}
                      </span>
                    </div>
                  </div>

                  {/* Type de média */}
                  <div className="session-type">
                    {session.bookType === 'audio' 
                      ? <Headphones size={20} title="Audiobook" />
                      : <Book size={20} title="PDF" />
                    }
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  )
}