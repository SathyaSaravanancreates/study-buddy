# StudyMate AI

**An AI-powered document-based learning assistant using Retrieval-Augmented Generation (RAG).**

StudyMate AI transforms static PDF study materials into interactive learning experiences. Users can upload educational documents, ask context-based questions, generate concise summaries, and create interactive quizzes.

The application combines local Large Language Models (LLMs), semantic search, and vector databases to make document-based learning more accessible and interactive.

---

## Demo

**Watch the 2-minute demonstration:**

[View StudyMate AI Demo](YOUR_VIDEO_LINK_HERE)

<!-- Add application screenshots here -->

## Features

### 1. Document Upload and Processing
- Upload PDF study materials.
- Extract text using PyMuPDF.
- Divide extracted text into smaller chunks for efficient retrieval.

### 2. Retrieval-Augmented Generation (RAG)
- Generate text embeddings using Nomic Embed Text.
- Store and retrieve document embeddings using FAISS.
- Perform semantic similarity search to identify relevant document sections.
- Generate context-aware answers using Llama 3.2.
- Include source-page references in generated answers.

### 3. AI-Powered Summarization
- Generate concise summaries of uploaded documents.
- Identify important concepts, definitions, and key points.
- Produce student-friendly explanations based on document content.

### 4. Interactive Quiz Generation
- Generate multiple-choice questions from uploaded documents.
- Provide four answer options for each question.
- Display correct answers and explanations.
- Track quiz scores and provide answer feedback.

---

## System Architecture

```text
                 USER
                   |
                   v
             FRONTEND
          HTML, CSS, JavaScript
                   |
                   v
              FASTAPI
             BACKEND
                   |
          +--------+---------+
          |                  |
          v                  v
     PDF PROCESSING      USER QUERY
       PyMuPDF               |
          |                  v
          v             EMBEDDING
       CHUNKING          GENERATION
          |                  |
          v                  v
      EMBEDDING            FAISS
      GENERATION         RETRIEVAL
          |                  |
          v                  v
         FAISS <--------- CONTEXT
                             |
                             v
                       LLAMA 3.2
                             |
                             v
                      GENERATED ANSWER
                             |
                             v
                         FRONTEND
```

*The summarization and quiz-generation features use the extracted document content, while question answering uses retrieval-augmented generation.*

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | REST API development |
| PyMuPDF | PDF text extraction |
| Ollama | Local model execution |
| Llama 3.2 | Text generation |
| Nomic Embed Text | Text embedding generation |
| FAISS | Vector storage and similarity search |
| NumPy | Numerical operations and embedding processing |
| HTML | Frontend structure |
| CSS | Frontend styling |
| JavaScript | Frontend interactions and API communication |

---

## Project Structure

```text
study-buddy/
│
├── backend/
│   ├── main.py
│   ├── extract.py
│   ├── chunking.py
│   ├── embeddings.py
│   ├── vector_store.py
│   └── rag.py
│
├── Frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Python 3.10 or later
- Ollama
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "study buddy"
```

### 2. Install dependencies

```bash
pip install fastapi uvicorn python-multipart pymupdf faiss-cpu ollama numpy
```

### 3. Download the required models

Install the models through Ollama:

```bash
ollama pull llama3.2
ollama pull nomic-embed-text
```

Make sure Ollama is running before starting the application.

### 4. Start the backend

Navigate to the backend directory:

```bash
cd backend
```

Start the FastAPI server:

```bash
uvicorn main:app --reload --port 8001
```

The backend will be available at:

`http://127.0.0.1:8001`

API documentation:

`http://127.0.0.1:8001/docs`

### 5. Start the frontend

Open a separate terminal and navigate to the Frontend directory:

```bash
cd Frontend
```

Start the frontend server:

```bash
python -m http.server 5500
```

Open the application in your browser:

`http://127.0.0.1:5500`

---

## Key Concepts Explored

This project provided practical experience with:

- Retrieval-Augmented Generation (RAG)
- Text chunking and document processing
- Text embeddings
- Vector databases
- Semantic similarity search
- Local Large Language Models
- REST API development
- Prompt engineering
- Frontend and backend integration

---

## Future Improvements

- Experiment with improved chunking strategies.
- Evaluate retrieval quality and relevance.
- Implement conversation history.
- Support multiple document uploads.
- Explore workflow automation using n8n.
- Improve answer accuracy and reduce hallucinations.

---

## Author

Developed as a hands-on project to explore AI application development, Retrieval-Augmented Generation, and local LLM integration.

**StudyMate AI — Making document-based learning more interactive.**
