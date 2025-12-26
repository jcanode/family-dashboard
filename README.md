Executive Summary
This document defines requirements for building a family dashboard using Claude Code's agentic coding capabilities. The dashboard will integrate local weather, Google Calendar synchronization, todo lists, grocery list/menu planning, and Alexa smart home controls (lights and audio). This document is structured to support Claude Code's plan-then-execute workflow and includes a comprehensive CLAUDE.md template.

Table of Contents

Project Overview
CLAUDE.md Template
Functional Requirements
Technical Architecture
Development Workflow
Testing Strategy
Deployment Plan
Custom Commands
Success Criteria


1. Project Overview
1.1 Purpose
Build a centralized web-based family dashboard accessible via browsers and touchscreen displays that consolidates household information and smart home controls.
1.2 Core Features

Real-time local weather display with forecasts
Google Calendar synchronization (multiple accounts)
Shared family todo list with priorities and assignments
Grocery list and weekly menu planning
Alexa integration for smart lights and audio control
Responsive, touchscreen-optimized interface

1.3 Target Users

All family members (ages 5-65+)
Primary display: wall-mounted tablet or dedicated display
Secondary access: mobile devices, laptops

1.4 Technology Decisions
Frontend:

Framework: React 18+ with TypeScript
Styling: Tailwind CSS 3.4+
State Management: React Context + useReducer or Zustand
Build Tool: Vite

Backend:

Runtime: Node.js 20+
Framework: Express.js
API Layer: RESTful with potential WebSocket for real-time updates
Authentication: OAuth 2.0 for Google Calendar

Database:

Primary: SQLite (for local persistence, easy deployment)
Alternative: PostgreSQL (if hosted deployment needed)

External APIs:

Weather: OpenWeatherMap or WeatherAPI
Google Calendar API v3
Amazon Alexa Smart Home API

4. Technical Architecture
4.1 System Architecture
┌─────────────────────────────────────────────────┐
│           Frontend (React + TypeScript)         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │ Weather  │  │ Calendar │  │   Todo   │     │
│  │  Widget  │  │  Widget  │  │  Widget  │     │
│  └──────────┘  └──────────┘  └──────────┘     │
│  ┌──────────┐  ┌──────────────────────┐       │
│  │ Grocery  │  │    Smart Home       │       │
│  │  Widget  │  │  Control Widget     │       │
│  └──────────┘  └──────────────────────┘       │
│                                                 │
│  State Management (Context/Zustand)            │
│  API Client Services                           │
└─────────────┬───────────────────────────────────┘
              │ HTTPS/REST API
              │
┌─────────────▼───────────────────────────────────┐
│        Backend API Server (Express.js)          │
│                                                  │
│  ┌──────────────────────────────────────────┐  │
│  │        API Routes & Controllers          │  │
│  └──────────────────────────────────────────┘  │
│                                                  │
│  ┌──────────────────────────────────────────┐  │
│  │         Service Layer                    │  │
│  │  - Weather Service                       │  │
│  │  - Calendar Service                      │  │
│  │  - Todo Service                          │  │
│  │  - Grocery Service                       │  │
│  │  - Alexa Service                         │  │
│  └──────────────────────────────────────────┘  │
│                                                  │
│  ┌──────────────────────────────────────────┐  │
│  │     Middleware & Authentication          │  │
│  └──────────────────────────────────────────┘  │
└─────────────┬───────────────────────────────────┘
              │
      ┌───────┼─────────┬────────┬────────┐
      │       │         │        │        │
  ┌───▼──┐ ┌─▼────┐ ┌─▼───┐ ┌──▼────┐ ┌──▼────┐
  │SQLite│ │Google│ │Weather│ │Alexa │ │Cache │
  │  DB  │ │ Cal  │ │  API  │ │ API  │ │Redis │
  └──────┘ └──────┘ └───────┘ └───────┘ └──────┘
4.2 Tech Stack Details
Frontend Stack:

React 18.2+
TypeScript 5.0+
Vite 5.0+ (build tool)
Tailwind CSS 3.4+
React Router 6+ (navigation)
Zustand or React Context (state management)
React Query (API caching)
Axios (HTTP client)
Day.js (date manipulation)
React Beautiful DnD (drag-and-drop)

Backend Stack:

Node.js 20 LTS
Express.js 4.18+
TypeScript 5.0+
SQLite3 (with better-sqlite3)
Zod (validation)
Winston (logging)
dotenv (environment variables)
node-cron (scheduled tasks)
googleapis (Google Calendar)
axios (HTTP client)

Development Tools:

Vitest (frontend testing)
Jest (backend testing)
React Testing Library
Supertest (API testing)
ESLint + Prettier
Husky (git hooks)
Docker & Docker Compose

4.4 API Endpoints
Weather API:

GET /api/weather/current?location={location} - Get current weather
GET /api/weather/forecast?location={location} - Get 5-day forecast
GET /api/weather/alerts?location={location} - Get weather alerts

