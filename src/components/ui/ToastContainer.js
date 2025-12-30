import { useState } from 'react';
import Toast from './Toast';

let toastId = 0;
let addToastCallback = null;

export const showToast = (type, title, message) => {
  if (addToastCallback) {
    addToastCallback({ id: toastId++, type, title, message });
  }
};

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  addToastCallback = (toast) => {
    setToasts(prev => [...prev, toast]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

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
  );
}