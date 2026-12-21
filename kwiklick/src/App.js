import { useEffect, useRef } from "react";
import Main from "./Components/main";
import video from "./Asset/VideoFondKwiKlick.mp4";
import { enregistrerMedia } from "./Components/audio";
import "./App.sass";

const VOLUME_VIDEO = 1; // volume de base de la vidéo (0.4 = plus discrète que les effets)

// Événements que le navigateur accepte comme « vraie » interaction pour activer le son
const EVENTS = ["pointerdown", "keydown", "touchend"];

function App() {
  const videoRef = useRef(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    // Le slider de volume pilote aussi cette vidéo
    const retirer = enregistrerMedia(vid, VOLUME_VIDEO);

    vid.muted = true;
    vid.play().catch(() => {
      console.debug("Autoplay bloqué : attente interaction.");
    });

    const retirerEcouteurs = () => {
      EVENTS.forEach((ev) => window.removeEventListener(ev, enableSound));
    };

    const enableSound = () => {
      vid.muted = false;
      vid.play()
        .then(retirerEcouteurs) // le son marche : on arrête d'écouter
        .catch(() => {
          vid.muted = true; // encore bloqué : on réessaiera à la prochaine interaction
          console.debug("Lecture avec son encore bloquée.");
        });
    };

    EVENTS.forEach((ev) => window.addEventListener(ev, enableSound));

    return () => {
      retirerEcouteurs();
      retirer();
    };
  }, []);

  return (
    <div className="appContainer">
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        className="videoBackground"
      >
        <source src={video} type="video/mp4" />
      </video>
      <div className="content">
        <Main />
      </div>
    </div>
  );
}

export default App;