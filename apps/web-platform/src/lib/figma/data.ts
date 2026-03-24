// Mock data for the investment platform

export interface Company {
  id: string;
  name: string;
  cin?: string;
  sector: string;
  subSector?: string;
  revenue: number; // in Crores
  pat: number; // in Crores
  growth: number; // percentage
  valuation: number; // in Crores
  cmp: number; // Current Market Price
  lastTradedPrice: number;
  ltp?: number; // Latest Traded Price from backend
  availableForTrade: boolean;
  logo?: string;
  description?: string;
  founded?: number;
  employees?: number;
  ipoStatus?: "DRHP Filed" | "DRHP Approved" | "RHP Filed" | "No DRHP";
  promoterHolding?: number;
  equityCapital?: number;
  faceValue?: number;
  stage?: string;
  financials?: any;
  scores?: any;
  highlights?: string;
  auditorName?: string;
  marketPeers?: any;
  boardStructure?: string;
  managementTeam?: string;
  ipoDetails?: any;
  city?: string;
  state?: string;
  foundedYear?: string | number;
  paidUpCapital?: number;
  website?: string;
  directors?: any[];
  totalShares?: number;
  chartData?: {
    priceHistory: any[];
    ocfPatHistory: any[];
    valuationMetrics: any;
  };
  revenueGrowth?: number | string;
  ebitdaMargin?: number | string;
  netMargin?: number | string;
  roe?: number | string;
}

