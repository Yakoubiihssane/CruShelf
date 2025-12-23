import { useState } from "react"
import { Check, Save, Upload } from 'lucide-react'
import { detecterType, lireEpub, lirePdf, lireAudio, convertirEnBase64, fetchOpenLibraryMetadata } from "../../utils/metadata"
// import '../../styles/FileUpload.css'
import { addBookToLibrary } from "../../utils/storage"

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
        setBookSaved(false)
        
        const fichier = files[0]
        const type = detecterType(fichier)

        if (type === "inconnu") {
            setErreur("Type de fichier non supporté ! (ePub, PDF, MP3, M4A uniquement)");
            setChargement(false)
            return
        }

        let lectureFichier
        if (type === "epub") lectureFichier = lireEpub(fichier)
        if (type === "pdf") lectureFichier = lirePdf(fichier)
        if (type === "audio") lectureFichier = lireAudio(fichier)

        lectureFichier
            .then(infos => convertirEnBase64(fichier).then(base64 => ({ 
                ...infos, 
                base64, 
                type,
                nomFichier: fichier.name 
            })))
            .then(resultat => {
                setInfosFichier(resultat) // On stocke tout dans l'état
                setChargement(false)
            })
            .catch(err => {
                console.error(err)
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
            setErreur("Veuillez saisir le titre et l'auteur.");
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
                } else {
                    setErreur("Aucune donnée trouvée sur Open Library pour ce livre.")
                    setRecherche(false)
                }
            })
            .catch(() => {
                setErreur("Erreur lors de la recherche.")
                setRecherche(false)
            })
    }

    function handleSaveToLibrary() {
        if (!infosFichier.titre || !infosFichier.auteur) {
            setErreur("Veuillez chercher les métadonnées avant de sauvegarder.")
            return
        }

        setSauvegarde(true)
        setErreur(null)

        const bookToSave = {
            type: infosFichier.type,
            titre: infosFichier.titre,
            auteur: infosFichier.auteur,
            editeur: infosFichier.editeur,
            description: infosFichier.description,
            nombreDePages: infosFichier.nombreDePages,
            duree: infosFichier.duree,
            couverture: infosFichier.couverture,
            nomFichier: infosFichier.nomFichier
        }

        const result = addBookToLibrary(bookToSave)

        if (result.success) {
            setBookSaved(true)
            setSauvegarde(false)
            // Appeler le callback pour rafraîchir la bibliothèque
            if (onBookAdded) {
                onBookAdded()
            }
        } else {
            setErreur(result.error || "Erreur lors de la sauvegarde");
            setSauvegarde(false)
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

                                {/* Note importante */}
                                <div style={{
                                    marginTop: "15px",
                                    padding: "10px",
                                    backgroundColor: "rgba(255, 215, 0, 0.1)",
                                    border: "1px solid rgba(255, 215, 0, 0.3)",
                                    borderRadius: "5px"
                                }}>
                                    <p style={{ color: "#FFD700", fontSize: "0.9rem", margin: 0 }}>
                                        ⚠️ Note : Le fichier ne sera pas stocké. Tu devras le re-uploader pour le lire.
                                    </p>
                                </div>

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