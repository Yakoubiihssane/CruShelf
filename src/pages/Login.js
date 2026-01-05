import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogIn, User, Lock, ArrowLeft, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { loginUser } from '../utils/auth'
import { setCurrentUser } from '../utils/storage'
import './../styles/Login.css'
import Snowfall from 'react-snowfall'

export default function Login() {
    const navigate = useNavigate()
    
    const [formData, setFormData] = useState({ username: '', password: '' })
    const [errors, setErrors] = useState({})
    const [showPassword, setShowPassword] = useState(false)

    // Gérer les changements dans les inputs
    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    // Valider le formulaire
    const validateForm = () => {
        const newErrors = {}
        if (!formData.username.trim()) newErrors.username = 'Le nom d\'utilisateur est requis'
        if (!formData.password) newErrors.password = 'Le mot de passe est requis'
        return newErrors
    }

    // Soumettre le formulaire
    const handleSubmit = (e) => {
        e.preventDefault() // Empêcher le rechargement de la page
        console.log('Tentative de connexion', formData)

        const newErrors = validateForm()
        if (Object.keys(newErrors).length > 0) {
            console.warn('Erreurs de validation', newErrors)
            setErrors(newErrors)
            return
        }

        // Connexion
        try {
            const result = loginUser(formData.username, formData.password)
            if (result.success) {
                console.log('Connexion réussie pour', formData.username)
                setCurrentUser(result.user)
                navigate('/home')
            } else {
                console.error('Erreur connexion:', result.error)
                setErrors({ submit: result.error })
            }
        } catch(err) {
            console.error('Exception loginUser:', err)
            setErrors({ submit: 'Erreur inattendue, réessayez plus tard' })
        }
    }

    return (
        <div className="login-container">
            <Snowfall color='white' />

            <div className="login-card">
                <button onClick={() => navigate('/')} className="btn-back">
                    <ArrowLeft size={18} /> Retour
                </button>

                <div className="login-header">
                    <LogIn size={48} className="login-icon" />
                    <h1 className="login-title">Bon retour !</h1>
                    <p className="login-subtitle">Reconnecte-toi à ta bibliothèque</p>
                </div>

                {/* Formulaire */}
                <form onSubmit={handleSubmit} className="login-form">
                    {/* Username */}
                    <div className="form-group">
                        <div className="input-wrapper">
                            <User className="input-icon" size={20} />
                            <input
                                type="text"
                                name="username"
                                placeholder="Votre nom d'utilisateur"
                                value={formData.username}
                                onChange={handleChange}
                                className={errors.username ? 'error' : ''}
                            />
                        </div>
                        {errors.username && (
                            <span className="form-error">
                                <AlertCircle size={16} /> {errors.username}
                            </span>
                        )}
                    </div>

                    {/* Password */}
                    <div className="form-group">
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={20} />
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Mot de passe"
                                value={formData.password}
                                onChange={handleChange}
                                className={errors.password ? 'error' : ''}
                            />
                            <button
                                type="button"
                                className="show-password"
                                onClick={() => setShowPassword(prev => !prev)}
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        {errors.password && (
                            <span className="form-error">
                                <AlertCircle size={16} /> {errors.password}
                            </span>
                        )}
                    </div>

                    {/* Bouton submit */}
                    <button type="submit" className="btn-submit">Se connecter</button>

                    {/* Erreur de connexion */}
                    {errors.submit && (
                        <span className="form-error" style={{ color : 'red' }}>
                            <AlertCircle size={16} /> {errors.submit}
                        </span>
                    )}
                </form>

                <p className="login-footer">
                    Pas encore de compte ? <span className="login-link" onClick={() => navigate('/register')}>S'inscrire</span>
                </p>
            </div>
        </div>
    )
}