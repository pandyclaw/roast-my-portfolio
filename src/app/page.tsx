"use client";

import { useState } from "react";

interface Holding {
  ticker: string;
  allocation: number;
}

interface RoastResult {
  roast: string;
  analysis: {
    concentrationScore: number;
    diversificationGrade: string;
    flags: string[];
    sectorOverlap: string[];
  };
}

const PRESETS = [
  { label: "Tech Bro", holdings: [{ ticker: "NVDA", allocation: 40 }, { ticker: "AAPL", allocation: 25 }, { ticker: "MSFT", allocation: 20 }, { ticker: "AMD", allocation: 15 }] },
  { label: "Boomer", holdings: [{ ticker: "BRK.B", allocation: 30 }, { ticker: "JNJ", allocation: 20 }, { ticker: "KO", allocation: 20 }, { ticker: "PG", allocation: 15 }, { ticker: "T", allocation: 15 }] },
  { label: "YOLO", holdings: [{ ticker: "TSLA", allocation: 60 }, { ticker: "GME", allocation: 25 }, { ticker: "AMC", allocation: 15 }] },
  { label: "Indexer", holdings: [{ ticker: "VOO", allocation: 60 }, { ticker: "VXUS", allocation: 25 }, { ticker: "BND", allocation: 15 }] },
];

const mono = { fontFamily: "var(--font-mono, monospace)" };

