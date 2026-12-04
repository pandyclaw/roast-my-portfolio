import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { analyzePortfolio, type Holding } from "@/lib/analysis";

const client = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const { holdings } = (await request.json()) as { holdings: Holding[] };

    if (!holdings || holdings.length === 0) {
      return NextResponse.json({ error: "No holdings provided" }, { status: 400 });
    }

    const analysis = analyzePortfolio(holdings);

    const holdingsText = analysis.holdings
      .map((h) => `${h.ticker}: ${h.allocation}%`)
      .join(", ");

    const prompt = `You are a brutally honest (but ultimately helpful) financial advisor who roasts people's stock portfolios. Your style is like a comedy roast — pointed, specific, technically accurate, but never mean-spirited. Think Wall Street meets stand-up comedy.

Analyze this portfolio and deliver a roast:

PORTFOLIO: ${holdingsText}

ANALYSIS DATA:
- Concentration (HHI): ${analysis.concentrationScore} (under 1500 = diversified, over 5000 = yolo)
- Diversification grade: ${analysis.diversificationGrade}
- Top holding: ${analysis.topHolding?.ticker} at ${analysis.topHolding?.allocation}%
- Sector overlaps: ${analysis.sectorOverlap.join(", ") || "none"}
- Flags: ${analysis.flags.join(" | ") || "none"}

RULES:
1. Open with a one-liner reaction to the overall portfolio
2. Roast 2-3 specific holdings or patterns (use real financial reasoning)
3. Give ONE genuinely useful piece of constructive feedback
4. Close with a memorable one-liner
5. Keep it under 200 words
6. Use plain text, no markdown headers or bullet points
7. Be specific to THEIR holdings — no generic advice`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 500,
      messages: [{ role: "user", content: prompt }],
    });

    const roast =
      message.content[0].type === "text" ? message.content[0].text : "";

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
