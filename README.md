# Milap

A professional networking site inspired by LinkedIn. Student project, not affiliated with LinkedIn.

Node.js, Express, MongoDB, EJS and Socket.IO. Posts with images, likes, live comments, connection requests, user search and live messaging.

## Run it

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:8080
```

`npm run seed` adds demo users and posts to a **local** MongoDB. It deletes existing posts there first, and never uses the `MONGO_URL` in `.env`.

## Structure

| Folder | What it holds |
| --- | --- |
| `app.js` | Starts the server and wires everything together |
| `config/` | Database, session, Passport and Cloudinary setup |
| `routes/` | URLs and the middleware each one needs |
| `middleware/` | Login and owner checks, uploads, validation, error pages |
| `controllers/` | What each route does |
| `models/` | Mongoose models |
| `schemas/` | Joi validation |
| `sockets/` | Socket.IO rooms |
| `seeds/` | Demo data |
| `utils/` | Small helpers |
| `views/` | EJS pages |
| `public/` | CSS, browser JavaScript and images |

## Deploy

Start command: `npm start`. Set every variable from `.env.example` in your host's settings, except `PORT`, which the host usually sets itself.
