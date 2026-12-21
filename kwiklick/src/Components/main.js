import { useState, useEffect, useRef } from "react";
import Clicker from "./Clicker/index";
import FondScore from "../Asset/fondScore.png";
import FlyingVideo from "../Asset/mouchee_VP9.webm";
import Shop from "./Shop/index";
import { jouerSon, getVolume, setVolumeGlobal } from "./audio";
import "./styles.sass";

// Import des sons
import BillyVO1 from "../Asset/Billy voice line/BillyVOYOUS1.mp3";
import BillyVO2 from "../Asset/Billy voice line/BillyVOYOUS2.mp3";
import BillyVO3 from "../Asset/Billy voice line/BillyVOYOUS3.mp3";
import BillyVO4 from "../Asset/Billy voice line/BillyVOYOUS4.mp3";
import BillyVO5 from "../Asset/Billy voice line/BillyVOYOUS5.mp3";
import BillyVO6 from "../Asset/Billy voice line/BillyVOYOUS6.mp3";
import BillyVO7 from "../Asset/Billy voice line/BillyVOYOUS7.mp3";
import BillyVO8 from "../Asset/Billy voice line/BillyVOYOUS8.mp3";
import BillyVO9 from "../Asset/Billy voice line/BillyVOYOUS9.mp3";
import MoucheBzzz from "../Asset/flySound/Mouche BZZZZ.mp3";
import ClapMouche from "../Asset/flySound/Calp mouche.mp3";
import AieMouche from "../Asset/flySound/Aie de la mouche.mp3";

const BILLY_SOUNDS = [BillyVO1, BillyVO2, BillyVO3, BillyVO4, BillyVO5, BillyVO6, BillyVO7, BillyVO8, BillyVO9];

const VIDEO_WIDTH = 400;
const VIDEO_HEIGHT = 300;
const SPEED = 4;

