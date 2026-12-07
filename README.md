# Hugh app

A fan site for Hugh Augustine with sections for music, videos, a shop, shows, updates, a contact page and a "Proud to Pay" support page. It's built as one HTML page with no build step.

This is the design preview that was first built and hosted in ChatGPT (hugh-app.mellowplume303961.chatgpt.site). These are the same files that preview served, copied over unchanged on Nov 24, 2026.

## Files

- `index.html`: the whole app (HTML, CSS and JavaScript in one file)
- `assets/`: the four photos the app uses, from the *Please Wait to Be Seated* cover shoot (photography: Melian Junius / @violavioletti)

## Run it

Open `index.html` in a browser, or serve the folder from any static host:

```
python3 -m http.server 8000
```

Then go to http://localhost:8000.

Cloudflare deployment: connect this repository in Workers & Pages, select main, set the Worker name to `hugh-app`, leave the dashboard build command empty, and deploy with `npx wrangler deploy`. Wrangler runs `node build.mjs` to stage only the site files under `public/`. After the first deployment, test the contact form at the new address.

## Current state

- **Contact form:** sends messages to yohugh91@gmail.com through FormSubmit (formsubmit.co). This was confirmed working in October 2026.
- **Shop and Proud to Pay:** previews only. No payments are collected and checkout isn't connected.
- **Music and videos:** the players only preview files from the visitor's own device. No audio or video has been uploaded yet.
- **Shows:** no confirmed dates yet.
- **Saved collection:** stored in the visitor's own browser (localStorage).
