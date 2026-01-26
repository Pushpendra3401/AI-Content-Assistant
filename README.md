# AI Content Assistant

Generate SEO-optimized, publish-ready blogs in English or Hindi using a simple topic input. The app outputs plain text with a consistent structure, supports Hindi-only output (no English words), a dedicated “how-to” structure for instructional topics, and exports to PDF.

## Features
- Plain-text blog generation with strict structure (no Markdown)
- Hindi-only mode: headings and labels in Hindi; body and meta fully in Hindi
- How-to mode (English/Hindi): automatic instructional sections for “how to …” topics
- Strong SEO prompt: keyword in title/meta/first and last paragraphs; natural repetition; meta length targets
- PDF export of the rendered blog

## Tech Stack
- Backend: `Node.js` + `Express`, `groq-sdk` (`llama-3.1-8b-instant`)
- Frontend: `Create React App` (React), `html2canvas`, `jspdf`

## Prerequisites
- `Node.js` >= 18
- A Groq API key (`GROQ_API_KEY`)

## Setup
1. Backend
   - Create `backend/.env` and add:
     ```
     GROQ_API_KEY=your_key_here
     ```
   - Install and run:
     ```
     cd backend
     npm install
     npm start
     ```
   - The server listens on `http://localhost:5000`.

2. Frontend
   - Install and run:
     ```
     cd frontend
     npm install
     npm start
     ```
   - Dev proxy is configured; API calls use relative paths (`/generate`).

## Usage
- Enter a topic (primary keyword), choose `English` or `Hindi`, click `Generate`.
- The output includes SEO title, meta title/description, and structured sections.
- Click `Download PDF` to export.
- For instructional topics, include “how to …” (English) or “कैसे …” (Hindi) in the topic to trigger how-to mode.

## API
- `POST /generate`
  - Request (JSON):
    ```json
    {
      "topic": "how to lose weight",
      "language": "en"
    }
    ```
  - Response (JSON):
    ```json
    {
      "content": "TITLE: ...\nMeta Title: ...\nMeta Description: ...\nIntroduction\n...\nDiet Plan\n...\nExercise Plan\n...\nLifestyle and Sleep\n...\nCommon Mistakes\n...\nWeekly Sample Schedule\n...\nConclusion\n..."
    }
    ```

## Content Format
- Strictly plain text (no Markdown headings or bullets unless necessary)
- Default sections (English): `Introduction`, `Physical Health Benefits`, `Mental Health Benefits`, `Emotional and Relationship Benefits`, `Conclusion`
- Default sections (Hindi): `परिचय`, `शारीरिक स्वास्थ्य लाभ`, `मानसिक स्वास्थ्य लाभ`, `भावनात्मक और संबंध लाभ`, `निष्कर्ष`
- How-to sections (English): `Introduction`, `Diet Plan`, `Exercise Plan`, `Lifestyle and Sleep`, `Common Mistakes`, `Weekly Sample Schedule`, `Conclusion`
- How-to sections (Hindi): `परिचय`, `आहार योजना`, `व्यायाम योजना`, `जीवनशैली और नींद`, `सामान्य गलतियाँ`, `साप्ताहिक समय-सारणी`, `निष्कर्ष`
- Headings must match exactly for proper rendering in the UI

## Troubleshooting
- `500 Server not configured (missing GROQ_API_KEY)`: add your API key to `backend/.env` and restart
- Port conflicts: ensure nothing else uses `5000` (backend) or `3000` (CRA)
- CORS: development uses `cors()` open by default; production should front the API and UI under the same origin or configure a reverse proxy
- English spelling normalization: some common misspellings in topics are normalized (e.g., `loose weight` → `lose weight`)
- If English content isn’t divided: ensure your topic includes “how to …” to trigger how-to mode

## Deployment Notes
- Build frontend: `cd frontend && npm run build`
- Serve the built `frontend/build` with a static server and deploy the backend behind the same origin or a reverse proxy so relative API paths (`/generate`) resolve correctly
- Provide `GROQ_API_KEY` as an environment variable on the server

## Security & Privacy
- Do not commit secrets (.env is gitignored)
- Inputs you send to the API provider may be processed to generate content; avoid including confidential data in topics

## License
- MIT (or update to your preferred license)
