# PROJECT REPORT

## CampusMate — Smart College Assistant (AI Chatbot + Notes Hub)

**Submitted by:** [Student Name]  
**Department / Institution:** [Department and College]  
**Internship Organization:** [Organization Name]  
**Project Period:** [Start Date – End Date]  
**Submission Date:** [Date]

### 1. Abstract

CampusMate is a web-based study companion designed to help college students organise learning material and retrieve information more efficiently. It combines a personal notes library with an AI assistant. Students can create, edit, delete, search, tag, and import notes. The summarisation module generates concise study summaries, while the chat module uses relevant saved notes as context to answer academic questions and provides cautious general admission-checklist guidance without inventing institution-specific policies. The application is developed using React for the user interface, Node.js and Express for the REST API, and MongoDB for persistent storage. Google Gemini integration is optional; an offline extractive fallback keeps the main features demonstrable without an API key.

### 2. Problem statement

Students often keep study material across multiple text files, documents, and applications. Finding a particular definition or revising a long set of notes can take time. A single application that organises notes and provides a way to search, summarise, and ask questions about them can make revision more manageable.

### 3. Objectives

1. Provide a secure student registration and login system.
2. Store each student's notes in a database and keep the data isolated by account.
3. Allow notes to be organised by subject and tags.
4. Support keyword search across note titles, content, subjects, and tags.
5. Generate summaries from saved study material.
6. Provide a conversational interface that can use saved notes as context.
7. Offer a functional fallback when an external AI API is not configured.

### 4. Proposed system

The application follows a three-tier structure:

- **Presentation tier:** React pages for login, registration, dashboard, notes, chat, and settings.
- **Application tier:** Express controllers, authentication middleware, validation, text-processing helpers, and Gemini service.
- **Data tier:** MongoDB collections for users and notes, accessed through Mongoose models.

The browser communicates with the backend using JSON REST requests. The backend validates incoming data, verifies the JWT on protected routes, and scopes database operations to the authenticated user's ID.

### 5. Modules

#### 5.1 Authentication

Users can register and sign in. Passwords are hashed with bcrypt before storage. On successful login, the server issues a signed JWT. Protected endpoints verify the token before processing the request.

#### 5.2 Dashboard

The dashboard displays the total number of notes, number of subjects, notes updated during the last seven days, and recently edited notes. It also provides shortcuts to the notes library and AI assistant.

#### 5.3 Notes management

Students can create, edit, and delete notes. Each note has a title, subject, content, tags, and display colour. The search feature checks the note title, content, subject, and tags. Text and Markdown files can be imported into the note editor before saving.

#### 5.4 AI summariser

When a Gemini key is configured, the server sends the note content to Gemini with instructions to preserve important definitions, formulas, and technical terms. The generated summary is stored in the note record. Without Gemini, an extractive algorithm ranks sentences using term frequency and position and returns a short selection from the original note.

#### 5.5 AI chatbot

The chatbot accepts a question and a short conversation history. It can also provide a general college-application checklist; exact dates, fees, eligibility, and institution-specific requirements must be verified through the official admission notice. The backend searches the authenticated student's notes for relevant content. If Gemini is configured, relevant notes are supplied as context and the assistant is instructed not to invent institution-specific facts. If the API is unavailable, the fallback extracts matching sentences from notes and clearly labels the answer as offline/extractive.

#### 5.6 Settings and system status

The settings page displays the current student's profile, API/database status, whether Gemini is configured, and a short explanation of privacy controls.

### 6. Technology selection

| Technology | Reason for selection |
|---|---|
| React | Reusable components and responsive single-page interface |
| Vite | Fast development server and production build tooling |
| Node.js | JavaScript runtime for backend services |
| Express | Lightweight REST API framework |
| MongoDB | Flexible document storage for notes and user records |
| Mongoose | Schema definition, validation, and database access |
| JWT | Stateless authentication for API requests |
| bcryptjs | Password hashing |
| Zod | Input validation at API boundaries |
| Gemini API | Optional natural-language chat and abstractive summarisation |

### 7. Database design

**User collection:** `name`, `email`, `password`, timestamps.

**Note collection:** `userId`, `title`, `subject`, `content`, `tags`, `color`, `summary`, timestamps.

Relationship: one user can own many notes. The `userId` field in each note references its owner. The backend always includes the authenticated user's ID in note operations.

### 8. Workflow

1. Student opens the application and signs in or registers.
2. React stores the returned access token for the active browser session and sends it in the Authorization header.
3. Express authentication middleware verifies the token.
4. The controller validates the request and reads or writes the student's records in MongoDB.
5. For an AI request, the backend selects relevant note content and calls Gemini when configured.
6. If Gemini is not configured or the request fails, the backend uses the offline text-processing fallback.
7. The result is returned to React and displayed to the student.

### 9. Security considerations

- Passwords are never stored in plain text.
- JWT-protected API endpoints require a valid token.
- Note records are filtered by the authenticated user's ID.
- Zod validates important user input.
- Helmet configures common HTTP security headers.
- CORS restricts browser access to the configured frontend origin.
- Rate limits reduce repeated requests to the API and authentication endpoints.
- The Gemini key is read only by the backend and should never be committed to source control.

### 10. Testing

The backend includes automated Node.js tests for tokenisation, extractive summaries, relevant-note ranking, offline answers, and tag normalisation. The manual test plan covers authentication, note CRUD, search, import, summaries, chatbot behaviour, and separation of user data. Frontend production-build validation should be run with `npm run build` after installing frontend dependencies.

### 11. Limitations

- PDF and DOCX extraction are not included; imports currently support TXT and Markdown.
- The offline summariser and chatbot use extractive text processing, not a large language model.
- AI output may be inaccurate and must be checked against academic sources.
- Chat history is not stored permanently.
- Production deployment requires HTTPS, hardened authentication/session handling, backups, monitoring, and a deployment secrets manager.

### 12. Future enhancements

- PDF and DOCX text extraction.
- Semantic vector search across large note collections.
- Persistent chat history with user-controlled deletion.
- Quiz generation and flashcards from notes.
- Calendar-based revision planner and reminders.
- Role-based faculty/admin announcements.
- Cloud deployment with managed database backups and monitoring.

### 13. Conclusion

CampusMate demonstrates a practical full-stack application that combines authentication, CRUD operations, database integration, search, and optional generative AI. The offline fallback and seeded sample material make the core workflow testable even without an external AI key. The modular structure also provides clear extension points for document extraction, semantic search, and additional learning tools.
