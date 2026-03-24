# Testing Guide: Phase 2 Figma Component Integration

Follow these steps to verify the newly integrated "Analyst-Professional" investor platform.

## 1. Start the Development Server
Run the following in your terminal:
```powershell
cd apps/web-platform
npm run dev
```
The application will be available at `http://localhost:3000`.

## 2. Visual & Functional Checklist

### A. Professional Landing Page (`/`)
- [ ] **Home Page**: Verify the new `Header` is present and usage of DM Sans typography.
- [ ] **Hero Action**: Click the "Screen Now" button; it should navigate you to `/discover`.

### B. Discovery Hub (`/discover`)
- [ ] **Bucket Cards**: Verify the "Institutional Buckets" (Top Performers, High Growth, etc.) are rendered with the correct purple accent.
- [ ] **Navigation**: Click any bucket card (e.g., "Top Performers") to go to the Screener view.

### C. Advanced Screener (`/discover/[bucketId]`)
- [ ] **Filters**: Test the Revenue/PAT/Sector filters in the `ScreenerView`.
- [ ] **Trade Action**: Click the "Trade" button on any company; it should be integrated with the `TradeDialog`.

### D. Deep-Dive Intelligence (`/companies/[id]`)
- [ ] **Data Tabs**: Navigate to a company (e.g., Swiggy) and verify the "Financials", "Peers", and "Cap Table" tabs.
- [ ] **AI Insights**: Check the sidebar for the AI Chatbot UI.
- [ ] **Scorecard**: Verify the 4-quadrant professional scorecard is visible.

### E. Monitoring & Portfolio
- [ ] **Watchlist** (`/watchlist`): Verify the high-fidelity monitoring table.
- [ ] **Portfolio** (`/portfolio`): Check the performance snapshots and unrealized P&L views.

## 3. User States (Demo Mode)
1. Open the **Profile Menu** in the Header.
2. Click **"Toggle User State (Demo)"** several times.
3. Observe how the UI adapts (e.g., Lock icons appear/disappear on Watchlist/Deals based on Premium status).

## 4. Technical Verification
Run the build to ensure zero TypeScript regressions:
```powershell
npm run build
```
