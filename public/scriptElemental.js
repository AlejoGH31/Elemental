// referencias del html.
const sectionAtaque = document.getElementById("SeleccionarAtaque")
const sectionReiniciar = document.getElementById("ReiniciarJuego")
const botonReiniciar = document.getElementById("boton-reiniciar")

const sectionMascota = document.getElementById("SeleccionarMascota")
const spanMascotaJugador = document.getElementById("mascota-jugador")

const spanMascotaEnemigo = document.getElementById("mascota-enemigo")

const spanVictoriasJugador = document.getElementById("victorias-jugador")
const spanVictoriasEnemigo = document.getElementById("victorias-enemigo")

const sectionMensajes = document.getElementById("resultado")
const ataquesDelJugador = document.getElementById("ataques-del-jugador")
const ataquesDelEnemigo = document.getElementById("ataques-del-enemigo")
const contenedorTarjetas = document.getElementById("contenedor-tarjetas")
const contenedorAtaques = document.getElementById("contenedor-ataques")

const sectionCanvasJuego = document.getElementById("canvas-juego")
const mapaJuego = document.getElementById("mapa-juego")

const flechasDispositivo = document.getElementById("flechas")
const sectionMenuPrincipal = document.getElementById("menu-principal")
const botonJugar = document.getElementById("boton-jugar")
const btnArriba = document.getElementById("b-arriba")
const btnAbajo = document.getElementById("b-abajo")
const btnIzquierda = document.getElementById("b-izquierda")
const btnDerecha = document.getElementById("b-derecha")
const btnCreditos = document.getElementById("boton-creditos")
const pantallaCreditos = document.getElementById("pantalla-creditos")
const regresarCreditos = document.getElementById("regresar-creditos")
const regresarMascota = document.getElementById("regresar-mascota")
const botonTutorial = document.getElementById("boton-tutorial")
const pantallaTutorial = document.getElementById("pantalla-tutorial")
const iconoMusica = document.getElementById("icono-musica")
const iconoSFX = document.getElementById("icono-sfx")
const botonMusica = document.getElementById("btn-ajustesMusica")
const botonSFX = document.getElementById("btn-ajustesSFX")
const botonAjustes = document.getElementById("btn-ajustes")
const textoBotonAjustes = document.getElementById("btn-textoAjustes")
const ventanaAjustes = document.getElementById("ventana-ajustes")
const desenfoqueFondo = document.getElementById("fondo-ajustes")
const layoutMascotas = document.getElementById("layout-mascotas")
const infoPersonaje = document.getElementById("info-personaje")
const sectionModoJuego = document.getElementById("elegir-modo")
const botonSolo = document.getElementById("btn-solo")
const botonMultijugador = document.getElementById("btn-multijugador")
const regresarModo = document.getElementById("regresar-modo")

const elementalMusica = new Audio("./music/elemental-musica.ogg")
elementalMusica.loop = true
elementalMusica.volume = 0.3

const combateMusica = new Audio("./music/combate-musica.ogg")
combateMusica.loop = true
combateMusica.volume = 0.3

const selectSFX = new Audio("./sonidos/select-sfx.ogg")
selectSFX.volume = 1

const ataqueFuego = new Audio("./sonidos/ataque-fuego.ogg")
ataqueFuego.volume = 1

const ataqueAgua = new Audio("./sonidos/ataque-agua.mp3")
ataqueAgua.volume = 1

const ataqueHoja = new Audio("./sonidos/ataque-hoja.mp3")
ataqueHoja.volume = 1

// variables globales
let jugadorId // id de cada jugador
let jugadorIdGuardado
let enemigoId // id de cada enemigo
let personajes = [] // personajes disponibles para jugar
let personajesEnemigos = [] // todos los personajes enemigos que se van a mostrar en el mapa
let ataqueJugador = []
let ataqueEnemigo = []
let opcionDePersonajes
let mascota1
let mascota2
let mascota3
let guardarMascota
let miPersonaje // personaje del jugador
let ataquesPersonajeEnemigo = [] // botones de ataque dinamicos, segun el personaje elegido por el enemigo
let ataqueDinamicoJugador = [] // botones de ataque dinamicos, segun el personaje elegido por el jugador
let botonFuego
let botonAgua
let botonHoja
let botones = [] 
let indexAtaqueJugador
let indexAtaqueEnemigo
let victoriasJugador = 0
let victoriasEnemigo = 0
let lienzo = mapaJuego.getContext("2d") // el mapa
let intervalo // indica cada cuanto tiempo se realizan ciertas acciones
let fondoBatalla = new Image()
fondoBatalla.src = "./assets/fondo-batalla.png" 
let buscarAltura
let anchoDelMapa = window.innerWidth - 20
const anchoMaximoMapa = 500
let opcionDeAtaques
let enMapa = false // controla si el jugador esta en el mapa para el sistema de desconexión por inactividad
let ultimoMovimiento = Date.now() // el ultimo movimiento del jugador es ahora
let musicaSilenciada = false
let sfxSilenciado = false
let modoJuego = null // Guardará "solo" o "multijugador"

