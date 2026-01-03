import { useState } from "react"
import { Check, Save, Upload } from 'lucide-react'
import { detecterType, lireEpub, lirePdf, lireAudio, fetchOpenLibraryMetadata } from "../../utils/metadata"
import '../../styles/FileUpload.css'
import { addBookToLibrary } from "../../utils/storage"
import { saveFileToIndexedDB, fileToBlob } from '../../utils/indexedDB'
import { getCurrentUser } from '../../utils/storage'
import { showToast } from '../ui/ToastContainer'

export default function FileUpload({ onBookAdded }) {
    const [infosFichier, setInfosFichier] = useState(null)
    const [erreur, setErreur] = useState(null)
    const [chargement, setChargement] = useState(false)
    const [titreUtilisateur, setTitreUtilisateur] = useState("")
    const [auteurUtilisateur, setAuteurUtilisateur] = useState("")
    const [recherche, setRecherche] = useState(false)
    const [sauvegarde, setSauvegarde] = useState(false)
    const [bookSaved, setBookSaved] = useState(false)

    // Lire le fichier
    function handleFiles(files) {
    setErreur(null)
    setChargement(true)
    
    const fichier = files[0]
    const type = detecterType(fichier)

    if (type === "inconnu") {
        setErreur("Type de fichier non supporté ! (ePub, PDF, MP3, M4A uniquement)")
        setChargement(false)
        return
    }

    let lectureFichier
    if (type === "epub") lectureFichier = lireEpub(fichier)
    if (type === "pdf") lectureFichier = lirePdf(fichier)
    if (type === "audio") lectureFichier = lireAudio(fichier)

    lectureFichier
        .then(infos => ({
            ...infos, 
            type,
            nomFichier: fichier.name
            // On ne stocke PAS le base64 ici
        }))
        .then(resultat => {
            console.log("Fichier lu avec succès :", resultat)
            setInfosFichier(resultat)
            setChargement(false)
        })
        .catch(err => {
            console.error("Erreur lecture fichier :", err)
            setErreur("Erreur lors de la lecture du fichier !")
            setChargement(false)
        })
}

    // Drop and drag + input
    function handleDrop(e) {
        e.preventDefault()
        handleFiles(e.dataTransfer.files)
    }

    // Empêche le comportement par défaut (ouvrir le fichier)
    function handleDragOver(e) {
        e.preventDefault()
    }

    // Quand le user choisit un fichier via l'input
    function handleChange(e) {
        handleFiles(e.target.files)
    }

    // Rechercher les métadonnées via API
    function handleFetchMetadata() {
        if (!titreUtilisateur || !auteurUtilisateur) {
            setErreur("Veuillez saisir le titre et l'auteur.")
            showToast('error', 'Erreur', 'Titre et auteur requis')
            return
        }
        
        setRecherche(true)
        setErreur(null)

        fetchOpenLibraryMetadata(titreUtilisateur, auteurUtilisateur)
            .then(meta => {
                console.log('Données extraites par l\'API :', meta)
                if (meta) {
                    setInfosFichier(prev => ({ ...prev, ...meta }))
                    setRecherche(false)
                    showToast('success', 'Infos trouvées', 'Les métadonnées ont été ajoutées au livre')
                } else {
                    setErreur("Aucune donnée trouvée sur Open Library pour ce livre.")
                    setRecherche(false)
                    showToast('info', 'Aucune info', 'Aucune métadonnée trouvée')                
                }
            })
            .catch(err => {
                console.error("Erreur API OpenLibrary :", err)
                setErreur("Erreur lors de la recherche.")
                setRecherche(false)
                showToast('error', 'Erreur', 'Impossible de récupérer les métadonnées')
            })
    }

    async function handleSaveToLibrary() {
        if (!infosFichier.titre || !infosFichier.auteur) {
            setErreur("Veuillez chercher les métadonnées avant de sauvegarder.")
            showToast('error', 'Erreur', 'Titre et auteur requis')
            return
        }

        setSauvegarde(true)
        setErreur(null)

        try {
            // Ajouter le livre (métadonnées uniquement)
            const bookData = {
                ...infosFichier,
                fileData: undefined // On ne stocke PAS le fichier dans localStorage
            }
            
            const result = addBookToLibrary(bookData)

            if (result.success) {
                // Sauvegarder le fichier dans IndexedDB
                const currentUser = getCurrentUser()
                
                // Récupérer le fichier original depuis l'input
                const fileInput = document.getElementById('fileInput')
                const originalFile = fileInput.files[0]
                
                if (originalFile) {
                    let fileBlob
                    try {
                        fileBlob = await fileToBlob(originalFile)
                    } catch (err) {
                        console.error("Erreur conversion Blob :", err)
                        setErreur("Impossible de lire le fichier pour l'enregistrement.")
                        setSauvegarde(false)
                        showToast('error', 'Erreur', 'Fichier illisible')
                        return
                    }

                    await saveFileToIndexedDB(result.bookId, currentUser.id, fileBlob, {
                        type: infosFichier.type,
                        filename: infosFichier.nomFichier
                    })

                    console.log(`Fichier sauvegardé dans IndexedDB pour user ${currentUser.id}, book ${result.bookId}`)
                }
            
            setBookSaved(true)
            setSauvegarde(false)
            
            showToast('success', 'Livre ajouté !', `"${infosFichier.titre}" a été ajouté à ta bibliothèque`)
            
            if (onBookAdded) {
                setTimeout(() => {
                    onBookAdded()
                }, 1500)
            }

        } else {
            setErreur(result.error || "Erreur lors de la sauvegarde")
            setSauvegarde(false)
            showToast('error', 'Erreur', result.error || 'Impossible d\'ajouter le livre')
        }
        
    } catch (error) {
        console.error('Erreur:', error)
        setErreur("Erreur lors de la sauvegarde du fichier")
        setSauvegarde(false)
        showToast('error', 'Erreur', 'Impossible de sauvegarder le fichier')
    }
}

    return (
        <div className="file-upload-container">
            <div className="file-upload-left">
                <div
                    className="drop-zone"
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onClick={() => document.getElementById("fileInput").click()}
                >
                    <Upload size={48} />
                    <p className="drop-zone-text">
                        {chargement 
                            ? "Lecture du fichier..." 
                            : "Glisser & déposer un fichier ici, ou cliquer pour choisir"}
                    </p>
                    <p>ePub, PDF, MP3, M4A (Max 100MB)</p>
                </div>

                <input
                    id="fileInput"
                    type="file"
                    className="file-input-hidden"
                    accept=".epub,.pdf,.mp3,.m4a,.m4b"
                    onChange={handleChange}
                />

                {erreur && <p className="error-message">{erreur}</p>}
            </div>

            {/* Infos */}
            <div className="file-upload-right">
                {infosFichier && (
                    <div className="file-info">
                        <h3>Fichier chargé : {infosFichier.nomFichier}</h3>
                        <p><strong>Type :</strong> {infosFichier.type}</p>
                        <p><strong>Pages / Durée :</strong> {infosFichier.nombreDePages || infosFichier.duree || "N/A"}</p>

                        {/* Formulaire de recherche */}
                        <div>
                            <h4>Rechercher les métadonnées</h4>
                            <input
                                type="text"
                                placeholder="Titre du livre"
                                value={titreUtilisateur}
                                onChange={e => setTitreUtilisateur(e.target.value)}
                            />
                            <input
                                type="text"
                                placeholder="Auteur"
                                value={auteurUtilisateur}
                                onChange={e => setAuteurUtilisateur(e.target.value)}
                            />
                            <button 
                                onClick={handleFetchMetadata}
                                disabled={recherche}
                            >
                                {recherche ? "Recherche..." : "Chercher les infos"}
                            </button>
                        </div>

                        {/* Affichage métadonnées */}
                        {infosFichier.titre && (
                            <div>
                                <h4>Métadonnées</h4>
                                {infosFichier.couverture && (
                                    <img 
                                        src={infosFichier.couverture} 
                                        alt="Couverture" 
                                        className="file-cover"
                                    />
                                )}
                                <p><strong>Titre :</strong> {infosFichier.titre}</p>
                                <p><strong>Auteur :</strong> {infosFichier.auteur}</p>
                                
                                {infosFichier.editeur && (
                                    <p><strong>Éditeur :</strong> {infosFichier.editeur}</p>
                                )}
                                
                                {infosFichier.description && (
                                    <p><strong>Description :</strong> {infosFichier.description}</p>
                                )}

                                {/* Bouton de sauvegarde */}
                            <button
                                onClick={handleSaveToLibrary}
                                disabled={sauvegarde || bookSaved}
                            >
                                {bookSaved ? (
                                    <>
                                        <Check size={20} />
                                        Sauvegardé !
                                    </>
                                ) : (
                                    <>
                                        <Save size={20} />
                                        {sauvegarde ? "Sauvegarde..." : "Sauvegarder dans ma bibliothèque"}
                                    </>
                                )}
                            </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}