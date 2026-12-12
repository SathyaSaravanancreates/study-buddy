
import ollama


def generate_embedding(text):

    response = ollama.embed(
        model="nomic-embed-text",
        input=text
    )

    embedding = response["embeddings"][0]

    return embedding


# Test the embedding model
if __name__ == "__main__":

    sample_text = "A transformer works on electromagnetic induction."

    vector = generate_embedding(sample_text)

    print("Embedding generated successfully!")
    print("Vector dimensions:", len(vector))
    print("First 5 values:", vector[:5])
