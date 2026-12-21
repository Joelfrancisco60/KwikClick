import { useState, useRef } from "react"
import corp from "../../Asset/Clicker/corps.png"
import teteContante from "../../Asset/Clicker/tete 1.png"
import teteEnerver from "../../Asset/Clicker/tete 2.png"
import ouilleImg from "../../Asset/Clicker/Ouille.png"
import ouilleSon from "../../Asset/Clicker/clickerSound/Ouille son.mp3"
import "./styles.sass"

const NB_OUILLES_PER_CLIC = 1

const Clicker = (props) => {
    const [contant, setContant] = useState(true)
    const [animate, setAnimate] = useState(false)
    const [ouilles, setOuilles] = useState([])
    const timeoutRef = useRef(null)
    const idRef = useRef(0)

    const creerOuilles = (x, y) => {
        const nouvelles = []
        for (let i = 0; i < NB_OUILLES_PER_CLIC; i++) {
            const angle = Math.random() * Math.PI * 2
            const distance = 80 + Math.random() * 150
            nouvelles.push({
                id: idRef.current++,
                x,
                y,
                dx: Math.cos(angle) * distance,
                dy: Math.sin(angle) * distance,
                taille: 300 + Math.random() * 400,
                rotation: (Math.random() - 0.5) * 90,
                duree: 0.7 + Math.random() * 0.5,
            })
        }
        setOuilles(prev => [...prev, ...nouvelles])
    }

    const supprimerOuille = (id) => {
        setOuilles(prev => prev.filter(o => o.id !== id))
    }

    const jouerSon = () => {
        const son = new Audio(ouilleSon)
        son.volume = 0.6 // entre 0 et 1
        son.play().catch(() => {}) // évite une erreur si le navigateur bloque le son
    }

    const clickTete = (e) => {
        props.Click()
        jouerSon()
        creerOuilles(e.clientX, e.clientY)

        setContant(false)
        setAnimate(false)

        requestAnimationFrame(() => {
            setAnimate(true)
        })

        if (timeoutRef.current) clearTimeout(timeoutRef.current)

        timeoutRef.current = setTimeout(() => {
            setContant(true)
            setAnimate(false)
        }, 300)
    }

    return (
        <div className="clickerDiv" onClick={clickTete}>
            <div className="character">
                <img
                    className={`teteContante floating ${animate ? 'animate' : ''}`}
                    src={contant ? teteContante : teteEnerver}
                    alt="tête"
                />
                <img className="corp" src={corp} alt="corps" />
            </div>

            {ouilles.map(o => (
                <img
                    key={o.id}
                    src={ouilleImg}
                    alt=""
                    className="ouille"
                    draggable={false}
                    style={{
                        left: o.x,
                        top: o.y,
                        width: o.taille,
                        animationDuration: `${o.duree}s`,
                        '--dx': `${o.dx}px`,
                        '--dy': `${o.dy}px`,
                        '--rot': `${o.rotation}deg`,
                    }}
                    onAnimationEnd={() => supprimerOuille(o.id)}
                />
            ))}
        </div>
    )
}

export default Clicker