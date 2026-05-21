# DealFlow IQ

A role-based sales intelligence web application for IT service companies. Manage leads, track pipeline deals, monitor team availability — all in one place.

**Status:** ✅ Complete implementation of all features per requirements

---

## Quick Start

```bash
# 1. Clone and setup Node version
nvm use

# 2. Install dependencies
cd backend && npm install
cd ../frontend && npm install

# 3. Setup environment variables (see below)
# 4. Seed demo data
cd backend && npm run seed

# 5. Run both servers in separate terminals
cd backend && npm run dev      # http://localhost:5000
cd frontend && npm run dev     # http://localhost:5173
```

Open **http://localhost:5173** and login with demo credentials below.

---

## Tech Stack

| Layer       | Technology                                                    |
| ----------- | ------------------------------------------------------------- |
| Frontend    | React 18, Vite, Tailwind CSS, shadcn/ui (Radix UI primitives) |
| Backend     | Node.js 22, Express                                           |
| Database    | MongoDB (Mongoose ODM)                                        |
| Auth        | JWT (jsonwebtoken + bcryptjs)                                 |
| Drag & Drop | @dnd-kit/core                                                 |
| Charts      | Recharts                                                      |

---

## Prerequisites

- Node.js 22 (`.nvmrc` sets version via `nvm use`)
- MongoDB 5.0+ — [local install](https://www.mongodb.com/docs/manual/installation/) or [MongoDB Atlas free tier](https://www.mongodb.com/cloud/atlas)
- npm or yarn package manager

---

## Detailed Setup

### 1. Clone & switch Node version

```bash
nvm use          # reads .nvmrc → Node 22
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

**Edit `backend/.env` and set these values:**

```env
# MongoDB connection string (required)
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/dealflow-iq?retryWrites=true&w=majority

# Generate a strong secret (run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_SECRET=your_generated_secret_here

# Token expiry and server port
JWT_EXPIRES_IN=7d
PORT=5000

# CORS origin — set to http://localhost:5173 for local dev
FRONTEND_URL=http://localhost:5173
```

**Generate JWT_SECRET:**

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
```

**Frontend `.env` is optional for local development** (Vite dev server proxies `/api` → backend automatically).

For **production deployment**, set:

```env
VITE_API_URL=https://your-backend-domain.railway.app
```

### 4. Seed demo data

This populates the database with sample leads, developers, and test accounts.

```bash
cd backend
npm run seed
```

**Output:** Creates 2 sales users, 5 developers, and 10 sample leads across various pipeline stages.

### 5. Run the application

**Terminal 1 — Backend API server:**

```bash
cd backend
npm run dev      # Runs on http://localhost:5000
```

**Terminal 2 — Frontend dev server:**

```bash
cd frontend
npm run dev      # Runs on http://localhost:5173 (opens automatically)
```

Visit **http://localhost:5173** in your browser.

---

## Demo Credentials

| Role          | Email                  | Password      |
| ------------- | ---------------------- | ------------- |
| **Sales**     | `sales@dealflowiq.com` | `password123` |
| **Developer** | `dev@dealflowiq.com`   | `password123` |

- Sales users see the full dashboard, leads, pipeline, and team management.
- Developer users see only their own profile and can update their availability status.

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable         | Description                                                           |
| ---------------- | --------------------------------------------------------------------- |
| `MONGODB_URI`    | MongoDB connection string (**required** — never commit this)          |
| `JWT_SECRET`     | Secret key for signing JWTs (**required** — use a long random string) |
| `JWT_EXPIRES_IN` | Token expiry, e.g. `7d` (default: `7d`)                               |
| `PORT`           | Port the API runs on (default: `5000`)                                |
| `FRONTEND_URL`   | Allowed CORS origin — set to your Vercel URL in production            |

### Frontend (`frontend/.env`)

| Variable       | Description                                                 |
| -------------- | ----------------------------------------------------------- |
| `VITE_API_URL` | Backend API base URL — only needed in production deployment |

> For local development, `VITE_API_URL` is not required — the Vite dev server proxies `/api` → `localhost:5000`.

---

## Deployment

### Frontend → Vercel

1. Connect the `frontend/` directory to a Vercel project
2. Set **Root Directory** to `frontend`
3. Add environment variable: `VITE_API_URL=https://your-backend.railway.app`
4. Deploy — `vercel.json` handles SPA routing

### Backend → Railway / Render

1. Connect the `backend/` directory
2. Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`
3. Start command: `npm start`

---

## Feature Checklist ✅

All requirements from `Requirement.md` have been implemented:

### Feature 1: Authentication & Role-Based Access ✅

- [x] Email + password login
- [x] JWT authentication
- [x] Role-based routing (Sales → Dashboard, Developer → Profile)
- [x] Protected routes with role enforcement
- [x] Create new team member accounts with role assignment
- [x] Logout accessible from all pages

### Feature 2: Dashboard & Insights (Sales Only) ✅

- [x] Total active leads count
- [x] Conversion rate calculation
- [x] Leads by pipeline stage breakdown
- [x] Win vs Loss ratio (pie chart)
- [x] Most common loss reasons (ranked bar chart)
- [x] Inactive leads (7+ days without activity)
- [x] Team availability status (Free / In Project / Notice Period / Unavailable)

### Feature 3: Lead Management ✅

- [x] Lead creation with all required fields
- [x] Client name, company, contact details
- [x] Lead source (LinkedIn, Referral, Cold Outreach, Inbound, Other)
- [x] Requirement summary and skill tags
- [x] Estimated deal value and assigned sales rep
- [x] Append-only notes timeline
- [x] Full activity history on detail page
- [x] Notes cannot be edited/deleted

### Feature 4: Pipeline Board (Kanban) ✅

- [x] 6 pipeline stages: Lead → Qualified → Proposal Sent → Negotiation → Won → Lost
- [x] Drag & drop between stages
- [x] Won card requires deal value and success factor entry
- [x] Lost card requires loss reason selection
- [x] Loss reason options: Pricing, Skill Mismatch, Lost to Competition, Delayed Decision, Ghosted, Other
- [x] Inactive card highlighting (7+ days)
- [x] Click card to open full lead detail
- [x] Add notes directly from board

### Feature 5: Win/Loss Tracker ✅

- [x] Cannot mark Lost without loss reason
- [x] Cannot mark Won without deal value entry
- [x] Enforces data entry before stage commit
- [x] Closed deals are read-only
- [x] Win data feeds dashboard conversion metrics
- [x] Loss data feeds loss reasons chart

### Feature 6: Developer Management ✅

**Sales View:**

- [x] View all developers with availability status
- [x] Filter by availability or skill
- [x] Create new developer profiles
- [x] Auto-generate login credentials

**Developer Self-Service:**

- [x] View only own profile
- [x] Update availability status
- [x] Set 'available from' date
- [x] Cannot see other developers or sales data

---

## Architecture

### Backend Routes

```
/api/auth
  POST /login - User authentication
  POST /register - Create new user (Sales only)
  POST /logout - Invalidate token

/api/dashboard - Aggregated metrics (Sales only)

/api/leads
  GET / - List all leads
  POST / - Create lead
  GET /:id - Get lead details
  PUT /:id - Update lead
  PUT /:id/stage - Update pipeline stage (validates Won/Lost data)
  POST /:id/notes - Add note to lead

/api/developers
  GET / - List all developers
  POST / - Create developer profile
  GET /:id - Developer details
  PATCH /:id/availability - Update availability status
  GET /auth/profile - Current user's profile (for Developers)
```

### Database Schema

**User:**

- name, email, password (hashed), role (sales/developer), timestamps

**Developer:**

- userId, jobTitle, skills[], experienceYears, bio, availability, availableFrom, timestamps

**Lead:**

- clientName, company, contactEmail, contactPhone, source
- requirementSummary, skillTags[], estimatedDealValue, assignedTo
- stage, notes[] (append-only), stageHistory[], wonData, lostData
- lastActivityAt, timestamps

---

## Troubleshooting

### Backend won't start

```bash
# Check MongoDB connection
echo $MONGODB_URI

# Verify Node version
node --version  # Should be 22.x

# Clear and reinstall
rm -rf backend/node_modules package-lock.json
npm install
```

### Frontend shows "Cannot connect to API"

```bash
# Verify backend is running
curl http://localhost:5000/api/health

# Check CORS settings in backend/.env
FRONTEND_URL=http://localhost:5173

# Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
```

### Login fails with valid credentials

```bash
# Check JWT_SECRET is set in backend/.env
# Verify user exists in database:
# Connect to MongoDB and check: db.users.find()

# Re-seed demo data
npm run seed
```

### Drag & drop not working

- Browser compatibility: Ensure using Chrome 90+, Firefox 88+, Safari 14+
- Try clearing browser cache and reloading
- Check browser console for JavaScript errors (F12)

---

## Known Limitations

- **No pagination:** Leads/developers lists not paginated (acceptable for demo scale)
- **No password reset:** Not implemented in this version
- **No email notifications:** Credentials shown in-UI after creation, not emailed
- **Mobile touch drag:** Kanban board not optimized for touch drag-and-drop on mobile devices
- **Single database:** No backup/migration strategy included

---

## Deployment Guide

### Prerequisites for Production

- GitHub repository access
- Vercel account (free tier available)
- Railway or Render account (free tier available)
- MongoDB Atlas account (free tier available)

### Step 1: Database

1. Create [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
2. Create a cluster (free M0 tier)
3. Create database user and get connection string
4. Whitelist your IP (or allow all for testing)

### Step 2: Deploy Backend

**Using Railway:**

1. Push backend code to GitHub
2. Connect Railway to GitHub repo
3. Add environment variables:
   - `MONGODB_URI` — from MongoDB Atlas
   - `JWT_SECRET` — generate new one: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `FRONTEND_URL` — your Vercel URL
4. Railway auto-detects `backend/package.json` and deploys
5. Copy the deployed URL (e.g., `https://your-backend.railway.app`)

**Using Render:**

1. Connect Render to GitHub
2. Select `backend` directory as root
3. Add same environment variables
4. Set start command: `npm start`

### Step 3: Deploy Frontend

**Using Vercel:**

1. Push frontend code to GitHub
2. Connect Vercel to GitHub repo
3. Select `frontend` directory as root
4. Add environment variable:
   - `VITE_API_URL` — your Railway/Render backend URL
5. Vercel automatically uses `vercel.json` for SPA routing
6. Deploy

**Verify SPA Routing:** Visit `/pipeline` (should not 404)

### Step 4: Test Production

1. Visit your Vercel URL
2. Login with demo credentials
3. Create a new lead
4. Test drag & drop on Kanban
5. Verify API calls use your backend URL (F12 → Network tab)

---

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── index.ts          - Express server entry
│   │   ├── seed.ts           - Demo data seeder
│   │   ├── config/
│   │   │   └── db.ts         - MongoDB connection
│   │   ├── controllers/      - Route handlers
│   │   ├── models/           - Mongoose schemas
│   │   ├── routes/           - API routes
│   │   ├── middleware/       - Auth, error handling
│   │   └── types/            - TypeScript definitions
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example          - Environment template
│
├── frontend/
│   ├── src/
│   │   ├── main.tsx          - React entry
│   │   ├── App.tsx           - Root component
│   │   ├── components/       - Reusable UI components
│   │   ├── pages/            - Route pages
│   │   ├── contexts/         - Auth, Theme providers
│   │   ├── lib/              - API client, utilities
│   │   └── types/            - TypeScript definitions
│   ├── index.html
│   ├── vite.config.ts
│   ├── vercel.json           - SPA routing config
│   └── package.json
│
├── README.md                 - This file
├── Requirement.md            - Original requirements
└── .nvmrc                    - Node version (22)
```

---

## Git Workflow

This is a **Pull Request submission**. Development follows this flow:

1. **Clone repository**

   ```bash
   git clone <repo-url>
   cd AI-Hackathon-May-2026
   ```

2. **Create feature branch** (if not already done)

   ```bash
   git checkout -b feature/[your_name]
   ```

3. **Make commits** (use clear, concise messages)

   ```bash
   git add .
   git commit -m "feat: implement dashboard insights"
   ```

4. **Push to your branch**

   ```bash
   git push origin feature/[your_name]
   ```

5. **Create Pull Request**
   - Go to GitHub repository
   - Click "New Pull Request"
   - Select your feature branch → main
   - Add description of what was built
   - **Do NOT merge** — leave open for review

---

## Demo Data

**Seed script creates:**

- 2 Sales users (sales@dealflowiq.com, manager@dealflowiq.com)
- 5 Developer profiles (with auto-generated credentials)
- 10 Leads across all pipeline stages
- 3 Won deals with success factors
- 3 Lost deals with loss reasons
- 2 Inactive leads (7+ days)

All seeded passwords: `password123`

---

## Support

For issues or questions:

1. Check **Troubleshooting** section above
2. Review API logs: `npm run dev` shows request/response traces
3. Check browser console for frontend errors (F12)
4. Verify `.env` file has all required variables
