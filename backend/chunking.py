
def create_chunks(pages, chunk_size=500, overlap=50):

    chunks = []

    for page in pages:

        words = page["text"].split()

        start = 0

        while start < len(words):

            end = start + chunk_size

            chunk_words = words[start:end]

            chunk_text = " ".join(chunk_words)

            chunks.append({
                "page_number": page["page_number"],
                "text": chunk_text
            })

            start += chunk_size - overlap

    return chunks



if __name__ == "__main__":

    from extract import extract_text

    pages = extract_text("sample.pdf")

    chunks = create_chunks(pages)

    print("Total chunks:", len(chunks))

    print("\nFirst chunk:")
    print(chunks[0]["text"])
