# raghad-birthday
A romantic birthday page for Raghad

## Push notifications

The static page uses Web Push and includes a self-hosted Node notification server
under `server/`.

1. Deploy the included `Dockerfile` and `railway.json` to Railway.
2. Add a Railway volume mounted at `/data`.
3. Set the variables from `server/.env.example` in Railway and set
   `VAPID_PRIVATE_KEY` to the private key paired with `VAPID_PUBLIC_KEY`.
4. Set the deployed server URL as the `push-server` meta value in `index.html`
   and redeploy GitHub Pages.
5. Open the site and allow notifications.

The server sends original Arabic love verses from HM every six hours. Store
subscriptions on the Railway volume so they survive service restarts. Never
commit `VAPID_PRIVATE_KEY`.
