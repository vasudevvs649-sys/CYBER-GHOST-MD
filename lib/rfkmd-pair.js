const fs = require("fs");
const path = require("path");
const readline = require("readline");
const pino = require("pino");

const SESSION_DIR = path.resolve(__dirname, "..", "sessions");
const CREDS_FILE = path.join(SESSION_DIR, "creds.json");
const DEFAULT_NUMBER = "919074804172";

function askQuestion(promptText) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) =>
    rl.question(promptText, (answer) => {
      rl.close();
      resolve(answer);
    })
  );
}

async function ensureRfkmdSession() {
  const config = require("../config");
  const rawSession = (process.env.SESSION_ID || process.env.SESSION || config.SESSION_ID || "").trim();

  if (!fs.existsSync(SESSION_DIR)) {
    fs.mkdirSync(SESSION_DIR, { recursive: true });
  }

  // 1. Decode custom RFKMD~<base64> Session ID directly into ./sessions/creds.json
  if (rawSession && /^RFKMD~/i.test(rawSession)) {
    try {
      const b64 = rawSession.replace(/^RFKMD~/i, "").trim();
      const decoded = Buffer.from(b64, "base64").toString("utf-8");
      JSON.parse(decoded);
      fs.writeFileSync(CREDS_FILE, decoded, "utf-8");
      process.env.SESSION_ID = "";
      config.SESSION_ID = "";
      console.log("[RFK MD] Session loaded successfully from RFKMD~ SESSION_ID.");
      return;
    } catch (err) {
      console.error("[RFK MD] Invalid RFKMD~ SESSION_ID format:", err.message);
    }
  }

  if (fs.existsSync(CREDS_FILE) || rawSession) {
    return;
  }

  // 2. Use configured PAIRING_NUMBER (defaults to 919074804172) automatically at runtime
  let phoneInput = (
    process.env.PAIRING_NUMBER ||
    config.PAIRING_NUMBER ||
    config.OWNER_NUMBER ||
    DEFAULT_NUMBER
  ).trim();

  if (!phoneInput && process.stdin.isTTY) {
    console.log("\n==================================================");
    console.log("   RFK MD WhatsApp Bot  |  Owner: CyberGhost MD");
    console.log("==================================================");
    phoneInput = await askQuestion(
      `Enter WhatsApp number with country code (default ${DEFAULT_NUMBER}): `
    );
    if (!phoneInput.trim()) phoneInput = DEFAULT_NUMBER;
  }

  const cleanNumber = phoneInput.replace(/[^0-9]/g, "") || DEFAULT_NUMBER;
  const Baileys = global.Baileys || (await import("@whiskeysockets/baileys"));
  const makeWASocket = Baileys.default || Baileys.makeWASocket;
  const { useMultiFileAuthState, makeCacheableSignalKeyStore, Browsers, delay, jidNormalizedUser } = Baileys;

  console.log(`[RFK MD] Requesting WhatsApp Pairing Code for +${cleanNumber}...`);

  await new Promise(async (resolve) => {
    let finished = false;
    const done = () => {
      if (!finished) {
        finished = true;
        resolve();
      }
    };

    async function connectPairing() {
      const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
      const sock = makeWASocket({
        auth: {
          creds: state.creds,
          keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "silent" })),
        },
        printQRInTerminal: false,
        logger: pino({ level: "silent" }),
        browser: Browsers.macOS("Chrome"),
      });

      if (!sock.authState.creds.registered) {
        await delay(2500);
        try {
          const code = await sock.requestPairingCode(cleanNumber);
          const formatted = code?.match(/.{1,4}/g)?.join("-") || code;
          global.latestPairingCode = formatted;
          global.pairingNumber = cleanNumber;
          console.log("\n==================================================");
          console.log(`   RFK MD PAIRING NUMBER :  +${cleanNumber}`);
          console.log(`   YOUR RFK MD PAIRING CODE:  ${formatted}`);
          console.log("   Open WhatsApp > Linked Devices > Link with phone number");
          console.log("==================================================\n");
        } catch (err) {
          console.error("[RFK MD] Failed to request pairing code:", err.message);
          done();
          return;
        }
      }

      sock.ev.on("creds.update", saveCreds);

      sock.ev.on("connection.update", async (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === "open") {
          await delay(3000);
          try {
            if (fs.existsSync(CREDS_FILE)) {
              const credsRaw = fs.readFileSync(CREDS_FILE);
              const rfkmdSession = `RFKMD~${Buffer.from(credsRaw).toString("base64")}`;
              const selfJid = jidNormalizedUser(sock.user.id);
              await sock.sendMessage(selfJid, { text: rfkmdSession });
              await sock.sendMessage(selfJid, {
                text: "✅ *RFK MD Connected!*\n\nSave the *RFKMD~* SESSION_ID above for cloud deployments.\n\n© *RFK MD | CyberGhost MD*",
              });
            }
          } catch (_) {}
          global.latestPairingCode = null;
          console.log("[RFK MD] WhatsApp linked successfully! Starting RFK MD bot...");
          try {
            sock.ws.close();
          } catch (_) {}
          await delay(1500);
          done();
        } else if (connection === "close") {
          const statusCode = lastDisconnect?.error?.output?.statusCode;
          if (statusCode === 401) {
            console.error("[RFK MD] Pairing rejected/logged out (401).");
            done();
          } else if (!finished) {
            setTimeout(connectPairing, 2000);
          }
        }
      });
    }

    connectPairing();
  });
}

module.exports = { ensureRfkmdSession };
