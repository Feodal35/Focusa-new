# FocusAI – Daily Decision & Focus Assistant

A complete MVP for a daily focus assistant that uses AI to help you decide what to work on.

## Prerequisites

- Node.js (v18+)
- A Supabase project (Free tier)
- A Gemini API Key (Automatically provided in AI Studio, or set in .env)

## Setup Instructions

1. **Database Setup (Supabase)**
   - Create a new project on [Supabase](https://supabase.com).
   - Go to the **SQL Editor** and paste the contents of `schema.sql`.
   - Run the query to create the tables and enable RLS policies.

2. **Environment Variables**
   - Copy `.env.example` to `.env`.
   - Fill in your Supabase URL and Keys:
     - `VITE_SUPABASE_URL`: Your project URL (Settings > API).
     - `VITE_SUPABASE_ANON_KEY`: Your anon/public key (Settings > API).
     - `SUPABASE_SERVICE_ROLE_KEY`: Your service_role key (Settings > API).
   - `GEMINI_API_KEY`: Your Google AI Studio API key.

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Run the Application**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

## Project Structure

- `/server.ts`: Express backend handling API routes and Supabase integration.
- `/src/App.tsx`: Main React application with navigation and layout.
- `/src/pages/`: Individual pages for Dashboard, Tasks, Goals, and Decisions.
- `/src/services/aiService.ts`: AI logic using Gemini for focus generation and decision support.
- `/src/services/api.ts`: Axios-based API client for backend communication.
- `/schema.sql`: PostgreSQL schema for Supabase.

## AI Logic

The app uses Gemini 3 Flash to:
1. **Generate Focus**: Analyzes your current tasks and long-term goals to pick exactly ONE task for the day, providing a clear reason.
2. **Make Decisions**: Provides direct, decisive answers to user questions to overcome analysis paralysis.
