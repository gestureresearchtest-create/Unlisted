import pypdf

reader = pypdf.PdfReader('d:/WorkSpace/Unlisted/Field_Mapping_Document_Unlisted_Platform.pdf')
text = ""
for page in reader.pages:
    text += page.extract_text() + "\n"
with open('d:/WorkSpace/Unlisted/scripts/pdf_content2.txt', 'w', encoding='utf-8') as f:
    f.write(text)
