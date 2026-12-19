# Portfolio

React (Vite) frontend and Express backend for the hero screen from the Figma page "Page 3".

## Run it (Node 22.13 or newer)

    npm install
    npm run assets                       # download the Figma images (links expire after 7 days)
    cp server/.env.example server/.env   # optional, to change the port
    npm run dev                          # http://localhost:5173

Production: `npm run build && npm start`, then open http://localhost:4000.
Run `npm run assets` before building.

All text on the screen comes from `server/content/hero.json` (API: `GET /api/hero`).
Replace `client/public/design/portrait.png` with your own photo.
