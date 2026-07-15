# SkillConnect

A campus gig marketplace where students and professionals post work, apply with bids, collaborate in real time, and build reputation through reviews.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router) · TypeScript · Tailwind CSS |
| Backend | Express · TypeScript · Socket.IO |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (JWT) |
| Storage | Supabase Storage (resume PDFs) |
| Real-time | Socket.IO (chat, presence, notifications) |

---

## Project Structure

```
SKILL CONNECT/
├── backend/          Express + TypeScript API (port 4000)
│   ├── src/
│   │   ├── routes/   Thin HTTP controllers
│   │   ├── services/ All database logic
│   │   ├── middleware/auth.ts
│   │   ├── db/supabase.ts
│   │   └── types/index.ts
│   └── package.json
│
├── skillconnect/     Next.js frontend (port 3000)
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx          Landing + auth
│   │   │   └── (app)/            Auth-gated app shell
│   │   │       ├── dashboard/
│   │   │       ├── gigs/
│   │   │       ├── people/
│   │   │       ├── profile/
│   │   │       ├── messages/
│   │   │       ├── saved/
│   │   │       ├── search/
│   │   │       └── admin/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/         api.ts · socket.ts · utils.ts
│   │   └── types/
│   └── package.json
│
├── frontend/         Legacy vanilla JS (superseded — safe to delete)
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 20
- A [Supabase](https://supabase.com) project with the required tables (see below)

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PORT=4000
NODE_ENV=development
```

```bash
npm run dev        # tsx watch — auto-restarts on change
npm run build      # compiles to dist/
npm start          # runs dist/index.js
```

### 2. Frontend

```bash
cd skillconnect
npm install
```

Create `skillconnect/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

```bash
npm run dev        # http://localhost:3000
npm run build
npm start
```

---

## Supabase Tables Required

```
profiles            user_id, username, full_name, bio, profession, location,
                    company, experience, github_url, linkedin_url, website_url,
                    resume_url, role, college, branch

skills              id, name, category
user_skills         id, user_id, skill_id, level

gigs                id, title, description, budget, location_type, deadline,
                    skill_id, created_by, assigned_to, status, created_at

applications        id, gig_id, applicant_id, proposal, bid_amount, status, applied_at

messages            id, sender_id, receiver_id, message, is_read, created_at
notifications       id, user_id, title, message, is_read, created_at
reviews             id, gig_id, reviewer_id, reviewee_id, rating, comment, created_at

teams               id, name, description, max_members, created_by, created_at
team_applications   id, team_id, applicant_id, message, status
team_members        id, team_id, user_id, role

internships         id, company_name, title, description, stipend, duration,
                    location, apply_link, posted_by, created_at
internship_applications  id, internship_id, applicant_id, cover_letter

saved_gigs          id, user_id, gig_id
saved_teams         id, user_id, team_id
saved_internships   id, user_id, internship_id
```

Storage bucket: `resumes` (public read)

To make a user an admin, set `profiles.role = 'admin'` directly in the Supabase dashboard.

---

## Features

- **Gig Board** — Post, browse, filter and apply to gigs with a custom bid
- **Applications** — Accept/reject applicants, real-time notifications
- **Real-time Chat** — Direct messaging with typing indicators and online presence
- **Skill Profiles** — Add skills, upload resume PDF, profile strength score
- **Reviews** — Gig owners review workers after completion, builds public rating
- **Saved Gigs** — Bookmark gigs to apply later
- **Teams** — Create and join project teams
- **Internships** — Post and apply to internship listings
- **Admin Panel** — Manage all applications, assignments, payments and reports (role-gated)
- **Global Search** — Search gigs, users, teams and internships

---

## API Base

```
Backend:   http://localhost:4000/api
Health:    http://localhost:4000/api/health/db
Socket.IO: http://localhost:4000
```

All protected routes require `Authorization: Bearer <token>` (Supabase JWT from login).
