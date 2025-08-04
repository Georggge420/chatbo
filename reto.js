const fs = require("fs");

const verifyToken = "tokenFalso";

module.exports = (req, res) => {
    const hubVerifyToken = req.query["hub.verify_token"];
    const hubChallegne = req.query["hub.challenge"];

    fs.appendFileSync("debug_log.txt",
        `${new Date().toISOString} - Get Request: ${JSON.stringify(req.query)} \n`);
    
    if (hubVerifyToken === verifyToken) {
        res.status(200).send(hubChallegne); //responder el desafio
    }else{
        fs.appendFileSync("debug_log.txt",
        `${new Date().toISOString} - token Request: ${hubVerifyToken} \n`);

        res.status(403).send("Verificacion fallida")
    }
}

