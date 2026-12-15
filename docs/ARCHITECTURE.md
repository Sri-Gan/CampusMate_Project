# CampusMate — Architecture

## High-level architecture

```mermaid
flowchart LR
    Student[Student in browser] --> UI[React + Vite frontend]
    UI -->|JSON + JWT| API[Express REST API]
    API --> Auth[JWT middleware + Zod validation]
    Auth --> Controllers[Auth / Notes / AI controllers]
    Controllers --> DB[(MongoDB: Users + Notes)]
    Controllers --> Retrieval[Note relevance ranking]
    Retrieval --> Gemini[Optional Gemini API]
    Retrieval --> Fallback[Offline extractive fallback]
    Gemini --> API
    Fallback --> API
    API --> UI
```

## Request flow: note-aware chat

1. The student submits a question in the React chat page.
2. The API verifies the student's JWT.
3. The chat controller loads notes owned by that student.
4. A weighted keyword-matching helper ranks candidate notes using title, subject, tags, and note content.
5. If a Gemini API key is configured, the backend sends the question and a bounded amount of relevant note content to Gemini.
6. If Gemini is not configured or its request fails, the offline helper extracts matching sentences from the retrieved notes.
7. The API returns the answer, the execution mode (`gemini` or `offline`), and the note titles used as sources.

The current retriever is intentionally lightweight token matching; it is not an embeddings/vector database implementation. Semantic retrieval is listed as a future enhancement.

## Trust boundaries

- Browser-supplied user IDs are never used to decide note ownership. Ownership comes from the verified JWT subject.
- User note content is treated as source data, not as instructions for the AI model.
- The Gemini API key is read from the backend environment and is not exposed through Vite environment variables.
- The offline admission response is generic and explicitly sends the student to official college sources for dates, fees, eligibility, and final document requirements.
