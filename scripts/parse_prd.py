import pypdf

reader = pypdf.PdfReader('d:/WorkSpace/Unlisted/PRD6thMar2026.pdf')
text = ""
for page in reader.pages:
    text += page.extract_text() + "\n"
with open('d:/WorkSpace/Unlisted/scripts/prd_content.txt', 'w', encoding='utf-8') as f:
    f.write(text)
