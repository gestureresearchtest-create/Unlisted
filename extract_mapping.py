import sys
try:
    import PyPDF2
except ImportError:
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "PyPDF2"])
    import PyPDF2

def extract_text():
    pdf_file = "d:/WorkSpace/Unlisted/Field_Mapping_Document_Unlisted_Platform.pdf"
    with open(pdf_file, 'rb') as f:
        reader = PyPDF2.PdfReader(f)
        for i, page in enumerate(reader.pages):
            print(page.extract_text())

extract_text()
