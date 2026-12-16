# StudyBud AI

**An AI-powered document-based learning assistant using Retrieval-Augmented Generation (RAG).**

StudyMate AI transforms static PDF study materials into interactive learning experiences. Users can upload educational documents, ask context-based questions, generate concise summaries, and create interactive quizzes.

The application combines local Large Language Models (LLMs), semantic search, and vector databases to make document-based learning more accessible and interactive.

---

## Demo

**Watch the 2-minute demonstration:**



https://github.com/user-attachments/assets/6026bbd9-4b80-40bc-b9db-f7ba958e2415





---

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

The following diagram illustrates the overall architecture and data flow of StudyMate AI, including document processing, embedding generation, vector retrieval, and AI-powered response generation.

<!-- Replace the image path below with your architecture image location -->

<img width="467" height="693" alt="system_architecture png" src="https://github.com/user-attachments/assets/40267772-26f1-436b-9310-34809ea46b11" />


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
├── assets/
│   └── system-architecture.png
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Prerequisites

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

```bash
ollama pull llama3.2
ollama pull nomic-embed-text
```

Make sure Ollama is running before starting the application.

### 4. Start the backend

```bash
cd backend
uvicorn main:app --reload --port 8001
```

Backend URL: `http://127.0.0.1:8001`

API documentation: `http://127.0.0.1:8001/docs`

### 5. Start the frontend

Open another terminal:

```bash
cd Frontend
python -m http.server 5500
```

Open the application:

`http://127.0.0.1:5500`

---

## Key Concepts Explored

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

## AI Tools Used

| Tool | How it contributed |
|---|---|
| Claude | Helped write the project code |
| ChatGPT | Helped debug errors |
| Cursor AI | Helped write other parts of the code |

**AI model inside the application:** Llama 3.2, run locally through Ollama, generates the answers to users' questions from the content retrieved from their documents.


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

**StudyBud AI — Making document-based learning more interactive.**
