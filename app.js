// Cassones RV AI Operations Suite - Main Application Controller

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lucide Icons (safe-guard against CDN failures)
  try { lucide.createIcons(); } catch(e) { console.warn("Lucide icons CDN not loaded:", e); }

  // Local state variables
  let currentView = "dashboard";
  let activeConfigAgent = "cassie";
  let activityLogTimer = null;
  let currentTheme = "sunset";
  
  // Lead scoring state
  let leadScore = {
    model: "Unspecified",
    intent: "Cold",
    budget: "Unspecified",
    trade: "None",
    crmStatus: "Pending",
    rawBudget: 0
  };

  // Active appraisal trade-in state for comparison
  let activeAppraisal = null;

  let chatHistory = {
    sales: [
      {
        sender: "agent",
        text: "Hi! I'm Cassie, your AI Sales Assistant at Cassones RV. I can help you search our inventory, get trade-in estimates, explain financing options, or schedule a showroom visit. What kind of RV are you looking for today?",
        timestamp: "17:20:00"
      }
    ]
  };

  // DOM Elements
  const navItems = document.querySelectorAll(".nav-item");
  const viewSections = document.querySelectorAll(".view-section");
  const viewTitle = document.getElementById("view-title");
  const viewSubtitle = document.getElementById("view-subtitle");
  const currentTimeSpan = document.getElementById("current-time");
  const themeSelector = document.getElementById("theme-selector");

  // Set Current Date/Time
  const updateTime = () => {
    const now = new Date();
    currentTimeSpan.textContent = now.toISOString().slice(0, 10) + " " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  updateTime();
  setInterval(updateTime, 60000);

  // 1. Theme Controller
  themeSelector.addEventListener("change", (e) => {
    const theme = e.target.value;
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    
    // Log theme change
    addTerminalLog("sales-monologue-logs", `[THEME_CHANGE] Switched global system theme to: ${theme.toUpperCase()}`);
    addActivityFeedItem("🎨", "System UI", `Applied global UI theme layout: ${theme.toUpperCase()}`);
    
    // Redraw graphs to match theme colors
    drawPerformanceChart();
    if (document.getElementById("amortization-chart-card").style.display !== "none") {
      drawAmortizationChart();
    }
  });

  // 2. SPA Router / View Switching
  function switchView(viewId) {
    if (!viewId) return;
    
    currentView = viewId;
    
    // Update navigation items active state
    navItems.forEach(item => {
      if (item.getAttribute("data-view") === viewId) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Toggle views
    viewSections.forEach(section => {
      if (section.id === viewId) {
        section.classList.add("active");
      } else {
        section.classList.remove("active");
      }
    });

    // Update Header Text
    switch(viewId) {
      case "dashboard":
        viewTitle.textContent = "Operations Dashboard";
        viewSubtitle.textContent = "Real-time dealer metrics and autonomous workflows";
        drawPerformanceChart();
        break;
      case "sales":
        viewTitle.textContent = "Sales Agent: Cassie";
        viewSubtitle.textContent = "Conversational buyer qualification & lead sync";
        renderSalesChat();
        renderInventory("sales-rv-showcase", RV_INVENTORY);
        break;
      case "appraisal":
        viewTitle.textContent = "Appraisal Agent: Val";
        viewSubtitle.textContent = "Direct trade-in appraisal & upgrade analyzer";
        populateUpgradeTargetList();
        break;
      case "diagnostics":
        viewTitle.textContent = "Diagnostics Agent: Fixer";
        viewSubtitle.textContent = "Interactive diagnostic schematic & repair workflows";
        break;
      case "financing":
        viewTitle.textContent = "Finance Agent: Fin";
        viewSubtitle.textContent = "F&I underwriting, payment schedule, and equity mapping";
        break;
      case "config":
        viewTitle.textContent = "System Configuration";
        viewSubtitle.textContent = "Manage agent prompts, LLM parameters, and CRM sync";
        loadConfigAgentPrompt();
        break;
    }
  }

  navItems.forEach(item => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const viewId = item.getAttribute("data-view");
      switchView(viewId);
      window.location.hash = viewId;
    });
  });

  // Handle URL hashes on load
  if (window.location.hash) {
    const hash = window.location.hash.substring(1);
    if (document.getElementById(hash)) {
      switchView(hash);
    }
  }

  // 3. Dynamic RV SVG Illustrator
  function getRvSvg(type, color = "var(--primary-gold)") {
    let svgContent = "";
    if (type === "Class A") {
      svgContent = `
        <rect x="15" y="45" width="220" height="70" rx="10" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="2.5" />
        <rect x="235" y="55" width="30" height="60" rx="6" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="2" />
        <rect x="195" y="40" width="35" height="10" fill="none" stroke="${color}" stroke-width="2" />
        <circle cx="55" cy="115" r="16" fill="#0b0b14" stroke="${color}" stroke-width="2.5" />
        <circle cx="55" cy="115" r="6" fill="${color}" />
        <circle cx="205" cy="115" r="16" fill="#0b0b14" stroke="${color}" stroke-width="2.5" />
        <circle cx="205" cy="115" r="6" fill="${color}" />
        <line x1="15" y1="90" x2="235" y2="90" stroke="${color}" stroke-dasharray="6 4" stroke-width="1" />
        <rect x="100" y="55" width="40" height="20" rx="3" fill="none" stroke="${color}" stroke-width="1.5" />
        <rect x="150" y="55" width="40" height="20" rx="3" fill="none" stroke="${color}" stroke-width="1.5" />
        <rect x="40" y="55" width="45" height="25" rx="3" fill="none" stroke="${color}" stroke-width="2" />
      `;
    } else if (type === "Class B") {
      svgContent = `
        <path d="M 20,95 L 20,55 A 15,15 0 0 1 35,40 L 190,40 A 15,15 0 0 1 205,55 L 215,65 L 225,80 L 225,95 Z" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="2.5" />
        <circle cx="60" cy="95" r="15" fill="#0b0b14" stroke="${color}" stroke-width="2.5" />
        <circle cx="60" cy="95" r="5" fill="${color}" />
        <circle cx="175" cy="95" r="15" fill="#0b0b14" stroke="${color}" stroke-width="2.5" />
        <circle cx="175" cy="95" r="5" fill="${color}" />
        <rect x="40" y="48" width="45" height="22" rx="3" fill="none" stroke="${color}" stroke-width="1.5" />
        <rect x="95" y="48" width="45" height="22" rx="3" fill="none" stroke="${color}" stroke-width="1.5" />
        <path d="M 155,48 L 195,48 L 205,62 L 155,62 Z" fill="none" stroke="${color}" stroke-width="1.5" />
        <rect x="80" y="32" width="60" height="8" rx="2" fill="none" stroke="${color}" stroke-width="1.5" />
      `;
    } else if (type === "Class C") {
      svgContent = `
        <path d="M 15,95 L 15,55 L 90,55 L 90,40 L 210,40 L 210,65 L 235,65 L 235,95 Z" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="2.5" />
        <path d="M 90,55 L 115,55 L 115,40" fill="none" stroke="${color}" stroke-width="2" />
        <circle cx="55" cy="95" r="15" fill="#0b0b14" stroke="${color}" stroke-width="2.5" />
        <circle cx="55" cy="95" r="5" fill="${color}" />
        <circle cx="185" cy="95" r="15" fill="#0b0b14" stroke="${color}" stroke-width="2.5" />
        <circle cx="185" cy="95" r="5" fill="${color}" />
        <rect x="130" y="48" width="45" height="22" rx="3" fill="none" stroke="${color}" stroke-width="1.5" />
        <path d="M 195,65 L 225,65 L 225,80 L 195,80 Z" fill="none" stroke="${color}" stroke-width="1.5" />
      `;
    } else if (type === "Fifth Wheel") {
      svgContent = `
        <path d="M 45,95 L 45,65 L 105,65 L 105,45 L 225,45 L 225,95 Z" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="2.5" />
        <line x1="20" y1="85" x2="45" y2="85" stroke="${color}" stroke-width="3" />
        <circle cx="150" cy="95" r="14" fill="#0b0b14" stroke="${color}" stroke-width="2" />
        <circle cx="150" cy="95" r="4" fill="${color}" />
        <circle cx="182" cy="95" r="14" fill="#0b0b14" stroke="${color}" stroke-width="2" />
        <circle cx="182" cy="95" r="4" fill="${color}" />
        <rect x="120" y="55" width="35" height="20" rx="3" fill="none" stroke="${color}" stroke-width="1.5" />
        <rect x="165" y="55" width="35" height="20" rx="3" fill="none" stroke="${color}" stroke-width="1.5" />
      `;
    } else {
      svgContent = `
        <rect x="35" y="45" width="180" height="50" rx="12" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="2.5" />
        <line x1="15" y1="85" x2="35" y2="85" stroke="${color}" stroke-width="3" />
        <circle cx="125" cy="95" r="15" fill="#0b0b14" stroke="${color}" stroke-width="2.5" />
        <circle cx="125" cy="95" r="5" fill="${color}" />
        <rect x="60" y="52" width="35" height="20" rx="3" fill="none" stroke="${color}" stroke-width="1.5" />
        <rect x="110" y="52" width="35" height="20" rx="3" fill="none" stroke="${color}" stroke-width="1.5" />
        <rect x="160" y="52" width="30" height="20" rx="3" fill="none" stroke="${color}" stroke-width="1.5" />
      `;
    }

    return `
      <svg class="rv-svg-illustration" viewBox="0 0 260 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        ${svgContent}
      </svg>
    `;
  }

  // 4. Render RV Inventory Showcase Cards
  function renderInventory(containerId, list, highlightedIds = []) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = "";
    
    list.forEach(rv => {
      const isHighlighted = highlightedIds.includes(rv.id);
      const card = document.createElement("div");
      card.className = `rv-card ${isHighlighted ? 'highlighted' : ''}`;
      card.id = `card-${containerId}-${rv.id}`;
      
      const themeColor = isHighlighted ? "var(--accent-cyan)" : "var(--primary-gold)";
      
      card.innerHTML = `
        <div class="rv-card-header">
          ${getRvSvg(rv.type, themeColor)}
          <span class="rv-badge-type">${rv.type}</span>
          <span class="rv-badge-cond" style="background:${themeColor};">${rv.condition}</span>
        </div>
        <div class="rv-card-body">
          <div class="rv-card-title">${rv.year} ${rv.make}</div>
          <div style="font-size:13px; color:var(--text-secondary);">${rv.model}</div>
          <div class="rv-card-price">$${rv.price.toLocaleString()}</div>
          <div class="rv-card-specs">
            <span class="rv-spec-tag">${rv.specs.length}</span>
            <span class="rv-spec-tag">${rv.specs.slides} Slides</span>
            <span class="rv-spec-tag">Sleeps ${rv.specs.sleeps}</span>
          </div>
        </div>
        <div class="rv-card-footer">
          <span class="rv-card-status ${rv.status}">${rv.status}</span>
          <button class="btn btn-secondary btn-select-rv" data-id="${rv.id}" data-price="${rv.price}" style="padding:6px 12px; font-size:11px; border-radius:6px;">Select</button>
        </div>
      `;
      
      container.appendChild(card);
    });

    // Add event listeners to Select buttons
    container.querySelectorAll(".btn-select-rv").forEach(btn => {
      btn.addEventListener("click", () => {
        const rvId = btn.getAttribute("data-id");
        const rvPrice = parseInt(btn.getAttribute("data-price"));
        const selectedRv = RV_INVENTORY.find(item => item.id === rvId);
        
        // Auto-populate into Appraisal, Diagnostics, and Financing
        document.getElementById("app-make").value = selectedRv.make;
        document.getElementById("app-model").value = selectedRv.model;
        document.getElementById("app-year").value = selectedRv.year;
        document.getElementById("app-type").value = selectedRv.type;
        document.getElementById("app-condition").value = selectedRv.condition;
        
        document.getElementById("fin-price").value = rvPrice;
        
        // Push notification of selection
        addTerminalLog("sales-monologue-logs", `[USER_EVENT] Selected ${selectedRv.year} ${selectedRv.make} ${selectedRv.model} (Value: $${rvPrice.toLocaleString()}). Data synced across Appraisal, Diagnostics, and Finance portals.`);
        
        // Flash feedback on button
        btn.textContent = "Selected ✓";
        btn.style.borderColor = "var(--accent-emerald)";
        btn.style.color = "var(--accent-emerald)";
        setTimeout(() => {
          btn.textContent = "Select";
          btn.style.borderColor = "";
          btn.style.color = "";
        }, 1500);
      });
    });
  }

  // Initial showcase render on Dashboard
  renderInventory("dashboard-rv-showcase", RV_INVENTORY);

  // 5. Cassie Chat, Monologue, and dynamic Lead Scorecard
  const salesChatInput = document.getElementById("sales-chat-input");
  const salesSendBtn = document.getElementById("sales-send-btn");
  const salesChatMessages = document.getElementById("sales-chat-messages");
  const salesSuggestions = document.getElementById("sales-suggestions");
  const salesMonologueLogs = document.getElementById("sales-monologue-logs");
  
  // Scorecard DOM references
  const scoreModel = document.getElementById("score-model");
  const scoreIntent = document.getElementById("score-intent");
  const scoreIntentDot = document.getElementById("score-intent-dot");
  const scoreBudget = document.getElementById("score-budget");
  const scoreTrade = document.getElementById("score-trade");
  const scoreTradeDot = document.getElementById("score-trade-dot");
  const crmSyncBtn = document.getElementById("crm-sync-btn");
  const crmSyncBadge = document.getElementById("crm-sync-badge");

  function addTerminalLog(terminalId, logText, isComplete = false) {
    const terminal = document.getElementById(terminalId);
    if (!terminal) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const logItem = document.createElement("div");
    logItem.className = `monologue-log-item ${isComplete ? 'complete' : ''}`;
    logItem.innerHTML = `
      <span class="monologue-timestamp">[${timestamp}]</span>
      <span class="monologue-log-text">${logText}</span>
    `;
    terminal.appendChild(logItem);
    terminal.scrollTop = terminal.scrollHeight;
  }

  function renderSalesChat() {
    salesChatMessages.innerHTML = "";
    chatHistory.sales.forEach(msg => {
      const wrapper = document.createElement("div");
      wrapper.className = `message-wrapper ${msg.sender}`;
      wrapper.innerHTML = `
        <span class="message-meta">${msg.sender === 'user' ? 'Buyer' : 'Cassie (AI Sales)'} • ${msg.timestamp}</span>
        <div class="message-bubble">
          ${msg.text.replace(/\n/g, "<br>")}
        </div>
      `;
      salesChatMessages.appendChild(wrapper);
    });
    salesChatMessages.scrollTop = salesChatMessages.scrollHeight;
  }

  function updateLeadScorecard(userInputText) {
    const text = userInputText.toLowerCase();
    let updated = false;

    // 1. Model Intent Matching
    if (text.includes("winnebago") || text.includes("revel")) {
      leadScore.model = "Winnebago Revel";
      updated = true;
    } else if (text.includes("tiffin") || text.includes("allegro")) {
      leadScore.model = "Tiffin Allegro Bus";
      updated = true;
    } else if (text.includes("airstream")) {
      leadScore.model = "Airstream Classic";
      updated = true;
    } else if (text.includes("solitude") || text.includes("grand design")) {
      leadScore.model = "Grand Design Solitude";
      updated = true;
    } else if (text.includes("jayco")) {
      leadScore.model = "Jayco Jay Flight";
      updated = true;
    } else if (text.includes("thor") || text.includes("four winds")) {
      leadScore.model = "Thor Four Winds";
      updated = true;
    } else if (text.includes("class a")) {
      leadScore.model = "Class A Motorhome";
      updated = true;
    } else if (text.includes("class b")) {
      leadScore.model = "Class B Campervan";
      updated = true;
    } else if (text.includes("class c")) {
      leadScore.model = "Class C Motorhome";
      updated = true;
    }

    // 2. Budget Extraction
    const budgetMatch = text.match(/(?:budget|price|under|around|max|limit)\s*[^0-9]*\s*([0-9]{1,3}(?:,?[0-9]{3})+)/) || 
                        text.match(/\$?([0-9]{1,3})k\b/);
    if (budgetMatch) {
      let rawVal = 0;
      if (budgetMatch[0].includes("k")) {
        rawVal = parseInt(budgetMatch[1]) * 1000;
      } else {
        rawVal = parseInt(budgetMatch[1].replace(/,/g, ""));
      }
      leadScore.rawBudget = rawVal;
      leadScore.budget = `$${rawVal.toLocaleString()}`;
      updated = true;
    }

    // 3. Buying Intent Classification
    if (text.includes("schedule") || text.includes("visit") || text.includes("test drive") || text.includes("come see") || text.includes("buy today") || text.includes("finance plan")) {
      leadScore.intent = "Hot (Actionable)";
      scoreIntentDot.className = "indicator-dot dot-verified";
      updated = true;
    } else if (leadScore.intent !== "Hot (Actionable)" && (text.includes("looking for") || text.includes("show me") || text.includes("find") || text.includes("interest in"))) {
      leadScore.intent = "Warm (Browsing)";
      scoreIntentDot.className = "indicator-dot dot-pending";
      updated = true;
    }

    // 4. Trade-In Status
    if (text.includes("trade") || text.includes("sell my") || text.includes("appraise")) {
      leadScore.trade = "Identified";
      scoreTradeDot.className = "indicator-dot dot-pending";
      updated = true;
    }

    if (updated) {
      scoreModel.textContent = leadScore.model;
      scoreIntent.textContent = leadScore.intent;
      scoreBudget.textContent = leadScore.budget;
      scoreTrade.textContent = leadScore.trade;

      // Enable CRM sync button once we have at least model/budget and warm intent
      if (leadScore.model !== "Unspecified" || leadScore.rawBudget > 0) {
        crmSyncBtn.disabled = false;
      }
    }
  }

  // CRM Sync Simulator Action
  crmSyncBtn.addEventListener("click", () => {
    addTerminalLog("sales-monologue-logs", `[CRM_SYNC] Preparing customer lead payload...`);
    crmSyncBtn.disabled = true;
    crmSyncBtn.innerHTML = `<i data-lucide="loader" class="animate-spin" style="width:14px; height:14px; margin-right:6px;"></i>Syncing...`;
    try { lucide.createIcons(); } catch(e) {}

    setTimeout(() => {
      addTerminalLog("sales-monologue-logs", `[CRM_API] POST -> https://crm.dealersocket.com/api/v2/cassones-rv`);
      addTerminalLog("sales-monologue-logs", `[CRM_API] Sending payload: ${JSON.stringify(leadScore)}`);
      
      setTimeout(() => {
        const ticketId = `DS-789-${Math.floor(1000 + Math.random()*9000)}-CR`;
        addTerminalLog("sales-monologue-logs", `[CRM_SYNC_COMPLETE] CRM Sync successful. Ticket ID created: ${ticketId}`, true);
        
        crmSyncBadge.textContent = "CRM Sync: Active";
        crmSyncBadge.style.background = "rgba(16, 185, 129, 0.1)";
        crmSyncBadge.style.color = "var(--accent-emerald)";
        crmSyncBadge.style.borderColor = "rgba(16, 185, 129, 0.2)";

        crmSyncBtn.innerHTML = `<i data-lucide="check" style="width:14px; height:14px; margin-right:6px;"></i>Lead Synced to DealerSocket`;
        crmSyncBtn.style.background = "linear-gradient(135deg, var(--accent-emerald), #047857)";
        crmSyncBtn.style.color = "#fff";
        
        leadScore.crmStatus = "Synced";

        addActivityFeedItem("⚙️", "CRM Synced", `Autonomous Lead Upload: Target ${leadScore.model}, Ticket: ${ticketId}`);
      }, 1000);
    }, 500);
  });

  function handleSalesMessage(text) {
    if (!text.trim()) return;

    // Add user message to history
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    chatHistory.sales.push({
      sender: "user",
      text: text,
      timestamp: timestamp
    });
    renderSalesChat();
    salesChatInput.value = "";

    // Clear suggestion panel during response processing
    salesSuggestions.style.opacity = "0.5";
    salesSuggestions.style.pointerEvents = "none";

    // Trigger AI Agent Thinking loop
    addTerminalLog("sales-monologue-logs", `Received input: "${text}"`);
    
    // Parse lead scorecard parameters immediately
    updateLeadScorecard(text);

    // Simulate Cassie thinking and querying
    setTimeout(() => {
      const result = salesAgent.processMessage(text, RV_INVENTORY);
      
      // Step-by-step display of inner monologue
      let delay = 0;
      result.monologue.forEach((logStep, index) => {
        setTimeout(() => {
          const isLast = index === result.monologue.length - 1;
          addTerminalLog("sales-monologue-logs", logStep, isLast);
        }, delay);
        delay += 500;
      });

      // Show response after thinking finishes
      setTimeout(() => {
        chatHistory.sales.push({
          sender: "agent",
          text: result.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        renderSalesChat();
        
        // Highlight inventory cards if action requested
        if (result.action === "HIGHLIGHT_INVENTORY" && result.data) {
          renderInventory("sales-rv-showcase", RV_INVENTORY, result.data);
          document.getElementById("sales-inventory-section").scrollIntoView({ behavior: 'smooth' });
        } else {
          renderInventory("sales-rv-showcase", RV_INVENTORY);
        }

        // Add to main dashboard activity feed
        addActivityFeedItem("👩‍💼", "Cassie (Sales)", `Processed lead query: "${text.substring(0, 25)}..."`);
        
        salesSuggestions.style.opacity = "1";
        salesSuggestions.style.pointerEvents = "all";
      }, delay + 300);

    }, 200);
  }

  salesSendBtn.addEventListener("click", () => {
    handleSalesMessage(salesChatInput.value);
  });

  salesChatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleSalesMessage(salesChatInput.value);
    }
  });

  salesSuggestions.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const query = chip.getAttribute("data-query");
      handleSalesMessage(query);
    });
  });


  // 6. Valuation Logic (Val) & Trade Upgrade Analyzer
  const appraisalForm = document.getElementById("appraisal-form");
  const appraisalResultsCard = document.getElementById("appraisal-results-card");
  const upgradeAnalyzerCard = document.getElementById("upgrade-analyzer-card");
  const upgradeTargetRvDropdown = document.getElementById("upgrade-target-rv");
  const appraiseBtn = document.getElementById("appraise-btn");
  
  appraisalForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const year = parseInt(document.getElementById("app-year").value);
    const type = document.getElementById("app-type").value;
    const make = document.getElementById("app-make").value;
    const model = document.getElementById("app-model").value;
    const condition = document.getElementById("app-condition").value;
    const mileage = parseInt(document.getElementById("app-mileage").value) || 0;
    const hasIssues = document.getElementById("app-issues").checked;

    addTerminalLog("appraisal-monologue-logs", `Executing trade-in calculation for ${year} ${make} ${model}...`);
    
    appraiseBtn.disabled = true;
    appraiseBtn.innerHTML = `Appraising...`;

    setTimeout(() => {
      const valuation = valuationAgent.calculateValuation({
        year, type, make, model, condition, mileage, hasIssues
      });

      // Output monologue steps
      let delay = 0;
      valuation.monologue.forEach((logStep, index) => {
        setTimeout(() => {
          const isLast = index === valuation.monologue.length - 1;
          addTerminalLog("appraisal-monologue-logs", logStep, isLast);
        }, delay);
        delay += 400;
      });

      // Populate results card
      setTimeout(() => {
        document.getElementById("val-trade-offer").textContent = `$${valuation.tradeInOffer.toLocaleString()}`;
        document.getElementById("val-retail-value").textContent = `$${valuation.retailVal.toLocaleString()}`;
        document.getElementById("val-wholesale-value").textContent = `$${valuation.wholesaleVal.toLocaleString()}`;
        document.getElementById("val-marketing-copy").textContent = valuation.marketingDescription;
        
        appraisalResultsCard.style.display = "block";
        
        // Save to active appraisal state
        activeAppraisal = {
          year, make, model, type, valuation: valuation.tradeInOffer
        };
        
        // Update scorecard if active
        leadScore.trade = `Appraised: $${valuation.tradeInOffer.toLocaleString()}`;
        scoreTrade.textContent = leadScore.trade;
        scoreTradeDot.className = "indicator-dot dot-verified";

        // Show upgrade comparison
        runTradeUpgradeComparison();
        upgradeAnalyzerCard.style.display = "block";

        appraiseBtn.disabled = false;
        appraiseBtn.innerHTML = `<i data-lucide="calculator" style="width:16px; height:16px;"></i>Run AI Valuation & Generate Listing`;
        try { lucide.createIcons(); } catch(e) {}

        // Sync with Financing View price parameters
        document.getElementById("fin-price").value = valuation.retailVal;
        document.getElementById("fin-trade").value = valuation.tradeInOffer;

        addActivityFeedItem("📊", "Val (Appraisal)", `Completed appraisal: ${year} ${make} ${model} -> Trade value $${valuation.tradeInOffer.toLocaleString()}`);
      }, delay + 200);

    }, 200);
  });

  // Upgrade target list population
  function populateUpgradeTargetList() {
    upgradeTargetRvDropdown.innerHTML = "";
    RV_INVENTORY.forEach(rv => {
      const option = document.createElement("option");
      option.value = rv.id;
      option.textContent = `${rv.year} ${rv.make} ${rv.model} ($${rv.price.toLocaleString()})`;
      upgradeTargetRvDropdown.appendChild(option);
    });
  }
  populateUpgradeTargetList();

  upgradeTargetRvDropdown.addEventListener("change", () => {
    if (activeAppraisal) {
      runTradeUpgradeComparison();
    }
  });

  function runTradeUpgradeComparison() {
    if (!activeAppraisal) return;

    const targetId = upgradeTargetRvDropdown.value;
    const targetRv = RV_INVENTORY.find(rv => rv.id === targetId);
    if (!targetRv) return;

    // Trade details
    document.getElementById("up-trade-details").textContent = `${activeAppraisal.year} ${activeAppraisal.make} ${activeAppraisal.model}`;
    document.getElementById("up-trade-value").textContent = `$${activeAppraisal.valuation.toLocaleString()}`;
    
    // Target details
    document.getElementById("up-target-details").textContent = `${targetRv.year} ${targetRv.make} ${targetRv.model}`;
    document.getElementById("up-target-value").textContent = `$${targetRv.price.toLocaleString()}`;

    // Calculate Cash difference
    const diff = targetRv.price - activeAppraisal.valuation;
    document.getElementById("up-cash-diff").textContent = `$${diff.toLocaleString()}`;
    
    // Estimate monthly upgrade cost (term: 180 months, Good credit = 7.49%)
    const rate = 0.0749;
    const monthlyRate = rate / 12;
    const term = 180;
    
    // Target payment assuming trade-in acts as full down payment
    const financedUpgrade = Math.max(0, diff + (diff * 0.081) + 584); // Net + Tax + Doc fee
    let targetPayment = 0;
    if (financedUpgrade > 0) {
      targetPayment = Math.round(financedUpgrade * (monthlyRate * Math.pow(1 + monthlyRate, term)) / (Math.pow(1 + monthlyRate, term) - 1));
    }
    
    document.getElementById("up-target-payment").textContent = `$${targetPayment}/mo`;

    // Dynamic sales recommendation copy
    const incSlides = targetRv.specs.slides - (activeAppraisal.type === "Travel Trailer" || activeAppraisal.type === "Fifth Wheel" ? 2 : 0); // mock slide gain
    let recommendMessage = `Trade cash difference is $${diff.toLocaleString()}. Upgrading to this ${targetRv.type} adds **${targetRv.specs.slides} slides**, sleeping capacity of **${targetRv.specs.sleeps}**, and luxury features like ${targetRv.features[0]}.`;
    if (targetPayment > 0) {
      recommendMessage += ` Financing this upgrade costs approximately **$${targetPayment}/month** with your trade allowance.`;
    }
    document.getElementById("up-incentive-msg").innerHTML = recommendMessage;

    addTerminalLog("appraisal-monologue-logs", `[UPGRADE_ANALYZER] Calculating upgrade conversion sheet... Upgrade Cash Differential: $${diff.toLocaleString()}, Est. Payment: $${targetPayment}/mo`);
  }

  // Toggle mileage input based on type
  document.getElementById("app-type").addEventListener("change", (e) => {
    const type = e.target.value;
    const mileageInput = document.getElementById("app-mileage");
    if (type === "Travel Trailer" || type === "Fifth Wheel") {
      mileageInput.value = "";
      mileageInput.disabled = true;
      mileageInput.placeholder = "N/A (Towable)";
    } else {
      mileageInput.disabled = false;
      mileageInput.placeholder = "e.g. 30000";
      if (!mileageInput.value) mileageInput.value = "25000";
    }
  });


  // 7. Diagnostics Logic (Fixer) & Interactive System Map
  const diagnosticsForm = document.getElementById("diagnostics-form");
  const diagnosticsReportCard = document.getElementById("diagnostics-report-card");
  const diagnoseBtn = document.getElementById("diagnose-btn");
  const diagnosticsTemplates = document.getElementById("diagnostics-templates");

  // Schematic Nodes
  const schematicNodes = document.querySelectorAll(".schematic-node");

  // Add click listeners to SVG Schematic nodes to run auto-diagnoses
  schematicNodes.forEach(node => {
    node.addEventListener("click", () => {
      const sysType = node.getAttribute("data-sys");
      let issueQuery = "";
      
      switch(sysType) {
        case "ac":
          issueQuery = "Rooftop air conditioner runs fan, but compressor won't click on and blows warm air.";
          break;
        case "slide":
          issueQuery = "Class A bedroom slide-out is stuck open. The motor makes a clicking sound but won't retract.";
          break;
        case "fridge":
          issueQuery = "Gas absorption refrigerator won't cool when running on propane. Flame is flickering yellow.";
          break;
        case "battery":
          issueQuery = "House batteries won't hold charge when disconnected from shore power. Converter output reads normal.";
          break;
        case "central":
          issueQuery = "Central power distribution fuses are blowing continuously. 12V lights are flickering.";
          break;
      }

      if (issueQuery) {
        document.getElementById("diag-input").value = issueQuery;
        // highlight node instantly
        setActiveSchematicNode(sysType);
        runDiagnosticFlow(issueQuery);
      }
    });
  });

  function setActiveSchematicNode(sysType) {
    // Clear previous actives
    document.querySelectorAll(".schematic-node").forEach(n => n.classList.remove("active"));
    document.querySelectorAll(".schematic-connection").forEach(c => c.classList.remove("active"));

    // Activate specific
    const node = document.getElementById(`node-${sysType}`);
    if (node) {
      node.classList.add("active");
      
      // Connect line indicators
      if (sysType === "ac") {
        document.getElementById("line-ac").classList.add("active");
        document.getElementById("line-bus-top").classList.add("active");
      } else if (sysType === "slide") {
        document.getElementById("line-slide").classList.add("active");
        document.getElementById("line-bus-top").classList.add("active");
      } else if (sysType === "fridge") {
        document.getElementById("line-fridge").classList.add("active");
        document.getElementById("line-bus-bot").classList.add("active");
      } else if (sysType === "battery") {
        document.getElementById("line-battery").classList.add("active");
        document.getElementById("line-bus-bot").classList.add("active");
      }
    }
  }

  diagnosticsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const issueText = document.getElementById("diag-input").value;
    
    // Auto highlight node on text matching
    let detectedSys = "central";
    if (issueText.toLowerCase().includes("ac") || issueText.toLowerCase().includes("air conditioner") || issueText.toLowerCase().includes("cooling")) detectedSys = "ac";
    else if (issueText.toLowerCase().includes("slide") || issueText.toLowerCase().includes("room")) detectedSys = "slide";
    else if (issueText.toLowerCase().includes("fridge") || issueText.toLowerCase().includes("refrigerator") || issueText.toLowerCase().includes("propane")) detectedSys = "fridge";
    else if (issueText.toLowerCase().includes("battery") || issueText.toLowerCase().includes("power") || issueText.toLowerCase().includes("12v")) detectedSys = "battery";
    
    setActiveSchematicNode(detectedSys);
    runDiagnosticFlow(issueText);
  });

  function runDiagnosticFlow(issueText) {
    if (!issueText.trim()) return;

    addTerminalLog("diagnostics-monologue-logs", `Initializing diagnostic pipeline on symptom text...`);
    diagnoseBtn.disabled = true;
    diagnoseBtn.innerHTML = `Analyzing...`;

    setTimeout(() => {
      const diagnosis = diagnosticsAgent.diagnoseIssue(issueText);

      // Render monologue
      let delay = 0;
      diagnosis.monologue.forEach((logStep, index) => {
        setTimeout(() => {
          const isLast = index === diagnosis.monologue.length - 1;
          addTerminalLog("diagnostics-monologue-logs", logStep, isLast);
        }, delay);
        delay += 400;
      });

      // Render report UI
      setTimeout(() => {
        const res = diagnosis.result;
        document.getElementById("diag-system-title").textContent = res.system;
        document.getElementById("diag-difficulty").textContent = `Difficulty: ${res.difficulty}`;
        document.getElementById("diag-time").textContent = res.timeEstimate;
        document.getElementById("diag-parts").textContent = res.partsCostRange;
        document.getElementById("diag-safety").textContent = res.safetyWarning;

        // Steps injection
        const stepsContainer = document.getElementById("diag-steps");
        stepsContainer.innerHTML = "";
        res.steps.forEach((step, index) => {
          const stepDiv = document.createElement("div");
          stepDiv.className = "diag-step";
          stepDiv.innerHTML = `
            <div class="diag-step-num">${index + 1}</div>
            <div class="diag-step-desc">${step}</div>
          `;
          stepsContainer.appendChild(stepDiv);
        });

        // Tools injection
        const toolsContainer = document.getElementById("diag-tools");
        toolsContainer.innerHTML = "";
        res.tools.forEach(tool => {
          const badge = document.createElement("span");
          badge.className = "tool-tag";
          badge.textContent = tool;
          toolsContainer.appendChild(badge);
        });

        diagnosticsReportCard.style.display = "block";
        diagnoseBtn.disabled = false;
        diagnoseBtn.innerHTML = `<i data-lucide="wrench" style="width:16px; height:16px;"></i>Run AI Diagnostics`;
        try { lucide.createIcons(); } catch(e) {}

        addActivityFeedItem("🔧", "Fixer (Service)", `Generated diagnostic flow for ${res.system}`);
      }, delay + 200);

    }, 200);
  }

  // Diagnostic quick template chips
  diagnosticsTemplates.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const issue = chip.getAttribute("data-issue");
      document.getElementById("diag-input").value = issue;
      
      let sys = "central";
      if (issue.toLowerCase().includes("slide")) sys = "slide";
      else if (issue.toLowerCase().includes("ac")) sys = "ac";
      else if (issue.toLowerCase().includes("fridge")) sys = "fridge";
      else if (issue.toLowerCase().includes("battery")) sys = "battery";
      
      setActiveSchematicNode(sys);
      runDiagnosticFlow(issue);
    });
  });


  // 8. Finance Logic (Fin) & Cumulative Amortization Chart
  const financingForm = document.getElementById("financing-form");
  const financingResultsCard = document.getElementById("financing-results-card");
  const calculateBtn = document.getElementById("calculate-btn");
  const amortizationChartCard = document.getElementById("amortization-chart-card");
  
  // Finance output tracking state
  let currentAmortizationData = null;

  financingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    calculateFinance();
  });

  function calculateFinance() {
    const price = parseInt(document.getElementById("fin-price").value) || 0;
    const downPayment = parseInt(document.getElementById("fin-down").value) || 0;
    const tradeInVal = parseInt(document.getElementById("fin-trade").value) || 0;
    const creditScore = parseInt(document.getElementById("fin-score").value);
    const termMonths = parseInt(document.getElementById("fin-term").value);

    // Options checkboxes
    const includeVSC = document.getElementById("fin-opt-vsc").checked;
    const includeGap = document.getElementById("fin-opt-gap").checked;
    const includeTire = document.getElementById("fin-opt-tire").checked;
    const includeCeramic = document.getElementById("fin-opt-ceramic").checked;

    addTerminalLog("financing-monologue-logs", `Compiling F&I loan application profile...`);
    calculateBtn.disabled = true;
    calculateBtn.innerHTML = `Calculating...`;

    setTimeout(() => {
      const finance = financeAgent.calculateTerms(
        price, downPayment, tradeInVal, termMonths, creditScore,
        includeVSC, includeGap, includeTire, includeCeramic
      );

      // Monologue printout
      let delay = 0;
      finance.monologue.forEach((logStep, index) => {
        setTimeout(() => {
          const isLast = index === finance.monologue.length - 1;
          addTerminalLog("financing-monologue-logs", logStep, isLast);
        }, delay);
        delay += 400;
      });

      // UI Populate
      setTimeout(() => {
        document.getElementById("res-payment-term").textContent = `${termMonths} Months Finance Plan`;
        document.getElementById("res-monthly-payment").textContent = `$${finance.monthlyPayment}/mo`;
        document.getElementById("res-apr").textContent = `${finance.apr}% APR`;
        
        document.getElementById("res-base-price").textContent = `$${price.toLocaleString()}`;
        document.getElementById("res-trade-allowance").textContent = `-$${tradeInVal.toLocaleString()}`;
        document.getElementById("res-sales-tax").textContent = `+$${finance.tax.toLocaleString()}`;
        document.getElementById("res-doc-fees").textContent = `+$${finance.fees.toLocaleString()}`;
        document.getElementById("res-addons-cost").textContent = `+$${finance.addonsCost.toLocaleString()}`;
        document.getElementById("res-net-financed").textContent = `$${finance.amountFinanced.toLocaleString()}`;
        document.getElementById("res-total-interest").textContent = `$${finance.totalInterest.toLocaleString()}`;

        financingResultsCard.style.display = "block";
        
        // Save calculations state for equity charting
        currentAmortizationData = {
          financed: finance.amountFinanced,
          interest: finance.totalInterest,
          term: termMonths,
          rate: parseFloat(finance.apr) / 100,
          payment: finance.monthlyPayment
        };

        // Draw Amortization Canvas Chart
        amortizationChartCard.style.display = "block";
        drawAmortizationChart();

        calculateBtn.disabled = false;
        calculateBtn.innerHTML = `<i data-lucide="calculator" style="width:16px; height:16px;"></i>Calculate Payments & APR`;
        try { lucide.createIcons(); } catch(e) {}

        addActivityFeedItem("💸", "Fin (Financing)", `Structured $${finance.monthlyPayment}/mo payment, Net Financed $${finance.amountFinanced.toLocaleString()}`);
      }, delay + 200);

    }, 200);
  }

  function drawAmortizationChart() {
    const canvas = document.getElementById("amortizationChart");
    if (!canvas || !currentAmortizationData) return;

    const container = canvas.parentElement;
    canvas.width = container.clientWidth - 60;
    canvas.height = 160;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const margin = { top: 15, right: 30, bottom: 25, left: 50 };
    const width = canvas.width - margin.left - margin.right;
    const height = canvas.height - margin.top - margin.bottom;

    const term = currentAmortizationData.term;
    const netFinanced = currentAmortizationData.financed;
    const totalInterest = currentAmortizationData.interest;
    const monthlyRate = currentAmortizationData.rate / 12;
    const monthlyPayment = currentAmortizationData.payment;

    // Build Amortization curves: Principal Equity paid vs Interest paid
    let principalCurve = [0];
    let interestCurve = [0];
    
    let remainingBalance = netFinanced;
    let cumulativePrincipal = 0;
    let cumulativeInterest = 0;

    const stepSize = Math.max(1, Math.floor(term / 6)); // sample 6 intervals
    const xLabels = ["Start"];

    for (let month = 1; month <= term; month++) {
      const monthInterest = remainingBalance * monthlyRate;
      const monthPrincipal = monthlyPayment - monthInterest;
      
      remainingBalance -= monthPrincipal;
      cumulativePrincipal += monthPrincipal;
      cumulativeInterest += monthInterest;

      if (month % stepSize === 0 || month === term) {
        principalCurve.push(Math.round(cumulativePrincipal));
        interestCurve.push(Math.round(cumulativeInterest));
        xLabels.push(`Mo ${month}`);
      }
    }

    const maxChartValue = Math.max(netFinanced, totalInterest) * 1.1;

    // Draw background grid lines
    ctx.strokeStyle = currentTheme === "light" ? "rgba(15, 23, 42, 0.06)" : "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = margin.top + (height * i / 3);
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + width, y);
      ctx.stroke();

      // Y Axis text
      ctx.fillStyle = "var(--text-secondary)";
      ctx.font = "9px Plus Jakarta Sans";
      ctx.textAlign = "right";
      const val = Math.round(maxChartValue - (maxChartValue * i / 3));
      ctx.fillText(`$${(val/1000).toFixed(0)}k`, margin.left - 8, y + 3);
    }

    // X Axis text labels
    for (let i = 0; i < xLabels.length; i++) {
      const x = margin.left + (width * i / (xLabels.length - 1));
      ctx.fillStyle = "var(--text-secondary)";
      ctx.font = "9px Plus Jakarta Sans";
      ctx.textAlign = "center";
      ctx.fillText(xLabels[i], x, margin.top + height + 16);
    }

    // Draw Cumulative Interest Line (Rose/Red)
    drawCurveLine(ctx, interestCurve, width, height, margin, maxChartValue, "rgba(244, 63, 94, 0.85)", "rgba(244, 63, 94, 0.1)");
    
    // Draw Cumulative Principal Line (Emerald Green)
    drawCurveLine(ctx, principalCurve, width, height, margin, maxChartValue, "rgba(16, 185, 129, 0.85)", "rgba(16, 185, 129, 0.1)");
  }

  function drawCurveLine(ctx, data, width, height, margin, maxVal, strokeColor, fillColor) {
    ctx.beginPath();
    const startX = margin.left;
    const startY = margin.top + height - (height * data[0] / maxVal);
    ctx.moveTo(startX, startY);

    for (let i = 1; i < data.length; i++) {
      const x = margin.left + (width * i / (data.length - 1));
      const y = margin.top + height - (height * data[i] / maxVal);
      
      const prevX = margin.left + (width * (i-1) / (data.length - 1));
      const prevY = margin.top + height - (height * data[i-1] / maxVal);
      ctx.bezierCurveTo(prevX + (x - prevX)/2, prevY, prevX + (x - prevX)/2, y, x, y);
    }

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Fill under line
    ctx.lineTo(margin.left + width, margin.top + height);
    ctx.lineTo(margin.left, margin.top + height);
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();
  }


  // 9. System Config Controller
  const settingsMenuItems = document.querySelectorAll(".settings-menu-item");
  const sysPromptEditor = document.getElementById("sys-prompt-editor");
  const saveConfigBtn = document.getElementById("save-config-btn");

  function loadConfigAgentPrompt() {
    let prompt = "";
    switch(activeConfigAgent) {
      case "cassie": prompt = salesAgent.systemPrompt; break;
      case "val": prompt = valuationAgent.systemPrompt; break;
      case "fixer": prompt = diagnosticsAgent.systemPrompt; break;
      case "fin": prompt = financeAgent.systemPrompt; break;
      case "system":
        prompt = `// Core Dealer CRM Integration Hook\nCRM_HOOK_URL = "https://crm.dealersocket.com/api/v2/cassones-rv"\nREGION = "Mesa, Arizona"\nCOMPLIANCE_RESTRICTION = "Arizona Title & Escrow Laws apply"\nLEAD_AUTO_ROUTING = true`;
        break;
    }
    sysPromptEditor.value = prompt;
  }

  settingsMenuItems.forEach(item => {
    item.addEventListener("click", () => {
      settingsMenuItems.forEach(mi => mi.classList.remove("active"));
      item.classList.add("active");
      activeConfigAgent = item.getAttribute("data-agent");
      loadConfigAgentPrompt();
    });
  });

  saveConfigBtn.addEventListener("click", () => {
    const updatedVal = sysPromptEditor.value;
    switch(activeConfigAgent) {
      case "cassie": salesAgent.systemPrompt = updatedVal; break;
      case "val": valuationAgent.systemPrompt = updatedVal; break;
      case "fixer": diagnosticsAgent.systemPrompt = updatedVal; break;
      case "fin": financeAgent.systemPrompt = updatedVal; break;
    }
    
    saveConfigBtn.textContent = "Saved Successfully ✓";
    saveConfigBtn.style.background = "linear-gradient(135deg, var(--accent-emerald), #047857)";
    setTimeout(() => {
      saveConfigBtn.textContent = "Save Configuration";
      saveConfigBtn.style.background = "";
    }, 1500);

    addActivityFeedItem("⚙️", "System Config", `Modified agent parameters for Node: [${activeConfigAgent.toUpperCase()}]`);
  });


  // 10. Canvas performance chart (Conversions line graph)
  function drawPerformanceChart() {
    const canvas = document.getElementById("performanceChart");
    if (!canvas) return;
    
    const container = canvas.parentElement;
    canvas.width = container.clientWidth - 60;
    canvas.height = 200;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const margin = { top: 20, right: 30, bottom: 35, left: 45 };
    const width = canvas.width - margin.left - margin.right;
    const height = canvas.height - margin.top - margin.bottom;

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const aiData = [45, 68, 92, 120, 145, 182];
    const humanData = [75, 78, 80, 85, 79, 82];
    
    const maxVal = 200;

    // Draw background grids
    ctx.strokeStyle = currentTheme === "light" ? "rgba(15, 23, 42, 0.06)" : "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = margin.top + (height * i / 4);
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + width, y);
      ctx.stroke();

      // Y-axis labels
      ctx.fillStyle = "var(--text-secondary)";
      ctx.font = "10px Plus Jakarta Sans";
      ctx.textAlign = "right";
      ctx.fillText(Math.round(maxVal - (maxVal * i / 4)), margin.left - 10, y + 4);
    }

    // Draw X-axis labels
    for (let i = 0; i < months.length; i++) {
      const x = margin.left + (width * i / (months.length - 1));
      ctx.fillStyle = "var(--text-secondary)";
      ctx.font = "10px Plus Jakarta Sans";
      ctx.textAlign = "center";
      ctx.fillText(months[i], x, margin.top + height + 20);
    }

    // Draw Line 2 (Legacy Human Process)
    drawLineGraph(ctx, humanData, width, height, margin, maxVal, "rgba(6, 182, 212, 0.8)", "rgba(6, 182, 212, 0.08)");
    
    // Draw Line 1 (AI Autopilot)
    drawLineGraph(ctx, aiData, width, height, margin, maxVal, "rgba(245, 158, 11, 0.85)", "rgba(245, 158, 11, 0.12)");
  }

  function drawLineGraph(ctx, data, width, height, margin, maxVal, strokeColor, fillColor) {
    ctx.beginPath();
    const startX = margin.left;
    const startY = margin.top + height - (height * data[0] / maxVal);
    ctx.moveTo(startX, startY);
    
    for (let i = 1; i < data.length; i++) {
      const x = margin.left + (width * i / (data.length - 1));
      const y = margin.top + height - (height * data[i] / maxVal);
      
      const prevX = margin.left + (width * (i-1) / (data.length - 1));
      const prevY = margin.top + height - (height * data[i-1] / maxVal);
      ctx.bezierCurveTo(prevX + (x - prevX)/2, prevY, prevX + (x - prevX)/2, y, x, y);
    }
    
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    
    // Fill area
    ctx.lineTo(margin.left + width, margin.top + height);
    ctx.lineTo(margin.left, margin.top + height);
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();

    // Draw markers
    for (let i = 0; i < data.length; i++) {
      const x = margin.left + (width * i / (data.length - 1));
      const y = margin.top + height - (height * data[i] / maxVal);
      
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fillStyle = currentTheme === "light" ? "#ffffff" : "#0b0b14";
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, 2 * Math.PI);
      ctx.fillStyle = strokeColor;
      ctx.fill();
    }
  }

  // Draw chart initially
  drawPerformanceChart();
  window.addEventListener("resize", () => {
    drawPerformanceChart();
    if (document.getElementById("amortization-chart-card").style.display !== "none") {
      drawAmortizationChart();
    }
  });


  // 11. Live AI Activity Feed Simulator
  const activityList = document.getElementById("activity-list");
  
  const sampleEvents = [
    { avatar: "👩‍💼", agent: "Cassie (Sales)", text: "Qualified trade lead for a Class A Winnebago Bus." },
    { avatar: "📊", agent: "Val (Appraisal)", text: "Generated appraisal sheet for a 2017 Forest River Cherokee." },
    { avatar: "🔧", agent: "Fixer (Service)", text: "Diagnosed slide-out room lock interlock fault on customer rig." },
    { avatar: "💸", agent: "Fin (Finance)", text: "Completed underwriting matrix for Airstream credit pre-qual." },
    { avatar: "👩‍💼", agent: "Cassie (Sales)", text: "Scheduled virtual test-drive tour for Winnebago Revel camper." },
    { avatar: "📊", agent: "Val (Appraisal)", text: "Completed retail market depreciation analysis on Grand Design Solitude." },
    { avatar: "💸", agent: "Fin (Finance)", text: "Approved loan terms: $542/mo at 7.49% APR over 120 Months." }
  ];

  function addActivityFeedItem(avatar, agent, text) {
    if (!activityList) return;

    const item = document.createElement("li");
    item.className = "activity-item";
    item.style.animation = "fadeIn 0.5s ease-out forwards";
    
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    item.innerHTML = `
      <div class="activity-avatar">${avatar}</div>
      <div class="activity-details">
        <h5>
          <span>${agent}</span>
          <span class="activity-agent-label">${agent.split(" ")[0].toUpperCase()}</span>
        </h5>
        <p>${text}</p>
        <span class="activity-time">${timeStr} • Mesa Node</span>
      </div>
    `;

    activityList.prepend(item);
    
    // Trim list if it grows past 10 items
    if (activityList.children.length > 8) {
      activityList.removeChild(activityList.lastChild);
    }
  }

  // Seed initial activities
  sampleEvents.slice(0, 4).forEach((evt, index) => {
    setTimeout(() => {
      addActivityFeedItem(evt.avatar, evt.agent, evt.text);
    }, index * 400);
  });

  // Periodically generate simulated activities
  activityLogTimer = setInterval(() => {
    const randomEvt = sampleEvents[Math.floor(Math.random() * sampleEvents.length)];
    addActivityFeedItem(randomEvt.avatar, randomEvt.agent, randomEvt.text);
    
    // Randomly update dashboard stats slightly to simulate active operations
    const leadCount = document.querySelector(".metric-card:nth-child(1) h3");
    const appraisalCount = document.querySelector(".metric-card:nth-child(2) h3");
    if (leadCount && Math.random() > 0.5) {
      leadCount.textContent = (parseInt(leadCount.textContent.replace(/,/g, "")) + 1).toLocaleString();
    }
    if (appraisalCount && Math.random() > 0.7) {
      appraisalCount.textContent = (parseInt(appraisalCount.textContent.replace(/,/g, "")) + 1).toLocaleString();
    }
  }, 10000);

});