Calendar API:

GET /api/calendar/accounts - List connected accounts
POST /api/calendar/accounts - Add new account (OAuth flow)
DELETE /api/calendar/accounts/:id - Remove account
GET /api/calendar/events?from={date}&to={date} - Get events
POST /api/calendar/events - Create event
PUT /api/calendar/events/:id - Update event
DELETE /api/calendar/events/:id - Delete event
POST /api/calendar/sync - Trigger manual sync

Todo API:

GET /api/todos?list={listId}&status={status} - Get todos
POST /api/todos - Create todo
PUT /api/todos/:id - Update todo
DELETE /api/todos/:id - Delete todo
PATCH /api/todos/:id/complete - Mark complete
GET /api/todos/lists - Get all lists

Grocery API:

GET /api/grocery/items - Get grocery items
POST /api/grocery/items - Add item
PUT /api/grocery/items/:id - Update item
DELETE /api/grocery/items/:id - Delete item
PATCH /api/grocery/items/:id/purchase - Mark purchased
POST /api/grocery/clear-purchased - Clear purchased items

Recipe API:

GET /api/recipes - Get all recipes
GET /api/recipes/:id - Get recipe by ID
POST /api/recipes - Create recipe
PUT /api/recipes/:id - Update recipe
DELETE /api/recipes/:id - Delete recipe
GET /api/recipes/favorites - Get favorite recipes

Meal Plan API:

GET /api/meal-plan?from={date}&to={date} - Get meal plan
POST /api/meal-plan - Add meal to plan
PUT /api/meal-plan/:id - Update meal
DELETE /api/meal-plan/:id - Remove meal
POST /api/meal-plan/generate-shopping-list - Generate list from plan

Smart Home API:

GET /api/smart-home/devices - Get all devices
GET /api/smart-home/lights - Get light devices
GET /api/smart-home/audio - Get audio devices
POST /api/smart-home/lights/:id/power - Control light power
POST /api/smart-home/lights/:id/brightness - Set brightness
POST /api/smart-home/lights/:id/color - Set color
POST /api/smart-home/audio/:id/playback - Control playback
POST /api/smart-home/audio/:id/volume - Set volume
GET /api/smart-home/scenes - Get scenes
POST /api/smart-home/scenes/:id/activate - Activate scene

User API:

GET /api/users - Get family members
POST /api/users - Add family member
PUT /api/users/:id - Update user
DELETE /api/users/:id - Delete user

Settings API:

GET /api/settings - Get all settings
PUT /api/settings/:key - Update setting

4.5 External API Configuration
OpenWeatherMap:

Free tier: 60 calls/minute
Cache strategy: 30-minute TTL
Fallback: Show cached data with timestamp

Google Calendar API:

OAuth 2.0 with offline access
Scopes: calendar.readonly, calendar.events
Rate limit: 1000 queries per 100 seconds
Sync strategy: 15-minute polling + webhooks

Amazon Alexa Smart Home API:

OAuth with account linking
Device discovery on connection
Real-time status updates
Timeout: 5 seconds for commands
13.1 Glossary

Agentic Coding: Development approach where AI agents autonomously write, test, and deploy code with human guidance
Claude Code: Command-line tool for agentic coding using Claude AI models
CLAUDE.md: Configuration file that provides project context to Claude Code
Plan Mode: Claude Code feature for creating detailed implementation plans before execution
Widget: Self-contained UI component displaying specific dashboard information
OAuth 2.0: Authorization framework for secure API access
Context Window: The amount of text/tokens Claude can process at once

13.2 References

Claude Code Documentation: https://code.claude.com/docs
Claude Code Best Practices: https://www.anthropic.com/engineering/claude-code-best-practices
React Documentation: https://react.dev
TypeScript Documentation: https://www.typescriptlang.org/docs
Tailwind CSS: https://tailwindcss.com/docs
Express.js: https://expressjs.com
OpenWeatherMap API: https://openweathermap.org/api
Google Calendar API: https://developers.google.com/calendar
Amazon Alexa Smart Home API: https://developer.amazon.com/alexa/smart-home

13.3 Environment Setup Checklist
Development Machine:

 Node.js 20 LTS installed
 Claude Code CLI installed
 Git configured
 Code editor (VS Code recommended)
 Docker Desktop installed (optional)

API Keys Obtained:

 OpenWeatherMap API key
 Google Cloud Console project created
 Google Calendar API enabled
 Google OAuth credentials created
 Amazon Developer account created
 Alexa Smart Home skill created (if needed)

Project Setup:

 Repository cloned
 CLAUDE.md created in root
 Dependencies installed (client & server)
 .env files created from .env.example
 Database initialized
 Development servers start successfully

Testing Setup:

 Test databases configured
 Test API keys configured (or mocked)
 Tests run successfully
 Code coverage tools working