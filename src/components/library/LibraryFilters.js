import { Search, Filter } from 'lucide-react';
import '../../styles/LibraryFilters.css'

export default function LibraryFilters({ 
  statusFilter, 
  ratingFilter, 
  searchQuery,
  onStatusChange,
  onRatingChange,
  onSearchChange
}) {
  return (
    <div className="library-filters">
      {/* Filtre par statut */}
      <div className="filter-group">
        <Filter size={18} style={{ color: 'seashell' }} />
        <label className="filter-label">Statut :</label>
        <select 
          className="filter-select"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="all">Tous</option>
          <option value="not_started">Pas commencé</option>
          <option value="reading">En cours</option>
          <option value="finished">Lu</option>
          <option value="abandoned">Abandonné</option>
        </select>
      </div>

      {/* Filtre par note */}
      <div className="filter-group">
        <label className="filter-label">Note :</label>
        <select 
          className="filter-select"
          value={ratingFilter}
          onChange={(e) => onRatingChange(e.target.value)}
        >
          <option value="all">Toutes</option>
          <option value="heart">❤️ Coup de cœur</option>
          <option value="good">🙂 Pas mal</option>
          <option value="neutral">😐 Neutre</option>
          <option value="meh">😕 Pas trop</option>
          <option value="no">❌ Big No</option>
        </select>
      </div>

      {/* Recherche */}
      <div className="search-box">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Rechercher un titre ou auteur..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
    </div>
  );
}