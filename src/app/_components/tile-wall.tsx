"use client";

import { useRef } from "react";

const COLUMNS = 12;
const ROWS = 10;

/**
 * Every design meets its edges the same way (a 16-unit band at the midpoint and
 * a quarter roundel in each corner), so any tile can turn and still join its neighbours.
 */
const DESIGNS = ["arcs", "star", "flower", "arcs-turquoise"] as const;

function pickDesign(index: number) {
  const roll = (index * 7919 + (index % COLUMNS) * 104729) % 100;
  if (roll < 54) return DESIGNS[0];
  if (roll < 70) return DESIGNS[1];
  if (roll < 84) return DESIGNS[2];
  return DESIGNS[3];
}

const tiles = Array.from({ length: COLUMNS * ROWS }, (_, index) => ({
  index,
  design: pickDesign(index),
  turn: (index * 31 + Math.floor(index / COLUMNS) * 17) % 4,
}));

export function TileSymbols() {
  const roundels = (
    <>
      {[
        [0, 0],
        [100, 0],
        [0, 100],
        [100, 100],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="19" className="t-cobalt" />
          <circle cx={cx} cy={cy} r="13" className="t-glaze" />
          <circle cx={cx} cy={cy} r="7" className="t-turquoise" />
        </g>
      ))}
    </>
  );

  const arcs = (
    <>
      <path
        d="M50 0A50 50 0 0 1 0 50M100 50A50 50 0 0 0 50 100"
        className="t-band"
      />
      <path
        d="M50 0A50 50 0 0 1 0 50M100 50A50 50 0 0 0 50 100"
        className="t-inlay"
      />
    </>
  );

  const petals = Array.from({ length: 8 }, (_, i) => (
    <path
      key={i}
      d="M50 50C42 38 43 26 50 18C57 26 58 38 50 50Z"
      transform={`rotate(${i * 45} 50 50)`}
      className={i % 2 ? "t-turquoise" : "t-cobalt"}
    />
  ));

  return (
    <svg width="0" height="0" className="tile-symbols" aria-hidden="true">
      <symbol id="tile-arcs" viewBox="0 0 100 100">
        <rect width="100" height="100" className="t-glaze" />
        <path d="M78 22C66 26 54 38 50 50C62 46 74 34 78 22Z" className="t-turquoise" />
        <path d="M22 78C34 74 46 62 50 50C38 54 26 66 22 78Z" className="t-turquoise" />
        {arcs}
        {roundels}
      </symbol>
      <symbol id="tile-star" viewBox="0 0 100 100">
        <rect width="100" height="100" className="t-glaze" />
        <path d="M50 0V100M0 50H100" className="t-band" />
        <path d="M50 0V100M0 50H100" className="t-inlay" />
        <g className="t-cobalt">
          <rect x="27" y="27" width="46" height="46" />
          <rect x="27" y="27" width="46" height="46" transform="rotate(45 50 50)" />
        </g>
        <g className="t-glaze">
          <rect x="33" y="33" width="34" height="34" />
          <rect x="33" y="33" width="34" height="34" transform="rotate(45 50 50)" />
        </g>
        <circle cx="50" cy="50" r="12" className="t-turquoise" />
        <circle cx="50" cy="50" r="4.5" className="t-glaze" />
        {roundels}
      </symbol>
      <symbol id="tile-flower" viewBox="0 0 100 100">
        <rect width="100" height="100" className="t-glaze" />
        <path d="M50 0V14M50 86V100M0 50H14M86 50H100" className="t-band" />
        <path d="M50 0V14M50 86V100M0 50H14M86 50H100" className="t-inlay" />
        <circle cx="50" cy="50" r="40" className="t-cobalt" />
        <circle cx="50" cy="50" r="35" className="t-glaze" />
        {petals}
        <circle cx="50" cy="50" r="6" className="t-glaze" />
        {roundels}
      </symbol>
      <symbol id="tile-arcs-turquoise" viewBox="0 0 100 100">
        <rect width="100" height="100" className="t-turquoise" />
        <path d="M78 22C66 26 54 38 50 50C62 46 74 34 78 22Z" className="t-glaze" />
        <path d="M22 78C34 74 46 62 50 50C38 54 26 66 22 78Z" className="t-glaze" />
        {arcs}
        {roundels}
      </symbol>
    </svg>
  );
}

/** A wall of glazed tiles. Passing over a tile turns it; pressing turns the wall outward from that point. */
export function TileWall() {
  const turns = useRef(new Map<number, number>());

  function turn(tile: HTMLElement, delay = 0) {
    const index = Number(tile.dataset.tile);
    const next = (turns.current.get(index) ?? tiles[index]!.turn) + 1;
    turns.current.set(index, next);
    tile.style.setProperty("--turn", String(next));
    tile.style.setProperty("--wait", `${delay}ms`);
  }

  function tileFrom(target: EventTarget) {
    return (target as Element).closest<HTMLElement>("[data-tile]");
  }

  return (
    <div
      className="tile-wall"
      aria-hidden="true"
      onPointerOver={(event) => {
        if (event.pointerType !== "mouse") return;
        const tile = tileFrom(event.target);
        if (tile && !tile.contains(event.relatedTarget as Node | null)) {
          turn(tile);
        }
      }}
      onClick={(event) => {
        const origin = tileFrom(event.target);
        if (!origin) return;
        const from = Number(origin.dataset.tile);
        for (const tile of event.currentTarget.querySelectorAll<HTMLElement>(
          "[data-tile]",
        )) {
          const index = Number(tile.dataset.tile);
          const distance = Math.hypot(
            (index % COLUMNS) - (from % COLUMNS),
            Math.floor(index / COLUMNS) - Math.floor(from / COLUMNS),
          );
          turn(tile, distance * 60);
        }
      }}
    >
      {tiles.map(({ index, design, turn: initial }) => (
        <span
          key={index}
          data-tile={index}
          className="tile"
          style={
            {
              "--turn": initial,
              "--col": index % COLUMNS,
              "--row": Math.floor(index / COLUMNS),
            } as React.CSSProperties
          }
        >
          <svg viewBox="0 0 100 100">
            <use href={`#tile-${design}`} />
          </svg>
        </span>
      ))}
    </div>
  );
}
