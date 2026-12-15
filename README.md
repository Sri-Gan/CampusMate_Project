# CampusMate — Smart College Assistant

A full-stack college study companion built with **React + Vite**, **Node.js + Express**, **MongoDB + Mongoose**, and optional **Google Gemini API** integration.

The project combines a private notes hub with an AI study assistant. Students can organise their notes by subject, search their content, import text files, generate summaries, and ask questions using their saved material as context.

## Features

- **Account system:** student registration, login, hashed passwords, JWT-protected API routes.
- **Dashboard:** note count, subject count, recently updated notes, and shortcuts.
- **Notes hub:** create, view, edit, delete, search, tag, and filter notes by subject.
- **Text import:** import `.txt`, `.md`, or `.markdown` files (maximum 150 KB) and save them as notes.
- **AI summaries:** summarise a note and save its summary back to MongoDB.
- **AI chat:** ask study questions or get general admission-checklist guidance; the backend finds relevant notes and sends them as context to Gemini when configured. Institution-specific dates, fees, and eligibility are never invented.
- **Offline fallback:** without a Gemini key, the app still creates extractive summaries and answers using relevant sentences from saved notes.
- **Responsive interface:** desktop sidebar, mobile navigation, modal forms, and chat interface.
- **Demo data:** a seed script creates a demo student and five sample notes, including a general college-admission checklist.

## Tech stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19, Vite, React Router | Single-page user interface and navigation |
| Styling | CSS | Responsive dashboard and forms |
| Backend | Node.js, Express 5 | REST API and application logic |
| Database | MongoDB, Mongoose | Student accounts and notes |
| Authentication | bcryptjs, JSON Web Token | Password hashing and protected routes |
| Validation | Zod | Server-side input validation |
| AI | Google Gen AI SDK (`@google/genai`) | Optional Gemini summaries and chat |
| Security | Helmet, CORS, express-rate-limit | HTTP headers, origin policy, request limiting |

## Requirements

- Node.js **22 or later** (the selected Google Gen AI SDK major version requires Node 22+).
- npm.
- A running MongoDB server, or a MongoDB Atlas connection string.
- Optional: a Gemini API key from Google AI Studio. The app works without it.

## Run locally on Windows (PowerShell)

Open **two PowerShell terminals**. Keep the backend and frontend running in separate terminals.

### 1. Configure the backend

```powershell
cd path\to\smart-college-assistant\server
Copy-Item .env.example .env
```

Open `server/.env` and set `MONGODB_URI`. For a local MongoDB installation, the default is:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/smart_college_assistant
```

Set a private JWT secret of at least 32 characters. You can generate one in PowerShell with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `JWT_SECRET` in `server/.env`.

Install the backend dependencies and insert the demo account and sample notes:

```powershell
npm install
npm run seed
```

Start the API:

```powershell
npm run dev
```

The API runs at `http://localhost:5000`. A successful database connection is printed in the terminal.

### 2. Configure and run the frontend

In a **second PowerShell terminal**:

```powershell
cd path\to\smart-college-assistant\client
Copy-Item .env.example .env
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

### 3. Sign in with the demo account

The seed script creates this account and five starter notes:

| Field | Demo value |
|---|---|
| Email | `demo@college.edu` |
| Password | `CampusMate@123` |

You can also register a separate student account from the registration page.

> Run `npm run seed` again to reset the demo account's sample notes. It deletes and recreates only the notes belonging to the demo account; it does not delete other users' notes.

## Enable Gemini (optional)

1. Create or obtain an API key in Google AI Studio.
2. Add it to `server/.env`:

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-4-hydrogen
```

3. Restart the backend terminal.
4. Open **Settings** in CampusMate. The Gemini row should show **Configured** when the server has detected the key.

The backend uses the Google Gen AI SDK Interactions API. The key stays on the backend and is not placed in the React bundle. Gemini availability and any usage limits depend on the Google account and current API terms. Leave the key blank to use offline mode.

## Useful commands

### Backend (`server/`)

```powershell
npm run dev       # start API with Node watch mode
npm start         # start API normally
npm run seed      # create/reset demo account and sample notes
npm test          # run unit tests for text processing and offline AI helpers
npm run check     # syntax checks for entry files + unit tests
```

