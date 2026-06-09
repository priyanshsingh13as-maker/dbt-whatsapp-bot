require("dotenv").config();
const express = require("express");
const axios = require("axios");
const { handleMessage } = require("./src/bot");

const app = express();
app.use(express.json());

const {
  WHATSAPP_TOKEN,       // Your WhatsApp Cloud API token
  WHATSAPP_PHONE_ID,    // Your Phone Number ID from Meta dashboard
  VERIFY_TOKEN,         // A secret string you choose for webhook verification
  PORT = 3000
} = process.env;

const WA_API = `https://graph.facebook.com/v19.0/${WHATSAPP_PHONE_ID}/messages`;

// ── SEND MESSAGE TO WHATSAPP ──
async function sendMessage(payload) {
  try {
    await axios.post(WA_API, payload, {
      headers: {
        Authorization: `Bearer ${WHATSAPP_TOKEN}`,
        "Content-Type": "application/json"
      }
    });
  } catch (err) {
    const errData = err.response?.data;
    console.error("❌ Send error:", JSON.stringify(errData || err.message));
  }
}

// ── WEBHOOK VERIFICATION (Meta requires this) ──
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ Webhook verified!");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// ── INCOMING MESSAGE HANDLER ──
app.post("/webhook", async (req, res) => {
  res.sendStatus(200); // Always respond immediately to Meta

  try {
    const body = req.body;
    if (body.object !== "whatsapp_business_account") return;

    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        const value = change.value;
        if (!value?.messages) continue;

        for (const message of value.messages) {
          const from = message.from; // sender's phone number
          let messageBody = "";
          let buttonId = null;
          let messageType = message.type;

          if (messageType === "text") {
            messageBody = message.text?.body || "";
          } else if (messageType === "interactive") {
            const interactive = message.interactive;
            if (interactive.type === "button_reply") {
              buttonId = interactive.button_reply.id;
              messageBody = interactive.button_reply.title;
            } else if (interactive.type === "list_reply") {
              buttonId = interactive.list_reply.id;
              messageBody = interactive.list_reply.title;
            }
          }

          console.log(`📨 From ${from}: [${messageType}] "${messageBody}" (id: ${buttonId || "none"})`);

          // Get responses from bot logic
          const responses = await handleMessage(from, messageType, messageBody, buttonId);

          // Send each response sequentially
          for (const response of responses) {
            await sendMessage(response);
            // Small delay between messages to maintain order
            await new Promise(r => setTimeout(r, 300));
          }
        }
      }
    }
  } catch (err) {
    console.error("❌ Webhook error:", err.message);
  }
});

// ── HEALTH CHECK ──
app.get("/", (req, res) => {
  res.json({
    status: "✅ DBT Cafe WhatsApp Bot is running!",
    bot: "DBT Cafe",
    version: "1.0.0"
  });
});

app.listen(PORT, () => {
  console.log(`\n☕ DBT Cafe WhatsApp Bot`);
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Webhook URL: https://YOUR_DOMAIN/webhook\n`);
});
