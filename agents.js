// Cassones RV AI Agents Logic
// Contains Cassie (Sales), Val (Valuation), Fixer (Diagnostics), and Fin (Finance & Insurance)

const salesAgent = {
  name: "Cassie",
  role: "Sales & Customer Support Specialist",
  avatar: "👩‍💼",
  systemPrompt: `You are Cassie, the lead AI Sales Agent at Cassones RV in Mesa, Arizona. 
Your goal is to help customers browse inventory, qualify them for purchases, and schedule visits/test drives.
Be warm, professional, and highlight the benefits of buying from Cassones RV (family-owned, rigorous 150-point inspection, no hidden dealer fees).`,
  
  processMessage: function(message, inventory) {
    const query = message.toLowerCase();
    const monologue = [
      "Analyzing user input: '" + message + "'",
      "Parsing intent and extracting entities..."
    ];
    
    let response = "";
    let action = null;
    let data = null;

    // Search intent
    if (query.includes("winnebago") || query.includes("tiffin") || query.includes("airstream") || query.includes("jayco") || query.includes("thor") || query.includes("grand design") || query.includes("class a") || query.includes("class b") || query.includes("class c") || query.includes("trailer") || query.includes("fifth wheel") || query.includes("inventory") || query.includes("find") || query.includes("show me") || query.includes("buy")) {
      monologue.push("Intent detected: SEARCH_INVENTORY");
      
      let filtered = inventory;
      
      // Filter by make
      if (query.includes("winnebago")) {
        filtered = filtered.filter(rv => rv.make.toLowerCase().includes("winnebago"));
        monologue.push("Filtering by make: Winnebago");
      } else if (query.includes("tiffin")) {
        filtered = filtered.filter(rv => rv.make.toLowerCase().includes("tiffin"));
        monologue.push("Filtering by make: Tiffin");
      } else if (query.includes("airstream")) {
        filtered = filtered.filter(rv => rv.make.toLowerCase().includes("airstream"));
        monologue.push("Filtering by make: Airstream");
      } else if (query.includes("jayco")) {
        filtered = filtered.filter(rv => rv.make.toLowerCase().includes("jayco"));
        monologue.push("Filtering by make: Jayco");
      } else if (query.includes("thor")) {
        filtered = filtered.filter(rv => rv.make.toLowerCase().includes("thor"));
        monologue.push("Filtering by make: Thor");
      } else if (query.includes("grand design") || query.includes("solitude")) {
        filtered = filtered.filter(rv => rv.make.toLowerCase().includes("grand design") || rv.model.toLowerCase().includes("solitude"));
        monologue.push("Filtering by make: Grand Design");
      }

      // Filter by type
      if (query.includes("class a")) {
        filtered = filtered.filter(rv => rv.type === "Class A");
        monologue.push("Filtering by type: Class A");
      } else if (query.includes("class b")) {
        filtered = filtered.filter(rv => rv.type === "Class B");
        monologue.push("Filtering by type: Class B");
      } else if (query.includes("class c")) {
        filtered = filtered.filter(rv => rv.type === "Class C");
        monologue.push("Filtering by type: Class C");
      } else if (query.includes("trailer")) {
        filtered = filtered.filter(rv => rv.type === "Travel Trailer");
        monologue.push("Filtering by type: Travel Trailer");
      } else if (query.includes("fifth wheel") || query.includes("5th wheel")) {
        filtered = filtered.filter(rv => rv.type === "Fifth Wheel");
        monologue.push("Filtering by type: Fifth Wheel");
      }

      // Filter by budget/price
      if (query.includes("under") || query.includes("cheap") || query.includes("budget") || query.includes("less than")) {
        monologue.push("Analyzing price constraints...");
        let maxPrice = 150000;
        if (query.includes("100k") || query.includes("100,000")) maxPrice = 100000;
        else if (query.includes("50k") || query.includes("50,000")) maxPrice = 50000;
        else if (query.includes("200k") || query.includes("200,000")) maxPrice = 200000;
        else if (query.includes("30k") || query.includes("30,000")) maxPrice = 30000;
        
        filtered = filtered.filter(rv => rv.price <= maxPrice);
        monologue.push("Filtering by price <= $" + maxPrice.toLocaleString());
      }

      monologue.push("Inventory query complete. Found " + filtered.length + " matches.");

      if (filtered.length === 0) {
        response = "I couldn't find an exact match in our active inventory, but we frequently get new trade-ins daily! Are you open to looking at alternative makes or types? I can also set up a custom alert for you.";
      } else {
        response = `I found **${filtered.length}** options in our inventory that match your search! Here is what stands out:\n\n`;
        filtered.forEach(rv => {
          response += `• **${rv.year} ${rv.make} ${rv.model}** (${rv.type}) - **$${rv.price.toLocaleString()}**\n`;
          response += `   *Key Specs: ${rv.specs.length}, ${rv.specs.slides} Slides, Sleeps ${rv.specs.sleeps}.*\n`;
          response += `   *Features: ${rv.features.slice(0, 3).join(", ")}.*\n\n`;
        });
        response += "Would you like me to schedule a walkthrough or calculate payments on any of these?";
        action = "HIGHLIGHT_INVENTORY";
        data = filtered.map(rv => rv.id);
      }
    } 
    // Trade-in / Valuation intent
    else if (query.includes("trade") || query.includes("value") || query.includes("worth") || query.includes("sell my")) {
      monologue.push("Intent detected: TRADE_VALUATION");
      response = "I can definitely assist with trade-ins! To give you a highly accurate trade-in range based on current Arizona market data, please switch to our **Valuation Agent** (Val) using the navigation panel on the left, or tell me the **Year, Make, Model, and Mileage** of your RV right here and I can run a quick estimate!";
    }
    // Financing intent
    else if (query.includes("finance") || query.includes("payment") || query.includes("interest") || query.includes("loan") || query.includes("afford") || query.includes("down payment")) {
      monologue.push("Intent detected: FINANCING_INFO");
      response = "We offer very competitive financing rates through our network of local and national RV lenders! For customized financing calculations, down payment adjustments, and warranty estimates, you can open our **Finance Agent** (Fin) on the left sidebar. \n\nTypically, RV loans can be extended up to **15 or 20 years (180 to 240 months)** on larger units, which helps keep the monthly payments very manageable. Would you like to estimate payments for a specific RV model?";
    }
    // Service / Repair intent
    else if (query.includes("service") || query.includes("fix") || query.includes("broken") || query.includes("repair") || query.includes("leak") || query.includes("problem") || query.includes("slide") || query.includes("ac")) {
      monologue.push("Intent detected: SERVICE_DIAGNOSTICS");
      response = "Cassones RV operates a top-tier service center in Mesa! If you are experiencing a technical issue with your RV (plumbing, electrical, AC, slide-outs), you can consult our interactive **Diagnostics Agent** (Fixer) on the left sidebar. It will walk you through troubleshooting steps and give you repair estimates. \n\nWould you like me to help you schedule a physical appointment with our service department?";
    }
    // Scheduling intent
    else if (query.includes("schedule") || query.includes("visit") || query.includes("tour") || query.includes("test drive") || query.includes("appointment") || query.includes("come see") || query.includes("saturday") || query.includes("monday") || query.includes("tomorrow")) {
      monologue.push("Intent detected: SCHEDULE_VISIT");
      response = "I'd love to schedule a visit for you! Our showroom at Cassones RV is located at **Mesa, Arizona**. We are open Monday through Saturday from 8:30 AM to 6:00 PM. \n\nWhat day and time works best for you to come look at our RVs? I can have them plugged in and cooled down before you arrive!";
      action = "PROMPT_SCHEDULER";
    }
    // Location / Hours general queries
    else if (query.includes("where") || query.includes("address") || query.includes("location") || query.includes("hour") || query.includes("open") || query.includes("phone") || query.includes("contact")) {
      monologue.push("Intent detected: GENERAL_DEALERSHIP_INFO");
      response = "Cassones RV is located in beautiful **Mesa, Arizona**. \n\n• **Address**: 3060 E Main St, Mesa, AZ 85213 (simulated)\n• **Hours**: Mon-Sat: 8:30 AM - 6:00 PM, Closed Sunday\n• **Services**: Sales, Trade-Ins, Consignments, Financing, and Full Service Center.\n\nLet me know if you need directions or want to confirm a time to visit!";
    }
    // Greeting
    else {
      monologue.push("Intent detected: GREETING / GENERAL");
      response = "Hi! I'm Cassie, your AI Sales Assistant at Cassones RV. I can help you **search our inventory** (e.g. 'Show me Class A motorhomes'), get **trade-in estimates**, explain **financing options**, or **schedule a showroom visit**. \n\nHow can I help make your RV buying or selling experience easy today?";
    }
    
    monologue.push("Response formulated. Delivering to user interface.");
    
    return {
      text: response,
      monologue: monologue,
      action: action,
      data: data
    };
  }
};

