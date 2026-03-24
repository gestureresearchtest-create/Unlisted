import json
import csv

fields = [
    "Company Name", "Status Badge", "CIN", "Official Website Link", "CMP", "Alert", "Watchlist", 
    "Business Description", "Key Highlights", "Management Team", "Categorization", "Price", 
    "OCF / PAT", "EV / EBITDA", "Live IPO Timeline", "GMP", "Auditor Name", "Board Structure", 
    "BRLM Name", "IPO Details", "Financial Health", "Governance", 
    "Cap Structure (Authorized)", "Cap Structure (Paid Up)", "Compliance", 
    "P&L", "Balance Sheet", "Cash Flow Statement", "Purchase/Sales to Related Parties", 
    "Loans to/from Related Entities & Management", "Remuneration vs Profits", "Target Company", 
    "Unlisted Peer Company", "Industry Average (Listed Peers)", "Global Industry Average", 
    "Company & Industry Specific Data", "Shareholding Pattern", "Marquee Investor Name & Holding", 
    "Current Price vs Last Funding Round", "Interactive News Layout", "FAQs", "Articles", 
    "Financial Documents", "Charge Documents", "Incorporation & Other Documents"
]

def map_company_data(cin, j_data):
    row = {field: "" for field in fields}
    if not j_data or 'error' in j_data:
        row["CIN"] = cin
        return row
    
    data = j_data.get("data", {})
    comp = data.get("company", {})
    
    row["Company Name"] = comp.get("legal_name", "")
    status_parts = [s for s in [comp.get("efiling_status"), comp.get("status")] if s]
    row["Status Badge"] = " / ".join(status_parts)
    row["CIN"] = comp.get("cin", cin)
    row["Official Website Link"] = comp.get("website", "")
    row["Business Description"] = data.get("description", {}).get("desc_thousand_char", "")
    
    team = [f"{s.get('name', '')} ({s.get('designation', '')})" if s.get('designation') else s.get('name', '') for s in data.get("authorized_signatories", []) if isinstance(s, dict) and s.get('name')]
    row["Management Team"] = "; ".join(team)
    
    row["Categorization"] = comp.get("classification", "")
    row["Cap Structure (Authorized)"] = comp.get("authorized_capital", "")
    row["Cap Structure (Paid Up)"] = comp.get("paid_up_capital", "")
    row["Compliance"] = comp.get("active_compliance", "")
    
    charges = [f"{c.get('holder_name', '')}: {c.get('amount', '')}" for c in data.get("open_charges", []) if isinstance(c, dict)]
    row["Charge Documents"] = "; ".join(charges)
    row["Incorporation & Other Documents"] = comp.get("incorporation_date", "")

    fin = data.get("financials", [])
    if fin and len(fin) > 0 and isinstance(fin[0], dict):
        latest_fin = fin[0]
        aud = latest_fin.get("auditor")
        if isinstance(aud, dict):
            row["Auditor Name"] = f"{aud.get('auditor_name', '')} ({aud.get('auditor_firm_name', '')})"
        
        ocf = latest_fin.get("cash_flow", {}).get("net_cash_flow_from_operating_activities", "") if isinstance(latest_fin.get("cash_flow"), dict) else ""
        pat = latest_fin.get("pnl", {}).get("profit_after_tax", "") if isinstance(latest_fin.get("pnl"), dict) else ""
        row["OCF / PAT"] = f"OCF: {ocf} / PAT: {pat}"
        
        ebitda = latest_fin.get("pnl_key_schedule", {}).get("ebitda", "") if isinstance(latest_fin.get("pnl_key_schedule"), dict) else ""
        row["EV / EBITDA"] = f"EBITDA: {ebitda}"
        
        rev = latest_fin.get("pnl", {}).get("revenue_from_operations", "") if isinstance(latest_fin.get("pnl"), dict) else ""
        row["P&L"] = f"Revenue: {rev}, PAT: {pat}"
        
        bs = latest_fin.get("bs", {}) if isinstance(latest_fin.get("bs"), dict) else {}
        row["Balance Sheet"] = f"Assets: {bs.get('total_assets', '')}, Liabilities: {bs.get('total_liabilities', '')}, Net Worth: {bs.get('tangible_networth', '')}"
        
        cf = latest_fin.get("cash_flow", {}) if isinstance(latest_fin.get("cash_flow"), dict) else {}
        row["Cash Flow Statement"] = f"Op: {cf.get('net_cash_flow_from_operating_activities', '')}, Inv: {cf.get('net_cash_flow_from_investing_activities', '')}, Fin: {cf.get('net_cash_flow_from_financing_activities', '')}"

    row["Board Structure"] = "; ".join([d.get("name", "") for d in data.get("director_network", []) if isinstance(d, dict) and d.get("name")])
    
    peers = data.get("peer_comparison", {}).get("peer_list", []) if isinstance(data.get("peer_comparison"), dict) else []
    row["Unlisted Peer Company"] = "; ".join([p.get("legal_name", "") for p in peers if isinstance(p, dict)])
    
    ind_segs = data.get("industry_segments", [])
    if ind_segs and isinstance(ind_segs, list) and isinstance(ind_segs[0], dict):
        row["Company & Industry Specific Data"] = ind_segs[0].get("ncode_description", "")
        
    sh_sum = data.get("shareholdings_summary", [])
    if sh_sum and isinstance(sh_sum, list) and isinstance(sh_sum[0], dict):
        sh = sh_sum[0]
        row["Shareholding Pattern"] = f"Promoters: {sh.get('promotor_holding_percent', '')}%, Public: {sh.get('public_holding_percent', '')}%"
        
    marquee = [f"{m.get('name', '')}: {m.get('percentage', '')}%" for m in data.get("shareholdings_more_than_five_percent", []) if isinstance(m, dict)]
    row["Marquee Investor Name & Holding"] = "; ".join(marquee)

    rpt = data.get("related_party_transactions", [])
    if rpt and isinstance(rpt, list):
        sales = [f"{r.get('party_name', '')}: {r.get('amount', '')}" for r in rpt if isinstance(r, dict) and ("Sale" in str(r.get('nature_of_transaction', '')) or "Purchase" in str(r.get('nature_of_transaction', '')))]
        loans = [f"{r.get('party_name', '')}: {r.get('amount', '')}" for r in rpt if isinstance(r, dict) and "Loan" in str(r.get('nature_of_transaction', ''))]
        remun = [f"{r.get('party_name', '')}: {r.get('amount', '')}" for r in rpt if isinstance(r, dict) and "Remuneration" in str(r.get('nature_of_transaction', ''))]
        row["Purchase/Sales to Related Parties"] = "; ".join(sales)
        row["Loans to/from Related Entities & Management"] = "; ".join(loans)
        row["Remuneration vs Profits"] = "; ".join(remun)

    return row

def main():
    try:
        with open("probe42_companies_data.json", "r", encoding='utf-8') as f:
            all_data = json.load(f)
    except Exception as e:
        print(f"Error reading JSON: {e}")
        return

    output_rows = []
    for cin, data in all_data.items():
        mapped_row = map_company_data(cin, data)
        output_rows.append(mapped_row)
        
    output_file = "mapped_companies_data.csv"
    try:
        with open(output_file, "w", newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=fields)
            writer.writeheader()
            for row in output_rows:
                writer.writerow(row)
        print(f"Successfully generated {output_file} with {len(output_rows)} records.")
    except Exception as e:
        print(f"Error writing CSV: {e}")

if __name__ == "__main__":
    main()