const socket = io();

socket.on("connect", () => {
    jugadorId = socket.id
    console.log("Jugador:", socket.id, "conectado con Socket🟢")

    const idLocal = localStorage.getItem("elemental_jugador_id")
    socket.emit("identificarJugador", idLocal)
})

socket.on("jugadorAsignado", (data) => {
    jugadorIdGuardado = data.jugadorId
    localStorage.setItem("elemental_jugador_id", data.jugadorId)

    const etiquetaId = document.getElementById("jugador-id")
    if (etiquetaId) {
        etiquetaId.innerText = `ID: ${data.jugadorId}`
    }
})

socket.on("estado", (jugadores) => {
    if (modoJuego !== "multijugador") return
    personajesEnemigos = jugadores.map((jugador) => {
        if (jugador.id !== jugadorId && jugador.mascota) {

            let mascotaEnemiga

            if (jugador.mascota.nombre === "Aquanut") {
                mascotaEnemiga = new Personaje("Aquanut", "./assets/aquanut-juego.png", 3, "./assets/aquanut-cara.png", jugador.id)
            } else if (jugador.mascota.nombre === "Drakon") {
                mascotaEnemiga = new Personaje("Drakon", "./assets/drakon-personaje.png", 3, "./assets/drakon-cara.png", jugador.id)
            } else if (jugador.mascota.nombre === "Arbusto") {
                mascotaEnemiga = new Personaje("Arbusto", "./assets/arbusto-personaje.png", 3, "./assets/arbusto-personaje.png", jugador.id)
            }

            if (mascotaEnemiga) {
                mascotaEnemiga.x = jugador.x
                mascotaEnemiga.y = jugador.y
                mascotaEnemiga.enCombate = jugador.enCombate
                return mascotaEnemiga
            }
        }
    }).filter(Boolean)
})

socket.on("rivalDesconectado", () => {
    alert("Tu rival se salió de la partida")
    location.reload()
})

socket.on("combateIniciado", (data) => {
    if (!enMapa) return // Si mi navegador ya entró al combate por su cuenta, no hago nada

    detenerMovimiento()
    clearInterval(intervalo)
    enMapa = false

    enemigoId = data.enemigoId
    spanMascotaEnemigo.innerHTML = data.mascota
    secuenciaAtaque()

    sectionCanvasJuego.style.display = "none"
    sectionAtaque.style.display = "flex"

    iniciarMusicaCombate()
})

if (anchoDelMapa > anchoMaximoMapa) {
    anchoDelMapa = anchoMaximoMapa - 20
}

buscarAltura = anchoDelMapa * 600 / 800

mapaJuego.width = anchoDelMapa
mapaJuego.height = buscarAltura

// el constructor de cada personaje, con sus atributos y métodos para pintar su imagen en el mapa
class Personaje {
    constructor(nombre, foto, vidas, fotoCara, id) {
        this.id = id
        this.nombre = nombre
        this.foto = foto
        this.fotoCara = fotoCara
        this.vidas = vidas
        this.ataques = []
        this.ancho = 50
        this.alto = 50
        this.x = aleatorio(0, mapaJuego.width - this.ancho)
        this.y = aleatorio(0, mapaJuego.height- this.alto)
        this.mascotaFoto = new Image()
        this.mascotaFoto.src = foto
        this.fotoCara = new Image()
        this.fotoCara.src = fotoCara
        this.velocidadX = 0
        this.velocidadY = 0
    }

// funcion de clase, pinta el personaje y sus coordenadas
    pintarMascota() {
        lienzo.drawImage(
            this.fotoCara,
            this.x,
            this.y,
            this.ancho,
            this.alto,
        )
    }
}

// guarda la creacion de personajes en una variable
let aquanut = new Personaje("Aquanut", "./assets/aquanut-juego.png", 3, "./assets/aquanut-cara.png") 

let drakon = new Personaje("Drakon", "./assets/drakon-personaje.png", 3, "./assets/drakon-cara.png")

let arbusto = new Personaje("Arbusto", "./assets/arbusto-personaje.png", 3, "./assets/arbusto-personaje.png")

// conjunto de ataques de cada personaje
const aquanut_ataques = [
    {nombre: "💧", id: "boton-agua"},
    {nombre: "💧", id: "boton-agua"},
    {nombre: "💧", id: "boton-agua"},
    {nombre: "🔥", id: "boton-fuego"},
    {nombre: "🍃", id: "boton-tierra"},
]

const drakon_ataques = [
    {nombre: "🔥", id: "boton-fuego"},
    {nombre: "🔥", id: "boton-fuego"},
    {nombre: "🔥", id: "boton-fuego"},
    {nombre: "💧", id: "boton-agua"},
    {nombre: "🍃", id: "boton-tierra"},
]

