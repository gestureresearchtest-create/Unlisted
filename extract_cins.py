import re
import sys
from pypdf import PdfReader

def extract_cins(pdf_path, output_path):
    cin_pattern = re.compile(r'[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}')
    cins = set()
    
    try:
        reader = PdfReader(pdf_path)
        for page in reader.pages:
            text = page.extract_text()
            if text:
                matches = cin_pattern.findall(text)
                cins.update(matches)
                
        with open(output_path, 'w', encoding='utf-8') as f:
            for cin in sorted(cins):
                f.write(cin + '\n')
        
        print(f"Successfully extracted {len(cins)} unique CINs to {output_path}")
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)

if __name__ == "__main__":
    extract_cins("API_sandbox_entities_list.pdf", "extracted_cins.txt")
