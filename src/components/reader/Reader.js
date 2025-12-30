import { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Music
} from 'lucide-react';
import ePub from 'epubjs';
import * as pdfjsLib from 'pdfjs-dist';
import { updateBook } from '../../utils/storage';
import { getFileFromIndexedDB } from '../../utils/indexedDB';
import '../../styles/Reader.css';

export default function Reader({ book, onClose }) {
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(book.progress || 0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Audio states
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const epubViewerRef = useRef(null);
  const epubRenditionRef = useRef(null);
  const pdfDocRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (book.type === 'epub') {
      loadEpub();
    } else if (book.type === 'pdf') {
      loadPdf();
    } else if (book.type === 'audio') {
      loadAudio();
    }

    return () => {
      // Cleanup
      if (epubRenditionRef.current) {
        epubRenditionRef.current.destroy();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [book]);

  // Sauvegarder la progression toutes les 5 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      saveProgress();
    }, 5000);

    return () => clearInterval(interval);
  }, [currentPage, currentTime]);

  const saveProgress = () => {
    if (book.type === 'audio') {
      const progress = duration > 0 ? Math.round((currentTime / duration) * 100) : 0;
      updateBook(book.id, { 
        progress: currentTime, // Sauvegarder le temps en secondes
        lastReadAt: new Date().toISOString()
      });
    } else {
      const progress = totalPages > 0 ? Math.round((currentPage / totalPages) * 100) : 0;
      updateBook(book.id, { 
        progress: currentPage,
        lastReadAt: new Date().toISOString()
      });
    }
  };

  // ===== EPUB =====
  const loadEpub = async () => {
    try {
      // Récupérer le fichier depuis IndexedDB
      const fileData = await getFileFromIndexedDB(book.id);
      
      if (!fileData || !fileData.file) {
        throw new Error('Fichier introuvable');
      }

      const arrayBuffer = await fileData.file.arrayBuffer();
      const bookInstance = ePub(arrayBuffer);
      const rendition = bookInstance.renderTo(epubViewerRef.current, {
        width: '100%',
        height: '100%',
        spread: 'none'
      });

      await rendition.display();
      epubRenditionRef.current = rendition;

      // Navigation
      rendition.on('relocated', (location) => {
        const percent = bookInstance.locations.percentageFromCfi(location.start.cfi);
        setCurrentPage(Math.round(percent * 100));
      });

      setIsLoading(false);
    } catch (error) {
      console.error('Erreur chargement ePub:', error);
      setIsLoading(false);
    }
  };

  const epubNext = () => {
    if (epubRenditionRef.current) {
      epubRenditionRef.current.next();
    }
  };

  const epubPrev = () => {
    if (epubRenditionRef.current) {
      epubRenditionRef.current.prev();
    }
  };

  // ===== PDF =====
  const loadPdf = async () => {
    try {
      // Récupérer le fichier depuis IndexedDB
      const fileData = await getFileFromIndexedDB(book.id);
      
      if (!fileData || !fileData.file) {
        console.error('PDF manquant pour le livre:', book.id)
        setIsLoading(false)
        return
      }


      const arrayBuffer = await fileData.file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      
      pdfDocRef.current = pdf;
      setTotalPages(pdf.numPages);
      
      const startPage = book.progress || 1;
      await renderPdfPage(startPage);
      setCurrentPage(startPage);
      setIsLoading(false);
    } catch (error) {
      console.error('Erreur chargement PDF:', error);
      setIsLoading(false);
    }
  };

  const renderPdfPage = async (pageNum) => {
    if (!pdfDocRef.current) return;

    const page = await pdfDocRef.current.getPage(pageNum);
    const scale = 1.5;
    const viewport = page.getViewport({ scale });

    const canvas = document.getElementById('pdf-canvas');
    if (!canvas) return;

    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({
      canvasContext: context,
      viewport: viewport
    }).promise;
  };

  const pdfNext = () => {
    if (currentPage < totalPages) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      renderPdfPage(nextPage);
    }
  };

  const pdfPrev = () => {
    if (currentPage > 1) {
      const prevPage = currentPage - 1;
      setCurrentPage(prevPage);
      renderPdfPage(prevPage);
    }
  };

  // ===== AUDIO =====
  const loadAudio = async () => {
    try {
      // Récupérer le fichier depuis IndexedDB
      const fileData = await getFileFromIndexedDB(book.id);
      
      if (!fileData || !fileData.file) {
        throw new Error('Fichier introuvable');
      }

      const url = URL.createObjectURL(fileData.file);
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration);
        // Restaurer la position si elle existe
        if (book.progress) {
          audio.currentTime = book.progress;
        }
        setIsLoading(false);
      });

      audio.addEventListener('timeupdate', () => {
        setCurrentTime(audio.currentTime);
      });

      audio.addEventListener('ended', () => {
        setIsPlaying(false);
      });
    } catch (error) {
      console.error('Erreur chargement audio:', error);
      setIsLoading(false);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const skip = (seconds) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime += seconds;
  };

  const handleProgressClick = (e) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = percent * duration;
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleClose = () => {
    saveProgress();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    onClose();
  };

  return (
    <div className="reader-container">
      {/* Header */}
      <div className="reader-header">
        <button className="reader-back" onClick={handleClose}>
          <ArrowLeft size={20} />
          Retour
        </button>

        <div className="reader-title-info">
          <h1 className="reader-book-title">{book.titre}</h1>
          <p className="reader-book-author">{book.auteur}</p>
        </div>

        <div className="reader-progress-text">
          {book.type === 'audio' 
            ? `${formatTime(currentTime)} / ${formatTime(duration)}`
            : totalPages > 0 
              ? `${currentPage} / ${totalPages}`
              : `${currentPage}%`
          }
        </div>
      </div>

      {/* Contenu */}
      <div className="reader-content">
        {isLoading && (
          <div style={{ color: 'white', textAlign: 'center' }}>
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

        {/* ePub Reader */}
        {book.type === 'epub' && !isLoading && (
          <>
            <div className="epub-reader">
              <div id="epub-viewer" ref={epubViewerRef}></div>
            </div>
            <div className="reader-nav reader-nav-left">
              <button className="reader-nav-btn" onClick={epubPrev}>
                <ChevronLeft size={24} />
              </button>
            </div>
            <div className="reader-nav reader-nav-right">
              <button className="reader-nav-btn" onClick={epubNext}>
                <ChevronRight size={24} />
              </button>
            </div>
          </>
        )}

        {/* PDF Reader */}
        {book.type === 'pdf' && !isLoading && (
          <>
            <div className="pdf-reader">
              <canvas id="pdf-canvas" className="pdf-page-canvas"></canvas>
            </div>
            <div className="reader-nav reader-nav-left">
              <button 
                className="reader-nav-btn" 
                onClick={pdfPrev}
                disabled={currentPage <= 1}
              >
                <ChevronLeft size={24} />
              </button>
            </div>
            <div className="reader-nav reader-nav-right">
              <button 
                className="reader-nav-btn" 
                onClick={pdfNext}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </>
        )}

        {/* Audio Player */}
        {book.type === 'audio' && !isLoading && (
          <div className="audio-player">
            <div className="audio-cover">
              {book.couverture ? (
                <img src={book.couverture} alt={book.titre} />
              ) : (
                <div className="audio-cover-placeholder">
                  <Music size={80} style={{ color: 'seashell' }} />
                </div>
              )}
            </div>

            <div className="audio-info">
              <h2 className="audio-title">{book.titre}</h2>
              <p className="audio-artist">{book.auteur}</p>
            </div>

            <div className="audio-controls">
              <div className="audio-progress">
                <div 
                  className="audio-progress-bar"
                  onClick={handleProgressClick}
                >
                  <div 
                    className="audio-progress-fill"
                    style={{ width: `${(currentTime / duration) * 100}%` }}
                  ></div>
                </div>
                <div className="audio-time">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              <div className="audio-buttons">
                <button className="audio-btn" onClick={() => skip(-15)}>
                  <SkipBack size={24} />
                </button>

                <button className="audio-btn audio-btn-play" onClick={togglePlay}>
                  {isPlaying ? <Pause size={32} /> : <Play size={32} />}
                </button>

                <button className="audio-btn" onClick={() => skip(15)}>
                  <SkipForward size={24} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}