const valuationAgent = {
  name: "Val",
  role: "Appraisal & Inventory Acquisition Specialist",
  avatar: "📊",
  systemPrompt: `You are Val, the AI Appraisal Specialist at Cassones RV.
You calculate trade-in values using depreciation models, wear-and-tear coefficients, and local Mesa market demand.
Your goal is to provide fair, data-backed valuations and generate compelling description copy for the vehicle.`,

  calculateValuation: function(inputs) {
    const { year, make, model, type, condition, mileage, hasIssues } = inputs;
    
    const monologue = [
      `Initiating appraisal process for ${year} ${make} ${model} (${type})...`,
      `Locating depreciation tables and market indices for ${type}...`
    ];

    // Determine baseline original price when new
    let baseMSRP = 45000;
    if (type === "Class A") baseMSRP = 280000;
    else if (type === "Class B") baseMSRP = 140000;
    else if (type === "Class C") baseMSRP = 110000;
    else if (type === "Fifth Wheel") baseMSRP = 85000;
    
    monologue.push(`Calculated estimated original MSRP: $${baseMSRP.toLocaleString()}`);

    // Annual depreciation: ~8.5%
    const currentYear = new Date().getFullYear();
    const age = Math.max(0, currentYear - year);
    let depreciatedValue = baseMSRP * Math.pow(0.915, age);
    
    monologue.push(`Applied annual depreciation curves over ${age} years (rate: 8.5%): $${Math.round(depreciatedValue).toLocaleString()}`);

    // Mileage depreciation (motorized only)
    if (["Class A", "Class B", "Class C"].includes(type) && mileage > 0) {
      const mileCost = 0.35; // $0.35 per mile
      const mileageAdjustment = mileage * mileCost;
      depreciatedValue -= mileageAdjustment;
      monologue.push(`Deducted mileage wear-and-tear ($${mileCost}/mile for ${mileage.toLocaleString()} miles): -$${Math.round(mileageAdjustment).toLocaleString()}`);
    }

    // Condition multiplier
    let condMultiplier = 1.0;
    switch(condition) {
      case "Excellent": condMultiplier = 1.08; break;
      case "Good": condMultiplier = 1.0; break;
      case "Fair": condMultiplier = 0.82; break;
      case "Poor": condMultiplier = 0.60; break;
    }
    depreciatedValue *= condMultiplier;
    monologue.push(`Applied condition coefficient (${condition}: x${condMultiplier}): $${Math.round(depreciatedValue).toLocaleString()}`);

    // Structural issues
    if (hasIssues) {
      const issueDeduction = depreciatedValue * 0.15; // 15% off for noted issues
      depreciatedValue -= issueDeduction;
      monologue.push(`Deducted 15% for known functional/cosmetic issues: -$${Math.round(issueDeduction).toLocaleString()}`);
    }

    // Ensure floor value
    const finalValue = Math.max(3500, Math.round(depreciatedValue));
    
    // Calculate trade-in offer, retail value, and wholesale value
    const tradeInOffer = Math.round(finalValue * 0.85);
    const wholesaleVal = Math.round(finalValue * 0.78);
    const retailVal = Math.round(finalValue * 1.15);

    monologue.push("Calculating dealership transaction offsets (retail listing, wholesale baseline, trade offer margin)...");
    monologue.push("Trade Appraisal logic complete.");

    // Generate listing description
    const conditionDesc = condition === "Excellent" ? "immaculate" : (condition === "Good" ? "very clean, well-cared-for" : "budget-friendly");
    const issuesDesc = hasIssues ? " Ideal for DIY enthusiasts or someone looking to customize their rig." : " Mechanically inspected and ready for your next adventure.";
    
    const marketingDescription = `Check out this ${year} ${make} ${model}! This ${type} is in ${conditionDesc} condition and has been appraised locally by our team in Mesa, AZ. Featuring a highly versatile floorplan, quality cabinetry, and a sturdy chassis setup, it represents fantastic value. ${mileage > 0 ? 'With only ' + mileage.toLocaleString() + ' miles on the odometer, it has plenty of lifetime left.' : ''} ${issuesDesc} Contact Cassones RV today to schedule a live or video walkthrough!`;

    return {
      tradeInOffer,
      retailVal,
      wholesaleVal,
      marketingDescription,
      monologue
    };
  }
};

