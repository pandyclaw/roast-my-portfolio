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
echo "ANTHROPIC_API_KEY=your_key_here" > .env.local
npm run dev
```

Requires an [Anthropic API key](https://console.anthropic.com/).

## Built with

Next.js 16 · TypeScript · Anthropic Claude API · Tailwind CSS

## License

MIT
