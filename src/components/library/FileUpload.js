import { useState } from "react"
import { Check, Save, Upload } from 'lucide-react'
import { detecterType, lirePdf, lireAudio, fetchOpenLibraryMetadata } from "../../utils/metadata"
import '../../styles/FileUpload.css'
import { addBookToLibrary } from "../../utils/storage"
import { saveFileToIndexedDB, fileToBlob } from '../../utils/indexedDB'
import { getCurrentUser } from '../../utils/storage'
import { showToast } from '../ui/ToastContainer'

export default function FileUpload({ onBookAdded, onAudioBookAdded }) {
    // États principaux
    const [infosFichier, setInfosFichier] = useState(null)
    const [erreur, setErreur] = useState(null)
    const [chargement, setChargement] = useState(false)
    const [titreUtilisateur, setTitreUtilisateur] = useState("") // Titre saisi par l'utilisateur
    const [auteurUtilisateur, setAuteurUtilisateur] = useState("") // Auteur saisi par l'utilisateur
    const [recherche, setRecherche] = useState(false) // Indique si on fait une recherche OpenLibrary
    const [sauvegarde, setSauvegarde] = useState(false) // Livre en cours de sauvegarde
    const [bookSaved, setBookSaved] = useState(false) // Livre déjà sauvegardé

    // Lecture du fichier (PDF ou audio)
    function handleFiles(files) {
        setErreur(null)
        setChargement(true)

        const fichier = files[0]
        const type = detecterType(fichier)

        if (type !== "pdf" && type !== "audio") {
            setErreur("Type de fichier non supporté ! (PDF, MP3, M4A uniquement)")
            setChargement(false)
            return
        }

        // Choix de la fonction de lecture selon le type
        let lectureFichier
        if (type === "pdf") lectureFichier = lirePdf(fichier)
        if (type === "audio") lectureFichier = lireAudio(fichier)

        // Lecture asynchrone du fichier
        lectureFichier
            .then(infos => ({
                ...infos,
                type,
                nomFichier: fichier.name
                // On ne stocke pas le base64 ici pour économiser de la mémoire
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

    // Gestion Drag & Drop + input
    function handleDragOver(e) {
        e.preventDefault() // Empêche le comportement par défaut (ouvrir le fichier)
    }

    function handleDrop(e) {
        handleDragOver(e)
        handleFiles(e.dataTransfer.files) // Déclenche la lecture des fichiers déposés
    }

    function handleChange(e) {
        handleFiles(e.target.files)
    }

    // Recherche des métadonnées via API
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
                console.log("Données extraites par l'API :", meta)
                if (meta) {
                    setInfosFichier(prev => ({ ...prev, ...meta }))
                    showToast('success', 'Infos trouvées', 'Les métadonnées ont été ajoutées au livre')
                } else {
                    setErreur("Aucune donnée trouvée sur Open Library pour ce livre.")
                    showToast('info', 'Aucune info', 'Aucune métadonnée trouvée')
                }
            })
            .catch(err => {
                console.error("Erreur API OpenLibrary :", err)
                setErreur("Erreur lors de la recherche.")
                showToast('error', 'Erreur', 'Impossible de récupérer les métadonnées')
            })
            .finally(() => setRecherche(false))
    }

    // Sauvegarde du livre dans la bibliothèque
    async function handleSaveToLibrary() {
        if (!infosFichier.titre || !infosFichier.auteur) {
            setErreur("Veuillez chercher les métadonnées avant de sauvegarder.")
            showToast('error', 'Erreur', 'Titre et auteur requis')
            return
        }

        setSauvegarde(true)
        setErreur(null)

        try {
            // On ne stocke que les métadonnées dans localStorage
            const bookData = { ...infosFichier, fileData: undefined }
            const result = addBookToLibrary(bookData)

            if (!result.success) throw new Error(result.error || "Erreur lors de l'ajout à la bibliothèque")

            // Récupération du fichier original
            const currentUser = getCurrentUser()
            const fileInput = document.getElementById('fileInput')
            const originalFile = fileInput.files[0]

            if (originalFile) {
                const fileBlob = await fileToBlob(originalFile) // Conversion en Blob
                await saveFileToIndexedDB(result.bookId, currentUser.id, fileBlob, {
                    type: infosFichier.type,
                    filename: infosFichier.nomFichier
                })
                console.log(`Fichier sauvegardé dans IndexedDB pour user ${currentUser.id}, book ${result.bookId}`)
            }

            setBookSaved(true)
            showToast('success', 'Livre ajouté !', `"${infosFichier.titre}" a été ajouté à ta bibliothèque`)

            // Après avoir sauvegardé le livre
            if (infosFichier.type === 'pdf' && onBookAdded) {
                setTimeout(onBookAdded, 1500)
            } else if (infosFichier.type === 'audio' && onAudioBookAdded) {
                setTimeout(onAudioBookAdded, 1500)
            }

        } catch (error) {
            console.error('Erreur sauvegarde :', error)
            setErreur(error.message || "Impossible de sauvegarder le livre")
            showToast('error', 'Erreur', error.message || "Impossible de sauvegarder le livre")
        } finally {
            setSauvegarde(false)
        }
    }

    // Rendu du composant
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
                    <p>PDF, MP3, M4A (Max 100MB)</p>
                </div>

                <input
                    id="fileInput"
                    type="file"
                    className="file-input-hidden"
                    accept=".pdf,.mp3,.m4a,.m4b"
                    onChange={handleChange}
                />

                {erreur && <p className="error-message">{erreur}</p>}
            </div>

            <div className="file-upload-right">
                {infosFichier && (
                    <div className="file-info">
                        <h3>Fichier chargé : {infosFichier.nomFichier}</h3>
                        <p><strong>Type :</strong> {infosFichier.type}</p>
                        <p><strong>Pages / Durée :</strong> {infosFichier.nombreDePages || infosFichier.duree || "N/A"}</p>

                        {/* Recherche de métadonnées */}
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
                            <button onClick={handleFetchMetadata} disabled={recherche}>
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
                                {infosFichier.editeur && <p><strong>Éditeur :</strong> {infosFichier.editeur}</p>}
                                {infosFichier.description && <p><strong>Description :</strong> {infosFichier.description}</p>}

                                {/* Bouton de sauvegarde */}
                                <button
                                    onClick={handleSaveToLibrary}
                                    disabled={sauvegarde || bookSaved}
                                >
                                    {bookSaved ? (
                                        <>
                                            <Check size={20} /> Sauvegardé !
                                        </>
                                    ) : (
                                        <>
                                            <Save size={20} /> {sauvegarde ? "Sauvegarde..." : "Sauvegarder dans ma bibliothèque"}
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