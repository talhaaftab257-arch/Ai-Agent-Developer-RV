const RV_INVENTORY = [
  {
    id: "rv-001",
    year: 2024,
    make: "Tiffin Motorhomes",
    model: "Allegro Bus 45 OPP",
    type: "Class A",
    price: 489900,
    condition: "New",
    status: "Available",
    specs: {
      length: '45\' 0"',
      slides: 4,
      sleeps: 6,
      fuelType: "Diesel",
      engine: "Cummins L9 450HP"
    },
    features: [
      "Lithium Battery Upgrade",
      "Hydronic Heating System",
      "Power Slide-Out Cargo Tray",
      "Mobile Eye Collision Avoidance",
      "Residential Refrigerator",
      "Stacked Washer & Dryer"
    ],
    description: "Experience the pinnacle of luxury travel in this brand new 2024 Tiffin Allegro Bus. Featuring a spacious 45-foot bath-and-a-half floor plan, heated tile floors, and state-of-the-art power slide-out cargo trays. Built on a PowerGlide chassis for a whisper-quiet ride."
  },
  {
    id: "rv-002",
    year: 2022,
    make: "Winnebago",
    model: "Revel 44E",
    type: "Class B",
    price: 154900,
    condition: "Used",
    status: "Available",
    specs: {
      length: '19\' 7"',
      slides: 0,
      sleeps: 2,
      fuelType: "Diesel",
      engine: "Mercedes-Benz 3.0L V6 Turbo"
    },
    features: [
      "4WD System",
      "Method Race Wheels",
      "Lithium Battery Power System",
      "Hydronic Heating System",
      "Power Lift Bed with Under-Bed Storage",
      "Solar Charging Panels"
    ],
    description: "Designed for active outdoor enthusiasts, this 2022 Winnebago Revel is built on the proven Mercedes-Benz Sprinter chassis. Featuring a robust 4WD system, off-road wheels, and high-capacity solar capabilities, this unit is ready to take you deep off the grid."
  },
  {
    id: "rv-003",
    year: 2023,
    make: "Grand Design",
    model: "Solitude 390RK",
    type: "Fifth Wheel",
    price: 109995,
    condition: "New",
    status: "Available",
    specs: {
      length: '41\' 5"',
      slides: 5,
      sleeps: 6,
      fuelType: "N/A"
    },
    features: [
      "Rear Kitchen Layout",
      "Dual Pull-Out Trays",
      "Stealth A/C System (Dual 15k BTU)",
      "Hydraulic Auto-Leveling",
      "Solid Surface Countertops",
      "12V Tank Heaters"
    ],
    description: "The Grand Design Solitude 390RK is a premium rear-kitchen fifth wheel built for extended stay or full-time living. This unit boasts a unique under-kitchen storage slide out tray, five slide-outs for maximum living area, and residential grade appliances."
  },
  {
    id: "rv-004",
    year: 2021,
    make: "Jayco",
    model: "Jay Flight 28BHS",
    type: "Travel Trailer",
    price: 29900,
    condition: "Used",
    status: "Available",
    specs: {
      length: '33\' 2"',
      slides: 1,
      sleeps: 10,
      fuelType: "N/A"
    },
    features: [
      "Double-Over-Double Bunks",
      "Outdoor Kitchen",
      "Power Tongue Jack",
      "Fully Enclosed Underbelly",
      "U-Shaped Dinette"
    ],
    description: "Perfect for family adventures, this well-maintained 2021 Jayco Jay Flight 28BHS sleeps up to 10. The bunkhouse configuration is highly desirable, and the exterior camp kitchen makes tailgating and cookouts a breeze."
  },
  {
    id: "rv-005",
    year: 2023,
    make: "Thor Motor Coach",
    model: "Four Winds 28A",
    type: "Class C",
    price: 89950,
    condition: "New",
    status: "Available",
    specs: {
      length: '29\' 12"',
      slides: 0,
      sleeps: 8,
      fuelType: "Gasoline",
      engine: "Ford 7.3L V8"
    },
    features: [
      "Chevrolet or Ford Chassis Options",
      "Power Patio Awning with Integrated LED",
      "4000W Onan Generator",
      "8,000-lb Trailer Hitch",
      "Mega-Storage Compartment"
    ],
    description: "Explore the open road in this classic 2023 Thor Four Winds 28A Class C motorhome. Built with reliability in mind, it features a spacious cab-over bunk, a rear private queen bed, and a large exterior storage bay for all your gear."
  },
  {
    id: "rv-006",
    year: 2024,
    make: "Airstream",
    model: "Classic 30RB",
    type: "Travel Trailer",
    price: 188400,
    condition: "New",
    status: "Pending",
    specs: {
      length: '31\' 3"',
      slides: 0,
      sleeps: 5,
      fuelType: "N/A"
    },
    features: [
      "Smart Control Technology",
      "Alde Hydronic Heating System",
      "Power Dinette & Power Bed",
      "Ultraleather Seating",
      "Panoramic Front & Rear Windows"
    ],
    description: "The Airstream Classic is built for travelers looking to enjoy longer trips in maximum comfort. Featuring premium materials, dedicated residential kitchen appliances, and state-of-the-art climate and power controls."
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { RV_INVENTORY };
}
