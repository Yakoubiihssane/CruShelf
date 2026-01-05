import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registerUser, validateEmail, validateUsername, validatePassword } from './../utils/auth'
import './../styles/Register.css'
import { BookOpen, Mail, Lock, User, ArrowLeft, UserPlus, AlertCircle, Eye, EyeOff } from 'lucide-react'
import Snowfall from 'react-snowfall'

export default function Register() {
    const navigate = useNavigate()

    // State du formulaire
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    })

    // State des erreurs
    const [errors, setErrors] = useState({})

    // State pour la visibilité du mot de passe
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    // Met à jour le champ correspondant quand l'utilisateur tape
    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))

        // Efface l'erreur si l'utilisateur corrige le champ
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    // Vérifie que chaque champ est valide
    const validateForm = () => {
        const newErrors = {}

        if (!formData.username.trim()) newErrors.username = 'Nom requis'
        else if (!validateUsername(formData.username)) newErrors.username = '3-20 caractères, lettres, chiffres et _'

        if (!formData.email.trim()) newErrors.email = 'Email requis'
        else if (!validateEmail(formData.email)) newErrors.email = 'Email invalide'

        if (!formData.password) newErrors.password = 'Mot de passe requis'
        else if (!validatePassword(formData.password)) newErrors.password = 'Minimum 8 caractères, 1 lettre et 1 chiffre'

        if (!formData.confirmPassword) newErrors.confirmPassword = 'Veuillez confirmer le mot de passe'
        else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Les mots de passe ne correspondent pas'

        return newErrors // objet vide = formulaire valide
    }

    // Quand l'utilisateur soumet le formulaire
    const handleSubmit = (e) => {
        e.preventDefault() // empêche le reload
        console.log('Tentative d\'inscription', formData)

        const newErrors = validateForm()

        if (Object.keys(newErrors).length > 0) {
            console.warn('Erreurs de validation', newErrors)
            setErrors(newErrors) // afficher les erreurs
            return // arrêter ici
        }

        // Tente de créer l'utilisateur
        try {
            const result = registerUser(formData.username, formData.email, formData.password)
            if (result.success) {
                console.log('Inscription réussie pour', formData.username)
                navigate('/', { state: { registered: true } })
            } else {
                console.error('Erreur inscription:', result.error)
                setErrors({ submit: result.error })
            }
        } catch(err) {
            console.error('Exception registerUser:', err)
            setErrors({ submit: 'Erreur inattendue, réessayez plus tard' })
        }
    }

    return (
        <div className="register-container">
            <Snowfall color='white' />
            <div className="register-card">
                {/* Bouton retour */}
                <button className="btn-back" onClick={() => navigate('/')}>
                    <ArrowLeft size={20} />
                    <span>Retour</span>
                </button>
                
                <div className='register-header'>
                    <div className="register-icon">
                        <BookOpen size={48} strokeWidth={2} />
                    </div>
                    <h1 className="register-title">Créer un compte</h1>
                    <p className="register-subtitle">Rejoins CruShelf et commence ton aventure littéraire</p>
                </div>

                {/* Message d'erreur général */}
                {errors.submit && (
                    <div className="error-msg submit-error">
                        <AlertCircle size={16} />
                        {errors.submit}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="register-form">
                    {/* Username */}
                    <div className="form-group">
                        <div className="input-wrapper">
                            <User className="input-icon" size={20} />
                            <input
                                type="text"
                                name="username"
                                placeholder="Nom d'utilisateur"
                                value={formData.username}
                                onChange={handleChange}
                                className={errors.username ? 'error' : ''}
                            />
                        </div>
                        {errors.username && (
                            <span className="error-msg">
                                <AlertCircle size={16} />
                                {errors.username}
                            </span>
                        )}
                    </div>

                    {/* Email */}
                    <div className="form-group">
                        <div className="input-wrapper">
                            <Mail className="input-icon" size={20} />
                            <input
                                type="email"
                                name="email"
                                placeholder="Email"
                                value={formData.email}
                                onChange={handleChange}
                                className={errors.email ? 'error' : ''}
                            />
                        </div>
                        {errors.email && (
                            <span className="error-msg">
                                <AlertCircle size={16} />
                                {errors.email}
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
                            <span className="error-msg">
                                <AlertCircle size={16} />
                                {errors.password}
                            </span>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div className="form-group">
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={20} />
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                placeholder="Confirmer le mot de passe"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                className={errors.confirmPassword ? 'error' : ''}
                            />
                            <button
                                type="button"
                                className="show-password"
                                onClick={() => setShowConfirmPassword(prev => !prev)}
                            >
                                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        {errors.confirmPassword && (
                            <span className="error-msg">
                                <AlertCircle size={16} />
                                {errors.confirmPassword}
                            </span>
                        )}
                    </div>

                    <button type="submit" className="register-btn">
                        <UserPlus size={20} />
                        Créer un compte
                    </button>
                </form>

                <p className="register-footer">
                    Déjà un compte ? <span className="register-link" onClick={() => navigate('/login')}>Se connecter</span>
                </p>
            </div>
        </div>
    )
}