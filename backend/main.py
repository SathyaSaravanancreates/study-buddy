import json
import ollama
import os
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel

from rag import answer_question


from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(title="StudyMate AI")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


from vector_store import (
    load_vector_store,
    create_vector_store,
    save_vector_store
)
from extract import extract_text
from chunking import create_chunks


index = None
stored_chunks = []


class QuestionRequest(BaseModel):
    question: str


@app.on_event("startup")
def load_database():
    global index, stored_chunks

    if os.path.exists("faiss_index.bin") and os.path.exists("chunks.pkl"):
        index, stored_chunks = load_vector_store()


@app.get("/")
def home():
    return {"message": "StudyMate AI backend is running!"}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    global index, stored_chunks

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    pdf_path = "uploaded_document.pdf"

    with open(pdf_path, "wb") as f:
        f.write(content)

    pages = extract_text(pdf_path)

    chunks = create_chunks(pages)

    if not any(chunk["text"].strip() for chunk in chunks):
        raise HTTPException(
            status_code=400,
            detail="No readable text was found in this PDF."
        )

    index, stored_chunks = create_vector_store(chunks)

    save_vector_store(index, stored_chunks)

    return {
        "message": "PDF uploaded and processed successfully!",
        "filename": file.filename,
        "total_pages": len(pages),
        "total_chunks": len(stored_chunks)
    }


@app.post("/ask")
def ask_question_endpoint(request: QuestionRequest):

    if index is None or not stored_chunks:
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF first."
        )

    answer, sources = answer_question(
        request.question,
        index,
        stored_chunks
    )

    source_pages = sorted(
        set(source["page_number"] for source in sources)
    )

    return {
        "question": request.question,
        "answer": answer,
        "source_pages": source_pages
    }



@app.post("/summarize")
def summarize_document():

    if not stored_chunks:
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF first."
        )

    # Combine all extracted PDF chunks
    document_text = "\n\n".join(
        chunk["text"] for chunk in stored_chunks
    )

    prompt = f"""
    You are an expert study assistant.

    Summarize the following document in a clear and
    student-friendly way.

    Include:
    1. Main topic
    2. Important concepts
    3. Key points
    4. Important definitions
    5. A short conclusion

    Use only the information in the document.
    Do not invent information.

    Document:
    {document_text}

    Summary:
    """

    response = ollama.chat(
        model="llama3.2",
        messages=[
            {"role": "user", "content": prompt}
        ]
    )

    summary = response["message"]["content"]

    return {
        "summary": summary
    }



@app.post("/quiz")
def generate_quiz():

    if not stored_chunks:
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF first."
        )

    # Combine document chunks
    document_text = "\n\n".join(
        chunk["text"] for chunk in stored_chunks
    )

    prompt = f"""
    You are an expert educational quiz generator.

    Create 5 multiple-choice questions based ONLY
    on the information in the document below.

    Rules:
    1. Each question must have exactly 4 options.
    2. Each option must be clearly labelled A, B, C, or D.
    3. Only one option must be correct.
    4. Include the correct answer.
    5. Include a short explanation for the correct answer.
    6. Do not invent facts outside the document.
    7. Avoid repeating questions.
    8. If the document does not contain enough meaningful
       educational information, return an empty questions list.

    Return ONLY valid JSON in this exact structure:

    {{
        "questions": [
            {{
                "question": "Question text",
                "options": {{
                    "A": "Option A",
                    "B": "Option B",
                    "C": "Option C",
                    "D": "Option D"
                }},
                "correct_answer": "A",
                "explanation": "Explanation"
            }}
        ]
    }}

    Document:
    {document_text}
    """

    try:

        response = ollama.chat(
            model="llama3.2",
            messages=[
                {"role": "user", "content": prompt}
            ],
            format="json"
        )

        quiz_data = json.loads(
        response["message"]["content"]
        )

        if "questions" not in quiz_data:
           quiz_data = {"questions": []}

        return quiz_data

    except (json.JSONDecodeError, KeyError):
        raise HTTPException(
            status_code=500,
            detail="Could not generate a valid quiz. Please try again."
        )