const Main = () => {
  const [score, setScore] = useState(() => {
    const saveScore = localStorage.getItem("score");
    return saveScore ? Number(saveScore) : 0;
  });
  const [scoreSize, setScoreSize] = useState(30);
  const [nClickpPerClick, setNClickpPerClick] = useState(() => {
    const saved = localStorage.getItem("nClicks");
    if (saved !== null) return Number(saved);

    // Pas encore de sauvegarde : on retrouve le bonus à partir des achats du shop
    if (localStorage.getItem("buy100K") === "false") return 10;
    if (localStorage.getItem("buy5K") === "false") return 4;
    if (localStorage.getItem("buy100") === "false") return 2;
    return 1;
  });

  // Sauvegarde le bonus à chaque achat
  useEffect(() => {
    localStorage.setItem("nClicks", nClickpPerClick);
  }, [nClickpPerClick]);
  const [showFlier, setShowFlier] = useState(false);
  const [volume, setVolume] = useState(getVolume);

  const lastThresholdRef = useRef(Math.floor(score / 100));
  const prevScoreRef = useRef(score);
  const posRef = useRef({ x: 100, y: 100 });
  const velRef = useRef({ x: SPEED, y: SPEED });
  const videoRef = useRef(null);
  const rafRef = useRef(null);
  const buzzRef = useRef(null);

  // Billy sounds
  const billyIndexRef = useRef(0);
  const currentAudioRef = useRef(null);

  // Touche B → joue le son suivant
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== "b" && e.key !== "B") return;

      // Coupe le son en cours si besoin
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current.currentTime = 0;
      }

      currentAudioRef.current = jouerSon(BILLY_SOUNDS[billyIndexRef.current]);

      // Passe au son suivant (boucle de 0 à 8)
      billyIndexRef.current = (billyIndexRef.current + 1) % BILLY_SOUNDS.length;
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Bourdonnement en boucle tant que la mouche est affichée
  useEffect(() => {
    if (!showFlier) return;

    const buzz = jouerSon(MoucheBzzz, { volume: 0.5, loop: true });
    buzzRef.current = buzz;

    // Quand la mouche disparaît, on coupe le son
    return () => {
      buzz.pause();
      buzz.currentTime = 0;
      buzzRef.current = null;
    };
  }, [showFlier]);

  // Déplacement de la mouche
  useEffect(() => {
    if (!showFlier) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const animate = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      posRef.current.x += velRef.current.x;
      posRef.current.y += velRef.current.y;

      if (posRef.current.x + VIDEO_WIDTH >= vw) {
        posRef.current.x = vw - VIDEO_WIDTH;
        velRef.current.x = -Math.abs(velRef.current.x);
      } else if (posRef.current.x <= 0) {
        posRef.current.x = 0;
        velRef.current.x = Math.abs(velRef.current.x);
      }

      if (posRef.current.y + VIDEO_HEIGHT >= vh) {
        posRef.current.y = vh - VIDEO_HEIGHT;
        velRef.current.y = -Math.abs(velRef.current.y);
      } else if (posRef.current.y <= 0) {
        posRef.current.y = 0;
        velRef.current.y = Math.abs(velRef.current.y);
      }

      if (videoRef.current) {
        videoRef.current.style.left = `${posRef.current.x}px`;
        videoRef.current.style.top = `${posRef.current.y}px`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [showFlier]);

  // Sauvegarde du score + apparition de la mouche tous les 100
  useEffect(() => {
    localStorage.setItem("score", score);
    if (score >= 1000000) setScoreSize(20);

    const currentThreshold = Math.floor(score / 100);
    const scoreIncreased = score > prevScoreRef.current;

    if (!scoreIncreased) lastThresholdRef.current = currentThreshold;

    if (scoreIncreased && currentThreshold > lastThresholdRef.current) {
      lastThresholdRef.current = currentThreshold;
      posRef.current = {
        x: Math.random() * (window.innerWidth - VIDEO_WIDTH),
        y: Math.random() * (window.innerHeight - VIDEO_HEIGHT),
      };
      const angle = Math.random() * Math.PI * 2;
      velRef.current = {
        x: Math.cos(angle) * SPEED,
        y: Math.sin(angle) * SPEED,
      };
      setShowFlier(true);
    }

    prevScoreRef.current = score;
  }, [score]);

  const click = () => {
    if (showFlier) return;
    setScore((prevScore) => prevScore + nClickpPerClick);
  };

  const buyClicks = (item) => {
    setScore((prevScore) => prevScore - item);
  };

  const handleFlierClick = () => {
    // Coupe le bourdonnement tout de suite
    if (buzzRef.current) {
      buzzRef.current.pause();
      buzzRef.current.currentTime = 0;
    }

    const clap = jouerSon(ClapMouche);
    clap.onended = () => jouerSon(AieMouche);

    setShowFlier(false);
  };

  const changerVolume = (e) => {
    const v = Number(e.target.value);
    setVolume(v);
    setVolumeGlobal(v);
  };

  return (
    <div className="main">
      {showFlier && (
        <video
          ref={videoRef}
          className="bouncing-video"
          src={FlyingVideo}
          autoPlay
          loop
          muted
          playsInline
          onClick={handleFlierClick}
          style={{
            width: VIDEO_WIDTH,
            height: VIDEO_HEIGHT,
            left: posRef.current.x,
            top: posRef.current.y,
          }}
        />
      )}

      <div className={`mainContent ${showFlier ? "blocked" : ""}`}>
        <div className="shop">
          <Shop
            setNumberClicks={setNClickpPerClick}
            score={score}
            buyClicks={buyClicks}
          />
        </div>
        <div className="clicker">
          <Clicker Click={click} />
        </div>
        <div className="scoreZone">
          <input
            type="range"
            className="volumeSlider"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={changerVolume}
            aria-label="Volume"
          />
          <div className="score">
            <img src={FondScore} alt="fond score" />
            <span style={{ fontSize: scoreSize }}>{score} $</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Main;