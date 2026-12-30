import http from "node:http";
import fs from "node:fs";
import webpush from "web-push";

const port = Number(process.env.PORT || 8787);
const allowedOrigin = process.env.ALLOWED_ORIGIN || "https://jgxv37-debug.github.io";
const subscriptionsFile = new URL("./subscriptions.json", import.meta.url);
const sixHours = 6 * 60 * 60 * 1000;
const messages = [
  "احبك رغد",
  "قلبي إليك تميل عيني، وإليك روحِي",
  "أنت أجمل قصةٍ عشقتها حياتي",
  "عيونك حكاية عمرٍ من عيوني",
  "إذا قربت منك، الدنيا تصير أغلى"
];
let messageIndex = 0;

function readSubscriptions() {
  try {
    return JSON.parse(fs.readFileSync(subscriptionsFile, "utf8"));
  } catch {
    return [];
  }
}

function writeSubscriptions(subscriptions) {
  fs.writeFileSync(subscriptionsFile, JSON.stringify(subscriptions, null, 2));
}

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  });
  response.end(JSON.stringify(value));
}

async function sendToSubscribers() {
  const subscriptions = readSubscriptions();
  const payload = JSON.stringify({
    title: "إلى رغد 🤍",
    body: messages[messageIndex % messages.length],
    tag: "raghad-love",
    url: "./"
  });
  messageIndex = (messageIndex + 1) % messages.length;

  const remaining = [];
  await Promise.all(subscriptions.map(async (subscription) => {
    try {
      await webpush.sendNotification(subscription, payload);
      remaining.push(subscription);
    } catch (error) {
      if (error.statusCode !== 410 && error.statusCode !== 404) remaining.push(subscription);
    }
  }));
  writeSubscriptions(remaining);
}

const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT;

if (!publicKey || !privateKey || !subject) {
  console.error("Missing VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, or VAPID_SUBJECT.");
  process.exit(1);
}

webpush.setVapidDetails(subject, publicKey, privateKey);

const server = http.createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    return sendJson(response, 204, {});
  }

  if (request.method === "POST" && request.url === "/subscribe") {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("end", () => {
      try {
        const subscription = JSON.parse(body);
        if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
          return sendJson(response, 400, { error: "Invalid push subscription" });
        }
        const subscriptions = readSubscriptions();
        const endpoint = subscription.endpoint;
        if (!subscriptions.some((item) => item.endpoint === endpoint)) {
          subscriptions.push(subscription);
          writeSubscriptions(subscriptions);
        }
        sendJson(response, 201, { subscribed: true });
      } catch {
        sendJson(response, 400, { error: "Invalid JSON" });
      }
    });
    return;
  }

  if (request.method === "GET" && request.url === "/health") {
    return sendJson(response, 200, { ok: true });
  }

  sendJson(response, 404, { error: "Not found" });
});

server.listen(port, () => {
  console.log(`Raghad notification server listening on port ${port}`);
});

setInterval(sendToSubscribers, sixHours);
