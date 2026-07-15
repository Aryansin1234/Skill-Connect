# SkillConnect — Global Product Vision & Future Scope

> From a campus DBMS project to a global skill marketplace.

---

## Table of Contents

1. [Where It Stands Today](#1-where-it-stands-today)
2. [The Global Product Opportunity](#2-the-global-product-opportunity)
3. [Gap Analysis — Campus → Global](#3-gap-analysis--campus--global)
4. [Architecture Evolution](#4-architecture-evolution)
5. [Feature Roadmap](#5-feature-roadmap)
6. [Go-to-Market Strategy](#6-go-to-market-strategy)
7. [Monetisation Model](#7-monetisation-model)
8. [System Design at Scale](#8-system-design-at-scale)
9. [Data & AI Layer](#9-data--ai-layer)
10. [Security & Compliance](#10-security--compliance)
11. [What to Build Next (Prioritised)](#11-what-to-build-next-prioritised)

---

## 1. Where It Stands Today

```mermaid
graph LR
    A[Student] -->|Posts Gig| B(SkillConnect Campus)
    C[Student] -->|Applies with Bid| B
    B -->|Accept / Reject| C
    B -->|Mark Complete| D[Payment + Review]
    B -->|Real-time Chat| A
    B -->|Notifications| A
    B -->|Store Resume| E[(Supabase)]

    style B fill:#1a1a2e,color:#fff,stroke:#7c3aed
    style E fill:#0f3460,color:#fff
```

**Current scope:** Single institution (TIET), single HTML page, manual deployment, no payments, no mobile app, ~10 DB tables.

---

## 2. The Global Product Opportunity

SkillConnect sits at the intersection of three large markets:

```mermaid
graph TD
    A["🌍 Freelance Marketplace\n\$455B by 2030\n(Fiverr, Upwork, Toptal)"]
    B["🎓 EdTech / Campus Hiring\n\$350B by 2030\n(Handshake, Internshala)"]
    C["🤝 Professional Network\n\$50B+ ad revenue\n(LinkedIn, AngelList)"]
    D["⚡ SkillConnect\nGlobal\nOpportunity"]

    A --> D
    B --> D
    C --> D

    style D fill:#7c3aed,color:#fff,stroke:#a855f7,stroke-width:3px
    style A fill:#1e293b,color:#e2e8f0
    style B fill:#1e293b,color:#e2e8f0
    style C fill:#1e293b,color:#e2e8f0
```

**Unique angle:** SkillConnect is hyper-local first (campus), then city, then global — with verified identity at every tier. This is something Fiverr and Upwork don't have.

---

## 3. Gap Analysis — Campus → Global

```mermaid
quadrantChart
    title Current vs Required for Global Scale
    x-axis Low Complexity --> High Complexity
    y-axis Low Impact --> High Impact

    Auth & Identity Verification: [0.7, 0.9]
    Payment Gateway Integration: [0.6, 0.95]
    Mobile App: [0.5, 0.85]
    Multi-tenancy / Organisations: [0.8, 0.8]
    AI Skill Matching: [0.75, 0.85]
    Dispute Resolution System: [0.55, 0.7]
    Internationalisation i18n: [0.4, 0.6]
    Analytics Dashboard: [0.3, 0.5]
    Email Notifications: [0.2, 0.65]
    Frontend Framework Migration: [0.6, 0.55]
    CI-CD Pipeline: [0.35, 0.45]
    Rate Limiting & Security: [0.45, 0.8]
```

---

## 4. Architecture Evolution

### Phase 1 — Current (Campus MVP)

```mermaid
graph TD
    Browser["Browser\n(Vanilla JS SPA)"]
    Backend["Node.js / Express\n(Monolith, Port 4000)"]
    Supabase["Supabase\n(Auth + DB + Storage)"]
    Socket["Socket.IO\n(in-process)"]

    Browser -->|HTTP REST| Backend
    Browser -->|WebSocket| Socket
    Backend --> Supabase
    Socket --> Supabase

    style Browser fill:#0f3460,color:#fff
    style Backend fill:#1a1a2e,color:#fff
    style Supabase fill:#3ecf8e,color:#000
    style Socket fill:#7c3aed,color:#fff
```

### Phase 2 — City / Regional Scale (0→10k users)

```mermaid
graph TD
    subgraph Client
        WebApp["React / Next.js\nWeb App"]
        MobileApp["React Native\nMobile App"]
    end

    subgraph API Layer
        Gateway["API Gateway\n(rate limiting, auth)"]
        AuthSvc["Auth Service"]
        GigSvc["Gig Service"]
        MsgSvc["Message Service"]
        NotifSvc["Notification Service"]
    end

    subgraph Data
        PG["PostgreSQL\n(primary)"]
        Redis["Redis\n(sessions, cache)"]
        S3["Object Storage\n(resumes, avatars)"]
    end

    subgraph Infra
        WS["WebSocket Server\n(Socket.IO cluster)"]
        Queue["Job Queue\n(BullMQ)"]
        Email["Email Service\n(Resend / SES)"]
    end

    WebApp --> Gateway
    MobileApp --> Gateway
    Gateway --> AuthSvc
    Gateway --> GigSvc
    Gateway --> MsgSvc
    Gateway --> NotifSvc
    GigSvc --> PG
    MsgSvc --> Redis
    MsgSvc --> PG
    AuthSvc --> PG
    NotifSvc --> Queue
    Queue --> Email
    GigSvc --> S3
    WS --> Redis

    style Gateway fill:#7c3aed,color:#fff
    style PG fill:#336791,color:#fff
    style Redis fill:#dc382d,color:#fff
```

### Phase 3 — Global Scale (100k+ users)

```mermaid
graph TD
    subgraph CDN Layer
        CF["Cloudflare CDN\n+ DDoS protection"]
    end

    subgraph Microservices
        Auth["Auth MS"]
        User["User MS"]
        Gig["Gig MS"]
        Match["AI Match MS"]
        Pay["Payment MS"]
        Chat["Chat MS"]
        Review["Review MS"]
        Search["Search MS"]
        Notif["Notification MS"]
    end

    subgraph Message Bus
        Kafka["Apache Kafka\n(event streaming)"]
    end

    subgraph Storage
        Primary["PostgreSQL\n(sharded)"]
        ReadReplica["Read Replicas"]
        ElasticSearch["Elasticsearch\n(search)"]
        VectorDB["pgvector\n(AI embeddings)"]
        S3["S3-compatible\n(files)"]
    end

    subgraph Cache
        Redis["Redis Cluster\n(L2 cache)"]
    end

    CF --> Auth
    CF --> Gig
    CF --> Chat

    Auth --> Kafka
    Gig --> Kafka
    Pay --> Kafka
    Review --> Kafka

    Kafka --> Notif
    Kafka --> Search
    Kafka --> Match

    Gig --> Primary
    User --> Primary
    Pay --> Primary
    Primary --> ReadReplica
    Search --> ElasticSearch
    Match --> VectorDB
    Auth --> Redis

    style Kafka fill:#000,color:#fff,stroke:#f90
    style CF fill:#f38020,color:#fff
    style Match fill:#7c3aed,color:#fff
```

---

## 5. Feature Roadmap

### Phase 1 — Fix & Harden (Month 1–2)

```mermaid
gantt
    title Phase 1 — Fix & Harden
    dateFormat  YYYY-MM-DD
    section Critical Bugs
    Fix profile update ReferenceError    :crit, 2026-07-11, 1d
    Fix admin panel to use real API      :crit, 2026-07-12, 3d
    Remove dead chat.js route            :2026-07-13, 1d
    section Auth
    Frontend login/register UI modal     :2026-07-14, 3d
    Auth guard on protected pages        :2026-07-17, 2d
    section UX
    Remove hardcoded localhost URLs      :2026-07-12, 1d
    Wire delete skill button             :2026-07-13, 1d
    Fix gig status filter dropdown       :2026-07-13, 1d
    section Features
    Teams frontend page                  :2026-07-19, 4d
    Internships frontend page            :2026-07-23, 4d
    Email on application accept/reject   :2026-07-27, 3d
```

### Phase 2 — Growth Features (Month 3–6)

```mermaid
gantt
    title Phase 2 — Growth Features
    dateFormat  YYYY-MM
    section Payments
    Stripe / Razorpay integration        :2026-09, 1M
    Escrow model (hold on accept)        :2026-10, 1M
    section Mobile
    React Native app                     :2026-09, 2M
    Push notifications (FCM)             :2026-10, 1M
    section Intelligence
    AI skill matching                    :2026-09, 1M
    Smart gig recommendations            :2026-10, 1M
    section Trust
    ID verification (Aadhaar / OAuth)    :2026-09, 1M
    Dispute resolution system            :2026-10, 1M
    section Platform
    Multi-college / organisation support :2026-11, 1M
    Public API for integrations          :2026-11, 1M
```

### Phase 3 — Scale (Month 6–18)

```mermaid
gantt
    title Phase 3 — Global Scale
    dateFormat  YYYY-MM
    section Internationalisation
    i18n / l10n framework                :2027-01, 1M
    Multi-currency support               :2027-02, 1M
    Region-specific compliance           :2027-03, 2M
    section Enterprise
    Company accounts & dashboards        :2027-01, 2M
    Campus partnership program           :2027-03, 2M
    White-label product                  :2027-05, 2M
    section AI
    AI resume parser                     :2027-01, 1M
    Smart proposal generation            :2027-02, 1M
    Fraud detection model                :2027-04, 2M
    section Infrastructure
    Microservices migration              :2027-01, 3M
    Multi-region deployment              :2027-04, 2M
    99.9% SLA, observability stack       :2027-06, 2M
```

---

## 6. Go-to-Market Strategy

```mermaid
journey
    title User Journey — From Campus to Global
    section Awareness
      Student hears about platform: 5: Student
      Browses gig board without signup: 3: Student
    section Onboarding
      Registers with college email: 4: Student
      Creates profile + adds skills: 3: Student
      Profile strength nudges 80%: 4: Student
    section First Value
      Applies to first gig: 4: Student
      Gets accepted: 5: Student
      Delivers work, earns money: 5: Student
    section Retention
      Receives 5-star review: 5: Student
      Posts own gig next semester: 4: Student
      Refers 3 friends: 3: Student
    section Expansion
      Graduates, posts internship: 4: Alumni
      Hires juniors via platform: 5: Alumni
      Company account created: 4: Company
```

### Expansion Model

```mermaid
graph LR
    subgraph Tier 1 - Campus
        T1["TIET Patiala\n(seed campus)"]
    end

    subgraph Tier 2 - City Cluster
        T2a["IIT Delhi"]
        T2b["BITS Pilani"]
        T2c["NIT Trichy"]
        T2d["VIT Vellore"]
    end

    subgraph Tier 3 - National
        T3["50+ Top Engineering\nColleges in India"]
    end

    subgraph Tier 4 - Global
        T4a["Southeast Asia\n(SG, MY, PH)"]
        T4b["Middle East\n(UAE, SA)"]
        T4c["North America\n(US, CA)"]
    end

    T1 -->|Campus ambassador program| T2a
    T1 --> T2b
    T1 --> T2c
    T1 --> T2d
    T2a --> T3
    T2b --> T3
    T3 -->|Diaspora networks + partnerships| T4a
    T3 --> T4b
    T3 --> T4c

    style T1 fill:#7c3aed,color:#fff
    style T4a fill:#0f3460,color:#fff
    style T4b fill:#0f3460,color:#fff
    style T4c fill:#0f3460,color:#fff
```

---

## 7. Monetisation Model

```mermaid
pie title Revenue Streams (Mature Product)
    "Transaction Fee (8–12% per gig)" : 40
    "Premium Subscriptions (Pro users)" : 25
    "Company / Recruiter Accounts" : 20
    "Featured Listings & Boosts" : 10
    "API Access (B2B)" : 5
```

### Pricing Tiers

```mermaid
graph TD
    subgraph Free
        F1["✓ Browse gigs"]
        F2["✓ Apply to 5 gigs/month"]
        F3["✓ Basic profile"]
        F4["✓ 1 active posted gig"]
    end

    subgraph Pro - ₹299/mo
        P1["✓ Unlimited applications"]
        P2["✓ Unlimited gigs posted"]
        P3["✓ Priority in search ranking"]
        P4["✓ Verified badge"]
        P5["✓ Analytics on posted gigs"]
        P6["✓ Resume AI analysis"]
    end

    subgraph Company - ₹2999/mo
        C1["✓ Team dashboard"]
        C2["✓ Bulk hiring tools"]
        C3["✓ ATS integration"]
        C4["✓ Campus recruitment events"]
        C5["✓ Branded internship listings"]
        C6["✓ API access"]
    end

    style Pro fill:#7c3aed,color:#fff
    style Company fill:#0f3460,color:#fff
```

---

## 8. System Design at Scale

### Gig Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> Draft : User starts form
    Draft --> Open : POST /gigs (published)
    Open --> Open : Applications received
    Open --> In_Progress : Application accepted
    Open --> Cancelled : Owner cancels
    In_Progress --> Completed : Owner marks done
    In_Progress --> Disputed : Either party raises issue
    Disputed --> Completed : Resolved in favour of worker
    Disputed --> Cancelled : Resolved in favour of poster
    Completed --> Reviewed : Owner leaves review
    Reviewed --> [*]
    Cancelled --> [*]
```

### Application Flow

```mermaid
sequenceDiagram
    participant A as Applicant
    participant API as API Server
    participant DB as Supabase DB
    participant WS as Socket.IO
    participant GO as Gig Owner

    A->>API: POST /applications/apply { gig_id, bid }
    API->>DB: Check: not own gig, no duplicate
    DB-->>API: OK
    API->>DB: INSERT application (status: pending)
    API->>DB: INSERT notification for GigOwner
    API->>WS: emit('new_notification', GigOwner.room)
    WS-->>GO: receive notification (real-time)
    API-->>A: 201 { application }

    GO->>API: PATCH /applications/:id/accept
    API->>DB: UPDATE application status=accepted
    API->>DB: UPDATE gig assigned_to, status=in_progress
    API->>DB: INSERT notification for Applicant
    API->>WS: emit('new_notification', Applicant.room)
    WS-->>A: "Your application was accepted!" (real-time)
    API-->>GO: 200 { message: "Application accepted" }
```

### Payment Escrow Flow (Future)

```mermaid
sequenceDiagram
    participant P as Poster
    participant SC as SkillConnect
    participant Stripe as Stripe Escrow
    participant W as Worker
    participant DB as Database

    P->>SC: Accepts application
    SC->>Stripe: Create payment intent (hold funds)
    Stripe-->>P: Payment form
    P->>Stripe: Pays gig budget
    Stripe-->>SC: Webhook: payment_intent.succeeded
    SC->>DB: Mark gig funds_held=true
    SC-->>W: Notified: Work can begin

    Note over P,W: Work happens...

    P->>SC: Mark gig completed
    SC->>Stripe: Release funds to Worker (minus platform fee)
    Stripe-->>W: Payout initiated
    SC->>DB: Create payment record, mark paid
    SC-->>P: Prompt to leave review
```

### Real-Time Chat at Scale

```mermaid
graph LR
    subgraph Clients
        C1["User A\n(Browser)"]
        C2["User B\n(Mobile)"]
    end

    subgraph Load Balanced WS Servers
        WS1["Socket.IO\nNode 1"]
        WS2["Socket.IO\nNode 2"]
    end

    subgraph Shared State
        Redis["Redis Pub/Sub\n(socket.io-redis adapter)"]
    end

    subgraph Persistence
        PG["PostgreSQL\nmessages table"]
    end

    C1 -->|WebSocket| WS1
    C2 -->|WebSocket| WS2
    WS1 -->|Publish event| Redis
    Redis -->|Subscribe| WS2
    WS2 -->|Deliver to C2| C2
    WS1 --> PG
    WS2 --> PG

    style Redis fill:#dc382d,color:#fff
    style PG fill:#336791,color:#fff
```

---

## 9. Data & AI Layer

### AI Skill Matching Engine

```mermaid
graph TD
    subgraph Input
        GigDesc["Gig description\n+ required skill"]
        UserProfile["User profile\n+ skill list\n+ past completions\n+ reviews"]
    end

    subgraph Embedding Pipeline
        GigEmbed["Text → Vector\n(OpenAI / local LLM)"]
        UserEmbed["Profile → Vector\n(cached in pgvector)"]
    end

    subgraph Matching
        CosSim["Cosine Similarity\nSearch (pgvector)"]
        Ranker["Re-ranker\n(completion rate,\nrating, response time)"]
    end

    subgraph Output
        Ranked["Top 10 matched\nfree lancers\nfor this gig"]
        Notify["Push notification\nto top matches"]
    end

    GigDesc --> GigEmbed
    UserProfile --> UserEmbed
    GigEmbed --> CosSim
    UserEmbed --> CosSim
    CosSim --> Ranker
    Ranker --> Ranked
    Ranked --> Notify

    style CosSim fill:#7c3aed,color:#fff
    style Ranker fill:#0f3460,color:#fff
```

### Analytics & Trust Score

```mermaid
graph LR
    subgraph Raw Signals
        R1["Completion rate"]
        R2["Average rating"]
        R3["Response time (hrs)"]
        R4["Profile strength"]
        R5["Dispute history"]
        R6["Repeated clients"]
    end

    subgraph Trust Score Engine
        W["Weighted formula\n0–100"]
    end

    subgraph Outputs
        Badge["Verified / Pro / Expert\nbadge on profile"]
        Rank["Search ranking boost"]
        Limit["Platform limits\n(apply cap, withdraw limits)"]
    end

    R1 --> W
    R2 --> W
    R3 --> W
    R4 --> W
    R5 --> W
    R6 --> W

    W --> Badge
    W --> Rank
    W --> Limit

    style W fill:#7c3aed,color:#fff
```

---

## 10. Security & Compliance

### What Needs to Be Added for Global Launch

```mermaid
mindmap
  root((Security\n& Compliance))
    Auth
      2FA / MFA
      OAuth SSO
        Google
        GitHub
        LinkedIn
      Phone OTP
      Session revocation
    Data Protection
      GDPR for EU users
        Right to erasure
        Data portability export
      PDPB India compliance
      Data encryption at rest
      PII masking in logs
    API Security
      Rate limiting per user
      JWT expiry + refresh tokens
      CORS whitelist
      Input sanitisation
      SQL injection guard
    Payments
      PCI DSS compliance
      KYC for payouts
      AML screening
    Infrastructure
      WAF - Cloudflare
      DDoS protection
      Pen testing
      Bug bounty program
    Content
      CSAM detection
      Spam filtering
      Abuse reporting system
```

---

## 11. What to Build Next (Prioritised)

```mermaid
graph TD
    subgraph NOW - Month 1-2
        N1["🔴 Fix profile update bug"]
        N2["🔴 Auth guard + login modal"]
        N3["🔴 Connect admin panel to real API"]
        N4["🟡 Teams + Internships frontend pages"]
        N5["🟡 Email notifications on key events"]
        N6["🟡 Remove hardcoded localhost URLs"]
    end

    subgraph NEXT - Month 3-6
        X1["💳 Payment integration\n(Razorpay for India)"]
        X2["📱 React Native mobile app"]
        X3["🔐 Email verification on register"]
        X4["⭐ AI gig recommendations\n(simple: skill-based filter first)"]
        X5["🛡️ Rate limiting + input sanitisation"]
        X6["📊 Poster analytics\n(views, application funnel)"]
    end

    subgraph LATER - Month 6-18
        L1["🌍 Multi-college onboarding"]
        L2["🤖 AI skill matching\n(vector embeddings)"]
        L3["💼 Company / recruiter accounts"]
        L4["🔒 KYC + identity verification"]
        L5["🌐 Internationalisation"]
        L6["📦 Public API + webhooks"]
    end

    N1 --> X1
    N2 --> X1
    N3 --> X6
    N4 --> X4
    N5 --> X3
    X1 --> L3
    X2 --> L1
    X4 --> L2
    X5 --> L4
    X6 --> L2

    style N1 fill:#dc2626,color:#fff
    style N2 fill:#dc2626,color:#fff
    style N3 fill:#dc2626,color:#fff
    style X1 fill:#7c3aed,color:#fff
    style X2 fill:#7c3aed,color:#fff
    style L2 fill:#0f3460,color:#fff
    style L3 fill:#0f3460,color:#fff
```

---

## Key Differentiators vs Competitors

| Feature | SkillConnect | Fiverr | Upwork | Internshala | Handshake |
|---|---|---|---|---|---|
| Campus-verified identity | ✅ (by design) | ✗ | ✗ | Partial | ✅ |
| Real-time chat | ✅ | ✅ | ✅ | ✗ | ✗ |
| Hyper-local gigs | ✅ (on-campus) | ✗ | ✗ | ✗ | ✗ |
| Student skill profiles | ✅ | ✗ | ✅ | ✅ | ✅ |
| Gig + Internship + Team | ✅ (all 3) | Gig only | Gig only | Internship only | Job/Intern only |
| Escrow payments | ❌ (not yet) | ✅ | ✅ | ✗ | ✗ |
| Open source / self-host | ✅ (possible) | ✗ | ✗ | ✗ | ✗ |
| AI matching | ❌ (not yet) | ✗ | ✅ | ✗ | ✅ |

---

*The strongest moat: **verified, institution-scoped identity + hyper-local context**. No global platform does this well for the student segment.*

---

*Last updated: 2026-07-11*