### Frontend (`client/`)

```powershell
npm run dev       # start Vite development server
npm run build     # create production frontend build in client/dist
npm run preview   # preview the production build locally
```

## API overview

All routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/health` | No | API and Gemini configuration status |
| POST | `/auth/register` | No | Register a student |
| POST | `/auth/login` | No | Sign in and receive a JWT |
| GET | `/auth/me` | Yes | Return the current profile |
| GET | `/notes` | Yes | List notes; supports `search` and `subject` query parameters |
| GET | `/notes/stats` | Yes | Return dashboard counts |
| POST | `/notes` | Yes | Create a note |
| GET | `/notes/:id` | Yes | Get one note owned by the current user |
| PATCH | `/notes/:id` | Yes | Update a note |
| DELETE | `/notes/:id` | Yes | Delete a note |
| POST | `/notes/:id/summarize` | Yes | Generate and save a summary |
| POST | `/ai/chat` | Yes | Ask the assistant a question |

## Data model

**User**

- `name`: student's display name.
- `email`: unique, lowercased account email.
- `password`: bcrypt hash (excluded from normal query results).
- `createdAt`, `updatedAt`: Mongoose timestamps.

**Note**

- `userId`: owner reference to `User`.
- `title`, `subject`, `content`: note details.
- `tags`: up to eight short search tags.
- `color`: one of five predefined card colours.
- `summary`: most recently generated summary.
- `createdAt`, `updatedAt`: Mongoose timestamps.

Every note query is scoped by the signed-in user's ID. A user cannot fetch, edit, summarise, or delete another user's notes by guessing an ID.

## Project structure

```text
smart-college-assistant/
├── client/
│   ├── src/
│   │   ├── components/       # Layout, modal, protected route, note editor
│   │   ├── context/          # Authentication context
│   │   ├── lib/              # API request helper
│   │   ├── pages/            # Login, register, dashboard, notes, chat, settings
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
├── server/
│   ├── scripts/seed.js
│   ├── src/
│   │   ├── config/           # MongoDB connection
│   │   ├── controllers/      # Auth, notes, AI request handlers
│   │   ├── middleware/       # JWT authentication and error handling
│   │   ├── models/           # Mongoose User and Note models
│   │   ├── routes/           # REST endpoints
│   │   ├── services/         # Gemini integration
│   │   └── utils/            # Text processing and async helper
│   ├── tests/                # Node test-runner tests
│   ├── .env.example
│   └── package.json
└── docs/
    ├── PROJECT_REPORT.md
    └── VIVA_QUESTIONS.md
```

## Testing and demo checklist

1. Start MongoDB, backend, and frontend.
2. Sign in with the demo credentials.
3. Confirm the dashboard displays the seeded notes and counts.
4. Search for `sampling` and filter by subject.
5. Open a note, edit it, save it, and confirm the updated text appears.
6. Add a note manually, then import a `.txt` file.
7. Click **Summarise** on a note. Verify that the modal displays a summary and that the card indicates a saved summary.
8. Ask CampusMate a question such as **“What causes aliasing?”**. With Gemini configured, the response mode should be Gemini; without it, the answer should be based on relevant note sentences.
9. Register a second account and confirm that it cannot see the demo user's notes.
10. Sign out and confirm protected pages redirect to the login page.
11. Run backend tests with `npm test` and create a frontend production build with `npm run build`.

## Current scope and honest limitations

- The import workflow supports plain text and Markdown files only. It does not extract text from PDF or Word documents.
- Offline summaries are extractive: they select useful existing sentences; they do not rewrite or reason like a language model.
- Offline chat answers are also extractive and explicitly label that limitation.
- Gemini answers can still be incorrect. Verify important academic answers with course material.
- Chat history is kept in the current browser session only and is not persisted in MongoDB.
- This is an internship/demo project, not a production deployment. Before public deployment, add HTTPS, secure httpOnly-cookie authentication, stronger account recovery, logging/monitoring, backups, and deployment-specific CORS settings.

## Credits

Built as an educational full-stack project. Uses the Google Gen AI JavaScript SDK for optional Gemini integration. See the official [Google Gen AI JavaScript SDK documentation](https://googleapis.github.io/js-genai/) for current API setup and model availability.
