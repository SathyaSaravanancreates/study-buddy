
import faiss
import numpy as np
import ollama
import os
import pickle

def create_vector_store(chunks):

    # Remove empty chunks
    valid_chunks = [
        chunk for chunk in chunks
        if chunk["text"].strip()
    ]

    # Extract text from chunks
    texts = [chunk["text"] for chunk in valid_chunks]

    # Generate embeddings for all chunks
    response = ollama.embed(
        model="nomic-embed-text",
        input=texts
    )

    embeddings = np.array(
        response["embeddings"],
        dtype="float32"
    )

    # Normalize vectors for cosine similarity
    faiss.normalize_L2(embeddings)

    # Create FAISS index
    dimension = embeddings.shape[1]
    index = faiss.IndexFlatIP(dimension)

    # Add embeddings to FAISS
    index.add(embeddings)

    return index, valid_chunks


def search_chunks(query, index, chunks, top_k=3):

    # Convert student question into an embedding
    response = ollama.embed(
        model="nomic-embed-text",
        input=query
    )

    query_vector = np.array(
        [response["embeddings"][0]],
        dtype="float32"
    )

    # Normalize query vector
    faiss.normalize_L2(query_vector)

    # Search FAISS
    scores, indices = index.search(query_vector, top_k)

    results = []

    for score, idx in zip(scores[0], indices[0]):

        if idx == -1:
            continue

        results.append({
            "text": chunks[idx]["text"],
            "page_number": chunks[idx]["page_number"],
            "similarity_score": float(score)
        })

    return results



if __name__ == "__main__":

    from extract import extract_text
    from chunking import create_chunks

    pages = extract_text("sample.pdf")
    chunks = create_chunks(pages)

    index, stored_chunks = create_vector_store(chunks)

    print("Total vectors stored:", index.ntotal)

    question = "What is entomology?"

    results = search_chunks(
        question,
        index,
        stored_chunks
    )

    print("\nRelevant results:")

    for result in results:
        print("\nPage:", result["page_number"])
        print("Similarity:", result["similarity_score"])
        print("Text:", result["text"][:300])


def save_vector_store(index, chunks):

    faiss.write_index(index, "faiss_index.bin")

    with open("chunks.pkl", "wb") as file:
        pickle.dump(chunks, file)

    print("Vector database saved!")

def load_vector_store():

    index = faiss.read_index("faiss_index.bin")

    with open("chunks.pkl", "rb") as file:
        chunks = pickle.load(file)

    print("Vector database loaded!")

    return index, chunks
