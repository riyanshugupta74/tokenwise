# TokenWise — Product Metrics & KPIs

> **Note**: All targets below are **proposed initial targets**, not measured production results.

| Metric | Definition | Formula | Why It Matters | How to Measure | Proposed Initial Target |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **Website Visitors** | Unique visitors landing on `/` | Count of unique sessions | Measures top-of-funnel reach | Web analytics (e.g. Vercel/Plausible) | 2,000 / month |
| **Signup Conversion Rate** | Visitors who submit lead form | `(Leads / Visitors) × 100` | Measures commercial intent | `leads` table / analytics | 3% – 5% |
| **Workload Analysis Completion Rate** | Visitors to `/analyze` who reach `/results` | `(Results Views / Analyze Views) × 100` | Measures analyzer UX friction | Pageview funnel events | ≥ 45% |
| **AI Intake Usage** | Analyses using AI extraction vs manual | `(AI Extractions / Total Analyses) × 100` | Validates AI intake usefulness | `/api/ai/parse-workloads` count | ≥ 60% |
| **Report Generation Rate** | Completed analyses saved as reports | `(Reports Saved / Results Views) × 100` | Measures report sharing intent | `reports` table count | ≥ 30% |
| **Lead Conversion Rate** | Results viewers who request optimization plan | `(Leads / Results Views) × 100` | Core B2B conversion metric | `leads` / `/results` views | 8% – 12% |
| **Average Estimated Savings** | Mean monthly savings across reports | `AVG(monthly_savings)` | Validates product value prop | `reports.monthly_savings` | ≥ $500 / month |
| **Returning Users** | Users running >1 analysis in 30 days | `Users with ≥2 sessions / Total Users` | Measures retention | Analytics / Auth (future) | ≥ 15% |
| **API Cost per Analysis** | Average Gemini cost per AI extraction | `Total Gemini Spend / AI Extractions` | Protects unit economics | Server spend tracker | ≤ $0.002 |
| **AI API Spending** | Daily server-side Gemini spend | `SUM(estimated_cost_usd)` | Enforces $5/day budget cap | `api/ai/parse-workloads.ts` | ≤ $5.00 / day |
| **Monthly Active Users (MAU)** | Unique users completing an action/month | Count of unique active users | Overall product traction | Analytics | 500+ MAU |
