# BENCHMARK. backend — Flask + Postgres API

Real backend for the storefront/admin demo: persistent products in a real
database, JWT admin auth (no more `admin123` hardcoded in JS), and a
server-side proxy to the Unsplash image API so your product photos are real.

## 1. Set up the free database (Supabase)

1. Go to supabase.com → New project (free tier, no card needed)
2. Once it's created: **Project Settings → Database → Connection string → URI**
3. Copy that string exactly as shown (starts with `postgresql://`) — paste it into `.env` as `DATABASE_URL`.
   The app rewrites it to use the `pg8000` driver automatically, so don't edit the prefix yourself.

## 2. Get a free Unsplash key (for real product images)

1. unsplash.com/developers → New Application (free, instant approval for demo use)
2. Copy the **Access Key**

## 3. Run it in Termux

```bash
pkg update && pkg upgrade -y
pkg install python -y

cd ~/benchmark-backend   # wherever you unzipped it, in Termux's own home dir
pip install -r requirements.txt

cp .env.example .env
# now edit .env and fill in DATABASE_URL, UNSPLASH_ACCESS_KEY, JWT_SECRET_KEY,
# ADMIN_EMAIL, ADMIN_PASSWORD — use `nano .env`

python seed.py        # creates tables, loads 43 real products, creates admin login
python app.py          # starts the API on port 5000
```

Test it's alive: `curl http://localhost:5000/api/health` → `{"status":"ok"}`

From another device on the same Wi-Fi: `http://<your-phone-lan-ip>:5000/api/health`
(find your IP with `ip addr show wlan0`)

## API overview

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/api/products` | public | list all products |
| GET | `/api/products/<id>` | public | one product |
| POST | `/api/products` | JWT | create product |
| PUT | `/api/products/<id>` | JWT | update product |
| DELETE | `/api/products/<id>` | JWT | delete product |
| POST | `/api/products/bulk-delete` | JWT | delete many (`{"ids": [...]}`) |
| GET | `/api/images/search?q=...` | JWT | search Unsplash, returns candidate photo URLs |
| GET | `/api/activity` | JWT | recent admin activity feed |
| POST | `/api/auth/login` | public | `{"email","password"}` → `{"token"}` |
| GET | `/api/auth/me` | JWT | who am I |

For protected routes, send `Authorization: Bearer <token>` (token comes from `/api/auth/login`).

## 4. Deploy it for real (free)

**Render (free tier):**
1. Push this folder to a GitHub repo
2. render.com → New → Web Service → connect the repo
3. Build command: `pip install -r requirements.txt`
4. Start command: `gunicorn app:app`
5. Add all the same env vars from `.env` in Render's dashboard (Environment tab)
6. After first deploy, run `python seed.py` once via Render's Shell tab

Free tier sleeps after 15 min idle and takes ~30s to wake on the next request —
fine for a demo/portfolio project, not for a real customer-facing store yet.

## What this does NOT do yet

- No payments (Razorpay integration is the next piece — needs your business
  details to set up a live account, sandbox mode works without that)
- No customer accounts/orders — right now it's product CRUD + admin auth only
- No rate limiting on the public GET routes — fine at demo scale, add
  `flask-limiter` before real traffic
