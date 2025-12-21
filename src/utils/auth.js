import { getUsers, saveUsers, usernameExists, emailExists } from './storage'

// Générer un ID unique
const generateId = () => {
    return 'user_' + Date.now()
};

// Hash du mot de passe 
const hashPassword = (pwd) => {
    return btoa(pwd) // Base64 basique
}

// Valider le format email
export const validateEmail = (email) => {
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    return regex.test(email)
}

// Valider le nom d'utilisateur
export const validateUsername = (username) => {
    const regex = /^[a-zA-Z](?:[a-zA-Z0-9._-]{1,16}[a-zA-Z0-9])?$/
    return regex.test(username)
}

// Valider le mot de passe
export const validatePassword = (pwd) => {
    return pwd.length >= 8 &&
        /[a-zA-Z]/.test(pwd) &&
        /[0-9]/.test(pwd)
}

// Créer un nouvel utilisateur
export const registerUser = (username, email, pwd) => {
    // Vérifications
    if (usernameExists(username)) {
        return { success: false, error: 'Ce nom d\'utilisateur existe déjà' }
    }
    
    if (emailExists(email)) {
        return { success: false, error: 'Cet email est déjà utilisé' }
    }

    // Créer le nouvel utilisateur
    const newUser = {
        id: generateId(),
        username,
        email,
        password: hashPassword(pwd),
        library: [],
        settings: {
        theme: 'light',
        fontSize: 'medium'
        },
        stats: {
        booksRead: 0,
        totalReadingTime: 0,
        currentStreak: 0
        }
    }

    // Sauvegarder
    const users = getUsers()
    users.push(newUser)
    saveUsers(users)

    return { success: true, user: newUser }
}

// Connexion
export const loginUser = (username, pwd) => {
    const users = getUsers()
    const user = users.find(
        u => u.username.toLowerCase() === username.toLowerCase() && 
            u.password === hashPassword(pwd)
    )

    if (user) {
        return { success: true, user }
    }
    
    return { success: false, error: 'Nom d\'utilisateur ou mot de passe incorrect' };
}