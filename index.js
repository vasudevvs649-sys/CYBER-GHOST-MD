global.botStartTime = new Date().toISOString();
async function startRFKMD() {
  const { setup } = require("./lib/nativefix.js");
  await setup();
  global.Baileys = await import("@whiskeysockets/baileys");

  global.server = require('./config').VPS ? "VPS" : process.env.B4A_URL ? "BACK4APP" : process.env.PWD?.includes("userland") ? "USERLAND" : process.env.PITCHER_API_BASE_URL?.includes("codesandbox") ? "CODESANDBOX" : process.env.REPLIT_USER ? "REPLIT" : process.env.AWS_REGION ? "AWS" : process.env.TERMUX_VERSION ? "TERMUX" : process.env.DYNO ? "HEROKU" : process.env.KOYEB_APP_ID ? "KOYEB" : process.env.GITHUB_SERVER_URL ? "GITHUB" : process.env.RENDER ? "RENDER" : process.env.RAILWAY_SERVICE_NAME ? "RAILWAY" : process.env.VERCEL ? "VERCEL" : process.env.DIGITALOCEAN_APP_NAME ? "DIGITALOCEAN" : process.env.AZURE_HTTP_FUNCTIONS ? "AZURE" : process.env.NETLIFY ? "NETLIFY" : process.env.FLY_IO ? "FLY_IO" : process.env.CLOUDFLARE_API_TOKEN ? "CLOUDFLARE" : process.env.SPACE_ID ? "HUGGINGFACE" : require("os").platform().toUpperCase();

  process.on('unhandledRejection', (reason) => {
    console.error('[unhandledRejection]', reason?.stack || reason);
  });

  process.on('uncaughtException', (err) => {
    console.error('[uncaughtException]', err?.stack || err);
  });

  const http = require('http');
  const axios = require('axios');
  const PORT = typeof process.env.PORT === "string" && !Number.isNaN(Number(process.env.PORT))
    ? Number(process.env.PORT)
    : Math.floor(Math.random() * (9999 - 3000 + 1)) + 3000;

  const { RFKMD } = require("./lib/Base/");
  const { removeFiles } = require("./plugins/client/");
  const url = global.server === "BACK4APP" ? process.env.B4A_URL : global.server === "RENDER" ? process.env.RENDER_EXTERNAL_URL : global.server === "KOYEB" ? "https://" + process.env.KOYEB_PUBLIC_DOMAIN : false;

  if (global.server === "BACK4APP") {
    process.env.NODE_OPTIONS = '--max-old-space-size=200';
  } else {
    process.env.NODE_OPTIONS = `--max-old-space-size=${Math.floor((require('os').totalmem() / (1024 * 1024)) * 0.6)}`;
  }

  http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      bot: 'RFK MD',
      owner: 'CyberGhost MD',
      number: '919074804172',
      status: 'Running',
      uptimeSeconds: Math.floor(process.uptime()),
      startedAt: global.botStartTime,
      pairingCode: global.latestPairingCode || null
    }, null, 2));
  }).listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT} as ${global.server}`);
  });

  setInterval(() => {
    removeFiles("./");
    removeFiles("./lib/temp");

    if (url) {
      axios.get(url, {
        timeout: 5000,
        headers: { 'User-Agent': 'Uptime-Bot' },
        validateStatus: s => s < 500
      }).then(r =>
        console.log(`[${new Date().toISOString()}] Keep-alive Ping to ${url} - Status: ${r.status}`)
      ).catch(e =>
        console.log(`[${new Date().toISOString()}] Ping Failed! ${e.message}`)
      );
    }
  }, 5 * 60 * 1000);

  const { ensureRfkmdSession } = require('./lib/rfkmd-pair.js');
  await ensureRfkmdSession();
  await new Promise(r => setTimeout(r, 1500));
  RFKMD({ isStarted: true });
}

startRFKMD().catch((error) => {
  console.error("[RFK MD startup error]", error?.stack || error);
  process.exit(1);
});
