import { Bell, Calendar, CheckCircle, Sparkles, Rocket } from 'lucide-react'
import '../../styles/News.css'

export default function NewsView() {
  const news = [
    {
      id: 1,
      type: 'new',
      date: '23 Décembre 2024',
      title: 'Lancement de CruShelf ! 🎉',
      description: 'Bienvenue dans ta nouvelle bibliothèque personnelle ! CruShelf est maintenant disponible avec toutes les fonctionnalités essentielles.',
      features: [
        'Gestion complète de ta bibliothèque (livres & audiobooks)',
        'Upload de fichiers PDF et MP3/M4A',
        'Extraction automatique des métadonnées via Open Library',
        'Lecteur intégré pour PDF et audiobooks',
        'Système de notation et de statuts',
        'Filtres et recherche avancés',
        'Sauvegarde automatique de la progression',
        'Statistiques détaillées dans ton profil'
      ]
    },
    {
      id: 2,
      type: 'update',
      date: '23 Décembre 2024',
      title: 'Lecteur universel',
      description: 'Lis tes livres et écoute tes audiobooks directement dans CruShelf !',
      features: [
        'Intégration d\'un lecteur ePub avec navigation fluide',
        'Lecteur PDF page par page',
        'Player audio avec contrôles complets',
        'Interface immersive en plein écran',
        'Paramètres personnalisable'
      ]
    }
  ]

  const comingSoon = [
    {
      id: 1,
      title: 'Navigation par chapitres',
      description: 'Accède rapidement à n\'importe quel chapitre de ton livre.'
    },
    {
      id: 2,
      title: 'Personnalisation de lecture',
      description: 'Change la police, la taille, les couleurs et le thème de lecture.'
    },
    {
      id: 3,
      title: 'Annotations et surlignage',
      description: 'Prends des notes et surligne les passages importants.'
    },
    {
      id: 4,
      title: 'Collections personnalisées',
      description: 'Organise tes livres dans des collections thématiques.'
    },
    {
      id: 5,
      title: 'Statistiques avancées',
      description: 'Temps de lecture détaillé, objectifs et graphiques de progression.'
    },
    {
      id: 6,
      title: 'Mode PWA',
      description: 'Installe CruShelf comme une app sur ton téléphone ou ordinateur.'
    }
  ]

  return (
    <div className="news-container">
      <div className="news-header">
        <h1 className="news-title">
          <Bell size={36} />
          Quoi de nouveau ?
        </h1>
        <p className="news-subtitle">
          Découvre les dernières fonctionnalités et mises à jour de CruShelf
        </p>
      </div>

      <div className="news-list">
        {/* Actualités */}
        {news.map(item => (
          <div key={item.id} className="news-item">
            <div className="news-item-header">
              <span className={`news-item-badge news-badge-${item.type}`}>
                {item.type === 'new' ? 'Nouveau' : 'Mise à jour'}
              </span>
              <span className="news-item-date">
                <Calendar size={16} />
                {item.date}
              </span>
            </div>

            <h2 className="news-item-title">{item.title}</h2>
            <p className="news-item-description">{item.description}</p>

            {item.features && (
              <ul className="news-item-features">
                {item.features.map((feature, index) => (
                  <li key={index} className="news-feature-item">
                    <CheckCircle size={18} className="news-feature-icon" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        {/* À venir */}
        <div className="news-item news-coming-soon">
          <div className="news-coming-soon-tag">
            <Sparkles size={18} />
            Prochainement
          </div>

          <h2 className="news-item-title">
            <Rocket size={28} style={{ display: 'inline', marginRight: '0.5rem' }} />
            Fonctionnalités en développement
          </h2>
          <p className="news-item-description">
            Voici les prochaines fonctionnalités sur lesquelles nous travaillons pour améliorer ton expérience :
          </p>

          <ul className="news-item-features">
            {comingSoon.map(item => (
              <li key={item.id} className="news-feature-item">
                <Sparkles size={18} className="news-feature-icon" style={{ color: '#FFD700' }} />
                <div>
                  <strong style={{ color: 'seashell' }}>{item.title}</strong>
                  <br />
                  <span style={{ color: 'rgba(255, 245, 238, 0.7)', fontSize: '0.875rem' }}>
                    {item.description}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}