<div align="center">
  <img src="banner.svg" alt="FocusAI — Less noise. More direction." width="100%" />

  # FocusAI

  **Less noise. More direction.**

  An AI-powered daily decision and focus assistant designed to turn competing priorities into one clear next step.

  ![React](https://img.shields.io/badge/React-087EA4?style=flat-square&logo=react&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
  ![Express](https://img.shields.io/badge/Express-242424?style=flat-square&logo=express&logoColor=white)
  ![Supabase](https://img.shields.io/badge/Supabase-181818?style=flat-square&logo=supabase&logoColor=3ECF8E)
  ![Gemini](https://img.shields.io/badge/Gemini%20AI-6558D3?style=flat-square&logo=googlegemini&logoColor=white)
  ![Status](https://img.shields.io/badge/Status-MVP-8174D9?style=flat-square)

  [Overview](#overview) · [Features](#key-features) · [Architecture](#architecture) · [Getting Started](#getting-started) · [Security](#security--privacy)
</div>

---

## Overview

FocusAI is a personal productivity application built around a simple principle: **knowing what to work on can be just as important as doing the work itself.**

Rather than presenting another endless list of tasks, FocusAI uses your current tasks and long-term goals to recommend one meaningful daily priority. Its AI decision assistant also provides direct answers to questions that might otherwise lead to analysis paralysis.

The project is an MVP combining a React interface, an Express backend, Supabase persistence, and Google Gemini AI.

## Key Features

| Feature | Description |
| --- | --- |
| **Daily Focus** | Recommends exactly one task for the day and explains why it deserves attention. |
| **Task Management** | Provides a dedicated workspace for organizing current tasks. |
| **Goal Management** | Captures long-term goals to provide context for daily prioritization. |
| **Decision Assistant** | Offers direct, AI-generated guidance on user questions. |
| **Unified Dashboard** | Brings daily focus and productivity workflows together in one interface. |
| **Persistent Data** | Uses Supabase and PostgreSQL for application data. |

## How FocusAI Works

```mermaid
flowchart LR
    T[Current tasks] --> C[Focus context]
    G[Long-term goals] --> C
    C --> AI[Gemini AI]
    AI --> F[One daily priority]
    AI --> R[Reason for recommendation]
    Q[User question] --> D[Decision assistant]
    D --> AI2[Gemini AI]
    AI2 --> A[Direct guidance]
```

The daily focus workflow analyzes tasks alongside long-term goals, selects a single task, and provides a concise explanation. The decision workflow takes a user question and generates a direct recommendation to help the user move forward.

The supplied MVP description identifies Gemini 3 Flash as the model. Check the AI service configuration for the exact model identifier and availability before deployment.

## Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Frontend | React, TypeScript | Application interface and typed UI logic |
| Backend | Node.js, Express | REST API and server-side integrations |
| Database | Supabase, PostgreSQL | Persistent storage and row-level security |
| AI | Google Gemini | Daily focus generation and decision support |
| HTTP client | Axios | Communication with backend endpoints |

## Architecture

```mermaid
flowchart TD
    U[User] --> UI[React application]
    UI --> API[Axios API client]
    API --> S[Express backend]
    S --> DB[Supabase / PostgreSQL]
    S -. Intended server-side AI boundary .-> AI[Gemini API]
    DB --> RLS[Row-level security policies]
```

The diagram describes the intended application boundaries. Verify the actual Gemini request path and secret handling in the implementation before deploying.

## Getting Started

### Prerequisites

- Node.js 18+ (use a currently supported Node.js LTS release for new deployments)
- npm
- A [Supabase](https://supabase.com/) project; the free tier is sufficient for initial setup
- A [Google AI Studio](https://aistudio.google.com/) Gemini API key, unless injected by the hosting environment

### 1. Configure the database

1. Create a Supabase project.
2. Open the SQL Editor.
3. Copy the contents of `schema.sql` into a new query.
4. Review and execute the SQL to create the tables and enable the supplied RLS policies.

### 2. Configure environment variables

Create a local environment file from the example.

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Populate `.env` with your own credentials:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

| Variable | Purpose | Exposure |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL | Client-safe |
| `VITE_SUPABASE_ANON_KEY` | Supabase public/anon key | Client-safe with appropriate RLS policies |
| `SUPABASE_SERVICE_ROLE_KEY` | Privileged Supabase access | Server only |
| `GEMINI_API_KEY` | Gemini authentication | Server only |

> [!IMPORTANT]
> Never commit real credentials to GitHub. The Supabase service-role key bypasses RLS and must not be bundled into the frontend. Keep Gemini requests and secrets on the server.

### 3. Install dependencies

```bash
npm install
```

### 4. Start the application

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

## Project Structure

```text
FocusAI/
├── server.ts                 # Express backend and Supabase integration
├── schema.sql                # PostgreSQL schema and RLS policies
├── .env.example              # Environment variable template
└── src/
    ├── App.tsx               # Application layout and navigation
    ├── pages/                # Dashboard, Tasks, Goals, and Decisions
    └── services/
        ├── aiService.ts       # AI focus and decision logic
        └── api.ts             # Axios API client
```

## Security & Privacy

Before deploying or exposing this application publicly:

- Verify that RLS policies isolate each user's data where applicable.
- Keep privileged database operations and Gemini credentials on the server.
- Validate API inputs and enforce authorization on protected endpoints.
- Avoid sending unnecessary personal information to the AI provider.
- Review provider quotas, rate limits, and data-handling settings.

AI-generated recommendations are intended as productivity guidance, not guaranteed optimal decisions. Users remain responsible for their choices.

## Development Status

**Current stage: MVP**

The supplied project scope covers daily focus generation, decision support, task and goal pages, and database integration. Production readiness, automated test results, and deployment status have not been independently verified.

Potential future improvements include focus history, recurring tasks, reminders, improved prioritization controls, and automated integration tests. These are suggestions, not claims of existing functionality.

---

<div align="center">
  <strong>Focus on what matters.</strong><br />
  Built to make everyday decisions a little simpler.
</div>
