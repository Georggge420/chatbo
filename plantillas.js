const axios = require("axios");
const fs = require("fs");

const WHATSAPP_TOKEN = "EAAIaPvRfKywBPJIV6zCVsODxccclZB1eQCOqaZA0whl8MTAgQ1byZC3yynq5JXZAzPM3ohv4xJFZCKVQbavp6xQYZAmr2vYXOrNllpNNQkuFQfGvTSAENPRxRVSl3AzZAVRtgOUsChXoKzKgwKFFSaBZCauTERLc1KiZCx96WEfiFqZAdo8CyC8vgCftZAY8vdjtlgQwAZDZD";
const PHONE_NUMBER_ID = "726625940527070"; 
const WHATSAPP_API_URL = `https://graph.facebook.com/v23.0/${PHONE_NUMBER_ID}/messages`;

async function enviarPlantilla(to, templateName, parameters = []) {
    console.log(`🧪 DEBUG: Enviando plantilla "${templateName}" a "${to}"`);
    console.log(`🧪 PHONE_NUMBER_ID: ${PHONE_NUMBER_ID}`);

    try {
        const data = {
            messaging_product: "whatsapp",
            to: to,
            type: "template",
            template: {
                name: templateName,
                language: {
                    code: "es_MX"
                },
                components: parameters.length > 0 ? [
                    {
                        type: "body",
                        parameters: parameters.map(param => ({
                            type: "text",
                            text: param
                        }))
                    }
                ] : []
            }
        };

        const response = await axios.post(WHATSAPP_API_URL, data, {
            headers: {
                'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        fs.appendFileSync(
            "plantillas_log.txt",
            `${new Date().toISOString()} - Plantilla enviada: ${templateName} a ${to} - Response: ${response.status}\n`
        );

        return response.data;
    } catch (error) {
        console.error("Error enviando plantilla:", error.response?.data || error.message);
        
        fs.appendFileSync(
            "plantillas_error_log.txt",
            `${new Date().toISOString()} - Error: ${templateName} a ${to} - ${error.message}\n`
        );
        
        throw error;
    }
}

async function enviarBotones(to, bodyText, buttons) {
    try {
        const data = {
            messaging_product: "whatsapp",
            to: to,
            type: "interactive",
            interactive: {
                type: "button",
                body: {
                    text: bodyText
                },
                action: {
                    buttons: buttons.map((btn, index) => ({
                        type: "reply",
                        reply: {
                            id: btn.id,
                            title: btn.title
                        }
                    }))
                }
            }
        };

        const response = await axios.post(WHATSAPP_API_URL, data, {
            headers: {
                'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        fs.appendFileSync(
            "botones_log.txt",
            `${new Date().toISOString()} - Botones enviados a ${to} - Response: ${response.status}\n`
        );

        return response.data;
    } catch (error) {
        console.error("Error enviando botones:", error.response?.data || error.message);
        throw error;
    }
}

// Función para enviar texto simple
async function enviarTexto(to, message) {
    try {
        const data = {
            messaging_product: "whatsapp",
            to: to,
            type: "text",
            text: {
                body: message
            }
        };

        const response = await axios.post(WHATSAPP_API_URL, data, {
            headers: {
                'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        return response.data;
    } catch (error) {
        console.error("Error enviando texto:", error.response?.data || error.message);
        throw error;
    }
}

// Plantillas específicas del chatbot turístico (usando nombres exactos de Meta)
const bienvenida_inicial = async (to) => {
        console.log(`✅ [TEST MODE] Enviando bienvenida_inicial a ${to}`);
    return { status: "test_ok", message: "Plantilla enviada (modo test)" };
};

const solicitar_identificacion = async (to) => {
    console.log(`✅ [TEST MODE] Enviando solicitar_identificacion a ${to}`);
    return { status: "test_ok", message: "Plantilla enviada (modo test)" };
    // return await enviarPlantilla(to, "solicitar_identificacion");
};  

const usuario_existente = async (to) => {
        console.log(`✅ [TEST MODE] Enviando usuario_existente a ${to}`);
    return { status: "test_ok", message: "Plantilla enviada (modo test)" };
};

const usuario_encontrado = async (to, nombreUsuario) => {
    console.log(`✅ [TEST MODE] Enviando usuario_encontrado a ${to} - Usuario: ${nombreUsuario}`);
    return { status: "test_ok", message: "Plantilla enviada (modo test)" };
    // return await enviarPlantilla(to, "usuario_encontrado", [nombreUsuario]);
};


const usuario_no_encontrado = async (to) => {
    console.log(`✅ [TEST MODE] Enviando usuario_no_encontrado a ${to}`);
    return { status: "test_ok", message: "Plantilla enviada (modo test)" };
    // return await enviarPlantilla(to, "usuario_no_encontrado");
};

const registro_nuevo_usuario = async (to) => {
    return await enviarPlantilla(to, "registro_nuevo_usuario");
};

const menu_principal = async (to, nombreUsuario) => {
    console.log(`✅ [TEST MODE] Enviando menu_principal a ${to} - Usuario: ${nombreUsuario}`);
    return { status: "test_ok", message: "Plantilla enviada (modo test)" };
    // return await enviarPlantilla(to, "menu_principal", [nombreUsuario]);
};

const buscar_vuelos_datos = async (to) => {
    return await enviarPlantilla(to, "buscar_vuelos_datos");
};

const vuelos_encontrados = async (to, cantidad, listaVuelos) => {
    return await enviarPlantilla(to, "vuelos_encontrados", [cantidad, listaVuelos]);
};

const confirmar_vuelo = async (to, origen, destino, fechaIda, fechaVuelta, precio, pasajeros) => {
    return await enviarPlantilla(to, "confirmar_vuelo", [origen, destino, fechaIda, fechaVuelta, precio, pasajeros]);
};

const buscar_hoteles_datos = async (to) => {
    return await enviarPlantilla(to, "buscar_hoteles_datos");
};

const hoteles_encontrados = async (to, cantidad, listaHoteles) => {
    return await enviarPlantilla(to, "hoteles_encontrados", [cantidad, listaHoteles]);
};

const confirmar_hotel = async (to, nombre, destino, checkin, checkout, huespedes, habitaciones, precio) => {
    return await enviarPlantilla(to, "confirmar_hotel", [nombre, destino, checkin, checkout, huespedes, habitaciones, precio]);
};

const buscar_paquetes_datos = async (to) => {
    return await enviarPlantilla(to, "buscar_paquetes_datos");
};

const paquetes_encontrados = async (to, cantidad, listaPaquetes) => {
    return await enviarPlantilla(to, "paquetes_encontrados", [cantidad, listaPaquetes]);
};

const confirmar_paquete = async (to, nombre, destino, tipo, duracion, personas, fechaInicio, precio) => {
    return await enviarPlantilla(to, "confirmar_paquete", [nombre, destino, tipo, duracion, personas, fechaInicio, precio]);
};

const mostrar_reservas = async (to, listaReservas) => {
    return await enviarPlantilla(to, "mostrar_reservas", [listaReservas]);
};

const sin_reservas = async (to) => {
    return await enviarPlantilla(to, "sin_reservas");
};

const menu_reservas = async (to) => {
    return await enviarPlantilla(to, "menu_reservas");
};

const confirmacion_reserva = async (to, numeroReserva, tipoReserva, total, fecha) => {
    return await enviarPlantilla(to, "confirmacion_reserva", [numeroReserva, tipoReserva, total, fecha]);
};


const no_entendido = async (to) => {
    console.log(`✅ [TEST MODE] Enviando no_entendido a ${to}`);
    return { status: "test_ok", message: "Plantilla enviada (modo test)" };
    // return await enviarPlantilla(to, "no_entendido");
};

const ayuda_general = async (to) => {
    return await enviarPlantilla(to, "ayuda_general");
};

const despedida = async (to) => {
    return await enviarPlantilla(to, "despedida");
};

// Funciones auxiliares para conectar con tus APIs PHP
const consultarUsuario = async (telefono) => {
    try {
        const response = await axios.get(`http://127.0.0.1/chatbot/users.php?telefono=${telefono}`);
        return response.data;
    } catch (error) {
        console.error("Error consultando usuario:", error.message);
        return null;
    }
};

const crearUsuario = async (nombre, email, telefono) => {
    try {
        const response = await axios.post(`http://127.0.0.1/chatbot/users.php`, {
            nombre: nombre,
            email: email,
            telefono: telefono
        });
        return response.data;
    } catch (error) {
        console.error("Error creando usuario:", error.message);
        return null;
    }
};

const buscarVuelos = async (origen, destino, fechaIda, pasajeros, clase) => {
    try {
        const params = new URLSearchParams({
            origen,
            destino,
            fecha_ida: fechaIda,
            pasajeros,
            clase
        });
        
        const response = await axios.get(`http://127.0.0.1/chatbot/vuelos.php?${params}`);
        return response.data;
    } catch (error) {
        console.error("Error buscando vuelos:", error.message);
        return null;
    }
};

module.exports = {
    // Funciones de envío
    enviarPlantilla,
    enviarBotones,
    enviarTexto,
    
    // Plantillas específicas (nombres exactos de Meta)
    bienvenida_inicial,
    solicitar_identificacion,
    usuario_existente,
    usuario_encontrado,
    usuario_no_encontrado,
    registro_nuevo_usuario,
    menu_principal,
    buscar_vuelos_datos,
    vuelos_encontrados,
    confirmar_vuelo,
    buscar_hoteles_datos,
    hoteles_encontrados,
    confirmar_hotel,
    buscar_paquetes_datos,
    paquetes_encontrados,
    confirmar_paquete,
    mostrar_reservas,
    sin_reservas,
    menu_reservas,
    confirmacion_reserva,
    no_entendido,
    ayuda_general,
    despedida,
    
    // Funciones de API
    consultarUsuario,
    crearUsuario,
    buscarVuelos
};