export const companies: Company[] = [
  {
    id: "1",
    name: "PharmaTech Solutions",
    cin: "U24233MH2015PTC123456",
    sector: "Healthcare & Pharma",
    subSector: "Pharmaceuticals",
    revenue: 245.5,
    pat: 42.3,
    growth: 28.5,
    valuation: 850,
    cmp: 1250,
    lastTradedPrice: 1250,
    availableForTrade: true,
    description: "Pharmaceutical research and development company",
    founded: 2015,
    employees: 450,
    ipoStatus: "DRHP Filed",
    promoterHolding: 67.5
  },
  {
    id: "2",
    name: "GreenEnergy Innovations",
    cin: "U40100KA2017PTC234567",
    sector: "Renewable Energy",
    subSector: "Solar Energy",
    revenue: 189.2,
    pat: 31.8,
    growth: 42.1,
    valuation: 720,
    cmp: 980,
    lastTradedPrice: 980,
    availableForTrade: true,
    description: "Solar and wind energy solutions provider",
    founded: 2017,
    employees: 320,
    ipoStatus: "No DRHP",
    promoterHolding: 72.3
  },
  {
    id: "3",
    name: "FinTech Dynamics",
    cin: "U65999DL2016PTC345678",
    sector: "Financial Services",
    subSector: "FinTech",
    revenue: 567.8,
    pat: 89.4,
    growth: 55.3,
    valuation: 1850,
    cmp: 2150,
    lastTradedPrice: 2150,
    availableForTrade: true,
    description: "Digital banking and payment solutions",
    founded: 2016,
    employees: 780,
    ipoStatus: "DRHP Approved",
    promoterHolding: 58.9
  },
  {
    id: "4",
    name: "EdTech Ventures",
    cin: "U80902KA2018PTC456789",
    sector: "Education",
    subSector: "EdTech",
    revenue: 134.6,
    pat: 18.7,
    growth: 38.9,
    valuation: 550,
    cmp: 750,
    lastTradedPrice: 750,
    availableForTrade: false,
    description: "Online learning platform for K-12 and higher education",
    founded: 2018,
    employees: 280,
    ipoStatus: "No DRHP",
    promoterHolding: 96.2
  },
  {
    id: "5",
    name: "LogiChain Systems",
    cin: "U63040MH2014PTC567890",
    sector: "Logistics & Supply Chain",
    subSector: "Logistics Tech",
    revenue: 423.9,
    pat: 56.2,
    growth: 31.7,
    valuation: 1200,
    cmp: 1650,
    lastTradedPrice: 1650,
    availableForTrade: true,
    description: "AI-powered logistics and warehouse management",
    founded: 2014,
    employees: 620,
    ipoStatus: "RHP Filed",
    promoterHolding: 61.4
  },
  {
    id: "6",
    name: "AgriTech Innovations",
    cin: "U01100MH2019PTC678901",
    sector: "Agriculture",
    subSector: "AgriTech",
    revenue: 98.5,
    pat: 12.4,
    growth: 45.2,
    valuation: 380,
    cmp: 520,
    lastTradedPrice: 520,
    availableForTrade: true,
    description: "Smart farming solutions and crop analytics",
    founded: 2019,
    employees: 150,
    ipoStatus: "No DRHP",
    promoterHolding: 89.7
  },
  {
    id: "7",
    name: "CloudNet Solutions",
    cin: "U72200KA2013PTC789012",
    sector: "IT & Software",
    subSector: "Cloud Services",
    revenue: 678.3,
    pat: 124.5,
    growth: 62.8,
    valuation: 2400,
    cmp: 3200,
    lastTradedPrice: 3200,
    availableForTrade: true,
    description: "Enterprise cloud infrastructure and services",
    founded: 2013,
    employees: 950,
    ipoStatus: "DRHP Filed",
    promoterHolding: 54.2
  },
  {
    id: "8",
    name: "BioGen Research",
    cin: "U24231DL2016PTC890123",
    sector: "Healthcare & Pharma",
    subSector: "Biotechnology",
    revenue: 156.7,
    pat: 23.9,
    growth: 35.4,
    valuation: 620,
    cmp: 850,
    lastTradedPrice: 850,
    availableForTrade: false,
    description: "Biotechnology research and diagnostics",
    founded: 2016,
    employees: 340,
    ipoStatus: "No DRHP",
    promoterHolding: 78.6
  },
  {
    id: "9",
    name: "AutoDrive Tech",
    cin: "U34300MH2015PTC901234",
    sector: "Automotive",
    subSector: "Auto Components",
    revenue: 312.4,
    pat: 45.6,
    growth: 28.3,
    valuation: 980,
    cmp: 1350,
    lastTradedPrice: 1350,
    availableForTrade: true,
    description: "Autonomous vehicle technology and sensors",
    founded: 2015,
    employees: 480,
    ipoStatus: "No DRHP",
    promoterHolding: 68.3
  },
  {
    id: "10",
    name: "RetailX Commerce",
    cin: "U51909KA2017PTC012345",
    sector: "E-commerce",
    subSector: "B2B Commerce",
    revenue: 789.6,
    pat: 98.7,
    growth: 48.9,
    valuation: 2100,
    cmp: 2850,
    lastTradedPrice: 2850,
    availableForTrade: true,
    description: "B2B e-commerce marketplace",
    founded: 2017,
    employees: 670,
    ipoStatus: "DRHP Approved",
    promoterHolding: 52.1
  }
];

export interface Bucket {
  id: string;
  title: string;
  description: string;
  count: number;
  category: string;
  filter?: (company: Company) => boolean;
}