const arbusto_ataques = [
    {nombre: "🍃", id: "boton-arbusto"},
    {nombre: "🍃", id: "boton-arbusto"},
    {nombre: "🍃", id: "boton-arbusto"},
    {nombre: "🔥", id: "boton-fuego"},
    {nombre: "💧", id: "boton-agua"},
]

// asigna los ataques a cada personaje
aquanut.ataques.push(...aquanut_ataques)

drakon.ataques.push(...drakon_ataques)

arbusto.ataques.push(...arbusto_ataques)

// lista que guarda todos los personajes
personajes.push(aquanut, drakon, arbusto)

// inicia toda la logica basica del juego
function iniciarJuego() {
    enMapa = false
    obtenerAtaques()

    personajes.forEach((personaje) => {
        opcionDePersonajes = `
        <input type="radio" id=${personaje.nombre} name="mascota">
        <label class="tarjeta-de-elemental" for=${personaje.nombre}>
            <p>${personaje.nombre}</p>
            <img src=${personaje.foto} alt="Error al cargar!">
        </label>
        `

        contenedorTarjetas.innerHTML += opcionDePersonajes
    })

    mascota1 = document.getElementById("Aquanut")
    mascota2 = document.getElementById("Drakon")
    mascota3 = document.getElementById("Arbusto")

    if (mascota1 && mascota2 && mascota3) {
        console.log("Mascotas encontradas en el DOM")
    } else {
        console.log("No se encontraron las mascotas en el DOM")
    }

    sectionModoJuego.style.display = "none"
    sectionMenuPrincipal.style.display = "flex"
    sectionMascota.style.display = "none"
    sectionAtaque.style.display = "none"
    sectionReiniciar.style.display = "none"
    pantallaCreditos.style.display = "none"
    sectionCanvasJuego.style.display = "none"
    regresarMascota.style.display = "none"
    pantallaTutorial.style.display = "none"
    ventanaAjustes.style.display = "none"

    botonSolo.addEventListener("click", () => {
        modoJuego = "solo"
        empezarJuego()
    })

    botonMultijugador.addEventListener("click", () => {
        modoJuego = "multijugador"
        empezarJuego()
    })

    regresarModo.addEventListener("click", () => {
        reproducirSFX(selectSFX)
        sectionModoJuego.style.display = "none"
        sectionMenuPrincipal.style.display = "flex"
    })

    botonJugar.addEventListener("click", mostrarModos)
    botonTutorial.addEventListener("click", mostrarTutorial)
    btnCreditos.addEventListener("click", mostrarCreditos)
    botonReiniciar.addEventListener("click", reiniciarJuego)
    botonAjustes.addEventListener("click", abrirAjustes)
    textoBotonAjustes.addEventListener("click", abrirAjustes)
}

function crearBot() {
    const listaBots = [
        new Personaje("Aquanut", "./assets/aquanut-juego.png", 3, "./assets/aquanut-cara.png", "bot"),
        new Personaje("Drakon", "./assets/drakon-personaje.png", 3, "./assets/drakon-cara.png", "bot"),
        new Personaje("Arbusto", "./assets/arbusto-personaje.png", 3, "./assets/arbusto-personaje.png", "bot")
    ]
    const bot = listaBots[aleatorio(0, listaBots.length - 1)]
    bot.enCombate = false
    personajesEnemigos = [bot] // Solo existe este bot en tu mapa
}

function mostrarModos() {
    reproducirSFX(selectSFX)
    sectionMenuPrincipal.style.display = "none"
    sectionModoJuego.style.display = "flex"
}

document.querySelectorAll(".boton-cerrar").forEach((boton) => {
    boton.addEventListener("click", () => {
        const ventana = boton.closest(".ventana")
        ventana.style.display = "none"
        desenfoqueFondo.style.display = "none"
    })
})

document.querySelectorAll(".select-personaje").forEach((boton) => {
    boton.addEventListener("click", seleccionarMascota)
})

function abrirAjustes() {
    reproducirSFX(selectSFX)
    desenfoqueFondo.style.display = "block"
    ventanaAjustes.style.display = "grid"
}

function mostrarTutorial() {
    reproducirSFX(selectSFX)
    pantallaTutorial.style.display = "flex"
    desenfoqueFondo.style.display = "flex"
}

//funcion que cancela todas las funciones y el pintado de un personaje que ya no esta en el juego
function desconectarJugador() {
    socket.disconnect()
    enMapa = false
    jugadorId = null
    personajesEnemigos = []
    ataqueDinamicoJugador = []
    ataqueEnemigo = []

    mascota1.checked = false
    mascota2.checked = false
    mascota3.checked = false

    console.log("Jugador desconectado completamente")

    lienzo.clearRect(0, 0, mapaJuego.width, mapaJuego.height)
    clearInterval(intervalo)
    window.removeEventListener("keydown", teclas)
    window.removeEventListener("keyup", detenerMovimiento)

    sectionCanvasJuego.style.display = "none"
    sectionMenuPrincipal.style.display = "flex"
    alert("Desconectado por inactividad")
}

