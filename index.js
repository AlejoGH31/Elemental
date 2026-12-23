// Servidor y dependencias/librerias
const express = require("express")
const cors = require("cors")
const http = require("http")
const { Server } = require("socket.io")
const app = express()
const server = http.createServer(app)

app.use(express.static("public"))
app.use(cors())
app.use(express.json())

require("dotenv").config()
const mysql = require("mysql2/promise")

const db = mysql.createPool({
    uri: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
})

// Prueba rápida al arrancar el servidor
db.query("SELECT 1")
    .then(() => console.log("Conectado a MySQL en Aiven"))
    .catch((err) => console.error("Error conectando a MySQL:", err.message))

const io = new Server(server, {
    cors: {
        origin: "*"
    }
})

//variable globlal que almacena a todos los jugadores
let jugadores = []

// clase con toda la informacion de cada jugador
class Jugador {
    constructor(id) {
        this.id = id
        this.ultimoLatido = Date.now() // 🔥 NUEVO
        this.enCombate = false
        this.oponenteId = null
    }

    asignarMascota(mascota) {
        this.mascota = mascota
    }

    actualizarPosicion(x, y) {
        this.x = x
        this.y = y
    }

    asignarAtaques(ataques) {
        this.ataques = ataques
    }
}

// la mascota de cada jugador
class Mascota {
    constructor(nombre) {
        this.nombre = nombre
    }
}

io.on("connection", (socket) => {
    const jugador = new Jugador(socket.id)
    jugadores.push(jugador)

    socket.on("iniciarCombate", (data) => {
    const jugador = jugadores.find(j => j.id === socket.id)
    const enemigo = jugadores.find(j => j.id === data.enemigoId)

    if (!jugador || !enemigo) return
    // Si el enemigo ya pelea con otro distinto a mí, no deja entrar
    if (enemigo.enCombate && enemigo.oponenteId !== socket.id) return
    if (jugador.enCombate && jugador.oponenteId === enemigo.id) return

    jugador.enCombate = true
    jugador.oponenteId = enemigo.id
    enemigo.enCombate = true
    enemigo.oponenteId = jugador.id

    // 👇 NUEVO: le avisa directo al enemigo para meterlo al combate
    io.to(enemigo.id).emit("combateIniciado", {
        enemigoId: jugador.id,
        mascota: jugador.mascota ? jugador.mascota.nombre : ""
    })
    })

    socket.on("identificarJugador", async (idGuardado) => {
    try {
        if (idGuardado) {
            const [rows] = await db.query(
                "SELECT jugador_id FROM Jugadores WHERE jugador_id = ?",
                [idGuardado]
            )
            if (rows.length > 0) {
                return socket.emit("jugadorAsignado", { jugadorId: rows[0].jugador_id })
            }
        }

        // Jugador nuevo: MySQL le asigna el siguiente AUTO_INCREMENT (1, 2, 3...)
        const [result] = await db.query("INSERT INTO Jugadores () VALUES ()")
        socket.emit("jugadorAsignado", { jugadorId: result.insertId })
    } catch (err) {
        console.error("Error asignando jugador:", err.message)
    }
})
    console.log("Jugador conectado:", socket.id)

    // 🔥 SELECCIONAR MASCOTA
    socket.on("seleccionarMascota", (data) => {
        const nombre = data.mascota || ""
        const mascota = new Mascota(nombre)

        const jugadorIndex = jugadores.findIndex((jugador) => socket.id === jugador.id)

        if (jugadorIndex >= 0) {
            jugadores[jugadorIndex].asignarMascota(mascota)
        }

        console.log(jugadores)
        console.log(socket.id)
    })

    // 🔥 MOVIMIENTO
    socket.on("mover", (data) => {

        const jugador = jugadores.find(j => j.id === socket.id)

        if (jugador) {
            jugador.x = data.x
            jugador.y = data.y
        }

    })

    // 🔥 ATAQUES
    socket.on("ataque", (data) => {
    const jugador = jugadores.find(j => j.id === socket.id)
    const enemigo = jugadores.find(j => j.id === data.enemigoId)

    if (jugador) {
        jugador.ataques = data.ataque
    }

    io.to(data.enemigoId).emit("ataqueEnemigo", {
        jugadorId: socket.id,
        ataque: data.ataque
    })

    // Si ambos ya atacaron, se termina el combate y se liberan
    if (jugador && enemigo && jugador.ataques && enemigo.ataques) {
        jugador.enCombate = false
        jugador.oponenteId = null
        enemigo.enCombate = false
        enemigo.oponenteId = null
    }
    })

    socket.on("volverAlMapa", (data) => {
    const jugador = jugadores.find(j => j.id === socket.id)

    if (jugador) {
        jugador.x = data.x
        jugador.y = data.y
        jugador.enCombate = false
        jugador.oponenteId = null
        jugador.ataques = null
    }
    })

    // 🔥 DESCONEXIÓN REAL
    socket.on("disconnect", () => {
    console.log("Jugador desconectado:", socket.id)

    const jugador = jugadores.find(j => j.id === socket.id)
    if (jugador && jugador.enCombate && jugador.oponenteId) {
        const oponente = jugadores.find(j => j.id === jugador.oponenteId)
        if (oponente) {
            oponente.enCombate = false
            oponente.oponenteId = null
            io.to(oponente.id).emit("rivalDesconectado")
        }
    }

    jugadores = jugadores.filter(j => j.id !== socket.id)
    })

    socket.on("heartbeat", () => {
        const jugador = jugadores.find(j => j.id === socket.id)

        if (jugador) {
            jugador.ultimoLatido = Date.now()
        }
    })
    }) // ✅

setInterval(() => {
    io.emit("estado", jugadores)
}, 50)

setInterval(() => {
    const ahora = Date.now()

    jugadores = jugadores.filter(jugador => {
        if (ahora - jugador.ultimoLatido > 60000) {
            console.log("Jugador eliminado por inactividad:", jugador.id)
            return false
        }
        return true
    })
}, 2000)

// puerto del servidor en local
const PORT = process.env.PORT || 8080

server.listen(PORT, "0.0.0.0", () => {
    console.log("Servidor funcionando")
})