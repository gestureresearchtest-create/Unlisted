import os
import base64
import requests
from fpdf import FPDF
from fpdf.enums import XPos, YPos

# File paths
md_path = r'C:\Users\aarti\.gemini\antigravity\brain\28f8cc17-40f2-42f9-8d15-c70ef789b29e\investor_user_journey.md'
pdf_path = r'd:\WorkSpace\Unlisted\Investor_User_Journey_Design_As_Is.pdf'
mermaid_img_path = r'd:\WorkSpace\Unlisted\mermaid_diagram.png'

class PDF(FPDF):
    def header(self):
        self.set_font('helvetica', 'B', 16)
        self.cell(0, 10, 'Investor User Journey Design (Full)', align='C', new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.ln(5)

    def footer(self):
        self.set_y(-15)
        self.set_font('helvetica', 'I', 8)
        self.cell(0, 10, f'Page {self.page_no()}/{{nb}}', align='C')

def get_mermaid_image(mermaid_code):
    try:
        # Trim code
        mermaid_code = mermaid_code.strip()
        # Direct base64 encoding (not JSON)
        # Use urlsafe and remove padding
        encoded = base64.urlsafe_b64encode(mermaid_code.encode('utf-8')).decode('utf-8').rstrip('=')
        url = f"https://mermaid.ink/img/{encoded}"
        
        print(f"Fetching from URL: {url[:100]}...")
        response = requests.get(url, timeout=15)
        
        if response.status_code == 200:
            with open(mermaid_img_path, 'wb') as f:
                f.write(response.content)
            print("Successfully saved mermaid diagram.")
            return True
        elif response.status_code == 404:
            # Try plain b64 if urlsafe fails
            encoded_plain = base64.b64encode(mermaid_code.encode('utf-8')).decode('utf-8').rstrip('=')
            url_plain = f"https://mermaid.ink/img/{encoded_plain}"
            print(f"Retrying with plain base64: {url_plain[:100]}...")
            response = requests.get(url_plain, timeout=15)
            if response.status_code == 200:
                with open(mermaid_img_path, 'wb') as f:
                    f.write(response.content)
                return True
            
        print(f"Failed to fetch image. Status: {response.status_code}")
    except Exception as e:
        print(f"Error fetching mermaid image: {e}")
    return False

def create_pdf():
    if not os.path.exists(md_path):
        print(f"Error: {md_path} not found")
        return

    with open(md_path, 'r', encoding='utf-8') as f:
        content = f.read()

    pdf = PDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()
    
    # Split by blocks to keep formatting "as is"
    # Actually, simpler to just iterate lines
    lines = content.split('\n')
    in_mermaid = False
    in_code = False
    mermaid_code = []

    for line in lines:
        if line.startswith('```mermaid'):
            in_mermaid = True
            continue
        elif line.startswith('```') and in_mermaid:
            in_mermaid = False
            code_str = '\n'.join(mermaid_code)
            if get_mermaid_image(code_str):
                pdf.ln(5)
                if os.path.exists(mermaid_img_path):
                    # Scale image to fit width
                    pdf.image(mermaid_img_path, w=170)
                pdf.ln(5)
            else:
                pdf.set_font('courier', size=9)
                pdf.multi_cell(180, 5, code_str)
            mermaid_code = []
            continue
        elif line.startswith('```'):
            in_code = not in_code
            pdf.ln(2)
            pdf.set_font('courier', size=9)
            continue
        
        if in_mermaid:
            mermaid_code.append(line)
            continue

        # Header detection
        if line.startswith('# '):
            pdf.ln(5)
            pdf.set_font('helvetica', 'B', 14)
            pdf.cell(0, 10, line[2:], new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        elif line.startswith('## '):
            pdf.ln(5)
            pdf.set_font('helvetica', 'B', 12)
            pdf.cell(0, 10, line[3:], new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        elif line.startswith('---'):
            pdf.ln(2)
            pdf.line(10, pdf.get_y(), 200, pdf.get_y())
            pdf.ln(2)
        elif line.startswith('|'):
            pdf.set_font('courier', size=8)
            pdf.multi_cell(180, 5, line)
        else:
            if in_code:
                pdf.set_font('courier', size=9)
            else:
                pdf.set_font('helvetica', size=11)
            
            if line.strip():
                pdf.multi_cell(180, 6, line)
            else:
                pdf.ln(3)

    pdf.output(pdf_path)
    print(f"PDF saved as '{pdf_path}'")

if __name__ == "__main__":
    create_pdf()
