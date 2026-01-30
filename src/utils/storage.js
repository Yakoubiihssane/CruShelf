// Clés pour LocalStorage
const USERS_KEY = 'all_users'
const CURRENT_USER_KEY = 'current_user'

// ===================== USERS =====================

// Sauvegarder tous les utilisateurs
export const saveUsers = (users) => {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
    console.log('Utilisateurs sauvegardés')
  } catch (error) {
    console.error('Erreur lors de la sauvegarde des utilisateurs:', error)
  }
}

// Récupérer tous les utilisateurs
export const getUsers = () => {
  const users = localStorage.getItem(USERS_KEY)
  return users ? JSON.parse(users) : []
}

// Vérifier si un username existe déjà
export const usernameExists = (username) => {
  const users = getUsers() // Le pricipe de DRY
  return users.some(user => user.username.toLowerCase() === username.toLowerCase())
}

// Vérifier si un email existe déjà
export const emailExists = (email) => {
  const users = getUsers()
  return users.some(user => user.email.toLowerCase() === email.toLowerCase())
}

// Sauvegarder l'utilisateur connecté
export const setCurrentUser = (user) => {
  try {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
    console.log('Utilisateur courant mis à jour:', user.username)
  } catch (error) {
    console.error('Impossible de mettre à jour l’utilisateur courant:', error)
  }
}

// Récupérer l'utilisateur connecté
export const getCurrentUser = () => {
  const user = localStorage.getItem(CURRENT_USER_KEY)
  if (!user) {
    console.warn('Aucun utilisateur connecté')
    return null
  }
  return JSON.parse(user)
}

// Déconnecter l'utilisateur
export const logout = () => {
  localStorage.removeItem(CURRENT_USER_KEY)
  console.log('Utilisateur déconnecté')
}

// ===================== BOOKS =====================

// Ajouter un livre à la bibliothèque
export const addBookToLibrary = (book) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false, error: 'Utilisateur non connecté' }
  // Trouver l'index du current user
  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  if (userIndex === -1) return { success: false, error: 'Utilisateur introuvable' }

  const bookId = 'book_' + Date.now()
  const newBook = {
    id: bookId,
    type: book.type,
    titre: book.titre,
    auteur: book.auteur,
    editeur: book.editeur || '',
    description: book.description || '',
    couverture: book.couverture || null,
    nombreDePages: book.nombreDePages || null,
    duree: book.duree || null,
    nomFichier: book.nomFichier,
    addedAt: new Date().toISOString(),
    status: 'not_started',
    progress: 0,
    rating: null,
    notes: [],
    lastReadAt: null
  }

  console.log('Ajout du livre pour:', currentUser.username)
  console.log('Livre à ajouter:', newBook)
  console.log('Users avant ajout:', users)

  users[userIndex].library.push(newBook)
  saveUsers(users)
  setCurrentUser(users[userIndex])

  console.log('Livre ajouté avec succès. Users après ajout:', getUsers())
  return { success: true, book: newBook, bookId }
}

// Récupérer les livres
export const getUserBooks = (type) => {
  const currentUser = getCurrentUser()
  if (!currentUser) {
    console.warn('Aucun utilisateur connecté, aucun livre à retourner')
    return []
  }

  // Si type existe retourne par type sinon retourn tous les livres
  return type
    ? currentUser.library.filter(b => b.type === type)
    : currentUser.library
}

// Supprimer un livre de la bibliothèque
export const deleteBook = (bookId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false, error: 'Utilisateur non connecté' }

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  if (userIndex === -1) return { success: false, error: 'Utilisateur introuvable' }

  const bookExists = users[userIndex].library.some(b => b.id === bookId)
  if (!bookExists) return { success: false, error: 'Livre introuvable' }

  users[userIndex].library = users[userIndex].library.filter(b => b.id !== bookId)
  saveUsers(users)
  setCurrentUser(users[userIndex])

  console.log(`Livre ${bookId} supprimé pour l’utilisateur ${currentUser.username}`)
  return { success: true }
}

// Mettre à jour un livre existant
export const updateBook = (bookId, updates) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false, error: 'Utilisateur non connecté' }

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  if (userIndex === -1) return { success: false, error: 'Utilisateur introuvable' }

  const bookIndex = users[userIndex].library.findIndex(b => b.id === bookId)
  if (bookIndex === -1) return { success: false, error: 'Livre introuvable' }

  users[userIndex].library[bookIndex] = {
    ...users[userIndex].library[bookIndex],
    ...updates
  }

  saveUsers(users)
  setCurrentUser(users[userIndex])

  console.log(`Livre ${bookId} mis à jour pour l’utilisateur ${currentUser.username}`)
  return { success: true, book: users[userIndex].library[bookIndex] }
}

