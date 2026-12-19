"use client";

import { useState } from "react";

const LABELS = {
  idle: "Copy link",
  copied: "Link copied",
  failed: "Copy failed, use the address bar",
};

export function CopyLink() {
  const [status, setStatus] = useState<keyof typeof LABELS>("idle");

  return (
    <button
      type="button"
      className="button button-quiet"
      aria-live="polite"
      onClick={() => {
        navigator.clipboard.writeText(window.location.href).then(
          () => setStatus("copied"),
          () => setStatus("failed"),
        );
      }}
    >
      {LABELS[status]}
    </button>
  );
}
