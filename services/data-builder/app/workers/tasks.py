from app.main import celery_app
import time

@celery_app.task(name="app.workers.tasks.process_probe_data")
def process_probe_data(company_id: str):
    print(f"Processing Probe data for company: {company_id}")
    # Integration logic will be added in coming weeks
    time.sleep(2) 
    return {"status": "success", "company_id": company_id}

@celery_app.task(name="app.workers.tasks.extract_mca_data")
def extract_mca_data(file_path: str):
    print(f"Extracting MCA data from: {file_path}")
    # OCR/Parsing logic will be added in coming weeks
    time.sleep(5)
    return {"status": "success", "file_path": file_path}
