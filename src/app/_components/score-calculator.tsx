"use client";

import { useState } from "react";

/** Weights and bands as published in the HisaabScore README; each factor runs 0 to 100. */
const FACTORS = [
  { key: "bills", label: "Bill payment history", weight: 30, start: 85 },
  { key: "income", label: "Income consistency", weight: 25, start: 60 },
  { key: "expenses", label: "Expense management", weight: 20, start: 70 },
  { key: "growth", label: "Financial growth", weight: 15, start: 55 },
  { key: "diversity", label: "Transaction diversity", weight: 10, start: 40 },
] as const;

const BANDS = [
  { from: 800, grade: "A", meaning: "Excellent" },
  { from: 700, grade: "B+", meaning: "Strong" },
  { from: 600, grade: "B", meaning: "Fair" },
  { from: 500, grade: "C", meaning: "Needs improvement" },
  { from: 0, grade: "D", meaning: "High risk" },
] as const;

type FactorKey = (typeof FACTORS)[number]["key"];

export function ScoreCalculator() {
  const [values, setValues] = useState(
    () =>
      Object.fromEntries(FACTORS.map((f) => [f.key, f.start])) as Record<
        FactorKey,
        number
      >,
  );

  const score = Math.round(
    FACTORS.reduce((sum, f) => sum + (values[f.key] * f.weight) / 10, 0),
  );
  const band = BANDS.find((b) => score >= b.from)!;

  return (
    <div className="score">
      <div className="score-result">
        <output
          className="score-number"
          htmlFor={FACTORS.map((f) => `score-${f.key}`).join(" ")}
        >
          {score}
        </output>
        <p>
          <strong>Grade {band.grade}</strong>
          {band.meaning}
        </p>
      </div>
      <div className="score-scale" aria-hidden="true">
        <span style={{ transform: `scaleX(${score / 1000})` }} />
      </div>
      <div className="score-factors">
        {FACTORS.map((f) => (
          <label key={f.key} htmlFor={`score-${f.key}`}>
            <span>{f.label}</span>
            <span className="score-weight">{f.weight}%</span>
            <input
              id={`score-${f.key}`}
              type="range"
              min={0}
              max={100}
              value={values[f.key]}
              style={{ "--fill": `${values[f.key]}%` } as React.CSSProperties}
              onChange={(event) =>
                setValues((prev) => ({
                  ...prev,
                  [f.key]: event.target.valueAsNumber,
                }))
              }
            />
          </label>
        ))}
      </div>
    </div>
  );
}
