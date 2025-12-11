require("dotenv").config();

const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors()); // permite chamadas do seu front-end
app.use(express.json());

// Lê configs do .env
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const WHATSAPP_PHONE_ID = process.env.WHATSAPP_PHONE_ID;
const WHATSAPP_DEFAULT_TO = process.env.WHATSAPP_DEFAULT_TO;

// Função que chama a API do WhatsApp
async function enviarMensagemWhatsApp(texto, numeroDestino = WHATSAPP_DEFAULT_TO) {
  if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_ID) {
    console.error("Token ou Phone ID não configurados.");
    return;
  }

  if (!numeroDestino) {
    console.error("Nenhum número de destino informado.");
    return;
  }

  // Mantém só dígitos (remove +, espaços, etc.)
  numeroDestino = numeroDestino.replace(/\D/g, "");

  const url = `https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_ID}/messages`;

  try {
    const response = await axios.post(
      url,
      {
        messaging_product: "whatsapp",
        to: numeroDestino,
        type: "text",
        text: { body: texto },
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("📨 WhatsApp enviado com sucesso:", response.data);
  } catch (error) {
    console.error(
      "❌ Erro ao enviar mensagem WhatsApp:",
      error.response?.data || error.message
    );
  }
}

// Rota de teste simples
app.get("/api/test", async (req, res) => {
  await enviarMensagemWhatsApp("Teste simples de WhatsApp via backend Node.");
  res.json({ ok: true, message: "Mensagem de teste enviada. Verifique seu WhatsApp." });
});

// Rota que seu front-end vai chamar quando salvar uma solicitação
app.post("/api/whatsapp/solicitacao", async (req, res) => {
  const solicitacao = req.body;

  // Aqui você monta a mensagem do jeito que quiser
  const mensagem = [
    "📌 Nova solicitação de boleto!",
    "",
    solicitacao.numero ? `Número: ${solicitacao.numero}` : "",
    solicitacao.fornecedorNome ? `Fornecedor: ${solicitacao.fornecedorNome}` : "",
    solicitacao.valor ? `Valor: R$ ${solicitacao.valor}` : "",
    solicitacao.vencimento ? `Vencimento: ${solicitacao.vencimento}` : "",
    solicitacao.solicitante ? `Solicitante: ${solicitacao.solicitante}` : "",
    solicitacao.solicitanteNumero ? `Telefone: ${solicitacao.solicitanteNumero}` : "",
  ]
    .filter((linha) => linha !== "")
    .join("\n");

  try {
    await enviarMensagemWhatsApp(mensagem);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: "Erro ao enviar WhatsApp" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`🚀 Backend WhatsApp rodando na porta ${port}`);
});
