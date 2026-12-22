# RK Hospital Website

## Local development

Start the backend from `backend` with `npm run dev`, then start the frontend and admin from their own folders with `npm run dev`. The frontend and admin automatically use the local backend at port 5000 when their `VITE_API_URL` is blank. Vite selects an available port for each UI.

## Deployment

Set `VITE_API_URL` to the public backend API origin before building when the API is hosted separately (for example, `https://api.example.com/api`). Leave it blank when the frontend and API share an origin and `/api` is reverse proxied. Set backend `FRONTEND_ORIGIN` and `ADMIN_ORIGIN` to the deployed UI origins.