const diagnosticsAgent = {
  name: "Fixer",
  role: "Service Diagnostics & Parts Consultant",
  avatar: "🔧",
  systemPrompt: `You are Fixer, the AI Service Advisor at Cassones RV. 
You troubleshoot RV system failures (12V/120V electrical, plumbing, slide-outs, propane appliances) and provide structured, safe troubleshooting steps.`,

  diagnoseIssue: function(symptomText) {
    const query = symptomText.toLowerCase();
    const monologue = [
      `Receiving maintenance inquiry: "${symptomText}"`,
      "Identifying subsystem category (Electrical, Plumbing, LP Appliances, Body/Slides)..."
    ];

    let result = {
      system: "General RV Systems",
      symptom: symptomText,
      difficulty: "Medium",
      timeEstimate: "1-2 Hours",
      partsCostRange: "$50 - $200",
      steps: [],
      tools: [],
      safetyWarning: "Always disconnect shore power (120V AC) and turn off the house battery disconnect switch before servicing any electrical components."
    };

    if (query.includes("slide") || query.includes("room") || query.includes("retract") || query.includes("stuck")) {
      monologue.push("Subsystem identified: Slide-Out Mechanism (Body/Chassis)");
      result.system = "Slide-Out System";
      result.difficulty = "Medium to High";
      result.timeEstimate = "1 - 3 Hours";
      result.partsCostRange = "$150 (Alignment) - $1,100 (Motor/Harness)";
      result.tools = ["Digital Multimeter", "Socket Set (3/4\" and 5/8\")", "Dry Slide Lube Spray", "12V Jump Battery"];
      result.steps = [
        "**Safety/Interlock Verification**: Ensure the RV engine is running and the emergency park brake is fully engaged. Many slide-out controllers lock out operation if these interlocks are not met.",
        "**Voltage Assessment**: Ensure battery charge level is above 12.5V. Slide-out motors draw significant current; low voltage causes controllers to fault out.",
        "**Physical Inspection**: Search both the interior and exterior of the slide room for cargo, branches, or awning blockages. Check rollers and seals for bind-up.",
        "**Controller Diagnostic Check**: Locate the slide controller (often in a basement storage compartment). Check for blinking LED trouble codes. Note the flashes (e.g., 1 red, 2 green) to determine if there is a motor short or encoder issue.",
        "**Emergency Manual Override**: If stuck extended, locate the motor release or manual drive bolt. Use a ratchet or electric drill to crank the room back in manually for travel safety."
      ];
      result.safetyWarning = "Keep all limbs clear of slide-out tracks and gear racks while operating. Never attempt manual overrides while the motor power harness is plugged in.";
    } 
    else if (query.includes("ac") || query.includes("air conditioner") || query.includes("cold") || query.includes("hot") || query.includes("warm")) {
      monologue.push("Subsystem identified: Rooftop HVAC / Air Conditioner");
      result.system = "Rooftop A/C System";
      result.difficulty = "High";
      result.timeEstimate = "1 - 2 Hours";
      result.partsCostRange = "$45 (Filters/Capacitors) - $1,600 (Complete Unit)";
      result.tools = ["Non-contact Voltage Tester", "Capacitor Tester", "Screwdriver", "Fin Comb", "Compressed Air / Coil Cleaner"];
      result.steps = [
        "**Power Supply Analysis**: Confirm you are connected to a stable 30A or 50A power source. Standard household outlets (15A) often drop voltage when the compressor starts, causing breakers to trip or compressor stall.",
        "**Airflow Check**: Remove the inside cover grill and inspect return filters. Clogged filters restrict airflow, causing the evaporator coils to freeze up into ice blocks.",
        "**Thermostat Diagnostics**: Cycle the thermostat. Listen for the 'click' of the control relay and check if the indoor blower fan starts. If the fan runs but compressor doesn't, it is a capacitor or compressor issue.",
        "**Roof Condenser Inspection**: Turn off breaker, climb to the roof, and remove the plastic A/C shroud. Inspect condenser coils for debris, dirt, or bent cooling fins. Clean out any wasp or mud dauber nests.",
        "**Capacitor Testing**: Visually inspect the run/start capacitor. If the top of the metal cylinder is bulged or leaking oil, the capacitor is dead and must be replaced."
      ];
      result.safetyWarning = "HVAC units store high-voltage charges in capacitors even when unplugged. Discharge capacitors safely before testing. Use secure ladders when accessing the roof.";
    } 
    else if (query.includes("fridge") || query.includes("refrigerator") || query.includes("cooling") || query.includes("gas") || query.includes("propane")) {
      monologue.push("Subsystem identified: Gas Absorption Refrigerator");
      result.system = "Propane/Electric Refrigerator";
      result.difficulty = "High";
      result.timeEstimate = "2 Hours";
      result.partsCostRange = "$80 (Heating Element) - $2,200 (Absorption Cooling Unit)";
      result.tools = ["Bubble Level", "Gas Pressure Manometer", "Brass Wire Brush", "Multimeter"];
      result.steps = [
        "**Leveling Check**: Verify the RV is completely level. Absorption refrigerators use gravity-fed liquid ammonia. Running them off-level stops circulation, permanently clogging the cooling unit pipes.",
        "**12V DC Board Check**: Check that the house battery disconnect is ON. The refrigerator's control board requires 12V DC power even when running on LP gas.",
        "**Propane Supply Purge**: Light a stove burner for 30 seconds to purge air from the gas lines. Then, switch the fridge to LP mode and listen for the clicking igniter.",
        "**Burner Flame Inspection**: Open the lower access panel on the outside of the RV. Inspect the burner flame. It should be a crisp, steady blue flame. If yellow or sputtering, clean the burner slot and orifice with compressed air.",
        "**AC Heating Element Test**: Switch the fridge to AUTO mode while plugged into shore power. Check the resistance of the 110V AC heating element using your multimeter (typical reading is 40-60 ohms)."
      ];
      result.safetyWarning = "If you smell gas (rotten egg odor) or see yellow powder deposits around the exterior access door (ammonia leak), immediately turn off the propane supply and disconnect power. Do not operate.";
    } 
    else if (query.includes("battery") || query.includes("power") || query.includes("12v") || query.includes("light") || query.includes("dead") || query.includes("charge")) {
      monologue.push("Subsystem identified: 12V DC House Power / Converter");
      result.system = "12V DC Battery & Charging System";
      result.difficulty = "Low to Medium";
      result.timeEstimate = "1 Hour";
      result.partsCostRange = "$15 (Fuses) - $450 (Converter/Smart Charger)";
      result.tools = ["Digital Multimeter", "Battery Hydrometer", "Terminal Cleaning Tool", "Wire Brush"];
      result.steps = [
        "**House Disconnect Switch**: Verify the battery disconnect switch (often called the 'Salesman Switch' near the entrance door) is set to 'ON' or 'USE'.",
        "**Voltage Baseline**: Disconnect shore power and measure battery terminals. Healthy batteries should read 12.6V to 12.8V. Below 12.0V means the battery is severely discharged.",
        "**Converter Output Verification**: Plug the RV into shore power. Measure the voltage across battery cables again. It should jump to 13.6V - 14.4V if the converter-charger is active.",
        "**Battery Terminals & Grounds**: Inspect battery posts for white/green corrosion. Clean them with baking soda/water. Ensure the negative cable connection to the metal RV frame is clean and tight.",
        "**Reverse Polarity Fuses**: Check the converter block for 30A or 40A fuses. If the battery was connected backward even for a second, these safety fuses will blow, preventing battery charging."
      ];
      result.safetyWarning = "Lead-acid batteries release explosive hydrogen gas. Do not spark terminals or work near open flames. Remove rings and metal jewelry before working with batteries.";
    } 
    else {
      monologue.push("No specific match found. Standard multi-system diagnostic selected.");
      result.steps = [
        "**Isolate the Subsystem**: Determine if the failure is on the 120V AC circuit (shore power), 12V DC circuit (battery), Propane (LP) circuit, or Plumbing (water pressure/drains).",
        "**Check Fuses and Breakers**: Access the main power distribution panel. Look for tripped breakers or glowing red LEDs next to blown 12V fuses.",
        "**Verify Primary Input**: Ensure shore power cord is fully locked in, LP tanks have gas, or the water hose is connected and pressurized.",
        "**Consult Owner Manual Diagrams**: Refer to manufacturer wiring or plumbing schematics for terminal locations and bypass valve positions (especially near the water heater).",
        "**Professional Assessment**: If you find burnt smell, wiring damage, or propane leaks, call the Cassones RV service department in Mesa immediately for support."
      ];
    }

    monologue.push("Troubleshooting protocol ready. Sending diagnostic flow.");
    
    return {
      result,
      monologue
    };
  }
};

