# VisioLearn

**A visual teaching studio for ideas that deserve a closer look.**

VisioLearn brings spoken or typed explanations into a visual learning workspace. Explore diagrams, guide a lesson, and revisit the material through notes, flashcards and practice questions.

[Open the live prototype](https://visiolearn-visual-studio.vercel.app/login)

![VisioLearn mark](public/visiolearn-mark.svg)

## Explore the studio

| Workspace | Purpose |
| --- | --- |
| Teacher studio | Create a classroom, prepare visuals and share a lesson. |
| Student classroom | Join a local classroom session and revisit shared material. |
| Speaker studio | Organize visual explanations for a presentation. |
| Personal learning | Explore a question and collect revision material. |

The landing page also includes a visual library, interactive learning scenarios, the founding team and a look behind the studio.

## Getting started

Use a Node.js version supported by Vite 8 (Node.js 20.19+ or 22.12+).

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. To check and preview a production build:

```bash
npm run lint
npm run build
npm run preview
```

## Try a classroom

1. Enter the teacher studio and create a classroom.
2. Start a live session and open the session link in another tab of the same browser.
3. Type an explanation or use the microphone if speech recognition is available.
4. Generate a visual and select **Share visual**.
5. End the session to update the student view.

The prototype synchronizes tabs on the same browser and device using browser storage and BroadcastChannel. Cross-device classrooms require a shared backend. Demo sign-in is session-based and is not a production authentication system.

## Lesson generation

Without a configured provider, VisioLearn uses labelled offline examples and study scaffolds. Unfamiliar topics may need a fuller explanation to produce useful offline material.

For optional AI generation, copy `.env.example` to `.env` and set `LESSON_API_KEY`. The example also lists `LESSON_API_URL` and `LESSON_MODEL` for an OpenAI-compatible provider. Restart the development server after changing the environment. When AI mode is used, lesson text is sent to the configured provider.

The provider routes run in Vite development and preview middleware. A production deployment needs a server implementation for those routes. The hosted static prototype can use offline mode.

Speech recognition depends on browser support and microphone permission. Typing remains available when speech recognition is unavailable.

## Project structure

```text
src/
  App.jsx                 App routes and session entry
  Landing.jsx             Landing page and navigation
  EditorialSections.jsx   Team, teaching scenarios and development story
  Portals.jsx             Teacher, student, speaker and learner workspaces
  Visual.jsx              Visual and revision components
  engine.js               Lesson generation and local session helpers
  hooks/                  Browser speech recognition
  data/                   Curated offline learning material
public/                   Brand assets and motion studies
vite.config.js            Vite configuration and lesson provider middleware
```

## Technology

React, Vite, React Router, Framer Motion, SVG, Recharts and Lucide icons. The interface includes responsive layouts and reduced-motion support.

## Founding team

All five members are co-founders.

| Name | Roles |
| --- | --- |
| Krishna | Founder · CPO |
| Bibhash | CTO · COO |
| Abhinav | CTO · CPO |
| Aakriti | CFO · COO |
| Pushpanjali | CEO · CMO |

## Contributing

Use a focused branch for each change. Run the lint and build commands before opening a pull request, and describe the behavior you tested.
