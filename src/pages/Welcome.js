import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Sparkles, Library } from 'lucide-react'
import '../styles/Welcome.css'
import Snowfall from 'react-snowfall'

export default function Welcome() {
    const navigate = useNavigate() // Fct pour changer de page dans l'app
    const [currentQuote, setCurrentQuote] = useState(0)

    const quotes = [
        { text: "Un lecteur vit mille vies avant de mourir.", author: "George R. R. Martin" },
        { text: "La lecture est une amitié.", author: "Marcel Proust" },
        { text: "Les livres sont des miroirs : on n'y voit que ce qu'on y apporte.", author: "Carlos Ruiz Zafón" },
        { text: "Lire, c'est voyager sans bouger.", author: "Anonyme" }
    ]

    // Effet qui change de citations toutes les 2 secondes
    useEffect(() => {
        console.log('Welcome monté')
        const interval = setInterval(() => {
            // Le modulo permet de passer à la citation suivante, puis revient à 0 après la dernière
            setCurrentQuote((prev) => (prev + 1) % quotes.length)
        }, 2000)
        // Arrêter l'interval quand le composant disparaît
        return () => {
            clearInterval(interval)
            console.log('Welcome démonté, interval nettoyé')
        }
    }, [quotes.length])

    return (
        <div className="welcome-container">
            <Snowfall color='white'/>
            <div className='welcome-content'>
                <div className="welcome-logo">
                    <Library className="welcome-icon" />
                    <h1 className="welcome-title">CruShelf</h1>
                </div>
                
                <p className="welcome-subtitle">
                    <Sparkles size={20} />
                    Tes crushs sont enfin gardés
                </p>

                <div className="welcome-description">
                    <p>
                        Organise tes livres et audiobooks, garde tes idées,
                        et lis sans distraction dans un espace qui t'appartient.
                    </p>
                </div>

                <div className="welcome-buttons">
                    <button 
                        onClick={() => navigate('/register')}
                        className="btn-register"
                    >
                        <span className="btn-register-content">
                            <BookOpen size={20} />
                            S'inscrire
                        </span>
                    </button>
                
                    <button 
                        onClick={() => navigate('/login')}
                        className="btn-login"
                    >
                        Commencer
                    </button>
                </div>

                {/* Citations */}
                <div className="quotes-container">
                    <div className="quotes-display">
                        {quotes.map((quote, index) => (
                            <blockquote
                                key={index}
                                className={`quote ${index === currentQuote ? 'active' : 'inactive'}`}
                            >
                                <p className="quote-text">
                                    « {quote.text} »
                                </p>
                                <span className="quote-author">
                                    — {quote.author}
                                </span>
                            </blockquote>
                        ))}
                    </div>
                
                    {/* Indicateurs de pagination */}
                    <div className="quotes-pagination">
                        {quotes.map((_, index) => (
                            <button
                                key={index}
                                className={`pagination-dot ${index === currentQuote ? 'active' : ''}`}
                                aria-label={`Citation ${index + 1}`}
                            />
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <footer className="welcome-footer">
                    © CruShelf — Built for readers
                </footer>
            </div>
        </div>
    )
}