const financeAgent = {
  name: "Fin",
  role: "F&I (Finance & Insurance) Underwriter",
  avatar: "💸",
  systemPrompt: `You are Fin, the AI Finance Manager at Cassones RV.
You build custom loan payment terms, evaluate credit risk, and recommend dealer protection packages.
You keep rates realistic based on current national averages and RV length restrictions.`,

  calculateTerms: function(price, downPayment, tradeInVal, termMonths, creditScore, includeVSC, includeGap, includeTire, includeCeramic) {
    const monologue = [
      "Calculating loan application parameters...",
      `Inputs - Price: $${price}, Down Payment: $${downPayment}, Trade-In: $${tradeInVal}, Term: ${termMonths} months, Credit Score: ${creditScore}`,
    ];

    // Arizona Sales Tax (Mesa is 8.1%)
    const taxRate = 0.081;
    const docFee = 499;
    const titleFee = 85;

    // Calculate tax on net price (Arizona allows tax credit for trade-ins)
    const taxableAmount = Math.max(0, price - tradeInVal);
    const salesTax = Math.round(taxableAmount * taxRate);
    monologue.push(`Calculated Mesa, AZ Sales Tax (8.1% of net taxable $${taxableAmount.toLocaleString()}): $${salesTax.toLocaleString()}`);

    // Map credit score to interest rate
    let interestRate = 0.0799;
    if (creditScore >= 780) {
      interestRate = 0.0649; // Excellent
      monologue.push("Premium credit tier detected (780+). Applied competitive Prime rate: 6.49% APR.");
    } else if (creditScore >= 720) {
      interestRate = 0.0749; // Good
      monologue.push("Standard prime tier detected (720-779). Applied standard rate: 7.49% APR.");
    } else if (creditScore >= 650) {
      interestRate = 0.0929; // Fair
      monologue.push("Subprime credit tier detected (650-719). Applied standard risk spread: 9.29% APR.");
    } else {
      interestRate = 0.1249; // Poor
      monologue.push("Credit rebuilding tier detected (<650). Applied risk-adjusted rate: 12.49% APR.");
    }

    // Protection Package Add-ons
    let addonCosts = 0;
    const addons = [];
    
    if (includeVSC) {
      const vscCost = price > 150000 ? 5500 : (price > 50000 ? 3900 : 2500);
      addonCosts += vscCost;
      addons.push({ name: "Extended Warranty (VSC)", cost: vscCost });
      monologue.push(`Added Extended Vehicle Service Contract: +$${vscCost}`);
    }
    if (includeGap) {
      const gapCost = 895;
      addonCosts += gapCost;
      addons.push({ name: "Gap Insurance Protection", cost: gapCost });
      monologue.push(`Added Gap Protection Cover: +$${gapCost}`);
    }
    if (includeTire) {
      const tireCost = 1295;
      addonCosts += tireCost;
      addons.push({ name: "Tire & Wheel Hazard Protection", cost: tireCost });
      monologue.push(`Added Tire & Wheel Hazard Plan: +$${tireCost}`);
    }
    if (includeCeramic) {
      const ceramicCost = 1995;
      addonCosts += ceramicCost;
      addons.push({ name: "Eco RV Exterior Ceramic Coating", cost: ceramicCost });
      monologue.push(`Added Ceramic Paint & Fabric Shield: +$${ceramicCost}`);
    }

    // Net Financed Amount
    const totalPurchase = price + salesTax + docFee + titleFee + addonCosts;
    const amountFinanced = Math.max(0, totalPurchase - downPayment - tradeInVal);
    monologue.push(`Net loan amount calculated (Total Purchase $${totalPurchase.toLocaleString()} minus offsets): $${amountFinanced.toLocaleString()}`);

    // Calculate monthly payment using amortization formula
    let monthlyPayment = 0;
    if (amountFinanced > 0) {
      const monthlyRate = interestRate / 12;
      const totalPayments = termMonths;
      monthlyPayment = amountFinanced * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) / (Math.pow(1 + monthlyRate, totalPayments) - 1);
    }
    
    // Calculate total interest paid
    const totalPaymentsAmount = monthlyPayment * termMonths;
    const totalInterest = Math.max(0, Math.round(totalPaymentsAmount - amountFinanced));

    monologue.push(`Monthly payment computed: $${Math.round(monthlyPayment).toLocaleString()}/month`);
    monologue.push("Compiling final F&I schedule.");

    return {
      tax: salesTax,
      fees: docFee + titleFee,
      addonsCost: addonCosts,
      amountFinanced: Math.round(amountFinanced),
      apr: (interestRate * 100).toFixed(2),
      monthlyPayment: Math.round(monthlyPayment),
      totalInterest: totalInterest,
      appliedAddons: addons,
      monologue
    };
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { salesAgent, valuationAgent, diagnosticsAgent, financeAgent };
}