// Filtrage pratique des livres
export const getBooksByFilter = (filterType, filterValue) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return []

  const allBooks = currentUser.library

  switch (filterType) {
    case 'status':
      return allBooks.filter(b => b.status === filterValue)
    case 'rating':
      return allBooks.filter(b => b.rating === filterValue)
    default:
      return allBooks
  }
}

// Ajouter un objectif
export const addGoal = (goal) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false }

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  
  if (userIndex === -1) return { success: false }

  if (!users[userIndex].goals) {
    users[userIndex].goals = []
  }

  const newGoal = {
    id: 'goal_' + Date.now(),
    ...goal,
    current: 0, // Progression
    createdAt: new Date().toISOString()
  }

  users[userIndex].goals.push(newGoal)
  
  saveUsers(users)
  setCurrentUser(users[userIndex])

  return { success: true, goal: newGoal }
}

// Supprimer un objectif
export const deleteGoal = (goalId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false }

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  
  if (userIndex === -1) return { success: false }

  users[userIndex].goals = users[userIndex].goals.filter(g => g.id !== goalId)
  
  saveUsers(users)
  setCurrentUser(users[userIndex])

  return { success: true }
}

// Récupérer tous les objectifs
export const getUserGoals = () => {
  const currentUser = getCurrentUser()
  if (!currentUser) return []

  return currentUser.goals || []
}

// Mettre à jour la progression d'un objectif
export const updateGoalProgress = () => {
  const currentUser = getCurrentUser()
  if (!currentUser || !currentUser.goals) return

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  
  if (userIndex === -1) return

  // Les livres qui ont été lus
  const finishedBooks = currentUser.library.filter(b => b.status === 'finished')
  const now = new Date()

  // Nombre de livres finis dans la période définie par l’objectif
  users[userIndex].goals.forEach(goal => {
    if (goal.type !== 'books_read') return

    goal.current = finishedBooks.filter(b => {
      const bookDate = new Date(b.lastReadAt || b.addedAt)
      return goal.period === 'monthly'
        ? bookDate.getMonth() === now.getMonth() && bookDate.getFullYear() === now.getFullYear()
        : goal.period === 'yearly'
        ? bookDate.getFullYear() === now.getFullYear()
        : true
    }).length
  })

  saveUsers(users)
  setCurrentUser(users[userIndex])
}

// Lier un audiobook à un livre
export const linkAudioToBook = (bookId, audioBookId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false }

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  
  if (userIndex === -1) return { success: false }

  const bookIndex = users[userIndex].library.findIndex(b => b.id === bookId)
  if (bookIndex === -1) return { success: false }

  // .linkedAudioId est une nouvelle propriété qu’on crée pour ce livre
  users[userIndex].library[bookIndex].linkedAudioId = audioBookId
  
  saveUsers(users)
  setCurrentUser(users[userIndex])

  return { success: true }
}

// Obtenir l'audiobook lié à un livre
export const getLinkedAudio = (bookId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return null

  const book = currentUser.library.find(b => b.id === bookId)
  if (!book || !book.linkedAudioId) return null

  return currentUser.library.find(b => b.id === book.linkedAudioId)
}

// ===================== ANNOTATIONS et BOOKMARKS =====================

// Ajouter une annotation à une page spécifique
export const addAnnotation = (bookId, annotation) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false, error: 'Utilisateur non connecté' }

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  if (userIndex === -1) return { success: false, error: 'Utilisateur introuvable' }

  const bookIndex = users[userIndex].library.findIndex(b => b.id === bookId)
  if (bookIndex === -1) return { success: false, error: 'Livre introuvable' }

  // Créer le tableau annotations s'il n'existe pas
  if (!users[userIndex].library[bookIndex].annotations) {
    users[userIndex].library[bookIndex].annotations = []
  }

  // Créer l'annotation avec un ID unique
  const newAnnotation = {
    id: 'annotation_' + Date.now(),
    page: annotation.page,           // Numéro de la page
    text: annotation.text,            // Texte de l'annotation
    color: annotation.color || 'yellow', // Couleur du surlignage
    createdAt: new Date().toISOString()
  }

  // Ajouter l'annotation au livre
  users[userIndex].library[bookIndex].annotations.push(newAnnotation)
  
  saveUsers(users)
  setCurrentUser(users[userIndex])

  console.log(`Annotation ajoutée à la page ${annotation.page}`)
  return { success: true, annotation: newAnnotation }
}

