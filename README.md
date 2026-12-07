# SupaMenu

SupaMenu lets restaurants, hotels, lodges, cafés and lounges publish a beautiful online menu, take dine-in / takeaway / delivery orders, and run service from a live dashboard. Guests browse venues, order without an account, and track their order in real time.

**Live demo:** [supamenu.vercel.app](https://supamenu.vercel.app). Sign in with `demo@supamenu.rw` / `supamenu123`.

## Features

**For guests**
- Explore venues with search and type filters (Restaurant, Hotel, Lodge, Café, Lounge, Pub)
- Restaurant pages with signature dishes, menu categories, live opening hours
- Cart and checkout: dine-in (table number), takeaway or delivery; Mobile Money, card or cash
- Order tracking page with live status (Received → In the kitchen → Ready → Enjoy)

**For restaurant owners**
- Sign up, then a 3-step onboarding: information → type & timings → cover photo & story
- **Overview** – today's revenue and orders vs yesterday, average spend, 7/14-day revenue chart, best sellers, order-type mix
- **Orders** – live board (auto-refreshes), status workflow, paid/unpaid, search, manual entry for walk-in & phone orders, new-order alerts
- **Menu** – add/edit dishes with photos, categories, prep time, sold-out toggle and signature dishes
- **Guests** – guest book built from orders: visits, spend, preferences, loyalty tier
- **Restaurant** – edit profile, hours, delivery, pause online ordering, copy your public menu link
- **My account** – profile photo, details and password

## Tech

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt, Joi validation

## Running it locally

Requires Node.js 18+. Use two terminals:

```bash
# 1. API (http://localhost:5200)
cd server
npm install
npm start          # or: npm run dev  (auto-restarts on changes)

# 2. Web app (http://localhost:5173)
npm install
npm run dev
```

**Database:** the API connects to MongoDB on `localhost:27017` if one is running. If not, it automatically starts a bundled MongoDB (downloaded on first run, ~1 minute) that saves its data in `server/.mongo-data/`. To use MongoDB Atlas or another server, set `MONGODB_URI` (see `server/.env.example`).

**Demo data:** on first start with an empty database, six Kigali venues, menus and two weeks of orders are created. Sign in with
`demo@supamenu.rw` / `supamenu123`, or click **Explore the demo restaurant** on the sign-in page. To reset the demo, stop the server and delete `server/.mongo-data/`.

## Configuration (`server/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `5200` | API port (the web app proxies `/api` to it) |
| `JWT_SECRET` | dev value | **Set a long random value in production** |
| `MONGODB_URI` | local → bundled | MongoDB connection string |
| `USE_EMBEDDED_DB` | `true` | Set `false` to fail instead of using the bundled DB |

## API overview

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET/PUT /api/auth/me`, `PUT /api/auth/password` |
| Restaurant | `GET/POST/PUT /api/restaurant`, `PATCH /api/restaurant/accepting` |
| Menu | `GET/POST /api/menu`, `PUT/PATCH/DELETE /api/menu/:id` |
| Orders | `GET/POST /api/orders`, `PATCH /api/orders/:id` |
| Stats | `GET /api/stats/overview`, `GET /api/stats/customers` |
| Public | `GET /api/public/restaurants`, `GET /api/public/restaurants/:slug`, `POST /api/public/restaurants/:slug/orders`, `GET /api/public/orders/:code`, `GET /api/public/featured` |

Owner endpoints need `Authorization: Bearer <token>`. Order prices are always taken from the database, never from the client.
