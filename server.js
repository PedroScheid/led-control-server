// =============================================================
//  Servidor de controle de LED  -  Node.js + Express
//  -------------------------------------------------------------
//  A pagina web altera o estado do LED.  O ESP32 NAO hospeda
//  a pagina: ele apenas CONSULTA (polling) o estado periodicamente
//  no endpoint /led/status e acende/apaga o LED de acordo.
// =============================================================

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Estado do LED guardado em memoria (true = ligado, false = desligado)
let ledState = false;

// Permite que o ESP32 (e qualquer cliente) acesse a API sem bloqueio CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.json());

// Serve a pagina web (pasta /public)
app.use(express.static(path.join(__dirname, 'public')));

// -------------------------------------------------------------
//  API
// -------------------------------------------------------------

// Endpoint consultado pelo ESP32 (polling).
// Resposta enxuta para gastar pouca banda: { "led": "on" | "off" }
app.get('/led/status', (req, res) => {
  res.json({ led: ledState ? 'on' : 'off' });
});

// A pagina web usa este endpoint para LIGAR / DESLIGAR.
// Corpo esperado: { "state": "on" } ou { "state": "off" } ou { "state": "toggle" }
app.post('/led', (req, res) => {
  const { state } = req.body;
  if (state === 'on') ledState = true;
  else if (state === 'off') ledState = false;
  else if (state === 'toggle') ledState = !ledState;
  else return res.status(400).json({ error: "state deve ser 'on', 'off' ou 'toggle'" });

  console.log(`[${new Date().toISOString()}] LED -> ${ledState ? 'ON' : 'OFF'}`);
  res.json({ led: ledState ? 'on' : 'off' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(`ESP32 deve consultar: http://<IP_DO_SERVIDOR>:${PORT}/led/status`);
});
