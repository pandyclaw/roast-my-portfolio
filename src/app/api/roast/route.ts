import { NextRequest, NextResponse } from "next/server";
import { analyzePortfolio, type Holding } from "@/lib/analysis";

export async function POST(request: NextRequest) {
  try {
    const { holdings } = (await request.json()) as { holdings: Holding[] };

    if (!holdings || holdings.length === 0) {
      return NextResponse.json({ error: "No holdings provided" }, { status: 400 });
    }

    const analysis = analyzePortfolio(holdings);
    const roast = generateRoast(holdings, analysis);

    return NextResponse.json({
      roast,
      analysis: {
        concentrationScore: analysis.concentrationScore,
        diversificationGrade: analysis.diversificationGrade,
        flags: analysis.flags,
        sectorOverlap: analysis.sectorOverlap,
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Roast failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// Smart roast generator — pattern-matched, no API key required
// ---------------------------------------------------------------------------

function generateRoast(
  holdings: Holding[],
  analysis: ReturnType<typeof analyzePortfolio>
): string {
  const tickers = holdings.map((h) => h.ticker.toUpperCase());
  const top = analysis.topHolding;
  const parts: string[] = [];

  // Opener based on overall portfolio character
  parts.push(pickOpener(holdings, analysis));

  // Specific holding roasts
  for (const h of holdings.slice(0, 3)) {
    const line = roastHolding(h, analysis);
    if (line) parts.push(line);
  }

  // Pattern-based roasts
  parts.push(...roastPatterns(holdings, analysis));

  // Constructive feedback
  parts.push(constructiveFeedback(holdings, analysis));

  // Closer
  parts.push(pickCloser(analysis));

  return parts.filter(Boolean).join("\n\n");
}

const SECTOR_MAP: Record<string, string> = {
  AAPL: "Tech", MSFT: "Tech", GOOG: "Tech", GOOGL: "Tech", META: "Tech",
  NVDA: "Tech", AMD: "Tech", INTC: "Tech", CRM: "Tech", ORCL: "Tech",
  AMZN: "Consumer", TSLA: "Consumer", HD: "Consumer", NKE: "Consumer",
  JPM: "Finance", BAC: "Finance", GS: "Finance", V: "Finance", MA: "Finance",
  JNJ: "Healthcare", UNH: "Healthcare", PFE: "Healthcare", LLY: "Healthcare",
  XOM: "Energy", CVX: "Energy", WMT: "Staples", PG: "Staples", KO: "Staples",
  SPY: "Index", QQQ: "Index", VOO: "Index", VTI: "Index", IWM: "Index",
  GME: "Meme", AMC: "Meme", BBBY: "Meme",
  COIN: "Crypto", MSTR: "Crypto",
  TQQQ: "Leveraged", SQQQ: "Leveraged", SPXL: "Leveraged", UPRO: "Leveraged",
  ARKK: "Speculative", PLTR: "Speculative", SOFI: "Speculative", RIVN: "Speculative",
  TLT: "Bonds", BND: "Bonds", AGG: "Bonds",
  GLD: "Commodity", SLV: "Commodity",
};

function pickOpener(holdings: Holding[], analysis: ReturnType<typeof analyzePortfolio>): string {
  const grade = analysis.diversificationGrade;
  const count = holdings.length;
  const tickers = holdings.map((h) => h.ticker.toUpperCase());

  if (count === 1) return `One stock. That's not a portfolio, that's a marriage — and from the looks of ${tickers[0]}, you didn't get a prenup.`;
  if (grade === "F") return `I've seen more diversification in a vending machine. This portfolio has an HHI of ${analysis.concentrationScore} — the DOJ would block this if it were a merger.`;
  if (grade === "D") return `This portfolio looks like it was built during a bathroom break on r/wallstreetbets.`;

  const allTech = tickers.every((t) => SECTOR_MAP[t] === "Tech");
  if (allTech) return `Ah yes, the classic "I work in tech so my retirement should also depend on tech" portfolio. Bold strategy when your job and your savings have a correlation of 1.`;

  const hasMeme = tickers.some((t) => SECTOR_MAP[t] === "Meme");
  if (hasMeme) return `I see meme stocks in here. I'm not angry, I'm just disappointed — which is also what your portfolio performance chart looks like.`;

  const allIndex = tickers.every((t) => ["Index", "Bonds"].includes(SECTOR_MAP[t] || ""));
  if (allIndex) return `All index funds? This is the portfolio equivalent of ordering a plain salad at a steakhouse. Technically correct, deeply boring, and everyone judges you for it.`;

  if (grade === "A") return `I'll be honest, this portfolio is annoyingly well-constructed. I had to look hard to find things to roast. But I'm a professional.`;
  if (grade === "B") return `Not bad — you clearly have some idea what you're doing, which somehow makes the mistakes in here even more concerning.`;

  return `Let's see what we're working with here. ${count} holdings, a diversification grade of ${grade}, and what I can only describe as "ambitious" position sizing.`;
}

function roastHolding(h: Holding, analysis: ReturnType<typeof analyzePortfolio>): string | null {
  const t = h.ticker.toUpperCase();
  const pct = h.allocation;

  // Specific stock roasts
  const roasts: Record<string, (string | null)[]> = {
    TSLA: [
      `TSLA at ${pct}% — you're not investing, you're joining a religion. At least churches have tax-exempt status.`,
      `${pct}% in Tesla. Your portfolio's risk profile mirrors Elon's Twitter strategy: high conviction, questionable execution.`,
    ],
    GME: [
      `GME at ${pct}%? The short squeeze was three years ago. This isn't diamond hands, it's rigor mortis.`,
      `${pct}% in GameStop. You know they sell used video games, right? Even their business model is second-hand.`,
    ],
    AMC: [
      `AMC at ${pct}%. You're literally investing in a company whose customers sit in the dark for two hours. That's also your portfolio strategy.`,
    ],
    NVDA: [
      pct > 30 ? `${pct}% in NVDA — when the AI bubble pops, this position will make the dot-com crash look like a minor inconvenience.` : null,
      pct <= 30 ? `NVDA at ${pct}% — solid AI play, but remember: the best-performing stock of the last decade changes every decade.` : null,
    ],
    AAPL: [
      pct > 40 ? `${pct}% in Apple? You've basically recreated the Berkshire Hathaway portfolio but without the insurance float, the railroad, or the 60 years of compounding.` : null,
    ],
    MSFT: [
      pct > 30 ? `${pct}% in Microsoft. At this allocation, Satya Nadella's performance review is more relevant to your retirement than your own.` : null,
    ],
    META: [
      `META at ${pct}%. Betting your financial future on the metaverse — a place that somehow has fewer users than your local DMV.`,
    ],
    SPY: [
      `SPY at ${pct}% — the financial equivalent of saying "I'll have whatever everyone else is having." Safe? Yes. Interesting? Absolutely not.`,
    ],
    QQQ: [
      `QQQ at ${pct}%. You wanted tech exposure but were too scared to pick individual stocks. Honestly? Fair.`,
    ],
    VOO: [
      `VOO at ${pct}%. Warren Buffett approves, but Warren Buffett also eats McDonald's every day, so maybe don't copy everything.`,
    ],
    TQQQ: [
      `TQQQ? A 3x leveraged NASDAQ ETF? This decays faster than my faith in your financial literacy. Daily rebalancing means you can be right on direction and still lose money.`,
    ],
    COIN: [
      `COIN at ${pct}%. You wanted crypto exposure but through a stock that moves 2x as much. That's not hedging, that's leverage with extra steps.`,
    ],
    ARKK: [
      `ARKK at ${pct}%. Cathie Wood's portfolio has had more drawdowns than a medieval castle. Innovation is great, but so is not losing 75% of your money.`,
    ],
    PLTR: [
      `PLTR at ${pct}%. You're betting on a company whose main customer is the government. Have you ever seen the government buy anything efficiently?`,
    ],
    INTC: [
      `Intel at ${pct}%. Bold move going long on a company that's been getting lapped by its own customers. Even AMD's founder left Intel.`,
    ],
    PFE: [
      `Pfizer at ${pct}%. The COVID trade is over. You're holding the pharmaceutical equivalent of a "I voted" sticker from 2021.`,
    ],
    KO: [
      `Coca-Cola at ${pct}%. This stock moves so slowly, geologists use it as a benchmark. Your grandkids might see meaningful appreciation.`,
    ],
  };

  const options = roasts[t]?.filter(Boolean);
  if (!options || options.length === 0) {
    if (pct > 40) return `${t} at ${pct}% of your portfolio. That's not an investment, that's an identity crisis.`;
    return null;
  }

  // Pick deterministically based on ticker
  const idx = t.charCodeAt(0) % options.length;
  return options[idx] || null;
}

function roastPatterns(holdings: Holding[], analysis: ReturnType<typeof analyzePortfolio>): string[] {
  const lines: string[] = [];
  const tickers = holdings.map((h) => h.ticker.toUpperCase());

  // All same sector
  const sectors = tickers.map((t) => SECTOR_MAP[t] || "Unknown");
  const uniqueSectors = new Set(sectors);
  if (uniqueSectors.size === 1 && holdings.length > 2) {
    const sector = sectors[0];
    lines.push(`Every single holding is ${sector}. When this sector corrects — and it will — your portfolio will look like a Jackson Pollock painting. In red.`);
  }

  // Contradictory positions
  if (tickers.includes("TQQQ") && tickers.includes("SQQQ")) {
    lines.push(`You hold both TQQQ and SQQQ? You're literally betting on the market going up AND down simultaneously. This isn't hedging, it's paying double fees to go nowhere.`);
  }

  // Too many holdings
  if (holdings.length > 15) {
    lines.push(`${holdings.length} positions? You're not diversifying, you're procrastinating on decisions. At this point, just buy VTI and go outside.`);
  }

  return lines;
}

function constructiveFeedback(holdings: Holding[], analysis: ReturnType<typeof analyzePortfolio>): string {
  const grade = analysis.diversificationGrade;

  if (grade === "F" || grade === "D") {
    return `Real talk: your HHI is ${analysis.concentrationScore}. Anything above 2,500 is considered concentrated. Consider adding uncorrelated assets — bonds, international, REITs — to reduce the chance that one bad week wipes out months of gains.`;
  }

  if (analysis.sectorOverlap.length > 0) {
    return `Constructive note: you're ${analysis.sectorOverlap.join(" and ")} heavy. Even within a high-conviction sector, consider adding some hedges. A 10-15% allocation to uncorrelated assets can reduce portfolio volatility by 20-30% without materially hurting returns.`;
  }

  if (holdings.length <= 3) {
    return `With only ${holdings.length} holdings, you're one earnings miss away from a very bad quarter. Research suggests 15-25 positions across 4+ sectors captures most of the diversification benefit while still allowing meaningful alpha.`;
  }

  return `Honestly, the structure isn't terrible. If you wanted to optimize, consider your correlation matrix — do your holdings actually move independently, or are they all just "long US growth" in different packaging?`;
}

function pickCloser(analysis: ReturnType<typeof analyzePortfolio>): string {
  const grade = analysis.diversificationGrade;
  const closers: Record<string, string[]> = {
    F: [
      "In summary: this portfolio has the risk management of a fireworks factory next to a gas station. Godspeed.",
      "If your portfolio were a movie, it'd be rated R — for Reckless.",
    ],
    D: [
      "This portfolio says 'I read one Reddit post and chose violence.' Diversify before the market does it for you.",
      "Your portfolio has the structural integrity of a house of cards in a wind tunnel.",
    ],
    C: [
      "Could be worse. Could also be a lot better. That's the most damning thing I can say about anything.",
      "You're one correction away from either looking like a genius or explaining to your spouse what 'paper losses' means.",
    ],
    B: [
      "Decent portfolio, honestly. The fact that I had to reach for some of these roasts means you're doing something right.",
      "Not bad. Not great. The Honda Civic of portfolios — reliable, unsexy, gets the job done.",
    ],
    A: [
      "I tried my best to roast this, but it's genuinely well-built. You must be great fun at parties.",
      "This portfolio is so sensible it's almost offensive. Where's your sense of adventure?",
    ],
  };

  const options = closers[grade] || closers["C"];
  return options[Math.floor(Math.random() * options.length)];
}
