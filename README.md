# Web Reddit Project

A full-stack **Reddit-style** web application: communities (“subreddits”), posts, voting, comments, user profiles, drafts, notifications, direct messaging, and image uploads—with optional **Google Gemini** summarization and **Swagger** API docs.

## Tech stack

| Layer | Technologies |
|--------|----------------|
| **Frontend** | React 19, React Router 7, Vite 7, Axios |
| **Backend** | Node.js, Express 5, Mongoose 9 (MongoDB) |
| **Auth** | JWT (`jsonwebtoken`), bcrypt (`bcryptjs`) |
| **Media** | Cloudinary (via `multer-storage-cloudinary`) |
| **Docs** | OpenAPI via `swagger-jsdoc` + `swagger-ui-express` |
| **AI** | `@google/generative-ai` (Gemini) |

## Features

- **Feeds**: Home, Popular, and Explore views  
- **Auth**: Register, login, JWT attached automatically on API requests  
- **Communities**: Create communities, join, browse `/r/:communityName`, posting workflows including requests/approval where implemented  
- **Posts**: Create posts (including from a community context), view `/post/:postId`, upvote/downvote  
- **Comments**: Threaded discussion with voting  
- **Profiles**: User pages at `/u/:username`  
- **Drafts**: Save and manage draft posts  
- **Notifications** and **private messaging**  
- **Image uploads** (Cloudinary)  
- **AI summarization** (requires Gemini API key)  
- **Interactive API documentation** at `/api-docs` when the server is running  

## Repository layout

```
Web_Reddit_Project/
├── frontend/          # Vite + React client
├── backend/           # Express API + Mongoose models
├── package.json       # Root scripts (runs frontend + backend together)
└── README.md
```

## Prerequisites

- **Node.js** (LTS recommended) and npm  
- **MongoDB** reachable via `MONGO_URI` (local install or Atlas)  
- **Cloudinary** account (for image uploads)  
- **Google AI / Gemini API key** (optional; only for `/api/ai` summarization)

## Setup

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

Or install each package separately:

```bash
npm install
npm install --prefix frontend
npm install --prefix backend
```

### 2. Backend environment variables

Create `backend/.env` (this file is gitignored). Minimum required values:

| Variable | Purpose |
|----------|---------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs |

Recommended for uploads and CORS/production:

| Variable | Purpose |
|----------|---------|
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `FRONTEND_URL` | Allowed origin for CORS (e.g. `http://localhost:5173`) |

Optional:

| Variable | Purpose |
|----------|---------|
| `PORT` | Server port (default **5000**) |
| `GEMINI_API_KEY` | Google Generative AI key for summarization |
| `GEMINI_MODEL` | Model id (defaults to `gemini-pro` if unset) |

Example skeleton:

```env
MONGO_URI=mongodb://127.0.0.1:27017/web-reddit
JWT_SECRET=your-long-random-secret

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

FRONTEND_URL=http://localhost:5173

# Optional
PORT=5000
GEMINI_API_KEY=
GEMINI_MODEL=gemini-pro
```

### 3. Frontend environment (optional)

Create `frontend/.env` if the API is not on the default host/port:

```env
VITE_API_URL=http://localhost:5000
```

If `VITE_API_URL` is omitted, the client uses `http://localhost:5000/api` as the API base.

## Running the app

### Development (frontend + backend)

From the **repository root**:

```bash
npm run dev
```

This starts:

- **Backend**: `nodemon` on port **5000** (or `PORT`)  
- **Frontend**: Vite dev server (typically **http://localhost:5173**)

### Run services separately

```bash
npm run dev:backend    # API only
npm run dev:frontend   # React only
```

### Production-style backend

```bash
npm run start:backend
```

### Frontend production build

```bash
cd frontend
npm run build
npm run preview   # optional local preview of the build
```

## API documentation

With the backend running, open:

**http://localhost:5000/api-docs**

JWT-protected routes expect `Authorization: Bearer <token>` as documented in Swagger.

## Root npm scripts

| Script | Description |
|--------|-------------|
| `npm run install:all` | Install root, frontend, and backend dependencies |
| `npm run dev` | Run backend and frontend dev servers concurrently |
| `npm run dev:frontend` | Frontend only |
| `npm run dev:backend` | Backend only (nodemon) |
| `npm run start:frontend` | Same as `dev:frontend` |
| `npm run start:backend` | Backend with `node index.js` |

## Main API routes (overview)

Base path: `/api`

| Prefix | Area |
|--------|------|
| `/users` | Registration, login, profile |
| `/communities` | Communities CRUD, join, moderation helpers |
| `/posts` | Posts and voting |
| `/drafts` | Draft posts |
| `/comments` | Comments and voting |
| `/uploads` | Media uploads |
| `/messages` | Direct messages |
| `/notifications` | Notifications |
| `/ai` | Gemini-powered features |

## Troubleshooting

- **“Cannot connect to server”** on feeds: ensure MongoDB is running and `MONGO_URI` is correct; confirm the API is listening on port 5000 (or set `VITE_API_URL` to match).  
- **Upload failures**: verify all three Cloudinary variables in `backend/.env`.  
- **Summarization errors**: set `GEMINI_API_KEY` and optionally `GEMINI_MODEL` to a model available on your Google AI project.  
- **CORS issues in production**: set `FRONTEND_URL` to your deployed frontend origin.

## License

ISC (see `package.json` files in root, frontend, and backend).
