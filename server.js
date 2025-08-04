const express = require("express");
const cors = require("cors");
const path = require("path");
const axios = require("axios");
const fs = require("fs");
const reto = require("./reto");
const mensajes = require("./mensajes");  // ← Importar mensajes
const app = express();
app.use(express.json());

//Configuracion de CORS
app.use(
    cors({
        origin:"http://localhost:3000",
        methods: "GET,POST,PUT,DELETE",
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

// Usar /server en lugar de /webhook
app.get("/server", reto);      // ← Para verificación
app.post("/server", mensajes); // ← Para mensajes

const apiBaseUrl = "http://127.0.0.1/chatbot";
const authToken = "Bearer EAAIaPvRfKywBPJIV6zCVsODxccclZB1eQCOqaZA0whl8MTAgQ1byZC3yynq5JXZAzPM3ohv4xJFZCKVQbavp6xQYZAmr2vYXOrNllpNNQkuFQfGvTSAENPRxRVSl3AzZAVRtgOUsChXoKzKgwKFFSaBZCauTERLc1KiZCx96WEfiFqZAdo8CyC8vgCftZAY8vdjtlgQwAZDZD";

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});