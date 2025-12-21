import { Library, User, Menu } from 'lucide-react'
import '../../styles/Navbar.css'
import { useNavigate } from 'react-router-dom'

export default function Navbar({ username, onMenuToggle, onClose, onNavigate }) {
    const navigate = useNavigate()

    const handleNavigation = (view) => {
        onNavigate(view)
        onClose()
    }

    return (
        <nav className="navbar">
            {/* Logo */}
            <div className="navbar-logo">
                <Library size={28} className="navbar-logo-icon" />
                <span onClick={() => navigate('/home')}>CruShelf</span>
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