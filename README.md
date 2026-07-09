# Cassones RV AI Operations Suite

Welcome to the **Cassones RV AI Operations Suite**—an interactive prototype built for Cassones RV in Mesa, Arizona. This platform showcases how agentic AI systems can automate and optimize core dealership workflows: Sales, Appraisals, Service Diagnostics, and Finance & Insurance (F&I).

## 🚀 How to Run the Application

This application is built as a highly responsive, modern Single-Page Application (SPA) using HTML5, Vanilla CSS, and JavaScript. 

Because it is fully client-side and uses simulated AI agent cores with realistic chain-of-thought outputs, **no complex database setups, NPM packages, or backend servers are required to run it.**

### Steps:
1. Navigate to the project folder: `c:\Users\Acer\Pictures\Ai Agent Develpement RV`
2. Double-click **[index.html](file:///c:/Users/Acer/Pictures/Ai/Agent/Develpement/RV/index.html)** to open it directly in any modern web browser (Chrome, Edge, Safari, Firefox).
3. Alternatively, you can serve it locally using any simple web server (e.g. VS Code Live Server, or running `npx http-server` in the terminal).

---

## 🧠 The AI Agents Core Architecture

The suite features four specialized agent profiles designed to replicate dealership roles:

### 1. 👩‍💼 Sales Agent: Cassie
* **Role**: Lead qualification, inventory searching, and scheduling showroom appointments.
* **How it works**: Cassie uses natural language understanding (NLU) logic in `agents.js` to process buyer questions. It queries the local RV inventory database (`inventory.js`) to find matches (like "Tiffin" or "Class A under $100k") and highlights them.
* **Monologue Display**: The right-side terminal prints Cassie's "thinking steps" in real-time, detailing the intent extraction, SQL-equivalent query search, and conversion optimization strategies.

### 2. 📊 Appraisal Agent: Val
* **Role**: RV trade-in valuation and listing description generator.
* **How it works**: Evaluates trade-ins using a depreciation model based on vehicle type (Class A/B/C, Fifth Wheel, Travel Trailer), year, odometer mileage, condition coefficient, and known faults. It also generates a professionally drafted listing description ready for marketing.
* **Cross-system integration**: Appraisal outcomes are automatically loaded into the Finance Agent to calculate deal structures.

### 3. 🔧 Diagnostics Agent: Fixer
* **Role**: Preliminary service advisor and mechanical troubleshooting system.
* **How it works**: Takes descriptions of mechanical failure symptoms (e.g., "slide room won't retract" or "A/C blows warm air") and generates step-by-step diagnostic workflows, difficulty ratings, required tool lists, flat-rate labor estimates, and critical safety warnings.

### 4. 💸 Finance Agent: Fin
* **Role**: F&I underwriter and warranty planner.
* **How it works**: Evaluates buyer credit tiers to apply risk spreads on interest rates (APR). It calculates full monthly amortization schedules and demonstrates how dealer profit margins can be maximized through F&I add-ons (Extended Warranty, Gap, Tire & Wheel, Ceramic coatings).

---

## 🛠️ Production Scaling & Real Integration

To take this from simulation to production:
1. **LLM Connection**: In `agents.js`, the mock response systems can be swapped with direct API calls to the **Gemini 2.5 Flash** or **Gemini 1.5 Pro** endpoints using standard System Instructions to preserve their personalities.
2. **Database Integration**: Replace `inventory.js` with a live sync to your inventory management system (such as IDS Astra, DealerSpire, or DX1).
3. **CRM Syncing (DealerSocket)**: In the configuration tab, you can hook the lead-capture outputs to submit webhook JSON payloads directly to CRM platforms like DealerSocket or Salesforce.
4. **Service Dispatch**: Connect the Diagnostics Agent outputs to service scheduling software to pre-populate work orders before the RV even arrives at the Mesa dealership.
"# Ai-Agent-Developer-RV" 
