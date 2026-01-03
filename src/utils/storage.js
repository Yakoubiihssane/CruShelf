// Clés pour LocalStorage
const USERS_KEY = 'all_users'
const CURRENT_USER_KEY = 'current_user'

// ===================== USERS =====================

// Récupérer tous les utilisateurs
export const getUsers = () => {
  const users = localStorage.getItem(USERS_KEY)
  return users ? JSON.parse(users) : []
}

// Sauvegarder tous les utilisateurs
export const saveUsers = (users) => {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
    console.log('Utilisateurs sauvegardés')
  } catch (error) {
    console.error('Erreur lors de la sauvegarde des utilisateurs:', error)
  }
}

// Vérifier si un username existe déjà
export const usernameExists = (username) => {
  const users = getUsers()
  return users.some(user => user.username.toLowerCase() === username.toLowerCase())
}

// Vérifier si un email existe déjà
export const emailExists = (email) => {
  const users = getUsers()
  return users.some(user => user.email.toLowerCase() === email.toLowerCase())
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

// Sauvegarder l'utilisateur connecté
export const setCurrentUser = (user) => {
  try {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
    console.log('Utilisateur courant mis à jour:', user.username)
  } catch (error) {
    console.error('Impossible de mettre à jour l’utilisateur courant:', error)
  }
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
  const currentUser = getCurrentUser();
  if (!currentUser) return { success: false };

  const users = getUsers();
  const userIndex = users.findIndex(u => u.id === currentUser.id);
  
  if (userIndex === -1) return { success: false };

  if (!users[userIndex].goals) {
    users[userIndex].goals = [];
  }

  const newGoal = {
    id: 'goal_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    ...goal,
    current: 0,
    createdAt: new Date().toISOString()
  };

  users[userIndex].goals.push(newGoal);
  
  saveUsers(users);
  setCurrentUser(users[userIndex]);

  return { success: true, goal: newGoal };
};

// Supprimer un objectif
export const deleteGoal = (goalId) => {
  const currentUser = getCurrentUser();
  if (!currentUser) return { success: false };

  const users = getUsers();
  const userIndex = users.findIndex(u => u.id === currentUser.id);
  
  if (userIndex === -1) return { success: false };

  users[userIndex].goals = users[userIndex].goals.filter(g => g.id !== goalId);
  
  saveUsers(users);
  setCurrentUser(users[userIndex]);

  return { success: true };
};

// Récupérer tous les objectifs
export const getUserGoals = () => {
  const currentUser = getCurrentUser();
  if (!currentUser) return [];

  return currentUser.goals || [];
};

// Mettre à jour la progression d'un objectif
export const updateGoalProgress = () => {
  const currentUser = getCurrentUser();
  if (!currentUser || !currentUser.goals) return;

  const users = getUsers();
  const userIndex = users.findIndex(u => u.id === currentUser.id);
  
  if (userIndex === -1) return;

  const finishedBooks = currentUser.library.filter(b => b.status === 'finished');

  users[userIndex].goals.forEach(goal => {
    if (goal.type === 'books_read') {
      // Compter les livres lus dans la période
      const now = new Date();
      const goalDate = new Date(goal.createdAt);
      
      let relevantBooks = finishedBooks;
      
      if (goal.period === 'monthly') {
        relevantBooks = finishedBooks.filter(b => {
          const bookDate = new Date(b.lastReadAt || b.addedAt);
          return bookDate.getMonth() === now.getMonth() && 
                 bookDate.getFullYear() === now.getFullYear();
        });
      } else if (goal.period === 'yearly') {
        relevantBooks = finishedBooks.filter(b => {
          const bookDate = new Date(b.lastReadAt || b.addedAt);
          return bookDate.getFullYear() === now.getFullYear();
        });
      }
      
      goal.current = relevantBooks.length;
    }
  });

  saveUsers(users);
  setCurrentUser(users[userIndex]);
};