from pypdf import PdfReader

reader = PdfReader('Field_Mapping_Document_Unlisted_Platform.pdf')
text = ""
for page in reader.pages:
    text += page.extract_text() + "\n"

print(text)
