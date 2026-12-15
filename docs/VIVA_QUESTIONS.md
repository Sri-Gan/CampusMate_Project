# CampusMate — Demo and Viva Preparation

## 60-second project explanation

“CampusMate is a Smart College Assistant that combines a notes hub with an AI study chatbot. The frontend is built using React and Vite. The backend uses Node.js and Express to provide REST APIs, and MongoDB stores user accounts and notes. Students can register, log in, organise notes by subject, search their content, import text files, and generate summaries. The chatbot retrieves relevant notes and sends them as context to Google Gemini. If a Gemini API key is not configured, an offline extractive fallback still demonstrates summarisation and note-based answers. Passwords are hashed, API routes are protected with JWT, and every note query is restricted to the logged-in user.”

## Common questions and answers

**1. Why did you choose this project?**

Students frequently need to organise lecture material and revise it quickly. This project demonstrates a useful real-world workflow while covering frontend development, backend APIs, database operations, authentication, and AI integration.

**2. What is the role of React?**

React builds the user interface from reusable components. Pages and components update when state changes, for example after a note is created or a chatbot reply arrives.

**3. What is Vite?**

Vite is the frontend development and build tool. It starts the local development server and creates the optimised production bundle.

**4. Why use Node.js and Express?**

Node.js runs JavaScript on the server. Express provides routing and middleware to build the REST API.

**5. Why MongoDB?**

Notes naturally contain text and arrays of tags. MongoDB stores each note as a document, while Mongoose provides schemas, validation, and convenient database operations.

**6. What is CRUD?**

CRUD means Create, Read, Update, and Delete. CampusMate implements all four operations for notes through POST, GET, PATCH, and DELETE API endpoints.

**7. How does authentication work?**

During registration, the password is hashed with bcrypt. During login, the submitted password is compared with the stored hash. If it matches, the server signs a JWT. The frontend sends the token in the Authorization header for protected API calls.

**8. What is JWT?**

JSON Web Token is a compact signed token used to carry claims such as the authenticated user's ID. The server verifies the signature and expiry before accepting a protected request.

**9. How do you protect one student's notes from another student?**

The authentication middleware extracts the user ID from the verified JWT. Every note query includes that ID as the `userId` filter. The API does not trust a user ID supplied by the browser.

**10. How does the notes search work?**

The client sends a search term to the backend. The server escapes regular-expression special characters and searches the title, note content, subject, and tags. Subject filtering is also available.

**11. How does the Gemini feature work?**

The backend uses the Google Gen AI JavaScript SDK. It selects relevant note content, constructs a prompt, and calls the configured Gemini model. The API key remains in the backend environment file, not in the browser.

**12. What happens if the Gemini API key is missing?**

The system uses an offline fallback. For summaries, it ranks and selects sentences from the original note. For chat, it finds matching notes and returns relevant sentences. The interface and response label make it clear that this is an extractive answer, not a generated explanation.

**13. What is extractive summarisation?**

It selects important sentences from the original text rather than creating new sentences. This makes the fallback simple and traceable to the original notes, but less fluent than abstractive AI summarisation.

**14. What is the difference between extractive and abstractive summarisation?**

Extractive summarisation selects sentences that already exist in the source. Abstractive summarisation generates new wording to express the main ideas, which is what the Gemini summariser is asked to do.

**15. What is middleware in Express?**

Middleware is a function that runs during the request-response cycle. CampusMate uses middleware for JWT authentication, security headers, CORS, rate limiting, and centralized error handling.

**16. Why is Zod used?**

Zod validates incoming request data on the server. This helps reject missing, malformed, or excessively large values before saving them in MongoDB or sending them to an AI service.

**17. What are the main database collections?**

There are two main collections: Users and Notes. One user can have many notes. Each note stores a `userId` reference to its owner.

**18. What are the current limitations?**

The import feature supports TXT and Markdown, not PDF or DOCX. Offline summaries are extractive. Chat history is not persisted. Gemini answers can also be inaccurate and should be verified.

**19. What would you improve next?**

I would add PDF/DOCX extraction, semantic search using embeddings, persistent chat history with deletion controls, quiz generation, and a revision planner.

**20. How would you deploy it?**

I would build the React frontend, deploy the Node API to a suitable hosting service, use MongoDB Atlas, configure environment secrets on the host, restrict CORS to the production frontend URL, and enable HTTPS. For production authentication, I would prefer secure httpOnly cookies and add monitoring and automated database backups.

## Suggested live demo order

1. Log in using the demo account.
2. Show the dashboard counts and seeded notes.
3. Search for “sampling” and select the DSP subject.
4. Open the note editor, make a small change, and save.
5. Import a small `.txt` file and save it as a note.
6. Press **Summarise** and show the saved summary.
7. Ask “What causes aliasing?” in the chatbot.
8. Show the Settings page and explain whether Gemini or the offline fallback is active.
9. Sign out and show the login page.

## Important honesty note for the demo

Do not claim that the offline fallback is a large language model. Explain that it is extractive text processing. Do not claim that the application has official college admission or fee data; it is a student study assistant using the student's own notes.
