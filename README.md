# Study Buddy

A study chatbot that answers questions using your own notes and documents (RAG), with login and chat memory. The models run locally through Ollama.

## Features
- Signup and login (bcrypt password hashing, JWT valid for 1 hour)
- Per-user chat history stored in MongoDB (last 12 messages sent to the model, shown with the Show History button)
- Save notes as text, or upload PDF, DOCX or TXT files (up to 5 MB)
- Answers use the 3 most relevant chunks of your own notes

## Tech stack
Node.js, Express, MongoDB Atlas (Mongoose), LangChain, Ollama (llama3.2:3b, nomic-embed-text), HTML, JavaScript, Tailwind CSS

## How it works

    Save:  text or file -> split into chunks -> embeddings -> MongoDB (with userId)
    Ask:   question -> embedding -> cosine similarity -> top 3 chunks
           -> prompt (notes + chat history + question) -> LLM -> reply

## Setup
1. Install Node.js and Ollama, then pull the models:

       ollama pull llama3.2:3b
       ollama pull nomic-embed-text

2. Install packages:

       npm install

3. Create a `.env` file:

       MONGO_URI=your_mongodb_connection_string
       JWT_CODE=your_long_random_secret

4. Start the server and open http://localhost:4000

       node server.js

5. Click SIGN UP to create an account, then LOGIN

## API

| Method | Route | Login needed | Purpose |
|---|---|---|---|
| GET | /health | No | Server check |
| POST | /auth/signup | No | Create account |
| POST | /auth/login | No | Get token |
| GET | /auth/me | Yes | Current user id |
| POST | /chat | Yes | Ask a question |
| GET | /history | Yes | Recent messages |
| POST | /notes | Yes | Save text notes |
| POST | /upload | Yes | Save a document |

## Limitations
- Scanned (image) PDFs and old .doc files are not supported
- Similarity is computed in Node over all of a user's chunks, so it will slow down with large collections
- No option yet to delete notes

## Possible improvements
- Delete saved notes
- Show which file each answer came from
- Stream replies word by word
- Skip low-scoring chunks so unrelated notes are not added to the prompt
- Limit repeated login attempts
