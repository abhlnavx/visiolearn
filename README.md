# VisioLearn

A visual teaching studio for spoken and typed explanations. The four workspaces support teachers, students, speakers and independent learners.

[Live prototype](https://visiolearn-visual-studio.vercel.app/login)

![VisioLearn mark](public/visiolearn-mark.svg)

## Run locally

Use Node.js 20.19+ or 22.12+.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite. Without configuration, the app uses labelled offline examples and study scaffolds. Typed input works in every browser. Speech recognition depends on browser support and microphone permission.

```bash
npm test
npm run lint
npm run build
npm run preview
```

## Lesson generation

Copy `.env.example` to `.env` and set `LESSON_API_KEY` for an OpenAI-compatible provider. The endpoint and model can be changed with `LESSON_API_URL` and `LESSON_MODEL`. Restart the development server after changing the environment.

The provider receives the explanation and requested level. It selects a structured visual representation and returns a lesson with notes, flashcards and a quiz. The app streams generation progress and renders the completed specification. Offline drafts are labelled and are not presented as AI output. Unfamiliar offline topics produce study scaffolds and cannot guarantee subject-specific explanations.

## Live presentation

Create a classroom in Teacher studio and choose **Start live presentation**. The blackboard opens in browser fullscreen when available. Start the microphone or type an explanation, pause or resume visual updates, navigate earlier visuals and toggle captions. Arrow keys navigate, C toggles captions and Escape exits.

Speech recognition buffers interim words before requesting a preview. Final speech updates the transcript. Repeated requests are cached in the current browser session. Provider and network response times vary.

## Shared classrooms and storage

Without a database, classroom synchronization uses browser storage and BroadcastChannel across tabs on the same device. For a shared prototype, configure a Supabase PostgreSQL connection using `DATABASE_URL` and apply `db/001_initial.sql` to that database. Teachers and students can then use the same classroom code from different devices.

For Supabase Realtime notifications, also configure `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` in the server environment. The browser receives update notifications and reloads the latest state. Periodic refresh provides a fallback when Realtime is unavailable. The server stores session state, transcripts, visual specifications and revision resources in PostgreSQL.

The optional `db/002_optional_vectors.sql` migration adds a semantic lesson cache. Set `LESSON_EMBEDDING_MODEL` to a compatible 1536-dimensional embedding model and optionally set `LESSON_EMBEDDING_URL`. Cache matches reuse generated lessons at the same study level.

## Deployment and current limits

The Vite middleware serves the API in development and preview. The `api/` function and `vercel.json` support a Vercel deployment with server environment variables. Apply the database migrations separately before enabling shared storage.

The current sign-in is a browser-session demo. Supabase Auth, institution membership, cloud profile management and account-linked history are not integrated. The shared classroom API is intended for a controlled prototype and should not be used for private student data or an open production deployment. Live cloud generation and synchronization require configured services and have not been verified against a Supabase project here.

## Project structure

```text
src/                    React workspaces, visual renderers and presentation
server/lessons.js        Provider, persistence and Realtime adapter
api/                    Vercel API entry point
db/                     PostgreSQL migrations
tests/                  Node API tests with a simulated provider
public/                 Brand assets and motion studies
vite.config.js          Local API middleware and Vite setup
```

## Founding team

All five members are co-founders.

| Name | Roles |
| --- | --- |
| Krishna | Founder · CPO |
| Bibhash | CTO · COO |
| Abhinav | CTO · CPO |
| Aakriti | CFO · COO |
| Pushpanjali | CEO · CMO |
