# Frontend

A plain HTML/CSS/JS site built with Vite: `index.html`, `style.css`, `script.js`, images in `public/`.

- `npm run dev` serves it on http://localhost:5173; `npm run build` writes `dist/`.
- The backend is the NestJS app one folder up. Its routes are in `../src/users/users.controller.ts`.
- Import `API` from `./api.js` for the backend's base URL; don't hard-code it.
- CI builds this folder with `VITE_API_URL` and deploys it to Cloudflare Pages.
