# Cloud Physio — React + Node.js Tutorial

This project is a small physiotherapy website built with **React** (frontend) and **Node.js with Express** (backend), all in **JavaScript**. This README walks through what was set up, why each piece exists, and how the code works — written so you can learn from scratch.

## Design

Cloud Physio is positioned as **physiotherapy insight + life coaching** for work stress, ergonomics, and movement. The visual language is still inspired by [Art Maisons](https://www.artmaisons.gr/accommodation/oia-castle-luxury-suites/), adapted for this brand.

**Pages:** Home, About, Blog, Workplaces, Shop, Cart, Book (30-minute consultations).

**Images:** Free [Pexels](https://www.pexels.com) photos in `client/public/images/` — see [`client/public/images/ATTRIBUTION.md`](client/public/images/ATTRIBUTION.md).

## Database (Postgres)

Bookings, products, carts, and orders are stored in PostgreSQL.

```bash
# Start Postgres (Homebrew example)
brew services start postgresql@14

# Create DB once
createdb cloudphysio

# Copy env and set up tables + product seed
cp .env.example .env
npm run db:setup

# Run the app
npm run dev
```

### Main APIs

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/bookings` | Save a consultation booking |
| `GET` | `/api/products` | List shop products |
| `GET` | `/api/cart/:sessionId` | Load cart |
| `POST` | `/api/cart/:sessionId/items` | Add item |
| `PATCH` | `/api/cart/:sessionId/items/:productId` | Update quantity |
| `DELETE` | `/api/cart/:sessionId/items/:productId` | Remove item |
| `POST` | `/api/cart/:sessionId/checkout` | Create order + Stripe Checkout session |
| `POST` | `/api/stripe/webhook` | Stripe payment events (mark orders paid) |

Checkout saves the order in Postgres, then redirects to **Stripe Checkout**. After payment, a webhook marks the order `paid`.

### Stripe setup

1. Keys live in `.env` (`STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`) — never commit them.
2. Enable products in the Stripe Dashboard as needed: **Payments**, **Billing**, **Invoicing**, **Tax**.
3. For local webhooks:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the `whsec_...` value into `.env` as `STRIPE_WEBHOOK_SECRET`, then restart the server.

4. Optional flags in `.env`:
   - `STRIPE_TAX_ENABLED=true` — only after Tax is configured in Stripe
   - `STRIPE_INVOICE_ENABLED=true` — create an invoice with each Checkout payment

5. Test card: `4242 4242 4242 4242`

Shop flow: **Add to cart → Pay with Stripe → Stripe page → success URL**.

### Security

- **Secrets stay local:** `.env` is gitignored. Only `.env.example` (placeholders) is safe to commit.
- **Before first push:** `git init`, then `npm run security:hooks` to install a pre-commit scan, and run `npm run security:check`.
- **SQL injection:** all API queries use parameterized `$1…$n` placeholders — never string-concatenated SQL.
- **Input validation:** bookings/cart reject oversized, script-like, or allowlist-invalid fields.
- **Rate limits + Helmet** on the API; Stripe webhooks require a valid signature (set `STRIPE_WEBHOOK_SECRET`).
- **Do not** commit Stripe keys, `whsec_…`, private keys, or DB URLs with passwords.

---

## What you have now

```
physiosite/
├── client/                 # React frontend (runs in the browser)
│   ├── index.html          # The single HTML page React attaches to
│   ├── public/images/      # Free Pexels physiotherapy photos
│   ├── vite.config.js      # Vite settings (including API proxy)
│   └── src/
│       ├── main.jsx        # Entry point — mounts React to the page
│       ├── App.jsx         # Top-level app with page routing
│       ├── index.css       # Global styles (Art Maisons–inspired)
│       ├── components/     # Header, Footer, Layout, Hero, ServiceCard
│       └── pages/          # Home, About, Contact
├── server.js               # Express backend (API + serves built React in production)
├── package.json            # Root scripts to run both frontend and backend
└── public/                 # Old static HTML (no longer used — React replaced it)
```

---

## Step 1 — Why two folders?

A modern web app usually splits into:

| Part | Technology | Job |
|------|------------|-----|
| **Frontend** | React + Vite | What users see and click in the browser |
| **Backend** | Node.js + Express | API routes, data, and serving the built site in production |

Keeping them in one repo (`client/` + `server.js`) is called a **monorepo**. It is simple to learn with and easy to deploy later.

---

## Step 2 — Creating the React app with Vite

**Command used:**

```bash
npm create vite@latest client -- --template react
cd client && npm install
```

**What is Vite?**  
Vite is a build tool. In development it starts a fast local server and hot-reloads your changes. For production it bundles your React code into static files in `client/dist/`.

**Why React?**  
React lets you build the UI from **components** — small, reusable pieces of JavaScript that return HTML-like syntax called **JSX**.

Example from `client/src/main.jsx`:

```jsx
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- `document.getElementById('root')` — finds the empty `<div id="root">` in `index.html`
- `createRoot(...).render(...)` — tells React to take over that div and render `<App />`
- `StrictMode` — a React helper that warns about common mistakes during development

---

## Step 3 — The Express backend

**File:** `server.js`

Express is a minimal web framework for Node.js. It listens for HTTP requests and sends responses.

```javascript
import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;
```

- `import` — ES modules syntax (enabled by `"type": "module"` in `package.json`)
- `express()` — creates the app
- `PORT` — which port the server listens on (3000 by default)

### Parsing JSON bodies

```javascript
app.use(express.json());
```

When you later add forms or POST requests, this middleware tells Express to read JSON from the request body.

### API route

```javascript
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Express API is running" });
});
```

- `app.get(path, handler)` — run the handler when someone visits that URL with GET
- `req` — the incoming request
- `res.json(...)` — send back JSON (Content-Type: application/json)

The Home page calls this route to prove the frontend and backend can talk to each other.

### Serving the React build in production

```javascript
app.use(express.static(path.join(__dirname, "client/dist")));
```

After `npm run build`, Vite outputs files to `client/dist/`. Express serves those as static files (HTML, CSS, JS).

```javascript
app.get("/{*splat}", (req, res, next) => {
  if (req.path.startsWith("/api")) {
    return next();
  }
  res.sendFile(path.join(__dirname, "client/dist/index.html"));
});
```

React Router handles URLs like `/about` in the browser. If someone refreshes on `/about`, the server must still return `index.html` so React can load and show the right page. This is called an **SPA fallback** (Single Page Application).

`__dirname` does not exist in ES modules, so we derive it:

```javascript
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
```

---

## Step 4 — Connecting frontend and backend in development

During development you run **two servers**:

| Server | URL | Purpose |
|--------|-----|---------|
| Vite (React) | http://localhost:5173 | Fast dev experience, hot reload |
| Express (API) | http://localhost:3000 | Backend routes like `/api/health` |

If React on port 5173 called `fetch("http://localhost:3000/api/health")` directly, the browser would block it (**CORS** — Cross-Origin Resource Sharing). Instead, we use a **proxy** in `client/vite.config.js`:

```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
```

Now the React app can call `fetch("/api/health")`. Vite forwards that request to Express on port 3000. Same origin from the browser’s point of view — no CORS issue.

---

## Step 5 — Running both servers with one command

**Root `package.json` scripts:**

```json
"scripts": {
  "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
  "dev:server": "node --watch server.js",
  "dev:client": "npm run dev --prefix client",
  "build": "npm run build --prefix client",
  "start": "node server.js"
}
```

- **`concurrently`** — runs multiple npm scripts in one terminal
- **`node --watch server.js`** — restarts the server when `server.js` changes
- **`npm run dev --prefix client`** — runs the `dev` script inside the `client/` folder

**Commands:**

```bash
# Development — open http://localhost:5173
npm run dev

# Production build + single server on http://localhost:3000
npm run build
npm start
```

---

## Step 6 — React Router (multiple pages)

**Installed:** `react-router-dom`

Without a router, you only have one screen. React Router maps URLs to components.

**`client/src/App.jsx`:**

```jsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="contact" element={<Contact />} />
    </Route>
  </Routes>
</BrowserRouter>
```

- `BrowserRouter` — uses the browser URL (e.g. `/about`)
- `Routes` / `Route` — “when the path is X, render component Y”
- `Layout` — wraps every page with shared Header and Footer
- `index` on the home route — means `/` (no extra path segment)

**`client/src/components/Layout.jsx`:**

```jsx
<Header />
<main>
  <Outlet />
</main>
<Footer />
```

`<Outlet />` is where the active page (Home, About, or Contact) is inserted.

---

## Step 7 — Components and pages

### Components (`client/src/components/`)

Reusable UI that appears on multiple pages:

- **`Header.jsx`** — logo and navigation using `<NavLink>`
- **`Footer.jsx`** — copyright line
- **`Layout.jsx`** — combines header, page content, footer

`<NavLink>` is like `<a>` but knows the current route. The `active` class in CSS highlights the current page.

### Pages (`client/src/pages/`)

One component per screen:

- **`Home.jsx`** — welcome text + backend health check
- **`About.jsx`** — about copy
- **`Contact.jsx`** — contact details

---

## Step 8 — Fetching data from the API (Home page)

**`client/src/pages/Home.jsx`:**

```jsx
const [apiStatus, setApiStatus] = useState("checking");

useEffect(() => {
  fetch("/api/health")
    .then((response) => response.json())
    .then((data) => {
      setApiStatus(data.ok ? "connected" : "error");
    })
    .catch(() => {
      setApiStatus("error");
    });
}, []);
```

**Concepts:**

1. **`useState`** — React hook that stores data that can change over time. When `setApiStatus` runs, React re-renders the component.
2. **`useEffect(..., [])`** — runs once after the component mounts (empty dependency array `[]`). Perfect for fetching data.
3. **`fetch("/api/health")`** — browser API for HTTP requests. Returns a Promise.
4. **`.then(...)`** — chain steps when the Promise resolves.

If the backend is running and the proxy is configured, you should see **Backend status: connected** on the home page.

---

## Step 9 — Styling

Styles live in `client/src/index.css`. This is plain CSS — no extra framework required to learn the basics.

Patterns used:

- **CSS variables** (`--color-primary`) — change colours in one place
- **Flexbox** on `#root` — footer sticks to the bottom on short pages
- **`.nav-list a.active`** — works with React Router’s `NavLink`

You can later add CSS modules, Tailwind, or another approach — the React structure stays the same.

---

## Step 10 — What changed from your original site

Your first version was a single `public/index.html` file served by Express. That works for static sites, but every new page meant duplicating header and footer HTML.

Now:

- Header and footer are **components** — write once, use everywhere
- Pages are **React components** — easier to add interactivity (forms, booking, etc.)
- The backend is ready for **real APIs** (contact form POST, appointments, database)

The old `public/index.html` is kept for reference but is **not used** anymore. React’s `client/index.html` is the entry point.

---

## Common next steps (when you are ready)

1. **Contact form** — add `POST /api/contact` in `server.js` and a form in `Contact.jsx`
2. **Environment variables** — store secrets in a `.env` file (never commit secrets to git)
3. **Database** — SQLite or PostgreSQL for appointments or messages
4. **Deployment** — build with `npm run build`, run `npm start` on a host like Render or Railway

---

## Quick reference — file responsibilities

| File | Responsibility |
|------|----------------|
| `client/index.html` | Shell page; loads `main.jsx` |
| `client/src/main.jsx` | Boots React |
| `client/src/App.jsx` | Defines routes |
| `client/src/components/*` | Shared UI |
| `client/src/pages/*` | Page content |
| `client/vite.config.js` | Dev server + API proxy |
| `server.js` | API routes + production static hosting |
| `package.json` (root) | Scripts to run everything |

---

## Troubleshooting

**“Backend status: error” on the home page**

- Make sure you ran `npm run dev` from the project root (not only the client).
- Express must be running on port 3000.

**Port already in use**

- Stop other processes on 3000 or 5173, or change `PORT` in `server.js`.

**Blank page after `npm start`**

- Run `npm run build` first so `client/dist/` exists.

---

Happy learning — change one file at a time, refresh the browser, and watch what happens. That is the fastest way to understand how React and Node.js fit together.
