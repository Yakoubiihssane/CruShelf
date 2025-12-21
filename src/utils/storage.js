// Clés pour localStorage
const USERS_KEY = 'all_users'
const CURRENT_USER_KEY = 'current_user'

// Récupérer tous les utilisateurs
export const getUsers = () => {
    const users = localStorage.getItem(USERS_KEY)
    return users ? JSON.parse(users) : []
}

// Sauvegarder tous les utilisateurs
export const saveUsers = (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

// Vérifier si un username existe déjà
export const usernameExists = (username) => {
    const users = getUsers()
    return users.some(user => user.username.toLowerCase() === username.toLowerCase())
}

// Vérifier si un email existe déjà
export const emailExists = (email) => {
    const users = getUsers();
    return users.some(user => user.email.toLowerCase() === email.toLowerCase())
}

// Récupérer l'utilisateur connecté
export const getCurrentUser = () => {
    const user = localStorage.getItem(CURRENT_USER_KEY)
    return user ? JSON.parse(user) : null
}

// Sauvegarder l'utilisateur connecté
export const setCurrentUser = (user) => {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
}

// Déconnecter l'utilisateur
export const logout = () => {
    localStorage.removeItem(CURRENT_USER_KEY)
}