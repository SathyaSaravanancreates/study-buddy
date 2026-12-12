import os
import ollama

from extract import extract_text
from chunking import create_chunks
from vector_store import (
    create_vector_store,
    search_chunks,
    save_vector_store,
    load_vector_store
)

def answer_question(question, index, chunks):

    results = search_chunks(question, index, chunks, top_k=5)

    context = "\n\n".join(
        f"Page {result['page_number']}: {result['text']}"
        for result in results
    )

    prompt = f"""
    You are a helpful study assistant.

    Answer the user's question using only the provided document context.

    Instructions:
    1. Give a direct and clear answer.
    2. Include all relevant details found in the context.
    3. If the answer contains multiple items, list them clearly.
    4. Do not invent information.
    5. Do not repeat unnecessary explanations.
    6. If the context does not contain the answer, clearly say so.
    7. Mention the page numbers supporting your answer.

    Context:
    {context}

    Question:
    {question}

    Answer:
    """
    
    response = ollama.chat(
        model="llama3.2",
        messages=[
            {"role": "user", "content": prompt}
        ]
    )

    return response["message"]["content"], results



if __name__ == "__main__":

    if os.path.exists("faiss_index.bin") and os.path.exists("chunks.pkl"):
        index, stored_chunks = load_vector_store()

    else:
        pages = extract_text("sample.pdf")
        chunks = create_chunks(pages)

        index, stored_chunks = create_vector_store(chunks)

        save_vector_store(index, stored_chunks)

    question = "What is entomology?"

    answer, sources = answer_question(
        question, index, stored_chunks
    )

    print("\nAnswer:")
    print(answer)

    print("\nRetrieved source pages:")
    for source in sources:
        print("Page:", source["page_number"])