// cada segundo ejecuta una funcion que evalua si el jugador esta inactivo, despues de 10 segundos de inactividad se desconecta al jugador
setInterval(() => {
    if (!enMapa) return

    const ahora = Date.now()

    if (ahora - ultimoMovimiento > 60000) {
        console.log("Inactivo 1m → desconectar")

        desconectarJugador()
    }
}, 1000)

// cada 2 segundos le manda actividad al servidor, si lleva 2 segundos sin actividad DENTRO del mapa, tambien desconecta al jugador ya que beforeunload puede fallar
setInterval(() => {
    if (!jugadorId) return

    socket.emit("heartbeat")
}, 1000)

// evalua si el jugador esta en dispositivo movil, si es asi muestra las flechas de movimiento, de lo contrario las oculta porque en pc se usan las teclas fisicas para moverse
function dispositivoMovil() {
    const pantallaTouch = navigator.maxTouchPoints > 0 || "ontouchstart" in window;

    return pantallaTouch
}

if (dispositivoMovil()) {
    flechasDispositivo.style.display = "flex"
} else {
    flechasDispositivo.style.display = "none"
}

// funcion para mostras los creditos
function mostrarCreditos() {
    reproducirSFX(selectSFX)
    sectionMenuPrincipal.style.display = "none"
    pantallaCreditos.style.display = "flex"
    enMapa = false 
}

function regresarMascotaVentana() {
    reproducirSFX(selectSFX)
    sectionMascota.style.display = "none"
    sectionMenuPrincipal.style.display = "flex"
    layoutMascotas.classList.remove("con-info")
    mascota1.checked = false
    mascota2.checked = false
    mascota3.checked = false
}
// funcion para quitar los creditos
function quitarCreditos() {
    reproducirSFX(selectSFX)
    pantallaCreditos.style.display = "none"
    sectionMenuPrincipal.style.display = "flex"
    enMapa = false 
}

regresarCreditos.addEventListener("click", quitarCreditos)

// oculta la seccion de elegir mascota y muestra el mapa del juego
function empezarJuego() {
    reproducirSFX(selectSFX)
    if (!socket.connected) {
        socket.connect()
    }
    sectionModoJuego.style.display = "none"
    sectionMenuPrincipal.style.display = "none"
    sectionMascota.style.display = "flex"
    pantallaCreditos.style.display = "none"
    regresarMascota.style.display = "flex"
    enMapa = false

    sectionMascota.addEventListener("change", () => {
    if (mascota1.checked || mascota2.checked || mascota3.checked) {
        reproducirSFX(selectSFX)
        console.log("Mascota seleccionada, boton habilitado")

        // Aquí activas la animación para cualquiera de las 3:
        layoutMascotas.classList.add("con-info")

        document.querySelectorAll(".tarjeta-info").forEach((tarjeta) => {
            tarjeta.style.display = "none"
        })

        if (mascota1.checked) {
            document.getElementById("info-Aquanut").style.display = "flex"
        } else if (mascota2.checked) {
            const infoDrakon = document.getElementById("info-Drakon")
            if (infoDrakon) infoDrakon.style.display = "flex"
        } else {
            const infoArbusto = document.getElementById("info-Arbusto")
            if (infoArbusto) infoArbusto.style.display = "flex"
        }
    }
})
}

regresarMascota.addEventListener("click", regresarMascotaVentana)

// funcion para elegir mascota y guardar el id de la mascota
function seleccionarMascota() {
    reproducirSFX(selectSFX)
    if(mascota1.checked) {
        spanMascotaJugador.innerHTML = mascota1.id
        guardarMascota = mascota1.id
    } else if (mascota2.checked) {
        spanMascotaJugador.innerHTML = mascota2.id
        guardarMascota = mascota2.id
    } else if (mascota3.checked) {
        spanMascotaJugador.innerHTML = mascota3.id
        guardarMascota = mascota3.id
    }

    if (modoJuego === "multijugador") {
        mascotaSeleccionada(guardarMascota)
    } else {
        crearBot()
    }

    miPersonaje = obtenerObjetoMascota(guardarMascota)
    const pos = obtenerPosicionSegura(miPersonaje.ancho, miPersonaje.alto)
    miPersonaje.x = pos.x
    miPersonaje.y = pos.y
    extraerAtaques(guardarMascota)
    iniciarMapa()

    sectionMascota.style.display = "none"
    sectionCanvasJuego.style.display = "flex"
}

function iniciarMusicaCombate() {
    if (musicaSilenciada) return
    elementalMusica.pause()
    cancionCombate(combateMusica)
}

