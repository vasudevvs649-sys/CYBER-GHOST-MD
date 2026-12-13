# RFK MD — WhatsApp Multi-Device Bot

**Bot Name:** RFK MD  

A feature-rich WhatsApp Multi-Device bot powered by Baileys with 40+ plugins, media downloaders, group moderation, AI chat, sticker tools, and built-in **Pairing Code** + **RFKMD~ Session ID** support.

---
### SETUP RFK-MD

1. Scan the QR code
    <br>
<a href='https://rfk-session-code.onrender.com/' target="_blank"><img alt='SCAN QR' src='https://img.shields.io/badge/Scan_qr-100000?style=for-the-badge&logo=whatspp&logoColor=white&labelColor=black&color=black'/></a>

### Features & Setup

1. **Interactive Phone Number Pairing Code (Built-in):**
   - Run `npm run dev` (or `npm start`) without a `SESSION_ID`.
   - Enter your WhatsApp phone number with country code (e.g., `919074804172`).
   - Enter the 8-digit Pairing Code in **WhatsApp > Linked Devices > Link with phone number instead**.
   - Once connected, the bot automatically sends your reusable `RFKMD~...` `SESSION_ID` to your WhatsApp self-chat.

2. **Web Session Generator (`session-generator/`):**
   - Deploy the included `session-generator/` folder on Render, Koyeb, or any Node.js host to let users enter their phone number on a web page and receive their `RFKMD~` `SESSION_ID`.

3. **Environment Variables (`config.env` or Cloud Dashboard):**
   - `BOT_INFO=RFK MD;CyberGhost MD;https://graph.org/file/58ea74675af7836579a3a.jpg`
   - `OWNER_NAME=CyberGhost MD`
   - `BOT_NAME=RFK MD`
   - `SESSION_ID=RFKMD~...` (optional if pairing interactively)
   - `DATABASE_URL=` (PostgreSQL or MongoDB URL for cloud hosting; defaults to local SQLite `./database.db`)
   - `SUDO=919074804172`
   - `WORK_TYPE=private` (or `public`)

---

**RFK MD** | **Developed** **CyberGhost MD** & **RFK chekuthan by**







OWNER : *CYBER GHOST 👻*
NO    :  *+919074804172*