// Supprimer une annotation
export const deleteAnnotation = (bookId, annotationId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false }

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  if (userIndex === -1) return { success: false }

  const bookIndex = users[userIndex].library.findIndex(b => b.id === bookId)
  if (bookIndex === -1) return { success: false }

  // Filtrer pour enlever l'annotation avec cet ID
  if (users[userIndex].library[bookIndex].annotations) {
    users[userIndex].library[bookIndex].annotations = 
      users[userIndex].library[bookIndex].annotations.filter(a => a.id !== annotationId)
  }
  
  saveUsers(users)
  setCurrentUser(users[userIndex])

  return { success: true }
}

// Récupérer toutes les annotations d'un livre
export const getAnnotations = (bookId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return []

  const book = currentUser.library.find(b => b.id === bookId)
  return book?.annotations || []
}

// ===================== BOOKMARKS =====================

// Ajouter un bookmark
export const addBookmark = (bookId, page, label) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false }

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  if (userIndex === -1) return { success: false }

  const bookIndex = users[userIndex].library.findIndex(b => b.id === bookId)
  if (bookIndex === -1) return { success: false }

  // Créer le tableau bookmarks s'il n'existe pas
  if (!users[userIndex].library[bookIndex].bookmarks) {
    users[userIndex].library[bookIndex].bookmarks = []
  }

  const newBookmark = {
    id: 'bookmark_' + Date.now(),
    page: page,
    label: label || `Page ${page}`,  // Label par défaut
    createdAt: new Date().toISOString()
  }

  users[userIndex].library[bookIndex].bookmarks.push(newBookmark)
  
  saveUsers(users)
  setCurrentUser(users[userIndex])

  console.log(`Bookmark ajouté à la page ${page}`)
  return { success: true, bookmark: newBookmark }
}

// Supprimer un bookmark
export const deleteBookmark = (bookId, bookmarkId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false }

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  if (userIndex === -1) return { success: false }

  const bookIndex = users[userIndex].library.findIndex(b => b.id === bookId)
  if (bookIndex === -1) return { success: false }

  if (users[userIndex].library[bookIndex].bookmarks) {
    users[userIndex].library[bookIndex].bookmarks = 
      users[userIndex].library[bookIndex].bookmarks.filter(b => b.id !== bookmarkId)
  }
  
  saveUsers(users)
  setCurrentUser(users[userIndex])

  return { success: true }
}

// Récupérer tous les bookmarks d'un livre
export const getBookmarks = (bookId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return []

  const book = currentUser.library.find(b => b.id === bookId)
  return book?.bookmarks || []
}

// ===================== HISTORIQUE DE LECTURE =====================

// Ajouter une session de lecture à l'historique
export const addReadingSession = (bookId, duration) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return { success: false }

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  if (userIndex === -1) return { success: false }

  const bookIndex = users[userIndex].library.findIndex(b => b.id === bookId)
  if (bookIndex === -1) return { success: false }

  // Créer le tableau readingHistory s'il n'existe pas
  if (!users[userIndex].library[bookIndex].readingHistory) {
    users[userIndex].library[bookIndex].readingHistory = []
  }

  const session = {
    id: 'session_' + Date.now(),
    date: new Date().toISOString(),
    duration: duration,  // En secondes
    createdAt: new Date().toISOString()
  }

  users[userIndex].library[bookIndex].readingHistory.push(session)
  
  saveUsers(users)
  setCurrentUser(users[userIndex])

  return { success: true, session }
}

// Récupérer l'historique de lecture d'un livre
export const getReadingHistory = (bookId) => {
  const currentUser = getCurrentUser()
  if (!currentUser) return []

  const book = currentUser.library.find(b => b.id === bookId)
  return book?.readingHistory || []
}

// Calculer le temps total de lecture d'un livre
export const getTotalReadingTime = (bookId) => {
  const history = getReadingHistory(bookId)
  // Additionner toutes les durées
  return history.reduce((total, session) => total + session.duration, 0)
}

// Récupérer l'historique global de tous les livres
export const getAllReadingHistory = () => {
  const currentUser = getCurrentUser()
  if (!currentUser) return []

  const allHistory = []
  
  // Parcourir chaque livre
  currentUser.library.forEach(book => {
    if (book.readingHistory && book.readingHistory.length > 0) {
      // Ajouter les infos du livre à chaque session
      book.readingHistory.forEach(session => {
        allHistory.push({
          ...session,
          bookId: book.id,
          bookTitle: book.titre,
          bookAuthor: book.auteur,
          bookCover: book.couverture,
          bookType: book.type
        })
      })
    }
  })

  // Trier par date (plus récent en premier)
  return allHistory.sort((a, b) => new Date(b.date) - new Date(a.date))
}