export default function Home() {
  const [holdings, setHoldings] = useState<Holding[]>([
    { ticker: "AAPL", allocation: 30 },
    { ticker: "TSLA", allocation: 25 },
    { ticker: "NVDA", allocation: 20 },
    { ticker: "SPY", allocation: 15 },
    { ticker: "GME", allocation: 10 },
  ]);
  const [result, setResult] = useState<RoastResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addHolding = () => {
    setHoldings([...holdings, { ticker: "", allocation: 0 }]);
  };

  const removeHolding = (i: number) => {
    setHoldings(holdings.filter((_, idx) => idx !== i));
  };

  const updateHolding = (i: number, field: "ticker" | "allocation", value: string) => {
    const updated = [...holdings];
    if (field === "ticker") updated[i].ticker = value.toUpperCase();
    else updated[i].allocation = parseFloat(value) || 0;
    setHoldings(updated);
  };

  const loadPreset = (preset: typeof PRESETS[0]) => {
    setHoldings(preset.holdings.map(h => ({ ...h })));
    setResult(null);
  };

  const roast = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ holdings: holdings.filter(h => h.ticker && h.allocation > 0) }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setResult(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Roast failed");
    } finally {
      setLoading(false);
    }
  };

  const totalAllocation = holdings.reduce((s, h) => s + h.allocation, 0);

  return (
    <main style={{ maxWidth: "640px", margin: "0 auto", padding: "60px 24px 80px" }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <div style={{ fontSize: "48px", marginBottom: "8px" }}>🔥</div>
        <h1 style={{ fontSize: "clamp(1.8rem, 5vw, 2.5rem)", fontWeight: 800, letterSpacing: "-0.04em", marginBottom: "8px" }}>
          Roast My Portfolio
        </h1>
        <p style={{ fontSize: "15px", color: "#71717a", maxWidth: "400px", margin: "0 auto" }}>
          Enter your holdings. Get a brutally honest, technically accurate roast from AI.
        </p>
      </div>

      {/* Presets */}
      <div style={{ display: "flex", gap: "6px", justifyContent: "center", marginBottom: "24px", flexWrap: "wrap" }}>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => loadPreset(p)}
            style={{
              ...mono,
              fontSize: "11px",
              padding: "4px 12px",
              borderRadius: "4px",
              border: "1px solid #27272a",
              background: "#111113",
              color: "#71717a",
              cursor: "pointer",
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Holdings input */}
      <div style={{ background: "#111113", border: "1px solid #1e1e22", borderRadius: "10px", padding: "16px", marginBottom: "16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <span style={{ ...mono, fontSize: "10px", color: "#52525b", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            Your Portfolio
          </span>
          <span style={{ ...mono, fontSize: "11px", color: totalAllocation > 100 ? "#ef4444" : totalAllocation < 90 ? "#eab308" : "#22c55e" }}>
            {totalAllocation}%
          </span>
        </div>

        {holdings.map((h, i) => (
          <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "6px", alignItems: "center" }}>
            <input
              type="text"
              value={h.ticker}
              onChange={(e) => updateHolding(i, "ticker", e.target.value)}
              placeholder="AAPL"
              maxLength={6}
              style={{
                ...mono,
                fontSize: "13px",
                width: "80px",
                background: "#09090b",
                border: "1px solid #27272a",
                borderRadius: "4px",
                padding: "6px 10px",
                color: "#e4e4e7",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                outline: "none",
              }}
            />
            <input
              type="number"
              value={h.allocation || ""}
              onChange={(e) => updateHolding(i, "allocation", e.target.value)}
              placeholder="0"
              min={0}
              max={100}
              style={{
                ...mono,
                fontSize: "13px",
                width: "60px",
                background: "#09090b",
                border: "1px solid #27272a",
                borderRadius: "4px",
                padding: "6px 10px",
                color: "#e4e4e7",
                textAlign: "right",
                outline: "none",
              }}
            />
            <span style={{ ...mono, fontSize: "12px", color: "#52525b" }}>%</span>
            {/* Allocation bar */}
            <div style={{ flex: 1, height: "6px", background: "#1e1e22", borderRadius: "3px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(h.allocation, 100)}%`, height: "100%", background: h.allocation > 40 ? "#ef4444" : h.allocation > 20 ? "#eab308" : "#3b82f6", borderRadius: "3px", transition: "width 0.2s" }} />
            </div>
            <button
              onClick={() => removeHolding(i)}
              style={{ ...mono, fontSize: "14px", color: "#52525b", background: "none", border: "none", cursor: "pointer", padding: "0 4px" }}
            >
              ×
            </button>
          </div>
        ))}

        <button
          onClick={addHolding}
          style={{ ...mono, fontSize: "11px", color: "#52525b", background: "none", border: "1px dashed #27272a", borderRadius: "4px", padding: "4px 12px", cursor: "pointer", marginTop: "4px", width: "100%" }}
        >
          + Add Holding
        </button>
      </div>

      {/* Roast button */}
      <button
        onClick={roast}
        disabled={loading || holdings.filter(h => h.ticker).length === 0}
        style={{
          width: "100%",
          padding: "14px",
          borderRadius: "8px",
          border: "none",
          background: loading ? "#27272a" : "linear-gradient(135deg, #ef4444, #f97316)",
          color: "#fff",
          fontSize: "15px",
          fontWeight: 700,
          cursor: loading ? "default" : "pointer",
          marginBottom: "24px",
          transition: "all 0.2s",
        }}
      >
        {loading ? "Roasting..." : "🔥 Roast My Portfolio"}
      </button>

      {error && (
        <div style={{ padding: "12px", background: "#450a0a", border: "1px solid #b91c1c", borderRadius: "8px", color: "#fca5a5", fontSize: "13px", marginBottom: "16px" }}>
          {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div>
          {/* Roast text */}
          <div style={{ background: "#111113", border: "1px solid #1e1e22", borderRadius: "10px", padding: "20px", marginBottom: "16px" }}>
            <div style={{ fontSize: "15px", lineHeight: 1.7, color: "#d4d4d8", whiteSpace: "pre-wrap" }}>
              {result.roast}
            </div>
          </div>

          {/* Analysis cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "16px" }}>
            <div style={{ background: "#111113", border: "1px solid #1e1e22", borderRadius: "8px", padding: "12px" }}>
              <div style={{ ...mono, fontSize: "9px", color: "#52525b", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>
                Diversification
              </div>
              <div style={{
                ...mono,
                fontSize: "24px",
                fontWeight: 700,
                color: result.analysis.diversificationGrade === "A" ? "#22c55e"
                  : result.analysis.diversificationGrade === "B" ? "#3b82f6"
                  : result.analysis.diversificationGrade === "F" ? "#ef4444"
                  : "#eab308",
              }}>
                {result.analysis.diversificationGrade}
              </div>
            </div>
            <div style={{ background: "#111113", border: "1px solid #1e1e22", borderRadius: "8px", padding: "12px" }}>
              <div style={{ ...mono, fontSize: "9px", color: "#52525b", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>
                Concentration (HHI)
              </div>
              <div style={{
                ...mono,
                fontSize: "24px",
                fontWeight: 700,
                color: result.analysis.concentrationScore < 2000 ? "#22c55e" : result.analysis.concentrationScore > 5000 ? "#ef4444" : "#eab308",
              }}>
                {result.analysis.concentrationScore.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Flags */}
          {result.analysis.flags.length > 0 && (
            <div style={{ background: "#111113", border: "1px solid #1e1e22", borderRadius: "8px", padding: "12px" }}>
              <div style={{ ...mono, fontSize: "9px", color: "#52525b", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "8px" }}>
                Red Flags
              </div>
              {result.analysis.flags.map((flag, i) => (
                <div key={i} style={{ fontSize: "13px", color: "#fca5a5", marginBottom: "4px", paddingLeft: "12px", borderLeft: "2px solid #ef4444" }}>
                  {flag}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer style={{ marginTop: "48px", paddingTop: "16px", borderTop: "1px solid #1e1e22", textAlign: "center" }}>
        <span style={{ ...mono, fontSize: "10px", color: "#52525b" }}>
          Not financial advice. Roasts powered by Claude.{" "}
          <a href="https://github.com/pandyclaw/roast-my-portfolio" style={{ color: "#52525b" }}>
            GitHub →
          </a>
        </span>
      </footer>
    </main>
  );
}
