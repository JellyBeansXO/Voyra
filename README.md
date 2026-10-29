# Voyra

A travel booking site: hotels, cabs, sights and restaurants, with a search for any city and a Highlights carousel over water.

This is a front-end prototype. Sign-in accepts any email and a password of 6+ characters, and bookings are kept in memory only (they reset when the page reloads).

## Run it on your computer

1. Install [Node.js](https://nodejs.org) (the LTS version, 20 or newer).
2. Open a terminal in this folder.
3. Install the dependencies (first time only):

   ```bash
   npm install
   ```

4. Start the site:

   ```bash
   npm run dev
   ```

   It opens in your browser at http://localhost:5173. Leave the terminal open while you use it; press `Ctrl+C` to stop.

## Put it online

```bash
npm run build
```

This creates a `dist` folder containing a plain static website. Upload that folder to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages) and share the link; nobody else needs Node.js.

## Files

- `Booking.jsx`: the whole app (pages, data, booking flow)
- `main.jsx`, `index.html`, `index.css`: start-up files
- `package.json`, `vite.config.js`: project setup

Photos are from Wikimedia Commons; credits are on the site's Photo credits page.

## Sharing the folder

Send the folder **without** `node_modules` and `dist` (they are large and get recreated by `npm install` and `npm run build`).
