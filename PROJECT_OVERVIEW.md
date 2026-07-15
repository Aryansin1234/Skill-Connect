# SkillConnect — Project Documentation

> **Course:** UCS310 · DBMS · TIET Patiala  
> **Type:** Campus Gig Platform — Database-driven full-stack web application  
> **Stack:** Node.js / Express · Supabase (PostgreSQL) · Vanilla JS · Socket.IO

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [Database Schema](#4-database-schema)
5. [Backend — API Routes](#5-backend--api-routes)
6. [Frontend — Pages & Modules](#6-frontend--pages--modules)
7. [Real-Time Features (Socket.IO)](#7-real-time-features-socketio)
8. [Feature Progress Tracker](#8-feature-progress-tracker)
9. [Known Bugs & Issues](#9-known-bugs--issues)
10. [Environment Setup](#10-environment-setup)

---

## 1. Project Overview

SkillConnect is a campus-level gig marketplace that connects students and professionals through freelance projects, collaborative teams, and internship listings. Users can post gigs, apply with a bid, get assigned, complete work, and receive reviews — all backed by a relational database with real-time messaging.

**Core flows:**

```
Register → Create Profile → Add Skills
    │
    ├── Post a Gig → Receive Applications → Accept → Mark Complete → Leave Review
    │
    └── Browse Gigs → Apply with Bid → Get Accepted → Deliver Work → Earn Rating
```

---

## 2. Tech Stack

| Layer | Technology | Details |
|---|---|---|
| **Runtime** | Node.js ≥ 20 | CommonJS modules |
| **Web framework** | Express 4.21 | REST API |
| **Database** | Supabase (PostgreSQL) | `@supabase/supabase-js` v2 |
| **Auth** | Supabase Auth | JWT tokens, Bearer scheme |
| **File Storage** | Supabase Storage | `resumes` bucket, PDF only |
| **Real-time** | Socket.IO 4.8 | Bi-directional messaging & presence |
| **File uploads** | Multer 2 | In-memory storage |
| **Frontend** | Vanilla HTML/CSS/JS | Single-page app (no framework) |
| **Dev server** | Nodemon | Auto-restart on file change |

---

## 3. Project Structure

```
SKILL CONNECT/
├── backend/
│   ├── index.js                  # Express app entry, Socket.IO setup, route registration
│   ├── package.json
│   ├── .env                      # SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PORT
│   ├── db/
│   │   └── supabase.js           # Supabase client (service role key)
│   ├── middleware/
│   │   └── auth.js               # JWT Bearer validation via supabase.auth.getUser()
│   ├── routes/
│   │   ├── auth.js               # POST /register, POST /login
│   │   ├── profile.js            # CRUD profile, people listing, public user view
│   │   ├── skills.js             # Skills master list, user skills CRUD
│   │   ├── gigs.js               # Gig CRUD, complete, my gigs
│   │   ├── applications.js       # Apply, my apps, gig applicants, accept/reject
│   │   ├── dashboard.js          # Aggregated user stats
│   │   ├── notifications.js      # List, mark-as-read
│   │   ├── messages.js           # Send, conversations, chat history, mark-read
│   │   ├── chat.js               # Legacy conversation model (participant_ids[])
│   │   ├── reviews.js            # Add review, my reviews, average rating
│   │   ├── search.js             # Full-text search: users, gigs, teams, internships
│   │   ├── saved.js              # Save/unsave gigs, teams, internships
│   │   ├── teams.js              # Create team, list, my teams
│   │   ├── teamApplications.js   # Team applications (scaffolded)
│   │   ├── internships.js        # Post internship, list, apply
│   │   ├── admin.js              # Admin stats (role-gated)
│   │   ├── upload.js             # Resume PDF upload to Supabase Storage
│   │   └── portfolio.js          # (scaffolded)
│   ├── controllers/              # (empty — logic lives in routes)
│   ├── services/                 # (empty)
│   └── utils/                    # (empty)
│
└── frontend/
    ├── index.html                # Single HTML shell — all pages as divs
    ├── css/
    │   └── styles.css
    └── js/
        ├── config.js             # API_BASE constant, api() fetch helper, getToken()
        ├── auth.js               # login(), logout()
        ├── main.js               # goTo(), toast(), showAlert(), swTab(), sidebar
        ├── dashboard.js          # loadDashboard(), loadRealStats(), loadHomeGigs(), loadHomePeople()
        ├── gigs.js               # loadGigs(), renderGigs(), postGig(), editGig(), deleteGig(),
        │                         # completeGig(), viewApplicants(), saveGigForLater(), loadSavedGigs()
        ├── profile.js            # loadProfile(), loadMyApplications(), loadMySkills(), addSkill(),
        │                         # saveProfile(), openPublicProfile(), uploadResume()
        ├── applications.js       # applyGig(), acceptApplication(), rejectApplication(), loadMyApplications()
        ├── manageApplications.js # loadMyGigs() UI with accept/reject from gig owner perspective
        ├── messages.js           # Socket.IO client, loadConversations(), openChat(),
        │                         # loadMessages(), sendMessage(), typing indicators
        ├── notifications.js      # loadNotifications(), toggleNotifications()
        ├── search.js             # handleSearch(), renderSearchResults()
        └── upload.js             # uploadResume() (may overlap with profile.js)
```

---

## 4. Database Schema

> Inferred from Supabase queries across all route files.

### `profiles`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid (PK) | |
| `user_id` | uuid (FK → auth.users) | unique |
| `username` | text | unique |
| `full_name` | text | required |
| `bio` | text | max 1000 chars |
| `profession` | text | |
| `location` | text | |
| `company` | text | optional |
| `experience` | text | |
| `github_url` | text | |
| `linkedin_url` | text | |
| `website_url` | text | optional |
| `resume_url` | text | set by upload route |
| `branch` | text | e.g. CSE, ECE |
| `college` | text | |
| `role` | text | `'admin'` for admin users |

**Profile Strength Score** (computed in `/profile/me`):
- +10 each: full_name, username, profession, location, experience, github_url, linkedin_url, bio, resume_url
- +5 each: website_url, company
- +20 if user has ≥1 skill
- Max: **100**

---

### `skills`
| Column | Type |
|---|---|
| `id` | int (PK) |
| `name` | text |
| `category` | text |

---

### `user_skills`
| Column | Type |
|---|---|
| `id` | uuid (PK) |
| `user_id` | uuid (FK → auth.users) |
| `skill_id` | int (FK → skills) |
| `level` | text | `Beginner / Intermediate / Advanced / Expert` |

---

### `gigs`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid/int (PK) | |
| `title` | text | required |
| `description` | text | |
| `budget` | numeric | must be > 0 |
| `location_type` | text | `Remote / On-Campus / Hybrid` |
| `deadline` | date | |
| `skill_id` | int (FK → skills) | required |
| `created_by` | uuid (FK → auth.users) | |
| `assigned_to` | uuid (FK → auth.users) | set on application accept |
| `status` | text | `open / in_progress / completed` |
| `created_at` | timestamp | |

---

### `applications`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid (PK) | |
| `gig_id` | uuid (FK → gigs) | |
| `applicant_id` | uuid (FK → auth.users) | |
| `proposal` | text | |
| `bid_amount` | numeric | |
| `status` | text | `pending / accepted / rejected` |
| `applied_at` | timestamp | |

---

### `messages`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid (PK) | |
| `sender_id` | uuid | |
| `receiver_id` | uuid | |
| `message` | text | max 1000 chars |
| `is_read` | boolean | default false |
| `created_at` | timestamp | |

---

### `notifications`
| Column | Type |
|---|---|
| `id` | uuid (PK) |
| `user_id` | uuid |
| `title` | text |
| `message` | text |
| `is_read` | boolean |
| `created_at` | timestamp |

---

### `reviews`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid (PK) | |
| `gig_id` | uuid (FK → gigs) | |
| `reviewer_id` | uuid | must be gig owner |
| `reviewee_id` | uuid | must be assigned_to |
| `rating` | int | 1–5 |
| `comment` | text | max 500 chars |

---

### `saved_gigs` / `saved_teams` / `saved_internships`
| Column | Type |
|---|---|
| `id` | uuid (PK) |
| `user_id` | uuid |
| `gig_id / team_id / internship_id` | uuid |

---

### `teams`
| Column | Type |
|---|---|
| `id` | uuid (PK) |
| `name` | text |
| `description` | text |
| `max_members` | int (≥ 2) |
| `created_by` | uuid |
| `created_at` | timestamp |

---

### `internships`
| Column | Type |
|---|---|
| `id` | uuid (PK) |
| `company_name` | text |
| `title` | text |
| `description` | text |
| `stipend` | numeric |
| `duration` | text |
| `location` | text |
| `apply_link` | text |
| `posted_by` | uuid |
| `created_at` | timestamp |

---

### `internship_applications`
| Column | Type |
|---|---|
| `id` | uuid (PK) |
| `internship_id` | uuid |
| `applicant_id` | uuid |
| `cover_letter` | text |

---

## 5. Backend — API Routes

Base URL: `http://localhost:4000/api`

### Auth — `/api/auth`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | ✗ | Create account via Supabase Admin API (auto-confirms email) |
| POST | `/login` | ✗ | `signInWithPassword`, returns `session.access_token` + `user` |

---

### Profile — `/api/profile`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/create` | ✅ | Create profile (fails if already exists or username taken) |
| GET | `/me` | ✅ | My profile + computed `profile_strength` (0–100) |
| PUT | `/update` | ✅ | Update profile fields ⚠️ *has a bug — see §9* |
| GET | `/people` | ✗ | All profiles, ordered by name, limit 100 |
| GET | `/user/:id` | ✗ | Any user's public profile by `user_id` |

---

### Skills — `/api/skills`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | ✗ | All skills ordered by name |
| POST | `/add` | ✅ | Add skill to user; creates new skill in master table if custom_skill given |
| GET | `/me` | ✅ | My skills with joined skill name & category |
| DELETE | `/:id` | ✅ | Remove a user skill (by `user_skills.id`) |
| GET | `/user/:id` | ✗ | Skills of any user by `user_id` |

---

### Gigs — `/api/gigs`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/` | ✅ | Create gig; validates title, budget > 0, skill_id |
| GET | `/` | ✗ | All gigs, newest first, with `skill_name` joined |
| GET | `/my/list` | ✅ | Gigs created by me |
| GET | `/:id` | ✗ | Single gig by ID |
| PATCH | `/:id/complete` | ✅ | Mark gig completed; only by owner; not if already completed |
| PATCH | `/:id/edit` | ✅ | Update gig fields; only owner; not if completed |
| DELETE | `/:id` | ✅ | Delete gig; only owner; only if status is `open` |

---

### Applications — `/api/applications`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/apply` | ✅ | Apply to gig; prevents own-gig & duplicate applications; triggers notification to gig owner |
| GET | `/my` | ✅ | My submitted applications |
| GET | `/gig/:gigId` | ✅ | All applicants for a gig (includes profile data per applicant) |
| PATCH | `/:id/accept` | ✅ | Accept application; sets gig `assigned_to` & status `in_progress`; notifies applicant |
| PATCH | `/:id/reject` | ✅ | Reject application; notifies applicant |

---

### Dashboard — `/api/dashboard`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | ✅ | Returns profile, skills, posted gigs, applications, and stats (totalSkills, totalPostedGigs, totalApplications, completedGigs, averageRating) |

---

### Notifications — `/api/notifications`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | ✅ | My notifications, newest first, limit 100 |
| PATCH | `/:id/read` | ✅ | Mark a notification as read |

---

### Messages — `/api/messages`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/send` | ✅ | Send message; validates receiver exists, max 1000 chars, no self-message; emits Socket.IO event + persists notification |
| GET | `/conversations` | ✅ | Grouped conversations with partner name, last message, unread count |
| POST | `/read/:userId` | ✅ | Mark all messages from a user as read |
| GET | `/:userId` | ✅ | Full message history with a user (chronological) |

---

### Reviews — `/api/reviews`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/my` | ✅ | Reviews received by me; includes reviewer name; computes average |
| POST | `/add` | ✅ | Submit review; gig must be completed; only owner can review; no self-review; one review per gig |

---

### Search — `/api/search`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/users?q=` | ✗ | Search profiles by full_name or username (ilike, limit 20) |
| GET | `/gigs?q=` | ✗ | Search gigs by title (ilike, limit 20) |
| GET | `/teams?q=` | ✗ | Search teams by name (ilike, limit 20) |
| GET | `/internships?q=` | ✗ | Search internships by title (ilike, limit 20) |

---

### Saved — `/api/saved`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/gigs` | ✅ | Save a gig; prevents duplicate saves |
| GET | `/gigs` | ✅ | My saved gigs (with joined gig data) |
| DELETE | `/gigs/:id` | ✅ | Remove saved gig (by `saved_gigs.id`) |
| POST | `/teams` | ✅ | Save a team |
| POST | `/internships` | ✅ | Save an internship |

---

### Teams — `/api/teams`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/` | ✅ | Create team; name, description required; max_members ≥ 2 |
| GET | `/` | ✗ | All teams, newest first |
| GET | `/my` | ✅ | Teams created by me |

---

### Internships — `/api/internships`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/` | ✅ | Post internship; company_name and title required; stipend ≥ 0 |
| GET | `/` | ✗ | All internships, newest first |
| POST | `/apply` | ✅ | Apply to internship; prevents own-internship & duplicate applications |

---

### Upload — `/api/upload`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/resume` | ✅ | Upload PDF resume to Supabase Storage (`resumes` bucket); max 5MB; upserts file as `{userId}.pdf`; updates `profiles.resume_url` |

---

### Admin — `/api/admin`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/stats` | ✅ | Returns counts for users, gigs, applications, teams, internships; requires `profiles.role = 'admin'` |

---

### Health Checks
| Method | Path | Description |
|---|---|---|
| GET | `/` | `{ success: true, message: 'SkillConnect API Running' }` |
| GET | `/api/health/db` | Probes `profiles` table; returns db status |

---

## 6. Frontend — Pages & Modules

The entire frontend is a **single HTML file** ([frontend/index.html](frontend/index.html)) that uses CSS `display` toggling to switch between pages. No routing library or framework is used.

### Pages

| Page ID | Nav Label | Data Source | Key Functions |
|---|---|---|---|
| `page-home` | Dashboard | `/dashboard`, `/gigs`, `/profile/people` | `loadDashboard()` |
| `page-gigs` | Gig Board | `/gigs` | `loadGigs()`, `renderGigs()` |
| `page-post` | Post a Gig | `/gigs` (POST/PATCH) | `postGig()`, `updateGig()`, `handleGigSubmit()` |
| `page-manage-gigs` | Manage My Gigs | `/gigs/my/list`, `/applications/gig/:id` | `loadMyGigs()`, `viewApplicants()` |
| `page-people` | People | `/profile/people` | `renderPeople()` |
| `page-profile` | My Profile | `/profile/me`, `/applications/my`, `/skills/me`, `/reviews/my` | `loadProfile()`, `saveProfile()` |
| `page-chat` | Messages | `/messages/conversations`, `/messages/:userId` | `loadConversations()`, `openChat()`, `sendMessage()` |
| `page-saved` | Saved Gigs | `/saved/gigs` | `loadSavedGigs()` |
| `page-search` | Search Results | `/search/gigs`, `/search/users` | `renderSearchResults()` |
| `page-admin` | Admin Panel | ⚠️ hardcoded mock `db` object | `renderAdmin()` |

### Navigation System

`goTo(page)` in [main.js](frontend/js/main.js) handles all page transitions:
- Hides all `.page` elements, shows target
- Updates topbar title/subtitle
- Calls page-specific data-loading function
- Manages sidebar close and active nav state
- Clears chat polling interval when leaving chat

### Auth Flow

No frontend route guards exist. The token is stored in `localStorage.token`. On `window.load`, if a token is present, `loadDashboard()` is called. Login/logout use `localStorage` directly.

### Tab System

`swTab(prefix, tabName, buttonEl)` — generic tab switcher used in Profile (prefix `'pf'`) and Admin (prefix `'ad'`) pages. Hides `[id^="pf-tab-"]` children, shows the target tab.

---

## 7. Real-Time Features (Socket.IO)

Server: [backend/index.js](backend/index.js) — Socket.IO server attached to HTTP server, CORS origin `*`

Client: [frontend/js/messages.js](frontend/js/messages.js) — connects to `http://localhost:4000`

### Socket Events

| Event | Direction | Payload | Description |
|---|---|---|---|
| `join` | Client → Server | `userId` | User joins their own room (room = userId), added to `onlineUsers` map |
| `online_users` | Server → All | `string[]` | Broadcast updated online user list on join/disconnect |
| `send_message` | Client → Server | `{ receiver_id, ... }` | Relay message to receiver's room |
| `receive_message` | Server → Client | `{ sender_id, receiver_id, message, ... }` | Delivered to receiver's room |
| `typing` | Client → Server | `{ receiver_id }` | Notify receiver that sender is typing |
| `user_typing` | Server → Client | — | Delivered to receiver |
| `stop_typing` | Client → Server | `{ receiver_id }` | Sender stopped typing |
| `user_stop_typing` | Server → Client | — | Delivered to receiver |
| `new_notification` | Server → Client | `{ type, title, message }` | Emitted by `/messages/send` route on message send |
| `disconnect` | Client → Server | — | Removes user from `onlineUsers`, broadcasts updated list |

**Note:** The `messages.js` route also emits `receive_message` directly to the receiver's room (server-side) after DB insert, so real-time delivery does not depend on the client-to-server relay path.

---

## 8. Feature Progress Tracker

### Core Features

| Feature | Backend | Frontend | Status |
|---|---|---|---|
| User Registration | ✅ Complete | ✅ (via `login()` + auth.js) | ✅ Done |
| User Login / Logout | ✅ Complete | ✅ auth.js | ✅ Done |
| Create Profile | ✅ Complete | ✅ profile.js | ✅ Done |
| Edit Profile | ✅ Complete (⚠️ bug) | ✅ profile.js `saveProfile()` | ⚠️ Bug in backend |
| Profile Strength Score | ✅ Computed server-side | ✅ Displayed in profile tab | ✅ Done |
| Add / View Skills | ✅ Complete | ✅ profile.js | ✅ Done |
| Custom Skill Creation | ✅ Auto-creates if not found | ✅ input in profile tab | ✅ Done |
| Delete Skill | ✅ `DELETE /skills/:id` | ✗ No button wired | ⚠️ Backend only |
| Post a Gig | ✅ Complete | ✅ gigs.js `postGig()` | ✅ Done |
| Browse & Filter Gigs | ✅ Complete | ✅ renderGigs() (location, search) | ✅ Done |
| Edit Gig | ✅ Complete | ✅ gigs.js `editGig()` | ✅ Done |
| Delete Gig | ✅ Complete | ✅ gigs.js `deleteGig()` | ✅ Done |
| Complete Gig | ✅ Complete | ✅ gigs.js `completeGig()` | ✅ Done |
| Apply to Gig | ✅ Complete | ✅ applications.js `applyGig()` | ✅ Done |
| Accept / Reject Application | ✅ Complete | ✅ gigs.js `viewApplicants()` | ✅ Done |
| View My Applications | ✅ Complete | ✅ Profile tab | ✅ Done |
| Save / Unsave Gig | ✅ Complete | ✅ gigs.js `saveGigForLater()` | ✅ Done |
| Saved Gigs Page | ✅ Complete | ✅ gigs.js `loadSavedGigs()` | ✅ Done |
| Dashboard Stats | ✅ Complete | ✅ dashboard.js | ✅ Done |
| People Directory | ✅ `/profile/people` | ✅ `renderPeople()` | ✅ Done |
| Public Profile View | ✅ `/profile/user/:id` | ✅ `openPublicProfile()` | ✅ Done |
| Notifications (list) | ✅ Complete | ✅ notifications.js | ✅ Done |
| Mark Notification Read | ✅ Complete | ✅ Click handler | ✅ Done |
| Real-time Notifications | ✅ Socket.IO emit | ✅ `new_notification` event | ✅ Done |
| Direct Messaging | ✅ Complete | ✅ messages.js | ✅ Done |
| Real-time Chat | ✅ Socket.IO | ✅ `receive_message` event | ✅ Done |
| Typing Indicators | ✅ Socket.IO | ✅ `user_typing` events | ✅ Done |
| Online Presence | ✅ `onlineUsers` map | ✅ Green dot in chat list | ✅ Done |
| Unread Message Count | ✅ `is_read` flag | ✅ Badge in chat sidebar | ✅ Done |
| Resume Upload | ✅ Supabase Storage | ✅ profile tab upload button | ✅ Done |
| Resume Download Link | ✅ URL stored in profile | ✅ Shown in profile | ✅ Done |
| Submit Review | ✅ Complete | ✅ Auto-opens after `completeGig()` | ✅ Done |
| View My Reviews | ✅ Complete | ✅ Reviews tab in profile | ✅ Done |
| Average Rating on Profile | ✅ Computed in dashboard | ✅ Shown in profile hero | ✅ Done |
| Global Search | ✅ `/search/gigs,users` | ✅ Topbar search → search page | ✅ Done |
| Teams — Create & List | ✅ Complete | ✗ No frontend page wired | ⚠️ Backend only |
| Teams — Apply | ✅ `teamApplications.js` scaffolded | ✗ Not wired | ❌ Not implemented |
| Internships — Post & List | ✅ Complete | ✗ No frontend page wired | ⚠️ Backend only |
| Internships — Apply | ✅ Complete | ✗ Not wired | ⚠️ Backend only |
| Admin Panel (real data) | ✅ `/admin/stats` (role-gated) | ✗ Still uses hardcoded `db` object | ❌ Not connected |
| Admin — Accept/Reject apps | ✅ Via `/applications/:id/accept` | ⚠️ Frontend uses mock `acceptApp()` | ❌ Not connected |

---

## 9. Known Bugs & Issues

### 🔴 Critical

**1. `PUT /api/profile/update` — ReferenceError at runtime**  
File: [backend/routes/profile.js:321](backend/routes/profile.js)  
Variables `username`, `full_name`, `bio`, `profession`, etc. are used to build `updateData` *before* being destructured from `req.body`. The destructuring statement is missing entirely from the route handler. This will crash with `ReferenceError: username is not defined` on every profile update call.

**Fix:**
```js
// Add at the top of the PUT /update handler:
const {
    username, full_name, bio, profession, location,
    company, experience, github_url, linkedin_url, website_url
} = req.body;
```

---

### 🟡 Moderate

**2. Admin panel uses hardcoded mock data**  
[frontend/index.html:1073–1137](frontend/index.html) — `renderAdmin()` reads from the inline `db` JavaScript object, not from the API. The backend admin endpoint (`GET /api/admin/stats`) exists and is role-gated, but the frontend never calls it.

**3. Two conflicting messaging systems**  
- `/api/messages/*` uses a direct `sender_id / receiver_id` flat model (used by frontend)
- `/api/chat/*` uses a `conversations` table with `participant_ids[]` array (not used by frontend)

Both routes are registered on the server. The `chat.js` route is dead code at the frontend level. Should be unified or the unused one removed.

**4. Hardcoded `localhost` URLs in frontend**  
[frontend/js/config.js:1](frontend/js/config.js): `const API_BASE = "http://localhost:4000/api"`  
[frontend/index.html:1323](frontend/index.html): `<script src="http://localhost:4000/socket.io.js">`  
These will break in any non-local environment without manual changes.

**5. No frontend authentication guard**  
All pages are accessible without a token. The only effect of being logged out is that API calls fail silently. There is no redirect to a login page or login modal shown to unauthenticated users.

---

### 🟢 Minor

**6. `renderGigs()` filters status strictly to `'open'`**  
[frontend/js/gigs.js:61](frontend/js/gigs.js) — The status filter dropdown includes "Assigned" and "Completed" options, but the render function hard-filters `g.status == 'open'`, so those filter options never show results.

**7. `removeSavedGig()` calls `loadSavedGigs()` twice**  
[frontend/js/gigs.js:1263–1282](frontend/js/gigs.js) — One call inside try, one after the catch block unconditionally.

**8. Delete skill has no frontend button**  
`DELETE /api/skills/:id` is implemented and working on the backend, but there is no "Remove" button rendered next to skills in the profile skills tab.

**9. `chat.js` route registered but dead**  
`/api/chat` is registered in index.js but the frontend uses `/api/messages` exclusively. The chat route uses a `conversations` table that may not exist.

**10. `controllers/`, `services/`, `utils/` are empty**  
All business logic lives directly in route files. This is fine for a project of this scale but the directory structure implies a planned separation that was never implemented.

**11. Teams and Internships have no frontend UI**  
Both features are fully implemented on the backend but there are no pages, navigation items, or JS modules to access them from the frontend.

---

## 10. Environment Setup

### Backend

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
# Development
npm run dev

# Production
npm start
```

Server starts on port 4000 (or `$PORT`). Validates both env vars on startup and exits if missing.

### Frontend

No build step. Open `frontend/index.html` directly in a browser, or serve via any static file server:

```bash
# e.g. using npx
npx serve frontend/
```

The frontend hardcodes `http://localhost:4000` — ensure the backend is running on that port.

### Required Supabase Setup

The following tables must exist in Supabase (with RLS configured or service role bypassing RLS):

`profiles`, `skills`, `user_skills`, `gigs`, `applications`, `notifications`, `messages`, `reviews`, `saved_gigs`, `saved_teams`, `saved_internships`, `teams`, `internships`, `internship_applications`

The `resumes` storage bucket must exist with public read access.

---

*Generated: 2026-07-11*
