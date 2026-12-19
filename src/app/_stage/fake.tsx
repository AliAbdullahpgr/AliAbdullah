"use client";

import { useState } from "react";

const PACKAGES = ["react", "lodahs", "express"];

/** The typo trick Code Muhafiz looks for, at a size where you can see it. */
export function Fake() {
  const [pick, setPick] = useState("");
  const caught = pick === "lodahs";

  return (
    <div className="fake">
      <p role="status">
        {!pick && "One of these packages isn't what it says. Hit the fake."}
        {caught &&
          "Got it. The real one is lodash. Install the typo and you run a stranger's code. Code Muhafiz checks for this."}
        {pick && !caught && `No, ${pick} is spelled right. Look again.`}
      </p>
      <div>
        {PACKAGES.map((name) => (
          <button
            type="button"
            key={name}
            aria-label={name}
            data-caught={caught && name === pick ? "" : undefined}
            onClick={(e) => {
              setPick(name);
              if (matchMedia("(prefers-reduced-motion: reduce)").matches)
                return;
              const fake = name === "lodahs";
              [...e.currentTarget.children].forEach((letter, i) =>
                letter.animate(
                  fake
                    ? [
                        { transform: "none" },
                        {
                          transform: `translateY(-${18 + i * 5}%) rotate(${i % 2 ? 14 : -14}deg)`,
                        },
                        { transform: "none" },
                      ]
                    : [0, -6, 5, -3, 0].map((x) => ({
                        transform: `translateX(${x}px)`,
                      })),
                  {
                    duration: fake ? 480 : 300,
                    delay: fake ? i * 35 : 0,
                    easing: "cubic-bezier(.3,.8,.4,1)",
                  },
                ),
              );
            }}
          >
            {[...name].map((c, i) => (
              <span key={i}>{c}</span>
            ))}
          </button>
        ))}
      </div>
    </div>
  );
}