function musicaFondo(elementalMusica) {
    if (musicaSilenciada) return
    elementalMusica.currentTime = 0
    elementalMusica.play().catch(() => {})
}

function cancionCombate(combateMusica) {
    if (musicaSilenciada) return
    combateMusica.currentTime = 0
    combateMusica.play().catch(() => {})
}

function reproducirSFX(selectSFX) {
    if (sfxSilenciado) return
    selectSFX.currentTime = 0
    selectSFX.play().catch(() => {})
}

function sonidoFuego(ataqueFuego) {
    if (sfxSilenciado) return
    ataqueFuego.currentTime = 0
    ataqueFuego.play().catch(() => {})
}

function sonidoAgua(ataqueAgua) {
    if (sfxSilenciado) return
    ataqueAgua.currentTime = 0
    ataqueAgua.play().catch(() => {})
}

function sonidoHoja(ataqueHoja) {
    if (sfxSilenciado) return
    ataqueHoja.currentTime = 0
    ataqueHoja.play().catch(() => {})
}

// le comunica al servidor que mascota eligio el jugador para mostrarlo a los demas jugadores
function mascotaSeleccionada(guardarMascota) {
    socket.emit("seleccionarMascota", {
        mascota: guardarMascota
    })
}

botonMusica.addEventListener("click", () => {
    musicaSilenciada = !musicaSilenciada

    if (musicaSilenciada) {
        elementalMusica.pause()
        combateMusica.pause()
    } else {
        elementalMusica.play().catch(() => {})
    }

    iconoMusica.src = musicaSilenciada ? "./assets/icono-noMusica.png" : "./assets/icono-audio.png"
})

botonSFX.addEventListener("click", () => {
    sfxSilenciado = !sfxSilenciado

    if (sfxSilenciado) {
        selectSFX.pause()
        ataqueFuego.pause()
        ataqueAgua.pause()
        ataqueHoja.pause()
    }

    iconoSFX.src = sfxSilenciado ? "./assets/icono-noSFX.png" : "./assets/icono-sfx.png"
})

// inicia el mapa y la logica del jugador en el mapa
function iniciarMapa() {
    combateMusica.pause()
    musicaFondo(elementalMusica)
    miPersonaje = obtenerObjetoMascota(guardarMascota)
    intervalo = setInterval(pintarMascotaYJuego, 100)
    window.addEventListener("keydown", teclas)
    window.addEventListener("keyup", detenerMovimiento)
    enMapa = true
    ultimoMovimiento = Date.now()
}

//funcion para extraer los ataques unicos de los personajes renderizados, AtaquesDPP = AtaquesDinamicosPorPersonaje
function extraerAtaques(guardarMascota) {
    let ataquesDPP = []
    for (let i = 0; i < personajes.length; i++) {
        if (guardarMascota === personajes[i].nombre) {
            ataquesDPP = personajes[i].ataques
        }
    }
    mostrarAtaques(ataquesDPP)
}

// muestra los ataques dinamicos
function mostrarAtaques(ataquesDPP) {
    contenedorAtaques.innerHTML = ""

    ataquesDPP.forEach((ataque) => {
        opcionDeAtaques = `
        <button id=${ataque.id} class="boton-ataque BAtaque">${ataque.nombre}</button>
        `
        contenedorAtaques.innerHTML += opcionDeAtaques
    })

    botonFuego = document.getElementById("boton-fuego")
    botonAgua = document.getElementById("boton-agua")
    botonHoja = document.getElementById("boton-arbusto")
    botones = document.querySelectorAll(".BAtaque")
}

// evalua que ataques fueron seleccionas y desactiva el boton del ataque seleccionado y despues de cada ataque evalua si el jugador seleccionó 5 ataques para mandarlo al servidor
function secuenciaAtaque() {
    botones.forEach((boton) => {
        boton.addEventListener("click", (e) => {
            if (e.target.textContent === "🔥") {
                sonidoFuego(ataqueFuego)
                ataqueDinamicoJugador.push("FUEGO")
                indexAtaqueJugador = ("FUEGO🔥")
                console.log(ataqueDinamicoJugador)
                boton.style.background = "grey"
                boton.disabled = true
            } else if (e.target.textContent === "💧") {
                sonidoAgua(ataqueAgua)
                ataqueDinamicoJugador.push("AGUA")
                indexAtaqueJugador = ("AGUA💧")
                console.log(ataqueDinamicoJugador)
                boton.style.background = "grey"
                boton.disabled = true
            } else {
                sonidoHoja(ataqueHoja)
                ataqueDinamicoJugador.push("HOJA")
                indexAtaqueJugador = ("HOJA🍃")
                console.log(ataqueDinamicoJugador)
                boton.style.background = "grey"
                boton.disabled = true
            }

            if (ataqueDinamicoJugador.length === 5) {
                enviarAtaques()
            }
        })
    })
}