export const buckets: Bucket[] = [
  // Functional Screeners
  {
    id: "profitable",
    title: "Profitable Companies",
    description: "Companies generating profits in absolute terms.",
    count: 487,
    category: "functional",
    filter: (c) => c.pat > 0
  },
  {
    id: "high-growth",
    title: "High Growth Companies",
    description: "Companies with strong revenue growth in percentage terms.",
    count: 234,
    category: "functional",
    filter: (c) => c.growth > 40
  },
  {
    id: "profitable-growth",
    title: "Profitable & Growing",
    description: "Companies showing both top-line and bottom-line growth.",
    count: 143,
    category: "functional",
    filter: (c) => c.pat > 20 && c.growth > 30
  },
  {
    id: "high-revenue",
    title: "Revenue Leaders",
    description: "Companies with high absolute revenue levels.",
    count: 108,
    category: "functional",
    filter: (c) => c.revenue > 500
  },
  {
    id: "cash-generating",
    title: "Cash Generating Businesses",
    description: "Companies with positive operating cash flows.",
    count: 324,
    category: "functional"
  },

  // Valuation-based Screeners
  {
    id: "market-cap-wise",
    title: "Market Cap Wise Companies",
    description: "Companies shortlisted based on available market capitalisation data.",
    count: 456,
    category: "valuation"
  },
  {
    id: "below-industry-pe",
    title: "Trading Below Industry PE",
    description: "Companies valued below the industry average PE multiple.",
    count: 167,
    category: "valuation"
  },
  {
    id: "low-pe",
    title: "Low PE Companies",
    description: "Companies trading at lower earnings multiples.",
    count: 189,
    category: "valuation"
  },
  {
    id: "low-mcap-revenue",
    title: "Low MCAP / Revenue Companies",
    description: "Companies with relatively low market cap compared to revenues.",
    count: 142,
    category: "valuation"
  },

  // Regulatory & Corporate Actions
  {
    id: "drhp-filed",
    title: "DRHP Filed Companies",
    description: "Companies that have filed a Draft Red Herring Prospectus.",
    count: 34,
    category: "regulatory",
    filter: (c) => c.ipoStatus === "DRHP Filed"
  },
  {
    id: "rhp-filed",
    title: "RHP Filed Companies",
    description: "Companies that have filed the Red Herring Prospectus.",
    count: 12,
    category: "regulatory",
    filter: (c) => c.ipoStatus === "RHP Filed"
  },
  {
    id: "drhp-approved",
    title: "DRHP Approved Companies",
    description: "Companies with DRHP approved by the regulator.",
    count: 23,
    category: "regulatory",
    filter: (c) => c.ipoStatus === "DRHP Approved"
  },
  {
    id: "recent-capital",
    title: "Recent Capital Raises",
    description: "Companies that have raised capital in recent funding rounds.",
    count: 78,
    category: "regulatory"
  },

  // Ownership-based Screeners
  {
    id: "high-promoter",
    title: "Promoter Holding > 95%",
    description: "Companies with very high promoter ownership.",
    count: 56,
    category: "ownership",
    filter: (c) => (c.promoterHolding || 0) > 95
  },
  {
    id: "pe-vc-backed",
    title: "PE / VC / Institution Held",
    description: "Companies backed by private equity, venture capital, or institutions.",
    count: 234,
    category: "ownership"
  },

  // Sectoral Screeners
  {
    id: "healthcare",
    title: "Healthcare & Pharma",
    description: "Companies in the healthcare and pharmaceutical sector.",
    count: 89,
    category: "sectoral",
    filter: (c) => c.sector === "Healthcare & Pharma"
  },
  {
    id: "fintech",
    title: "FinTech Leaders",
    description: "Companies in the financial services and technology sector.",
    count: 67,
    category: "sectoral",
    filter: (c) => c.sector === "Financial Services"
  },
  {
    id: "tech-leaders",
    title: "IT & Software",
    description: "Companies in the IT and software sector.",
    count: 178,
    category: "sectoral",
    filter: (c) => c.sector === "IT & Software"
  },
  {
    id: "energy",
    title: "Renewable Energy",
    description: "Companies in the renewable energy sector.",
    count: 56,
    category: "sectoral",
    filter: (c) => c.sector === "Renewable Energy"
  },
  {
    id: "ecommerce",
    title: "E-commerce",
    description: "Companies in the e-commerce sector.",
    count: 92,
    category: "sectoral",
    filter: (c) => c.sector === "E-commerce"
  }
];

export const categories = [
  { id: "all", label: "All" },
  { id: "functional", label: "Functional Screeners" },
  { id: "valuation", label: "Valuation-based Screeners" },
  { id: "regulatory", label: "Regulatory & Corporate Actions" },
  { id: "ownership", label: "Ownership-based Screeners" },
  { id: "sectoral", label: "Sectoral Screeners" }
];
