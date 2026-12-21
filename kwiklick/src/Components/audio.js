// Gestion centralisée des sons du jeu avec un volume global
let volumeGlobal = Number(localStorage.getItem("volume") ?? 1)
const sonsActifs = new Set()
const medias = new Set() // vidéos / audios de la page (fond, etc.)

export const getVolume = () => volumeGlobal

export const setVolumeGlobal = (v) => {
    volumeGlobal = v
    localStorage.setItem("volume", v)
    sonsActifs.forEach(a => { a.volume = a.volumeBase * v })
    medias.forEach(m => { m.volume = m.volumeBase * v })
}

export const jouerSon = (src, { volume = 1, loop = false } = {}) => {
    const audio = new Audio(src)
    audio.volumeBase = volume
    audio.volume = volume * volumeGlobal
    audio.loop = loop
    sonsActifs.add(audio)
    audio.addEventListener("pause", () => sonsActifs.delete(audio))
    audio.addEventListener("ended", () => sonsActifs.delete(audio))
    audio.play().catch(() => {})
    return audio
}

// Pour une <video> ou <audio> déjà dans la page
export const enregistrerMedia = (el, volume = 1) => {
    if (!el) return () => {}
    el.volumeBase = volume
    el.volume = volume * volumeGlobal
    medias.add(el)
    return () => medias.delete(el)
}