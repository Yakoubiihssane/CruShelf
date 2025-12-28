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

// Ajouter un livre
export const addBookToLibrary = (book) => {
  // Vérifier si un utilisateur est connecté
  const curr_user = getCurrentUser()
  if (!curr_user) return { success: false, error: 'Utilisateur non connecté' }

  // Récupérer tous les utilisateurs
  const users = getUsers()
  
  // Trouver l'index de l'utilisateur actuel
  const userIndex = users.findIndex(u => u.id === curr_user.id)
  
  // Créer le nouveau livre avec un ID unique
  const newBook = {
    id: 'book_' + Date.now(),
    ...book, // Données du livre reçues en paramètre
    addedAt: new Date().toISOString(),
    status: 'not_started',
    progress: 0,
    rating: null,
    notes: [],
    lastReadAt: null
  }

  // Ajouter le livre à la bibliothèque de l'utilisateur
  users[userIndex].library.push(newBook)

  // Sauvegarder tous les utilisateurs
  saveUsers(users)
  
  // Mettre à jour l'utilisateur connecté
  setCurrentUser(users[userIndex])

  return { success: true, book: newBook }
}

// Récupérer les livres
export const getUserBooks = (type) => {
  const currentUser = getCurrentUser()

  // Si un type est fourni donc il faut filtrer
  return type
    ? currentUser.library.filter(b => b.type === type)
    : currentUser.library
}

// Supprimer un livre
export const deleteBook = (bookId) => {
  const curr_user = getCurrentUser()

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === curr_user.id)
  
  // Retirer le livre
  users[userIndex].library = users[userIndex].library.filter(book => book.id !== bookId)
  
  saveUsers(users)
  setCurrentUser(users[userIndex])

  return { success: true }
}

// Mettre à jour un livre
export const updateBook = (bookId, updates) => {
  const curr_user = getCurrentUser()

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === curr_user.id)
  
  // Trouver le livre
  const bookIndex = users[userIndex].library.findIndex(book => book.id === bookId)
  
  // Fusionner l'ancien livre avec les nouvelles données
  users[userIndex].library[bookIndex] = {
    ...users[userIndex].library[bookIndex],
    ...updates
  }
  
  saveUsers(users)
  setCurrentUser(users[userIndex])

  return { success: true, book: users[userIndex].library[bookIndex] }
}

// Faciliter le filtrage
export const getBooksByFilter = (filterType, filterValue) => {
  const currentUser = getCurrentUser()

  const allBooks = currentUser.library

  switch(filterType) {
    case 'type':
      return allBooks.filter(b => b.type === filterValue)
    
    case 'status':
      return allBooks.filter(b => b.status === filterValue)
    
    case 'rating':
        return allBooks.filter(b => b.rating === filterValue)
    
    default:
      return allBooks
  }
}