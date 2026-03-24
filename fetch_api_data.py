import sys
import json
import time

try:
    import requests
except ImportError:
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "requests"])
    import requests

api_key = "mRJtOUZZ8c5QODn4hZ1Eo76135ANVcxE2wEfegyn"
headers = {
    'x-api-key': api_key,
    'Accept': 'application/json',
    'x-api-version': '1.3'
}
base_url = "https://api.probe42.in/probe_pro_sandbox/companies/{}/comprehensive-details"

def main():
    try:
        with open("extracted_cins.txt", "r") as f:
            cins = [line.strip() for line in f if line.strip()]
    except FileNotFoundError:
        print("Error: extracted_cins.txt not found. Please run the script from the correct directory.")
        return
    
    results = {}
    total = len(cins)
    print(f"Starting extraction for {total} companies.")
    
    for i, cin in enumerate(cins):
        print(f"Fetching data for {cin} ({i+1}/{total})...")
        url = base_url.format(cin)
        
        try:
            response = requests.get(url, headers=headers)
            if response.status_code == 200:
                results[cin] = response.json()
            else:
                print(f"  Error {response.status_code} for {cin}: {response.text}")
                results[cin] = {"error": response.status_code, "message": response.text}
        except Exception as e:
            print(f"  Failed to fetch {cin}: {e}")
            results[cin] = {"error": str(e)}
        
        # Adding a minor delay to prevent aggressive rate limiting
        time.sleep(0.5)
        
        # Save incrementally every 10 requests or at the end
        if (i + 1) % 10 == 0 or i == total - 1:
            try:
                with open("probe42_companies_data.json", "w", encoding='utf-8') as out:
                    json.dump(results, out, indent=2, ensure_ascii=False)
                print(f"  -> Saved progress ({i+1}/{total})")
            except Exception as e:
                print(f"  -> Error saving progress: {e}")

    print("Data extraction completed. Results saved to probe42_companies_data.json")

if __name__ == "__main__":
    main()
