// Configuration de la base de données
const DB_NAME = 'CruShelfDB';
const DB_VERSION = 1;
const STORE_NAME = 'books';

// Ouvrir/créer la base de données
const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Créer le store pour les livres s'il n'existe pas
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        objectStore.createIndex('userId', 'userId', { unique: false });
      }
    };
  });
};

// Sauvegarder un fichier
export const saveFileToIndexedDB = async (bookId, userId, fileBlob, metadata) => {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    const data = {
      id: bookId,
      userId: userId,
      file: fileBlob,
      metadata: metadata,
      savedAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const request = store.put(data);
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Erreur sauvegarde IndexedDB:', error);
    return false;
  }
};

// Récupérer un fichier
export const getFileFromIndexedDB = async (bookId) => {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.get(bookId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Erreur lecture IndexedDB:', error);
    return null;
  }
};

// Récupérer tous les fichiers d'un utilisateur
export const getAllUserFiles = async (userId) => {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('userId');

    return new Promise((resolve, reject) => {
      const request = index.getAll(userId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Erreur lecture IndexedDB:', error);
    return [];
  }
};

// Supprimer un fichier
export const deleteFileFromIndexedDB = async (bookId) => {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.delete(bookId);
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Erreur suppression IndexedDB:', error);
    return false;
  }
};

// Convertir un File en Blob pour stockage
export const fileToBlob = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Blob([reader.result], { type: file.type }));
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
};