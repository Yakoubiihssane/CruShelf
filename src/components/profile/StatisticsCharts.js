import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, PieChart as PieChartIcon, Star, Check } from 'lucide-react'
import '../../styles/Statistics.css'

export default function StatisticsCharts({ books }) {
  // Données pour le graphique de statut
  const statusData = [
    { name: 'Pas commencé', value: books.filter(b => b.status === 'not_started').length, color: '#8B6F66' },
    { name: 'En cours', value: books.filter(b => b.status === 'reading').length, color: '#A8857E' },
    { name: 'Terminés', value: books.filter(b => b.status === 'finished').length, color: '#4CAF50' },
    { name: 'Abandonnés', value: books.filter(b => b.status === 'abandoned').length, color: '#ff6b6b' }
  ].filter(item => item.value > 0)

  // Données pour le graphique de notes
  const ratingData = [
    { name: '❤️ Coup de cœur', value: books.filter(b => b.rating === 'heart').length, color: '#ff6b9d' },
    { name: '🙂 Pas mal', value: books.filter(b => b.rating === 'good').length, color: '#4CAF50' },
    { name: '😐 Neutre', value: books.filter(b => b.rating === 'neutral').length, color: '#FFA726' },
    { name: '😕 Pas trop', value: books.filter(b => b.rating === 'meh').length, color: '#FF7043' },
    { name: '❌ Big No', value: books.filter(b => b.rating === 'no').length, color: '#F44336' }
  ].filter(item => item.value > 0)

  // Données pour les livres lus par mois (6 derniers mois)
  const getMonthlyData = () => {
    const months = []
    const now = new Date()
    
    for (let i = 5; i >= 0; i--) {
      // Générer la date du premier jour de chaque mois pour les 6 derniers
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthName = date.toLocaleDateString('fr-FR', { month: 'short' })
      
      const booksInMonth = books.filter(book => {
        if (!book.lastReadAt || book.status !== 'finished') return false
        const bookDate = new Date(book.lastReadAt)
        return bookDate.getMonth() === date.getMonth() && 
               bookDate.getFullYear() === date.getFullYear()
      }).length

      months.push({
        month: monthName,
        livres: booksInMonth
      })
    }

    return months
  }

  const monthlyData = getMonthlyData()

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          padding: '0.75rem 1rem',
          borderRadius: '0.5rem',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <p style={{ color: 'white', margin: 0, fontWeight: 600 }}>
            {payload[0].name}: {payload[0].value}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="statistics-section">
      <h2 className="stats-title">
        <TrendingUp size={24} />
        Statistiques détaillées
      </h2>

      <div className="stats-charts">
        {/* Graphique de statut */}
        {statusData.length > 0 && (
          <div className="chart-card">
            <h3 className="chart-title">
              <PieChartIcon size={20} />
              Répartition par statut
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData} // Les données à afficher
                  cx="50%"
                  cy="50%"
                  // Pas de ligne de liaison, le label sera directement sur la part
                  labelLine={false}
                  // Fonction pour afficher le nom de la catégorie et la fraction de la part sur chaque part
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80} // Rayon externe
                  fill="#8884d8" // Couleur par défaut si pas de Cell
                  dataKey="value" // Nombre de livres par statut
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Graphique de notes */}
        {ratingData.length > 0 && (
          <div className="chart-card">
            <h3 className="chart-title">
              <Star size={18} /> Répartition par note
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ratingData}>
                {/* Ajoute une grille derrière les barres */}
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis 
                  dataKey="name"  // Utilise la propriété name pour l’axe X
                  // Personnalise la couleur et la taille des textes de l’axe X
                  stroke="var(--text-tertiary)"
                  tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
                />
                <YAxis 
                  // Personnalise la couleur et la taille des textes de l’axe Y
                  stroke="var(--text-tertiary)"
                  tick={{ fill: 'var(--text-tertiary)' }}
                />
                {/* Quand tu passes la souris sur une barre, ça affiche le Tooltip personnalisé qu’on a défini */}
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {ratingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Graphique livres lus par mois */}
        <div className="chart-card" style={{ gridColumn: 'span 2' }}>
          <h3 className="chart-title">
            <Check/>Livres lus (6 derniers mois)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis 
                dataKey="month" 
                stroke="var(--text-tertiary)"
                tick={{ fill: 'var(--text-tertiary)' }}
              />
              <YAxis 
                stroke="var(--text-tertiary)"
                tick={{ fill: 'var(--text-tertiary)' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="livres" fill="#8B6F66" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}