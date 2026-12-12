
import pymupdf

def extract_text(pdf_path):

    doc = pymupdf.open(pdf_path)

    pages = []

    for page in doc:
        page_data = {
            "page_number": page.number + 1,
            "text": page.get_text("text")
        }

        pages.append(page_data)

    doc.close()

    return pages


# Run this file directly to test extraction
if __name__ == "__main__":

    pages = extract_text("sample.pdf")

    print("Total pages:", len(pages))
    print("\nFirst page text:")
    print(pages[0]["text"])
