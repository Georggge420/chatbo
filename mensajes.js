const path = require("path");
const axios = require("axios");
const fs = require("fs");
const {
    bienvenida_inicial,
    solicitar_identificacion,
    usuario_existente,
    usuario_encontrado,
    usuario_no_encontrado,
    registro_nuevo_usuario,
    menu_principal,
    buscar_vuelos_datos,
    buscar_hoteles_datos,
    buscar_paquetes_datos,
    mostrar_reservas,
    sin_reservas,
    no_entendido,
    ayuda_general,
    despedida,
    consultarUsuario,
    crearUsuario
} = require("./plantillas");

// Sistema de estados de usuario (temporal en memoria)
const userStates = {};

module.exports = async (req, res) => {
    const data = req.body;
    fs.appendFileSync(
        "debug_post_log.txt",
        `${new Date().toISOString()} - Post Request: ${JSON.stringify(data)}\n`
    );

    try {
        const msg = data?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
        if (!msg) return res.status(400).send("No se encontraron mensajes");

        const from = msg.from;
        const text = msg.text?.body?.toLowerCase() || "";
        const btnReply = msg.interactive?.button_reply?.id || "";
        const quickReply = msg.interactive?.list_reply?.id || "";

        // Obtener o inicializar estado del usuario
        if (!userStates[from]) {
            userStates[from] = {
                state: "inicial",
                userData: null,
                tempData: {}
            };
        }

        let userState = userStates[from];

        // Diccionario de saludos
        const palabraClaveSaludo = [
            'h', 'hola', 'hola papu', 'ola', 'buenas', 'buenas tardes', 'buenas noches',
            'buen dia', 'buenos dias', 'buenos días', 'buena tarde', 'buena noche',
            'q onda', 'que onda', 'qué onda', 'que pedo', 'que tranza', 'qué tal',
            'ola papu', 'como estas?', 'cómo estás?', 'como estas', 'cómo estás',
            'que tal?', 'qué tal?', 'como va?', 'cómo va?', 'todo bien?', 'todo bien',
            'hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening',
            'good night', 'howdy', 'greetings', 'whats up', "what's up", 'sup',
            'how are you?', 'how are you', 'how you doing?', 'how you doing',
            'saludos', 'disculpe', 'disculpa', 'excuse me', 'pardon', 'perdón',
            'holaa', 'hooola', 'holi', 'holiii', 'holaaa', 'olaaa', 'heyyy', 'hiii',
            'disculpen', 'una pregunta', 'necesito ayuda', 'help', 'ayuda',
            'información', 'info', 'consulta', 'pregunta', 'question', 'menu',
            "puñetas"
        ];

        // Comandos especiales
        const comandosEspeciales = ['menu', 'ayuda', 'help', 'inicio', 'salir', 'bye', 'adios', 'adiós'];

        // Determinar acción
        let action = "";
        
        // Verificar comandos especiales primero
        if (comandosEspeciales.includes(text)) {
            if (['menu', 'inicio'].includes(text)) {
                action = "menu_principal";
            } else if (['ayuda', 'help'].includes(text)) {
                action = "ayuda";
            } else if (['salir', 'bye', 'adios', 'adiós'].includes(text)) {
                action = "despedida";
            }
        }
        // Verificar saludos
        else if (palabraClaveSaludo.some((saludo) => text.includes(saludo))) {
            action = "saludo";
        }
        // Verificar respuestas de botones
        else if (btnReply) {
            action = "boton_" + btnReply.toLowerCase();
        }
        // Verificar respuestas de lista
        else if (quickReply) {
            action = "lista_" + quickReply.toLowerCase();
        }
        // Verificar estado del usuario
        else if (userState.state !== "inicial") {
            action = "estado_" + userState.state;
        }

        // Log para debug
        fs.appendFileSync(
            "debug_actions_log.txt",
            `${new Date().toISOString()} - Usuario: ${from}, Estado: ${userState.state}, Acción: ${action}, Texto: ${text}, Botón: ${btnReply}\n`
        );

        // Procesar acciones
        switch (action) {
            case "saludo":
                await bienvenida_inicial(from);
                setTimeout(async () => {
                    await solicitar_identificacion(from);
                    userState.state = "esperando_identificacion";
                }, 1000);
                break;

            case "boton_si_tengo_cuenta":
                await usuario_existente(from);
                userState.state = "esperando_telefono";
                break;

            case "boton_no_crear_cuenta":
                await registro_nuevo_usuario(from);
                userState.state = "esperando_registro";
                break;

            case "estado_esperando_telefono":
                // Buscar usuario por teléfono
                const usuario = await consultarUsuario(text);
                if (usuario && usuario.nombre) {
                    userState.userData = usuario;
                    userState.state = "autenticado";
                    await usuario_encontrado(from, usuario.nombre);
                    setTimeout(async () => {
                        await menu_principal(from, usuario.nombre);
                    }, 1000);
                } else {
                    await usuario_no_encontrado(from);
                    userState.state = "usuario_no_encontrado";
                }
                break;

            case "boton_intentar_otro_numero":
                await usuario_existente(from);
                userState.state = "esperando_telefono";
                break;

            case "boton_crear_cuenta_nueva":
                await registro_nuevo_usuario(from);
                userState.state = "esperando_registro";
                break;

            case "estado_esperando_registro":
                // Procesar registro de nuevo usuario
                const lineas = text.split('\n');
                if (lineas.length >= 3) {
                    const nombre = lineas[0].trim();
                    const email = lineas[1].trim();
                    const telefono = lineas[2].trim();
                    
                    const nuevoUsuario = await crearUsuario(nombre, email, telefono);
                    if (nuevoUsuario) {
                        userState.userData = { nombre, email, telefono };
                        userState.state = "autenticado";
                        await usuario_encontrado(from, nombre);
                        setTimeout(async () => {
                            await menu_principal(from, nombre);
                        }, 1000);
                    } else {
                        await no_entendido(from);
                    }
                } else {
                    await registro_nuevo_usuario(from);
                }
                break;

            case "boton_buscar_vuelos":
                await buscar_vuelos_datos(from);
                userState.state = "esperando_datos_vuelos";
                break;

            case "boton_reservar_hoteles":
                await buscar_hoteles_datos(from);
                userState.state = "esperando_datos_hoteles";
                break;

            case "boton_paquetes_turisticos":
                await buscar_paquetes_datos(from);
                userState.state = "esperando_tipo_paquete";
                break;

            case "boton_mis_reservas":
                // Aquí conectarías con tu API de reservas
                const reservas = []; // await consultarReservas(userState.userData.id);
                if (reservas.length > 0) {
                    await mostrar_reservas(from, "Lista de reservas aquí");
                } else {
                    await sin_reservas(from);
                }
                break;

            case "menu_principal":
                if (userState.userData) {
                    await menu_principal(from, userState.userData.nombre);
                } else {
                    await bienvenida_inicial(from);
                    userState.state = "inicial";
                }
                break;

            case "ayuda":
                await ayuda_general(from);
                break;

            case "despedida":
                await despedida(from);
                userState.state = "inicial";
                userState.userData = null;
                break;

            default:
                await no_entendido(from);
                console.log(`Acción no reconocida: ${action}`);
        }

        res.status(200).send("EVENT_RECEIVED");
    } catch (err) {
        console.error("Error en el mensaje:", err);
        res.status(500).send("Error del servidor");
    }
};