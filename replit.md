# Nutri Vitals - Health & Fitness Application

## Overview
A full-stack health and fitness application with AI-powered features including:
- **Nutri Auntie**: A sassy AI health assistant chatbot
- **Food Analysis**: AI vision-based food/nutrition analysis
- **Health Tracking**: Track calories, water, steps, and other health metrics
- **Personalized Plans**: AI-generated diet and workout plans
- **Voice Chat**: Audio-based conversations with AI assistant

## Tech Stack
- **Frontend**: React + Vite + TypeScript + TailwindCSS + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Neon-backed via Replit)
- **ORM**: Drizzle ORM
- **AI**: OpenAI API (via Replit AI Integrations)
- **Auth**: Replit Auth (Login with Replit)
- **Routing**: wouter (frontend)
- **State Management**: TanStack Query

## Project Structure
```
client/src/          - React frontend
  pages/             - Page components
  components/        - Reusable UI components
  hooks/             - Custom React hooks
  lib/               - Utility libraries
server/              - Express backend
  routes.ts          - Main API routes
  storage.ts         - Data storage interface
  db.ts              - Database connection
  replit_integrations/
    chat/            - AI chat routes and storage
    image/           - AI image generation
    audio/           - AI voice/audio features
shared/
  schema.ts          - Drizzle schema + Zod types
```

## Recent Changes
- **2026-02-20**: Migrated from Replit Agent environment
  - Installed npm dependencies
  - Provisioned PostgreSQL database and pushed schema
  - Fixed OpenAI client initialization (lazy init pattern with `getOpenAI()`)
  - Resolved all export/import issues across integration files

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (auto-provisioned)
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key (via Replit integrations)
- `OPENAI_API_KEY` - Fallback OpenAI API key

## Running
- Workflow "Start application" runs `npm run dev` which starts Express + Vite on port 5000

## Architecture Notes
- OpenAI client uses lazy initialization (`getOpenAI()`) to prevent crashes when API keys are not yet configured
- The app gracefully starts without API keys; AI features fail only when actually invoked
- Database uses drizzle-orm/node-postgres with pg package