// la informarcion de la mascota enemiga
function seleccionarMascotaEnemigo(enemigo) {
    spanMascotaEnemigo.innerHTML = enemigo.nombre
    ataquesPersonajeEnemigo = enemigo.ataques
    secuenciaAtaque()
}

// envia los ataques de ambos jugadores al servidor y cada 50ms obtiene los ataques del enemigo
function enviarAtaques() {
    if (modoJuego !== "multijugador") {
        const opciones = ["FUEGO", "AGUA", "HOJA"]
        ataqueEnemigo = []
        for (let i = 0; i < 5; i++) {
            ataqueEnemigo.push(opciones[aleatorio(0, 2)])
        }
        combate()
        return
    }
    socket.emit("ataque", {
        enemigoId: enemigoId,
        ataque: ataqueDinamicoJugador
    })

    if (ataqueEnemigo.length === 5 && ataqueDinamicoJugador.length === 5) {
        combate()
    }
}

function obtenerPosicionSegura(ancho, alto, distanciaMinima = 120) {
    let x,y
    let intentos = 0

    do {
        x = aleatorio(0, mapaJuego.width - ancho)
        y = aleatorio(0, mapaJuego.height - alto)
        intentos++

        // Revisa si queda demasiado cerca de algún enemigo o bot
        const muyCerca = personajesEnemigos.some((enemigo) => {
            if (!enemigo || enemigo.x === undefined || enemigo.y === undefined) return false
            const distancia = Math.hypot(x - enemigo.x, y - enemigo.y)
            return distancia < distanciaMinima
        })

        if (!muyCerca) {
            console.log(`✅ Posición segura en intento #${intentos}:`, { x, y })
            return { x, y }
        } else {
            console.log(`⚠️ Intento #${intentos} descartado (muy cerca de un rival)`)
        }
        } while (intentos < 50)

        console.log("⛔ Llegó a 50 intentos, usando plan B:", { x, y })
        return { x, y }
}

//obtiene los ataques de ambos jugadores, y si ambos seleccionaron 5 ataque se muestra el resultdado del combate
function obtenerAtaques() {
    socket.on("ataqueEnemigo", (data) => {
    if (data.jugadorId === enemigoId) {
        ataqueEnemigo = data.ataque 

        if (ataqueEnemigo.length === 5 && ataqueDinamicoJugador.length === 5) {
            combate()
        }
    }
})
}

// asigna el ataque seleccionado por cada jugador para mostrarlo en el resultado del combate
function indexAmbosJugadores(jugador, enemigo) {
    indexAtaqueJugador = ataqueDinamicoJugador[jugador]
    indexAtaqueEnemigo = ataqueEnemigo[enemigo]
}

//funcion de combate, se evalua los ataques de ambos jugadores y se determina que jugador gana y cual pierde, ejm(J1: Fuego, J2: Agua. J2 pierde) y se crea un mensaje para mostrar en el cuadro de informacion los ataques que lanzaron ambos jugadores y en el orden en que lo hicieron, el jugador que gana se le suman victorias dependiendo las veces que haya ganado, el mensaje final se escribe dinamicamente en ambas pantallas, mensaje de derrota para el que tuvo menos victorias al final y mensaje de victoria para el que tuvo mas victorias al final
function combate() {
    clearInterval(intervalo)

    victoriasJugador = 0
    victoriasEnemigo = 0

    ataquesDelJugador.innerHTML = ""
    ataquesDelEnemigo.innerHTML = ""
    for (let index = 0; index < ataqueDinamicoJugador.length; index++) {
        if(ataqueDinamicoJugador[index] === ataqueEnemigo[index]) {
            indexAmbosJugadores(index, index)
            crearMensaje("EMPATE")
        } else if (ataqueDinamicoJugador[index] === "FUEGO" && ataqueEnemigo[index] == "HOJA") {
            indexAmbosJugadores(index, index)
            crearMensaje("GANASTE")
            victoriasJugador++
            spanVictoriasJugador.innerHTML = victoriasJugador
        } else if (ataqueDinamicoJugador[index] === "AGUA" && ataqueEnemigo[index] === "FUEGO") {
            indexAmbosJugadores(index, index)
            crearMensaje("GANASTE")
            victoriasJugador++
            spanVictoriasJugador.innerHTML = victoriasJugador
        } else if (ataqueDinamicoJugador[index] === "HOJA" && ataqueEnemigo[index] === "AGUA") {
            indexAmbosJugadores(index, index)
            crearMensaje("PERDISTE")
            victoriasJugador++
            spanVictoriasJugador.innerHTML = victoriasJugador
        } else {
            indexAmbosJugadores(index, index)
            crearMensaje("PERDISTE")
            victoriasEnemigo++
            spanVictoriasEnemigo.innerHTML = victoriasEnemigo
        }
    }

    revisarVictorias()
}

