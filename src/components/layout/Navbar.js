import { Library, User, Menu } from 'lucide-react'
import '../../styles/Navbar.css'

export default function Navbar({ username, onMenuToggle, onNavigate }) {
    // Fonction intermédiaire pour gérer la navigation
    const handleNavigation = (view) => {
        onNavigate(view)
    }

    return (
        <nav className="navbar">
            {/* Logo */}
            <div className="navbar-logo">
                <Library size={28} className="navbar-logo-icon" />
                <span>CruShelf</span>
            </div>

            {/* Menu à droite */}
            <div className="navbar-menu">
                {/* User info */}
                <div className="navbar-user">
                    <User size={20} className="navbar-user-icon" />
                    <span onClick={() => handleNavigation('profile')}>{username}</span>
                </div>

                {/* Hamburger button */}
                <button 
                    className="hamburger-button"
                    onClick={onMenuToggle}
                >
                    <Menu size={24} />
                </button>
            </div>
        </nav>
    )
}