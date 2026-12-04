# Roast My Portfolio

Enter your stock portfolio. Get a brutally honest, technically accurate AI roast.

The analysis is real — concentration risk, sector overlap, HHI diversification scoring. The delivery is just entertaining.

## How it works

1. Enter your tickers and allocations (or pick a preset: Tech Bro, Boomer, YOLO, Indexer)
2. Click "Roast My Portfolio"
3. Get a personalized roast based on your actual holdings

The roast engine:
- Computes Herfindahl-Hirschman Index (HHI) for concentration risk
- Maps holdings to GICS sectors and flags overlap
- Detects meme stocks, leveraged ETFs, crypto exposure, single-stock YOLO
- Feeds the analysis to Claude for a technically grounded, genuinely funny roast

## Run locally

```bash
git clone https://github.com/pandyclaw/roast-my-portfolio.git
cd roast-my-portfolio
npm install
npm run dev
```

No API keys required. Roasts are generated server-side using pattern-matched financial analysis — no external API calls, zero cost, instant responses.

## Built with

Next.js 16 · TypeScript · Tailwind CSS

## License

MIT