// despues de terminar el combate evalua quien tuvo mas victorias para mostrar el mensaje de vicotoria en la pantalla de ese jugador, y el mensaje de derrota para el otro jugador
function revisarVictorias() {
    if (victoriasJugador == victoriasEnemigo) {
        mensajeFinal("Mmmm mismas victorias? supongo que fue un empate...") 
    } else if (victoriasJugador > victoriasEnemigo) {
        mensajeFinal("Tuviste mas victorias que el enemigo, ganaste😀")
    } else {
        mensajeFinal("El rival te ganó😭 puedes vencerlo en la siguiente?")
    }
}

// crea y muestra el mensaje de cada uno de los ataques lanzados por ambos jugadores
function crearMensaje(resultado) {
    let nuevoAtaqueDelJugador = document.createElement("p")
    let nuevoAtaqueDelEnemigo = document.createElement("p")

    sectionMensajes.innerHTML = resultado
    nuevoAtaqueDelJugador.innerHTML = indexAtaqueJugador
    nuevoAtaqueDelEnemigo.innerHTML = indexAtaqueEnemigo

    ataquesDelJugador.appendChild(nuevoAtaqueDelJugador)
    ataquesDelEnemigo.appendChild(nuevoAtaqueDelEnemigo)
}

// crea y muestra el mensaje final en ambas pantallas dependiendo del resultado del combate, y muestra el boton de reiniciar
function mensajeFinal(resultadoFinal) {

    let nuevoMensajeBatalla = document.createElement("p")

    sectionMensajes.innerHTML = resultadoFinal

    sectionMensajes.appendChild(nuevoMensajeBatalla)

    sectionReiniciar.style.display = "flex"
}

// reinicia el juego completo, debido a que reinicia la pagina
function reiniciarJuego() {
    reproducirSFX(selectSFX)
    // 1. Limpiar los datos de la pelea anterior
    ataqueDinamicoJugador = []
    ataqueEnemigo = []
    enemigoId = null
    victoriasJugador = 0
    victoriasEnemigo = 0

    // 2. Limpiar los marcadores y textos en pantalla
    spanVictoriasJugador.innerHTML = 0
    spanVictoriasEnemigo.innerHTML = 0
    ataquesDelJugador.innerHTML = ""
    ataquesDelEnemigo.innerHTML = ""
    sectionMensajes.innerHTML = ""

    // 3. Recrear los botones de ataque activos (sin fondo gris)
    extraerAtaques(guardarMascota)

    // 4. Mover tu mascota a una posición aleatoria nueva
    miPersonaje.x = aleatorio(0, mapaJuego.width - miPersonaje.ancho)
    miPersonaje.y = aleatorio(0, mapaJuego.height - miPersonaje.alto)

    if (modoJuego !== "multijugador") {
        crearBot()
    }

    // 2. Busca una posición segura lejos del bot o de todos los jugadores reales
    const pos = obtenerPosicionSegura(miPersonaje.ancho, miPersonaje.alto)
    miPersonaje.x = pos.x
    miPersonaje.y = pos.y

    // 5. Avisarle al servidor tu nueva posición y que ya estás libre
    if (modoJuego === "multijugador") {
    socket.emit("volverAlMapa", {
        x: miPersonaje.x,
        y: miPersonaje.y
    })
    }

    // 6. Volver a mostrar el mapa y reactivar el movimiento
    sectionAtaque.style.display = "none"
    sectionReiniciar.style.display = "none"
    sectionCanvasJuego.style.display = "flex"

    clearInterval(intervalo)
    iniciarMapa()
}

// funcion que usa una operacion matematica para generar un numero aleatorio entre un rango definido, se asigna un rango distinto dependiendo de la necesidad
function aleatorio(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min)
}
//HOLAA
// pinta la mascota y el mapa, la mascota se pinta con la diferencia de que se pintan las coordenadas en tiempo real de la mascota y poder llamar a la funcion "enviarPosicion" con esta informacion
function pintarMascotaYJuego() {
    miPersonaje.x = miPersonaje.x + miPersonaje.velocidadX
    miPersonaje.y = miPersonaje.y + miPersonaje.velocidadY

    miPersonaje.x = Math.max(0, Math.min(miPersonaje.x, mapaJuego.width - miPersonaje.ancho))
    miPersonaje.y = Math.max(0, Math.min(miPersonaje.y, mapaJuego.height - miPersonaje.alto))
    lienzo.clearRect(0,0, mapaJuego.width, mapaJuego.height)
    lienzo.drawImage(
        fondoBatalla,
        0,
        0,
        mapaJuego.width,
        mapaJuego.height,
    )
    
    miPersonaje.pintarMascota()

    if (modoJuego === "multijugador") {
        socket.emit("mover", {
            jugadorId: jugadorId,
            x: miPersonaje.x,
            y: miPersonaje.y
        })
    }

    personajesEnemigos.forEach(function (enemigo) {
        if (enemigo != undefined) {
            enemigo.pintarMascota()
            colisiones(enemigo)
        }
    })
}

