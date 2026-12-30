# raghad-birthday
A romantic birthday page for Raghad

## Push notifications

The static page uses Web Push and includes a self-hosted Node notification server
under `server/`.

1. Copy `server/.env.example` to `server/.env`.
2. Set `VAPID_PRIVATE_KEY` to the private key paired with the existing public key.
3. Set `ALLOWED_ORIGIN` and `VAPID_SUBJECT`.
4. Run `cd server && npm install && npm start`.
5. Set the deployed server URL as the `push-server` meta value in `index.html`.

The server stores push subscriptions in `server/subscriptions.json` and sends a
love message every six hours.

For Railway, use the included `Dockerfile` and `railway.json`.
Set the private VAPID key and all variables from `server/.env.example` in the
Railway environment. Never commit `VAPID_PRIVATE_KEY`.
