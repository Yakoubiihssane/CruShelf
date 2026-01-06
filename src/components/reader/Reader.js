import { useState, useEffect, useRef } from 'react'
import { 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Music
} from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'
import { updateBook, getUserBooks } from '../../utils/storage'
import { getFileFromIndexedDB } from '../../utils/indexedDB'
import '../../styles/Reader.css'
import { showToast } from '../ui/ToastContainer'

// Configuration du worker PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

export default function Reader({ book, onClose }) {
  // ----------------- États -----------------
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(book.progress || 1)
  const [totalPages, setTotalPages] = useState(0)
  const [error, setError] = useState(null)

  // Audio states
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [audioLoaded, setAudioLoaded] = useState(false)

  // Refs
  const pdfDocRef = useRef(null) // Stocke le pdf chargé
  const audioRef = useRef(null) // Stocke l’objet Audio
  const lastSavedRef = useRef(0) // Permet de savoir quand la dernière sauvegarde de progression a été faite
  const isMountedRef = useRef(true) // Sert à savoir si le composant est encore monté

  // ----------------- Chargement initial -----------------
  // À chaque nouveau livre (book.id)
  useEffect(() => {
    isMountedRef.current = true
    setIsLoading(true)
    setError(null)

    const initReader = async () => {
      try {
        // Charger le PDF si c'est un PDF
        if (book.type === 'pdf') {
          await loadPdf()
          
          // Si le livre PDF a un audiobook lié, le charger en parallèle
          if (book.linkedAudioId) {
            await loadLinkedAudio(book.linkedAudioId)
          }
        }
        
        // Charger l'audio standalone
        else if (book.type === 'audio') {
          await loadAudio()
        }

        if (isMountedRef.current) {
          setIsLoading(false)
        }
      } catch (err) {
        console.error('Erreur initialisation lecteur:', err)
        if (isMountedRef.current) {
          setError(err.message || 'Erreur de chargement')
          setIsLoading(false)
        }
      }
    }

    initReader()

    // Cleanup
    return () => {
      isMountedRef.current = false
      // Si un audio est en train de jouer
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.removeEventListener('loadedmetadata', handleAudioMetadata)
        audioRef.current.removeEventListener('timeupdate', handleAudioTimeUpdate)
        audioRef.current.removeEventListener('ended', handleAudioEnded)
        // Si l’audio avait un URL temporaire créé avec URL.createObjectURL
        if (audioRef.current.src) {
          URL.revokeObjectURL(audioRef.current.src)
        }
        audioRef.current = null // On vide la référence à l’audio
      }
    }
  }, [book.id])

  // ----------------- Sauvegarde automatique -----------------
  useEffect(() => {
    const interval = setInterval(() => {
      if (isMountedRef.current) {
        saveProgress()
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [currentPage, currentTime, duration, totalPages])

  // ----------------- Statut lecture -----------------
  useEffect(() => {
    if (book.status === 'not_started') {
      updateBook(book.id, { 
        status: 'reading',
        lastReadAt: new Date().toISOString()
      })
      showToast('info', 'Bonne lecture !', `Tu commences "${book.titre}"`)
    }
  }, [])

  // ----------------- Sauvegarde Progression -----------------
  // Appeler à la fermeture du lecteur
  const saveProgress = () => {
    const now = Date.now()
    // Vérifie si 4 sec se sont écoulées depuis la dernière sauvegarde
    if (now - lastSavedRef.current < 4000) return
    lastSavedRef.current = now

    const updates = { lastReadAt: new Date().toISOString() }

    // Pour les audiobooks ou PDF avec audio lié
    if (book.type === 'audio' || (book.type === 'pdf' && book.linkedAudioId && audioLoaded)) {
      updates.progress = Math.floor(currentTime)
      const percent = duration > 0 ? (currentTime / duration) * 100 : 0
      
      if (percent >= 95 && book.status !== 'finished') {
        updates.status = 'finished'
        showToast('success', 'Livre terminé !', `Tu as fini "${book.titre}"`)
      } else if (book.status === 'not_started' && percent > 0) {
        updates.status = 'reading'
      }
    }

    // Pour les PDF (sans audio)
    if (book.type === 'pdf') {
      updates.progress = currentPage
      const percent = totalPages > 0 ? (currentPage / totalPages) * 100 : 0
      
      if (percent >= 95 && book.status !== 'finished') {
        updates.status = 'finished'
        showToast('success', 'Livre terminé !', `Tu as fini "${book.titre}"`)
      } else if (book.status === 'not_started' && currentPage > 1) {
        updates.status = 'reading'
      }
    }

    updateBook(book.id, updates)
  }

  // ----------------- PDF -----------------
  const loadPdf = async () => {
    try {
      const fileData = await getFileFromIndexedDB(book.id)
      if (!fileData?.file) {
        throw new Error('Fichier PDF introuvable')
      }

      const arrayBuffer = await fileData.file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      
      if (!isMountedRef.current) return

      pdfDocRef.current = pdf
      setTotalPages(pdf.numPages)

      const startPage = Number.isInteger(book.progress) && book.progress >= 1 ? book.progress : 1
      await renderPdfPage(startPage)
      setCurrentPage(startPage)
    } catch (err) {
      console.error('Erreur chargement PDF:', err)
      throw new Error('Impossible de charger le PDF')
    }
  }

  // Rend la page sur un <canvas>
  const renderPdfPage = async (pageNum) => {
    if (!pdfDocRef.current || !isMountedRef.current) return
    
    try {
      const page = await pdfDocRef.current.getPage(pageNum)
      // Créer le viewport (définit la taille et l’échelle d’affichage de la page)
      const scale = 1.5 // Agrandit la page
      const viewport = page.getViewport({ scale })
      const canvas = document.getElementById('pdf-canvas')
      
      if (!canvas || !isMountedRef.current) return
      
      // On ajuste sa largeur et sa hauteur pour correspondre à la page PDF
      const context = canvas.getContext('2d') // Context est l’outil de dessin pour le canvas
      canvas.height = viewport.height
      canvas.width = viewport.width
      
      // Nettoyer le canvas avant le rendu de la nouvelle page
      context.clearRect(0, 0, canvas.width, canvas.height)
      
      // La page va être rendu avec le context et les dimensions voulus 
      await page.render({ canvasContext: context, viewport }).promise
    } catch (err) {
      console.error('Erreur rendu page PDF:', err)
    }
  }

  const pdfNext = () => {
    if (currentPage < totalPages) {
      const nextPage = currentPage + 1
      setCurrentPage(nextPage)
      renderPdfPage(nextPage)
    }
  }

  const pdfPrev = () => {
    if (currentPage > 1) {
      const prevPage = currentPage - 1
      setCurrentPage(prevPage)
      renderPdfPage(prevPage)
    }
  }

  // ----------------- Audio Handlers -----------------
  // Quand l’audio charge ses métadonnées
  const handleAudioMetadata = () => {
    if (!audioRef.current || !isMountedRef.current) return
    setDuration(audioRef.current.duration)
    setAudioLoaded(true)
  }

  // À chaque changement du temps de lecture (progression)
  const handleAudioTimeUpdate = () => {
    if (!audioRef.current || !isMountedRef.current) return
    setCurrentTime(audioRef.current.currentTime)
  }

  // Quand l’audio arrive à la fin
  const handleAudioEnded = () => {
    if (!isMountedRef.current) return
    setIsPlaying(false)
  }

  // ----------------- Audio standalone -----------------
  const loadAudio = async () => {
    try {
      const fileData = await getFileFromIndexedDB(book.id)
      if (!fileData?.file) {
        throw new Error('Fichier audio introuvable')
      }

      const url = URL.createObjectURL(fileData.file)
      const audio = new Audio(url)
      audioRef.current = audio

      audio.addEventListener('loadedmetadata', handleAudioMetadata)
      audio.addEventListener('timeupdate', handleAudioTimeUpdate)
      audio.addEventListener('ended', handleAudioEnded)

      // Restaurer la position si elle existe
      if (book.progress && book.progress > 0) {
        audio.currentTime = book.progress
      }
    } catch (err) {
      console.error('Erreur chargement audio:', err)
      throw new Error('Impossible de charger l\'audio')
    }
  }

  // ----------------- Audio lié au PDF -----------------
  const loadLinkedAudio = async (audioId) => {
    try {
      const allBooks = getUserBooks()
      const audioBook = allBooks.find(b => b.id === audioId)
      
      if (!audioBook) {
        console.warn('Audiobook lié introuvable:', audioId)
        return
      }

      const fileData = await getFileFromIndexedDB(audioBook.id)
      if (!fileData?.file) {
        console.warn('Fichier audio lié introuvable')
        return
      }

      const url = URL.createObjectURL(fileData.file)
      const audio = new Audio(url)
      audioRef.current = audio

      audio.addEventListener('loadedmetadata', handleAudioMetadata)
      audio.addEventListener('timeupdate', handleAudioTimeUpdate)
      audio.addEventListener('ended', handleAudioEnded)

      // Restaurer la position de l'audiobook s'il en a une
      if (audioBook.progress && audioBook.progress > 0) {
        audio.currentTime = audioBook.progress
      }

      showToast('info', 'Audio disponible', `L'audiobook de "${book.titre}" est prêt`)
    } catch (err) {
      console.error('Erreur chargement audiobook lié:', err)
      showToast('error', 'Erreur audio', 'Impossible de charger l\'audiobook lié')
    }
  }

  // ----------------- Contrôles Audio -----------------
  // Gérer le bouton lecture/pause
  const togglePlay = () => {
    if (!audioRef.current) return
    
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play().catch(err => {
        console.error('Erreur lecture audio:', err)
        showToast('error', 'Erreur', 'Impossible de lire l\'audio')
      })
    }
    setIsPlaying(!isPlaying)
  }

  // Avancer ou reculer l’audio de quelques secondes
  const skip = (seconds) => {
    if (!audioRef.current) return
    const newTime = audioRef.current.currentTime + seconds
    audioRef.current.currentTime = Math.max(0, Math.min(newTime, duration))
  }

  // Permettre à l’utilisateur de cliquer sur la barre de progression
  const handleProgressClick = (e) => {
    if (!audioRef.current || !duration) return
    // Donne les dimensions et la position du rectangle de cet élément dans la page
    const rect = e.currentTarget.getBoundingClientRect()
    const percent = (e.clientX - rect.left) / rect.width
    // e.clientX => position X du clic dans la fenêtre
    // e.clientX - rect.left => distance depuis le début de la barre
    // On divise par rect.width => on obtient le pourcentage du clic sur la barre
    audioRef.current.currentTime = percent * duration
  }

  // Afficher le temps en mm:ss dans l’UI
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleClose = () => {
    saveProgress()
    if (audioRef.current) {
      audioRef.current.pause()
    }
    onClose()
  }

  // ----------------- RENDER -----------------
  return (
    <div className="reader-container">
      {/* Header */}
      <div className="reader-header">
        <button className="reader-back" onClick={handleClose} aria-label="Retour">
          <ArrowLeft size={20} /> Retour
        </button>

        <div className="reader-title-info">
          <h1 className="reader-book-title">{book.titre}</h1>
          <p className="reader-book-author">{book.auteur}</p>
        </div>

        <div className="reader-progress-text">
          {book.type === 'audio'
            ? `${formatTime(currentTime)} / ${formatTime(duration)}`
            : book.type === 'pdf' && audioLoaded
            ? `Page ${currentPage}/${totalPages} • ${formatTime(currentTime)}/${formatTime(duration)}`
            : `Page ${currentPage} / ${totalPages}`
          }
        </div>
      </div>

      {/* Contenu */}
      <div className="reader-content">
        {/* Loading */}
        {isLoading && (
          <div style={{ color: 'white', textAlign: 'center', padding: '2rem' }}>
            <div className="spinner" style={{
              width: '50px',
              height: '50px',
              border: '4px solid rgba(255, 255, 255, 0.2)',
              borderTop: '4px solid white',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 1rem'
            }}></div>
            <p>Chargement du fichier...</p>
          </div>
        )}

        {/* Error */}
        {error && !isLoading && (
          <div style={{ color: '#ff6b6b', textAlign: 'center', padding: '2rem' }}>
            <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>❌ Erreur</p>
            <p>{error}</p>
          </div>
        )}

        {/* PDF */}
        {book.type === 'pdf' && !isLoading && !error && (
          <>
            <div className="pdf-reader">
              <canvas id="pdf-canvas" className="pdf-page-canvas"></canvas>
            </div>
            <div className="reader-nav reader-nav-left">
              <button 
                className="reader-nav-btn" 
                onClick={pdfPrev} 
                disabled={currentPage <= 1}
                aria-label="Page précédente"
              >
                <ChevronLeft size={24} />
              </button>
            </div>
            <div className="reader-nav reader-nav-right">
              <button 
                className="reader-nav-btn" 
                onClick={pdfNext} 
                disabled={currentPage >= totalPages}
                aria-label="Page suivante"
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </>
        )}

        {/* Audio standalone */}
        {book.type === 'audio' && !isLoading && !error && (
          <div className="audio-player">
            <div className="audio-cover">
              {book.couverture 
                ? <img src={book.couverture} alt={book.titre} /> 
                : <div className="audio-cover-placeholder">
                    <Music size={80} style={{ color: 'seashell' }} />
                  </div>
              }
            </div>

            <div className="audio-info">
              <h2 className="audio-title">{book.titre}</h2>
              <p className="audio-artist">{book.auteur}</p>
            </div>

            <div className="audio-controls">
              <div className="audio-progress" onClick={handleProgressClick}>
                <div className="audio-progress-bar">
                  <div 
                    className="audio-progress-fill" 
                    style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                  ></div>
                </div>
                <div className="audio-time">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              <div className="audio-buttons">
                <button 
                  className="audio-btn" 
                  onClick={() => skip(-15)}
                  aria-label="Reculer de 15 secondes"
                >
                  <SkipBack size={24} />
                </button>
                <button 
                  className="audio-btn audio-btn-play" 
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Lecture'}
                >
                  {isPlaying ? <Pause size={32} /> : <Play size={32} />}
                </button>
                <button 
                  className="audio-btn" 
                  onClick={() => skip(15)}
                  aria-label="Avancer de 15 secondes"
                >
                  <SkipForward size={24} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mini Audio Player flottant (pour PDF avec audio lié) */}
        {book.type === 'pdf' && audioLoaded && !isLoading && !error && (
          <div className="mini-audio-player">
            <div className="mini-audio-info">
              <Music size={20} />
              <span className="mini-audio-time">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            
            <div className="mini-audio-controls">
              <button 
                className="mini-audio-btn" 
                onClick={() => skip(-15)}
                aria-label="Reculer de 15 secondes"
              >
                <SkipBack size={18} />
              </button>
              <button 
                className="mini-audio-btn mini-audio-play" 
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Lecture'}
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <button 
                className="mini-audio-btn" 
                onClick={() => skip(15)}
                aria-label="Avancer de 15 secondes"
              >
                <SkipForward size={18} />
              </button>
            </div>

            <div className="mini-audio-progress" onClick={handleProgressClick}>
              <div 
                className="mini-audio-progress-fill" 
                style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}