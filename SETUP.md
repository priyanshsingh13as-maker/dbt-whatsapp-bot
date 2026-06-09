# DBT Cafe WhatsApp Bot — Setup Guide

## What This Bot Does
Your full DBT Cafe bot on WhatsApp:
- 📋 Full menu (44 items, 6 categories) with buttons
- 🛒 Order items → add to cart → confirm order
- ⭐ Bestsellers quick list
- 📅 Table booking (multi-step: name, phone, date, time, guests, occasion)
- 🚨 Complaint form (multi-step: category, name, phone, description)
- 🎁 Offers & promo codes
- 📍 Find Us with address & directions
- 📞 Contact details
- 🕐 Opening hours (highlights today)
- 📶 WiFi credentials
- 🚴 Delivery (Zomato/Swiggy)
- ⭐ Rating (1–5 stars)

---

## Step 1 — Meta Developer Setup (Free)

1. Go to https://developers.facebook.com
2. Click **My Apps → Create App**
3. Select **Business** → give it a name (e.g. "DBT Cafe Bot")
4. On the dashboard, find **WhatsApp** → click **Set Up**
5. You'll land on **API Setup** page — copy:
   - ✅ **Temporary Access Token** (valid 24 hrs for testing)
   - ✅ **Phone Number ID** (looks like: 123456789012345)
6. Under "To" field, add your own WhatsApp number for testing

---

## Step 2 — Deploy on Railway (Free)

1. Go to https://railway.app → Sign up with GitHub
2. Click **New Project → Deploy from GitHub repo**
   - Upload this folder as a GitHub repo first (or use Railway's CLI)
3. Railway will auto-detect Node.js and deploy
4. Go to **Settings → Domains** → click **Generate Domain**
   - You'll get a URL like: `https://dbt-cafe-bot.up.railway.app`
5. Go to **Variables** tab and add:
   ```
   WHATSAPP_TOKEN = (paste your Meta access token)
   WHATSAPP_PHONE_ID = (paste your Phone Number ID)
   VERIFY_TOKEN = dbt_cafe_secret_2024
   ```

---

## Step 3 — Connect Webhook to Meta

1. Back on Meta Developer Dashboard → WhatsApp → Configuration
2. Under **Webhook**, click **Edit**
3. Set:
   - **Callback URL:** `https://your-railway-url.up.railway.app/webhook`
   - **Verify Token:** `dbt_cafe_secret_2024`
4. Click **Verify and Save**
5. Under **Webhook Fields**, click **Subscribe** next to `messages`

---

## Step 4 — Test It!

Send a WhatsApp message to your test number. Try:
- "hi" → main menu appears
- "menu" → category list
- "cappuccino" → order flow starts
- "book a table" → booking flow starts
- "offers" → promo codes
- "wifi" → network & password

---

## Step 5 — Go Live (Get a Permanent Number)

For production (real customers), you need:
1. A **Meta Business Account** verified
2. A **new phone number** not used on any WhatsApp account
3. Submit your app for **Meta Business Verification**
4. Replace the temporary token with a **permanent System User Token**

Meta's docs: https://developers.facebook.com/docs/whatsapp/cloud-api/get-started

---

## File Structure
```
dbt-whatsapp-bot/
├── index.js          ← Express server + webhook handler
├── src/
│   ├── bot.js        ← All bot logic & conversation flows
│   ├── menu.js       ← Menu data & helpers
│   ├── messages.js   ← WhatsApp message formatters
│   └── sessions.js   ← Per-user cart & state tracking
├── package.json
├── .env.example      ← Copy to .env and fill in your keys
└── .gitignore
```

---

## Quick GitHub Upload

```bash
cd dbt-whatsapp-bot
git init
git add .
git commit -m "DBT Cafe WhatsApp Bot"
# Create a repo on github.com, then:
git remote add origin https://github.com/YOURNAME/dbt-whatsapp-bot.git
git push -u origin main
```

Then connect that GitHub repo to Railway.
