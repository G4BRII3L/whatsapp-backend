require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const WHATSAPP_PHONE_ID = process.env.WHATSAPP_PHONE_ID;
const DEFAULT_TO = process.env.WHATSAPP_DEFAULT_TO;

// Rota básica só para teste rápido
app.get("/", (req, res) => {
  res.send("Backend WhatsApp OK");
});

// Rota de teste para ver se o envio funciona
app.get("/api/test", async (req, res) => {
  try {
    await axios.post(
      `https://graph.facebook.com/v19.0/${WHATSAPP_PHONE_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: DEFAULT_TO,
        type: "text",
        text: { body: "Teste OK! Seu backend está funcionando (Render/Local)." },
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.json({ ok: true, message: "Mensagem enviada" });
  } catch (error) {
    console.error("Erro ao enviar mensagem:", error.response?.data || error.message);
    res
      .status(500)
      .json({ error: error.response?.data || error.message || "Erro desconhecido" });
  }
});

// Rota que será chamada pelo seu site quando criar uma solicitação
app.post("/api/whatsapp/solicitacao", async (req, res) => {
  const solicitacao = req.body;

  const mensagem = `
📌 Nova solicitação criada:
• Número: ${solicitacao.numero}
• Fornecedor: ${solicitacao.fornecedorNome}
• Valor: R$ ${solicitacao.valor}
• Vencimento: ${solicitacao.vencimento}
• Solicitante: ${solicitacao.solicitante}
• Contato: ${solicitacao.solicitanteNumero}
• Email: ${solicitacao.solicitanteEmail}
  `;

  try {
    await axios.post(
      `https://graph.facebook.com/v19.0/${WHATSAPP_PHONE_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: DEFAULT_TO,
        type: "text",
        text: { body: mensagem },
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.json({ ok: true, message: "Notificação enviada" });
  } catch (error) {
    console.error("Erro ao enviar mensagem de solicitação:", error.response?.data || error.message);
    res
      .status(500)
      .json({ error: error.response?.data || error.message || "Erro desconhecido" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend WhatsApp rodando na porta ${PORT}`);
});
