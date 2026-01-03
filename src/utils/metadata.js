import ePub from 'epubjs' // Lire les fichiers epub dans le navigateur
import { parseBlob } from 'music-metadata-browser' // Analyse les fichiers audios
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf' // Lire les pdf côté client
import pdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.entry' // Worker PDF importé, nécessaire pour que le parsing PDF ne bloque pas le navigateur

// Configurer le worker PDF
// GlobalWorkerOptions : C’est un objet fourni par PDF.js. Il sert à configurer le comportement global de PDF.js, comme le worker.
// workerSrc : C’est la propriété qui dit à PDF.js où se trouve le worker. PDF.js a besoin de savoir quel script JS il doit exécuter dans le worker.
// pdfWorker : C’est le fichier JS du worker PDF.js, prêt à être exécuté dans un thread séparé.
GlobalWorkerOptions.workerSrc = pdfWorker

// Lire un PDF (seulement le nbr de pages)
export function lirePdf(fichier) {
    return fichier.arrayBuffer() // Convertit en ArrayBuffer, format binaire nécessaire pour PDF.js
    .then(buffer => getDocument({ data: buffer }).promise) // Charge le PDF en mémoire via PDF.js
    .then(pdf => {
        console.log(`PDF chargé: ${fichier.name}, ${pdf.numPages} pages`)
        return { nombreDePages: pdf.numPages }
    })
    .catch(err => {
        console.error('Erreur PDF:', err)
        return null
    })
}

// Lire un EPUB (seulement le nbr de pages)
export function lireEpub(fichier) {
    return fichier.arrayBuffer()
    .then(buffer => {
        const livre = ePub(buffer) // On crée un objet livre où il y a les métadonnées, la structure du livre, les chapitres, et des méthodes pour accéder à la couverture ou au texte
        return livre.ready.then(() => {
            // EPUB.js calcule les "locations" du livre (pages internes)
            const nombreDePages = livre.locations ? livre.locations.length : null
            console.log(`EPUB chargé: ${fichier.name}, pages: ${nombreDePages}`)
            return { nombreDePages: nombreDePages }
        })
    })
    .catch(err => {
        console.error('Erreur EPUB:', err)
        return null
    })
}

// Lire un audio (seulement durée)
export function lireAudio(fichier) {
    return parseBlob(fichier) // Parse le fichier audio pour récupérer les métadonnées
        .then(metadata => {
            // On ne garde que la durée (en secondes)
            const duree = metadata.format.duration ? Math.round(metadata.format.duration) : null
            console.log(`Audio chargé: ${fichier.name}, durée: ${duree}s`)
            return { duree }
        })
    .catch(err => {
        console.error('Erreur audio:', err)
        // Si erreur, on retourne juste des valeurs par défaut
        return { titre: fichier.name, artiste: 'Artiste inconnu',  couverture: null }
    })
}

// Convertir en Base64
export function convertirEnBase64(fichier) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader() // FileReader est une API JS pour lire des fichiers locaux
        reader.onload = () => {
            console.log(`Fichier converti en Base64: ${fichier.name}`)
            resolve(reader.result)
        }
        reader.onerror = (err) => {
            console.error('Erreur conversion Base64:', err)
            reject(err)
        }
        reader.readAsDataURL(fichier) // Lit le fichier et retourne un Data URL
    })
}

// Détecter le type du fichier
export function detecterType(fichier) {
    const ext = fichier.name.split('.').pop().toLowerCase()
    if (ext === 'epub') return 'epub'
    if (ext === 'pdf') return 'pdf'
    if (['mp3','m4a','m4b','wav','ogg'].includes(ext)) return 'audio'
    return 'inconnu'
}

// Appel Google Books API pour récupérer les métadonnées d’un livre
export function fetchOpenLibraryMetadata(titre, auteur) {
    if (!titre || !auteur) {
        console.warn('Titre ou auteur manquant pour Google Books')
        return Promise.reject('Titre et auteur requis')
    }

    const query = `https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(titre)}+inauthor:${encodeURIComponent(auteur)}&maxResults=1`

    return fetch(query)
    .then(res => res.json()) // Convertit la réponse en JSON
    .then(data => {
        if (data.items && data.items.length > 0) {
            const livre = data.items[0].volumeInfo
            console.log(`Google Books: trouvé ${livre.title} de ${livre.authors?.join(', ')}`)
            // On ne garde que les métadonnées utiles
            return {
                titre: livre.title || titre,
                auteur: livre.authors ? livre.authors.join(", ") : auteur,
                editeur: livre.publisher || "Inconnu",
                description: livre.description || "",
                nombreDePages: livre.pageCount || null,
                couverture: livre.imageLinks ? livre.imageLinks.thumbnail : null
            }
        } else {
            console.warn('Aucun résultat Google Books pour', titre, auteur)
            return null
        }
    })
        
    .catch(err => {
        console.error("Erreur Google Books :", err)
        return null
    })
}