import { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  Mail, 
  Lock, 
  Save, 
  AlertCircle,
  CheckCircle,
  Sun,
  Moon,
  Trash2
} from 'lucide-react';
import { getUsers, saveUsers, setCurrentUser, logout } from '../../utils/storage';
import { validateEmail, validateUsername } from '../../utils/auth';
import '../../styles/Settings.css';

export default function SettingsView({ user, onUpdate, onLogout }) {
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [theme, setTheme] = useState(user.settings?.theme || 'light');
  
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState({});
  const [loading, setLoading] = useState({});

  // Mettre à jour le profil
  const handleUpdateProfile = () => {
    setErrors({});
    setSuccess({});
    
    const newErrors = {};

    if (!validateUsername(username)) {
      newErrors.username = '3-20 caractères, lettres, chiffres et _ uniquement';
    }

    if (!validateEmail(email)) {
      newErrors.email = 'Format d\'email invalide';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading({ profile: true });

    // Mettre à jour l'utilisateur
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    
    if (userIndex !== -1) {
      users[userIndex].username = username;
      users[userIndex].email = email;
      
      saveUsers(users);
      setCurrentUser(users[userIndex]);
      
      setSuccess({ profile: 'Profil mis à jour avec succès !' });
      if (onUpdate) onUpdate();
    }

    setLoading({ profile: false });
  };

  // Changer le mot de passe
  const handleChangePassword = () => {
    setErrors({});
    setSuccess({});
    
    const newErrors = {};

    if (!currentPassword) {
      newErrors.currentPassword = 'Le mot de passe actuel est requis';
    }

    if (!newPassword) {
      newErrors.newPassword = 'Le nouveau mot de passe est requis';
    } else if (newPassword.length < 8) {
      newErrors.newPassword = 'Minimum 8 caractères';
    }

    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading({ password: true });

    // Vérifier le mot de passe actuel
    const hashedCurrent = btoa(currentPassword);
    if (hashedCurrent !== user.password) {
      setErrors({ currentPassword: 'Mot de passe actuel incorrect' });
      setLoading({ password: false });
      return;
    }

    // Mettre à jour le mot de passe
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    
    if (userIndex !== -1) {
      users[userIndex].password = btoa(newPassword);
      
      saveUsers(users);
      setCurrentUser(users[userIndex]);
      
      setSuccess({ password: 'Mot de passe changé avec succès !' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }

    setLoading({ password: false });
  };

  // Changer le thème
  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    
    if (userIndex !== -1) {
      users[userIndex].settings = {
        ...users[userIndex].settings,
        theme: newTheme
      };
      
      saveUsers(users);
      setCurrentUser(users[userIndex]);
      
      if (onUpdate) onUpdate();
    }
  };

  // Supprimer le compte
  const handleDeleteAccount = () => {
    const confirmation = window.prompt(
      'Cette action est irréversible ! Pour confirmer, tapez votre nom d\'utilisateur :'
    );

    if (confirmation === user.username) {
      const users = getUsers();
      const filteredUsers = users.filter(u => u.id !== user.id);
      
      saveUsers(filteredUsers);
      logout();
      
      if (onLogout) onLogout();
    } else if (confirmation !== null) {
      alert('Nom d\'utilisateur incorrect. Suppression annulée.');
    }
  };

  return (
    <div className="settings-container">
      <h1 className="settings-title">
        <SettingsIcon size={32} />
        Paramètres
      </h1>

      {/* Profil */}
      <div className="settings-section">
        <h2 className="settings-section-title">
          <User size={20} />
          Informations du profil
        </h2>
        <form className="settings-form" onSubmit={(e) => { e.preventDefault(); handleUpdateProfile(); }}>
          <div className="settings-form-group">
            <label className="settings-label">
              <User size={16} />
              Nom d'utilisateur
            </label>
            <input
              type="text"
              className="settings-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            {errors.username && (
              <span className="settings-error">
                <AlertCircle size={14} />
                {errors.username}
              </span>
            )}
          </div>

          <div className="settings-form-group">
            <label className="settings-label">
              <Mail size={16} />
              Email
            </label>
            <input
              type="email"
              className="settings-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && (
              <span className="settings-error">
                <AlertCircle size={14} />
                {errors.email}
              </span>
            )}
          </div>

          {success.profile && (
            <span className="settings-success">
              <CheckCircle size={16} />
              {success.profile}
            </span>
          )}

          <button 
            type="submit" 
            className="settings-button"
            disabled={loading.profile}
          >
            <Save size={18} />
            {loading.profile ? 'Enregistrement...' : 'Sauvegarder les modifications'}
          </button>
        </form>
      </div>

      {/* Mot de passe */}
      <div className="settings-section">
        <h2 className="settings-section-title">
          <Lock size={20} />
          Changer le mot de passe
        </h2>
        <form className="settings-form" onSubmit={(e) => { e.preventDefault(); handleChangePassword(); }}>
          <div className="settings-form-group">
            <label className="settings-label">Mot de passe actuel</label>
            <input
              type="password"
              className="settings-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
            />
            {errors.currentPassword && (
              <span className="settings-error">
                <AlertCircle size={14} />
                {errors.currentPassword}
              </span>
            )}
          </div>

          <div className="settings-form-group">
            <label className="settings-label">Nouveau mot de passe</label>
            <input
              type="password"
              className="settings-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
            />
            {errors.newPassword && (
              <span className="settings-error">
                <AlertCircle size={14} />
                {errors.newPassword}
              </span>
            )}
            <span className="settings-hint">Minimum 8 caractères</span>
          </div>

          <div className="settings-form-group">
            <label className="settings-label">Confirmer le mot de passe</label>
            <input
              type="password"
              className="settings-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
            />
            {errors.confirmPassword && (
              <span className="settings-error">
                <AlertCircle size={14} />
                {errors.confirmPassword}
              </span>
            )}
          </div>

          {success.password && (
            <span className="settings-success">
              <CheckCircle size={16} />
              {success.password}
            </span>
          )}

          <button 
            type="submit" 
            className="settings-button"
            disabled={loading.password}
          >
            <Lock size={18} />
            {loading.password ? 'Modification...' : 'Changer le mot de passe'}
          </button>
        </form>
      </div>

      {/* Thème */}
      <div className="settings-section">
        <h2 className="settings-section-title">
          Apparence
        </h2>
        <div className="theme-toggle">
          <div 
            className={`theme-option ${theme === 'light' ? 'active' : ''}`}
            onClick={() => handleThemeChange('light')}
          >
            <div className="theme-option-icon">
              <Sun size={32} />
            </div>
            <div className="theme-option-label">Clair</div>
          </div>
          <div 
            className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => handleThemeChange('dark')}
          >
            <div className="theme-option-icon">
              <Moon size={32} />
            </div>
            <div className="theme-option-label">Sombre</div>
          </div>
        </div>
      </div>

      {/* Zone de danger */}
      <div className="settings-section danger-zone">
        <h2 className="settings-section-title danger-zone-title">
          <AlertCircle size={20} />
          Zone de danger
        </h2>
        <p style={{ color: 'rgba(255, 245, 238, 0.8)', marginBottom: '1rem' }}>
          Cette action est irréversible. Toutes vos données seront définitivement supprimées.
        </p>
        <button 
          className="settings-button settings-button-danger"
          onClick={handleDeleteAccount}
        >
          <Trash2 size={18} />
          Supprimer mon compte
        </button>
      </div>
    </div>
  );
}