// Configuration de la base de données
const DB_NAME = 'CruShelfDB'
const DB_VERSION = 1
// Nom du "tiroir" où on stocke les livres
const STORE_NAME = 'books'

// Ouvrir / Créer la base de données
const openDB = () => {
  // On retourne une Promise car IndexedDB est asynchrone
  return new Promise((resolve, reject) => {

    // Demande au navigateur d’ouvrir la base
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    // Création du tiroir si nécessaire
    request.onupgradeneeded = (event) => {
      const db = event.target.result

      // Si le tiroir "books" n'existe pas encore
      if (!db.objectStoreNames.contains(STORE_NAME)) {

        // Création du tiroir
        // keyPath: 'id' => chaque livre aura un id unique
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })

        // Création de l'index pour retrouver les livres par utilisateur
        store.createIndex('userId', 'userId', { unique: false })
        console.log('IndexedDB initialisée avec store "books"')
      }
    }

    // Si tout s'est bien passé, on retourne la base
    request.onsuccess = () => {
      console.log('IndexedDB ouverte avec succès')
      resolve(request.result) // renvoie l’objet db
    }


    // En cas d’erreur, on rejette la promesse
    request.onerror = () => {
      console.error('Erreur ouverture IndexedDB:', request.error)
      reject(request.error)
    }
  })
}


// Sauvegarder un fichier
export const saveFileToIndexedDB = async (
  bookId,
  userId,
  fileBlob,
  metadata
) => {
  try {
    // Ouvrir la base
    const db = await openDB()

    // Démarrer une transaction en écriture
    const tx = db.transaction([STORE_NAME], 'readwrite')

    // Accéder au tiroir "books"
    const store = tx.objectStore(STORE_NAME)

    // Données à sauvegarder
    const data = {
      id: bookId,          // Identifiant unique du livre
      userId,              // Propriétaire du livre
      file: fileBlob,      // Le fichier (PDF, EPUB, etc.)
      metadata,            // Titre, auteur, etc.
      savedAt: new Date().toISOString() // Date de sauvegarde
    }

    // Ajouter le livre dans la base
    store.put(data)

    // Attendre que la transaction soit terminée
    await new Promise((resolve, reject) => {
      tx.oncomplete = () => {
        console.log(`Livre ${bookId} sauvegardé pour user ${userId}`)
        resolve(true)
      }
      tx.onerror = () => {
        console.error('Erreur transaction saveFile:', tx.error)
        reject(tx.error)
      }
    })
    return true
  } catch (error) {
    console.error('Erreur saveFileToIndexedDB:', error)
    return false
  }
}


// Récuperer un fichier par ID 
export const getFileFromIndexedDB = async (bookId) => {
  try {
    // Ouvrir la base
    const db = await openDB()

    // Transaction en lecture seule
    const tx = db.transaction([STORE_NAME], 'readonly')

    // Accéder au tiroir
    const store = tx.objectStore(STORE_NAME)

    // Demander le livre par son id
    const request = store.get(bookId)

    // Transformer IndexedDB en Promise
    return await new Promise((resolve, reject) => {
      request.onsuccess = () => {
        console.log(`Livre ${bookId} récupéré`)
        resolve(request.result)
      }
      request.onerror = () => {
        console.error('Erreur lecture getFile:', request.error)
        reject(request.error)
      }
    })
  } catch (error) {
    console.error('Erreur lecture IndexedDB:', error)
    return null
  }
}


// Récuperer tous les livres d'un utilisateur
export const getAllUserFiles = async (userId) => {
  try {
    // Ouvrir la base
    const db = await openDB()

    // Transaction en lecture seule
    const tx = db.transaction([STORE_NAME], 'readonly')

    // Accéder au tiroir
    const store = tx.objectStore(STORE_NAME)

    // Accéder à l’index userId
    const index = store.index('userId')

    // Récupérer tous les où userId correspond
    const request = index.getAll(userId)

    return await new Promise((resolve, reject) => {
      request.onsuccess = () => {
        console.log(`Tous les livres récupérés pour user ${userId}`)
        resolve(request.result)
      }
      request.onerror = () => {
        console.error('Erreur lecture getAllUserFiles:', request.error)
        reject(request.error)
      }
    })
  } catch (error) {
    console.error('Erreur lecture IndexedDB:', error)
    return []
  }
}

// Supprimer un livre
export const deleteFileFromIndexedDB = async (bookId) => {
  try {
    // Ouvrir la base
    const db = await openDB()

    // Transaction en écriture
    const tx = db.transaction([STORE_NAME], 'readwrite')

    // Accéder au tiroir
    const store = tx.objectStore(STORE_NAME)

    // Supprimer le livre par son id
    store.delete(bookId)

    // Attendre la fin de la transaction
    await new Promise((resolve, reject) => {
      tx.oncomplete = () => {
        console.log(`Livre ${bookId} supprimé`)
        resolve(true)
      }
      tx.onerror = () => {
        console.error('Erreur suppression deleteFile:', tx.error)
        reject(tx.error)
      }
    })

    return true
  } catch (error) {
    console.error('Erreur suppression IndexedDB:', error)
    return false
  }
}


// Convertir un fichier en Blob
export const fileToBlob = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader() // Outil du navigateur pour lire des fichiers

    // Lire le fichier comme données binaires
    reader.readAsArrayBuffer(file)
    
    // Quand la lecture est terminée
    reader.onload = () => {
      // Transformer le fichier en Blob stockable
      resolve(new Blob([reader.result], { type: file.type }))
    }

    // En cas d’erreur
    reader.onerror = (error) => {
      console.error('Erreur conversion fileToBlob:', error)
      reject(error)
    }

  })
}