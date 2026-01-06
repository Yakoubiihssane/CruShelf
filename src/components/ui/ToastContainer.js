import { useState } from 'react'
import Toast from './Toast'

// Variables globales
let toastId = 0 // Un compteur pour donner un ID unique à chaque toast
let addToastCallback = null // Une fonction qui sera initialisée dans le composant pour ajouter un toast à l’état

export const showToast = (type, title, message) => {
  if (addToastCallback) {
    addToastCallback({ id: toastId++, type, title, message })
  }
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([])

  addToastCallback = (toast) => {
    setToasts(prev => [...prev, toast])
  }

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  )
}