// envia la posicion en tiempo real de la mascota al servidor, para que otros jugadores puedan ver el movimiento de las mascotas. Tambien evalua si la mascota enemiga existe, si no existe crea todos los valores necesarios para que la mascota exista y todo funcione correctamente


// funcion con condicional switch que evalua que tecla fisica fue presionada en un disposisitivo no movil para ejecutar cierta funcion para cada grupo de casos y mover al personaje segun la tecla presionada
function teclas(event) {
    switch (event.key) {
        case "ArrowUp":
        case "W":
        case "w":
            moverArriba()
            break
        case "ArrowLeft":
        case "A":
        case "a":
            moverIzquierda()
            break
        case "ArrowDown":
        case "S":
        case "s":
            moverAbajo()
            break
        case "ArrowRight":
        case "D":
        case "d":
            moverDerecha()
            break
        default:
            break
    }
}

// funciones para el movimiento del personaje, tambien se reinicia la inactividad cuando alguna de las funciones se ejecuta
function moverArriba() {
    miPersonaje.velocidadY = -5
    ultimoMovimiento = Date.now()
}

function moverAbajo() {
    miPersonaje.velocidadY = 5
    ultimoMovimiento = Date.now()
}

function moverIzquierda() {
    miPersonaje.velocidadX = -5
    ultimoMovimiento = Date.now()
}

function moverDerecha() {
    miPersonaje.velocidadX = 5
    ultimoMovimiento = Date.now()
}

function detenerMovimiento() {
    miPersonaje.velocidadX = 0
    miPersonaje.velocidadY = 0
}

// lo mismo de arriba pero para el movimiento en dispositivo movil
btnArriba.addEventListener("touchstart", e => {
  e.preventDefault()
  moverArriba()
})

btnArriba.addEventListener("touchend", e => {
  e.preventDefault()
  detenerMovimiento()
})

btnAbajo.addEventListener("touchstart", e => {
  e.preventDefault()
  moverAbajo()
})

btnAbajo.addEventListener("touchend", e => {
  e.preventDefault()
  detenerMovimiento()
})

btnIzquierda.addEventListener("touchstart", e => {
  e.preventDefault()
  moverIzquierda()
})

btnIzquierda.addEventListener("touchend", e => {
  e.preventDefault()
  detenerMovimiento()
})

btnDerecha.addEventListener("touchstart", e => {
  e.preventDefault()
  moverDerecha()
})

btnDerecha.addEventListener("touchend", e => {
  e.preventDefault()
  detenerMovimiento()
})

// obtiene la mascota del jugador
function obtenerObjetoMascota() {
    for (let i = 0; i < personajes.length; i++) {
        if (guardarMascota === personajes[i].nombre) {
            return personajes[i]
        }
    }
}

// funcion que detecta colision entre 2 jugadores
function colisiones(enemigo) {
    const arribaMascota = miPersonaje.y
    const abajoMascota = miPersonaje.y + miPersonaje.alto
    const derechaMascota = miPersonaje.x + miPersonaje.ancho
    const izquierdaMascota = miPersonaje.x

    const arribaEnemigo = enemigo.y
    const abajoEnemigo = enemigo.y + enemigo.alto
    const derechaEnemigo = enemigo.x + enemigo.ancho
    const izquierdaEnemigo = enemigo.x

    if(
        abajoMascota < arribaEnemigo ||
        arribaMascota > abajoEnemigo ||
        derechaMascota < izquierdaEnemigo ||
        izquierdaMascota > derechaEnemigo
    ) {
        return
    }

    if(enemigo.x == undefined || enemigo.y == undefined) {
        return
    }

    if (enemigo.enCombate) {
        mostrarAvisoMapa("Este jugador ya está en combate")
        return
    }

    detenerMovimiento()
    clearInterval(intervalo)
    enMapa = false    
    seleccionarMascotaEnemigo(enemigo)
    console.log("Hubo colision");

    enemigoId = enemigo.id
    if (modoJuego === "multijugador") {
        socket.emit("iniciarCombate", { enemigoId: enemigoId })
    }
    sectionCanvasJuego.style.display = "none"
    sectionAtaque.style.display = "flex"
    
    iniciarMusicaCombate()
}


let timeoutAviso
function mostrarAvisoMapa(texto) {
    const aviso = document.getElementById("aviso-mapa")
    if (!aviso) return
    aviso.innerText = texto
    clearTimeout(timeoutAviso)
    timeoutAviso = setTimeout(() => {
        aviso.innerText = ""
    }, 1000) // 1 segundo
}

window.addEventListener("click", () => {
    if (elementalMusica.paused) {
        elementalMusica.play().catch(() => {})
    }
}, { once: true })

window.addEventListener("load", iniciarJuego)