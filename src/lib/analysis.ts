/**
 * Portfolio analysis engine.
 *
 * Computes concentration risk, sector overlap, diversification score,
 * and flags that feed into the AI roast. The analysis is real —
 * the delivery is just entertaining.
 */

export interface Holding {
  ticker: string;
  allocation: number; // percentage, 0-100
}

export interface PortfolioAnalysis {
  holdings: Holding[];
  totalAllocation: number;
  topHolding: Holding | null;
  concentrationScore: number; // HHI, 0-10000
  sectorOverlap: string[];
  flags: string[];
  diversificationGrade: string;
}

// Sector mapping for common stocks
const SECTOR_MAP: Record<string, string> = {
  AAPL: "Tech", MSFT: "Tech", GOOG: "Tech", GOOGL: "Tech", META: "Tech",
  NVDA: "Tech", AMD: "Tech", INTC: "Tech", CRM: "Tech", ORCL: "Tech",
  ADBE: "Tech", AVGO: "Tech", CSCO: "Tech", QCOM: "Tech", AMAT: "Tech",
  AMZN: "Consumer", TSLA: "Consumer", HD: "Consumer", NKE: "Consumer",
  MCD: "Consumer", SBUX: "Consumer", TGT: "Consumer", LOW: "Consumer",
  JPM: "Finance", BAC: "Finance", GS: "Finance", MS: "Finance",
  V: "Finance", MA: "Finance", BRK: "Finance", "BRK.B": "Finance",
  WFC: "Finance", C: "Finance", AXP: "Finance", SCHW: "Finance",
  JNJ: "Healthcare", UNH: "Healthcare", PFE: "Healthcare", MRK: "Healthcare",
  LLY: "Healthcare", ABBV: "Healthcare", TMO: "Healthcare", ABT: "Healthcare",
  XOM: "Energy", CVX: "Energy", COP: "Energy", SLB: "Energy",
  WMT: "Staples", PG: "Staples", KO: "Staples", PEP: "Staples",
  COST: "Staples", PM: "Staples", MO: "Staples", CL: "Staples",
  SPY: "Index", QQQ: "Index", IWM: "Index", DIA: "Index",
  VOO: "Index", VTI: "Index", IVV: "Index", VT: "Index",
  VNQ: "REIT", O: "REIT", AMT: "REIT", PLD: "REIT",
  GLD: "Commodity", SLV: "Commodity", USO: "Commodity",
  TLT: "Bonds", BND: "Bonds", AGG: "Bonds", LQD: "Bonds",
  NFLX: "Communication", DIS: "Communication", T: "Communication",
  COIN: "Crypto-Adjacent", MSTR: "Crypto-Adjacent",
  GME: "Meme", AMC: "Meme", BBBY: "Meme",
  PLTR: "Speculative", SOFI: "Speculative", RIVN: "Speculative",
  ARKK: "Speculative ETF", TQQQ: "Leveraged", SQQQ: "Leveraged",
  SPXL: "Leveraged", UPRO: "Leveraged",
};

export function analyzePortfolio(holdings: Holding[]): PortfolioAnalysis {
  const totalAllocation = holdings.reduce((s, h) => s + h.allocation, 0);
  const sorted = [...holdings].sort((a, b) => b.allocation - a.allocation);
  const topHolding = sorted[0] || null;

  // HHI concentration index
  const hhi = holdings.reduce((s, h) => s + (h.allocation / totalAllocation * 100) ** 2, 0);

  // Sector analysis
  const sectorCounts = new Map<string, number>();
  for (const h of holdings) {
    const sector = SECTOR_MAP[h.ticker.toUpperCase()] || "Unknown";
    sectorCounts.set(sector, (sectorCounts.get(sector) || 0) + h.allocation);
  }

  const sectorOverlap: string[] = [];
  for (const [sector, pct] of sectorCounts) {
    if (pct > 40) sectorOverlap.push(`${sector} (${pct.toFixed(0)}%)`);
  }

  // Generate flags
  const flags: string[] = [];

  if (topHolding && topHolding.allocation > 50) {
    flags.push(`YOLO: ${topHolding.ticker} is ${topHolding.allocation}% of your portfolio`);
  } else if (topHolding && topHolding.allocation > 30) {
    flags.push(`Heavy concentration in ${topHolding.ticker} (${topHolding.allocation}%)`);
  }

  if (holdings.length === 1) {
    flags.push("One stock? That's not a portfolio, that's a prayer");
  } else if (holdings.length > 20) {
    flags.push(`${holdings.length} holdings — you're a closet index fund charging yourself fees`);
  }

  if (hhi > 5000) {
    flags.push("Extremely concentrated — one bad earnings and you're done");
  }

  const hasMeme = holdings.some(h => SECTOR_MAP[h.ticker.toUpperCase()] === "Meme");
  if (hasMeme) flags.push("Meme stocks detected — this is a Wendy's");

  const hasLeveraged = holdings.some(h => SECTOR_MAP[h.ticker.toUpperCase()] === "Leveraged");
  if (hasLeveraged) flags.push("Leveraged ETFs — you know these decay daily, right?");

  const hasCrypto = holdings.some(h => SECTOR_MAP[h.ticker.toUpperCase()] === "Crypto-Adjacent");
  if (hasCrypto) flags.push("Crypto exposure via equities — when you want volatility but with extra steps");

  const allTech = holdings.every(h => SECTOR_MAP[h.ticker.toUpperCase()] === "Tech");
  if (allTech && holdings.length > 2) flags.push("All tech — you're not diversified, you're just long NASDAQ");

  const allIndex = holdings.every(h => ["Index", "Bonds"].includes(SECTOR_MAP[h.ticker.toUpperCase()] || ""));
  if (allIndex) flags.push("All index funds — boring but we can't roast wisdom");

  if (totalAllocation > 100) {
    flags.push(`Allocations sum to ${totalAllocation}% — are you using margin or just bad at math?`);
  } else if (totalAllocation < 90) {
    flags.push(`Only ${totalAllocation}% allocated — the other ${(100 - totalAllocation).toFixed(0)}% is hiding under your mattress?`);
  }

  // Diversification grade
  let grade: string;
  if (hhi < 1500 && sectorOverlap.length === 0) grade = "A";
  else if (hhi < 2500) grade = "B";
  else if (hhi < 4000) grade = "C";
  else if (hhi < 6000) grade = "D";
  else grade = "F";

  return {
    holdings: sorted,
    totalAllocation,
    topHolding,
    concentrationScore: Math.round(hhi),
    sectorOverlap,
    flags,
    diversificationGrade: grade,
  };
}
