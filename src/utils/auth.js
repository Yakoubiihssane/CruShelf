import { getUsers, saveUsers, usernameExists, emailExists } from './storage'

// Générer un ID unique pour chaque utilisateur
const generateId = () => 'user_' + Date.now()

// Hasher le mot de passe en Base64
const hashPassword = (pwd) => {
    try {
        return btoa(pwd)
    } catch (error) {
        console.error('Erreur de hash du mot de passe:', pwd, error)
        return null
    }
}

// Validation du format de l'email
export const validateEmail = (email) => {
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    return regex.test(email)
}

// Validation du nom d'utilisateur
export const validateUsername = (username) => {
    const regex = /^[a-zA-Z](?:[a-zA-Z0-9._-]{1,16}[a-zA-Z0-9])?$/
    return regex.test(username)
}

// Validation du mot de passe (au moins 8 caractères, lettres et chiffres)
export const validatePassword = (pwd) => {
    return pwd.length >= 8 &&
        /[a-zA-Z]/.test(pwd) &&
        /[0-9]/.test(pwd)
}

// Créer un nouvel utilisateur
export const registerUser = (username, email, pwd) => {
    console.log('Tentative d’enregistrement', { username, email })

    // Vérifier unicité username/email
    if (usernameExists(username)) {
        console.warn('Nom d’utilisateur déjà existant:', username)
        return { success: false, error: 'Ce nom d\'utilisateur existe déjà' }
    }
    if (emailExists(email)) {
        console.warn('Email déjà utilisé:', email)
        return { success: false, error: 'Cet email est déjà utilisé' }
    }

    // Construire l'objet utilisateur
    const hashedPwd = hashPassword(pwd)
    if (!hashedPwd) {
        return { success: false, error: 'Erreur lors du hash du mot de passe' }
    }

    const newUser = {
        id: generateId(),
        username,
        email,
        password: hashedPwd,
        library: [],
        createdAt: new Date().toISOString(),
        settings: { theme: 'light', fontSize: 'medium' },
        stats: { booksRead: 0, totalReadingTime: 0, currentStreak: 0 }
    }

    // Sauvegarder dans le stockage local
    try {
        const users = getUsers() || []
        console.log('Users avant ajout:', users)
        users.push(newUser)
        saveUsers(users)
        console.log('Utilisateur enregistré:', newUser)
        console.log('Users après ajout:', getUsers())
        return { success: true, user: newUser }
    } catch (error) {
        console.error('Erreur lors de la sauvegarde:', error)
        return { success: false, error: 'Impossible de sauvegarder l’utilisateur' }
    }
}

// Connexion utilisateur
export const loginUser = (username, pwd) => {
    console.log('Tentative de connexion', username)
    const users = getUsers() || []
    console.log('Users chargés:', users)

    const hashedPwd = hashPassword(pwd)
    const user = users.find(
        u => u.username.toLowerCase() === username.toLowerCase() &&
             u.password === hashedPwd
    )

    if (user) {
        console.log('Connexion réussie pour:', username)
        return { success: true, user }
    } else {
        console.warn('Échec de connexion pour:', username)
        return { success: false, error: 'Nom d\'utilisateur ou mot de passe incorrect' }
    }
}