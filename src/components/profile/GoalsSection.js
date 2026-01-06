import { useState } from 'react'
import { Target, Plus, Trash2, CheckCircle } from 'lucide-react'
import { getUserGoals, addGoal, deleteGoal, updateGoalProgress } from '../../utils/storage'
import { showToast } from '../ui/ToastContainer'
import '../../styles/Statistics.css'

function GoalModal({ isOpen, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    target: '',
    type: 'books_read',
    period: 'monthly'
  })

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.target) {
      showToast('error', 'Erreur', 'Remplis tous les champs')
      return
    }

    onSave({
      name: formData.name,
      target: parseInt(formData.target),
      type: formData.type,
      period: formData.period
    })

    // Réinitialise le formulaire après sauvegarde
    setFormData({ name: '', target: '', type: 'books_read', period: 'monthly' })
  }

  return (
    <div className="goal-modal-overlay" onClick={onClose}>
      {/* Empêche le clic sur le contenu de fermer le modal */}
      <div className="goal-modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="goal-modal-title">
          <Target size={24} />
          Nouvel objectif
        </h2>

        <form onSubmit={handleSubmit} className="goal-form">
          <div className="goal-form-group">
            <label className="goal-form-label">Nom de l'objectif</label>
            <input
              type="text"
              className="goal-form-input"
              placeholder="Ex: Lire plus cette année"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="goal-form-group">
            <label className="goal-form-label">Nombre de livres</label>
            <input
              type="number"
              className="goal-form-input"
              placeholder="Ex: 12"
              min="1"
              value={formData.target}
              onChange={(e) => setFormData({ ...formData, target: e.target.value })}
            />
          </div>

          <div className="goal-form-group">
            <label className="goal-form-label">Période</label>
            <select
              className="goal-form-select"
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: e.target.value })}
            >
              <option value="monthly">Mensuel</option>
              <option value="yearly">Annuel</option>
              <option value="custom">Personnalisé</option>
            </select>
          </div>

          <div className="goal-form-actions">
            <button 
              type="button" 
              className="goal-form-btn goal-form-btn-secondary"
              onClick={onClose}
            >
              Annuler
            </button>
            <button 
              type="submit" 
              className="goal-form-btn goal-form-btn-primary"
            >
              Créer l'objectif
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function GoalsSection({ onUpdate }) {
  const [showModal, setShowModal] = useState(false)
  const goals = getUserGoals()

  const handleAddGoal = (goalData) => {
    const result = addGoal(goalData)
    
    if (result.success) {
      showToast('success', 'Objectif créé !', `Ton objectif "${goalData.name}" a été ajouté`)
      setShowModal(false)
      updateGoalProgress()
      if (onUpdate) onUpdate()
    }
  }

  const handleDeleteGoal = (goalId) => {
    if (window.confirm('Supprimer cet objectif ?')) {
      const result = deleteGoal(goalId)
      
      if (result.success) {
        showToast('success', 'Objectif supprimé')
        if (onUpdate) onUpdate()
      }
    }
  }

  const getPeriodLabel = (period) => {
    const labels = {
      monthly: 'Ce mois',
      yearly: 'Cette année',
      custom: 'Personnalisé'
    }
    return labels[period] || period
  }

  const getProgressPercentage = (current, target) => {
    return Math.min(Math.round((current / target) * 100), 100)
  }

  return (
    <div className="goals-section">
      <div className="goals-header">
        <h2 className="goals-title">
          <Target size={24} />
          Mes objectifs
        </h2>
        <button className="btn-add-goal" onClick={() => setShowModal(true)}>
          <Plus size={20} />
          Nouvel objectif
        </button>
      </div>

      {goals.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem 1rem',
          color: 'var(--text-tertiary)'
        }}>
          <Target size={64} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
          <p style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            Aucun objectif défini
          </p>
          <p style={{ fontSize: '1rem' }}>
            Crée ton premier objectif pour te motiver à lire plus !
          </p>
        </div>
      ) : (
        <div className="goals-list">
          {goals.map(goal => {
            const percentage = getProgressPercentage(goal.current, goal.target)
            const isCompleted = percentage >= 100

            return (
              <div 
                key={goal.id} 
                className={`goal-card ${isCompleted ? 'goal-completed' : ''}`}
              >
                <div className="goal-header">
                  <div className="goal-info">
                    <h3 className="goal-name">{goal.name}</h3>
                    <p className="goal-period">{getPeriodLabel(goal.period)}</p>
                  </div>
                  <div className="goal-actions">
                    {isCompleted && (
                      <div className="goal-completion-badge">
                        <CheckCircle size={16} />
                        Terminé !
                      </div>
                    )}
                    <button 
                      className="goal-delete-btn"
                      onClick={() => handleDeleteGoal(goal.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <div className="goal-progress-container">
                  <div className="goal-progress-bar">
                    <div 
                      className="goal-progress-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="goal-progress-text">
                    <span>{goal.current} / {goal.target} livres</span>
                    <span className="goal-completion">{percentage}%</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <GoalModal 
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleAddGoal}
      />
    </div>
  )
}