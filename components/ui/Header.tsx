"use client";

import { useState } from "react";
import HowToPlay from "./HowToPlay";
import Modal from "./Modal";

interface HeaderProps {
  streak: number;
}

export default function Header({ streak }: HeaderProps) {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <>
      <header className="w-full border-b-2 border-ink/10 bg-cream">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Krónan<span className="text-blue">?</span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {streak > 0 && (
              <div className="flex items-center gap-1 rounded-lg border-2 border-ink/10 bg-white px-2.5 py-1 text-sm font-semibold">
                <span className="text-yellow">🔥</span>
                <span>{streak}</span>
              </div>
            )}

            <button
              onClick={() => setShowHelp(true)}
              className="btn-press flex h-9 w-9 items-center justify-center rounded-lg border-2 border-ink/10 bg-white text-lg font-bold text-ink transition-colors hover:bg-grey-light"
              aria-label="Hvernig á að spila"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      <Modal open={showHelp} onClose={() => setShowHelp(false)}>
        <HowToPlay />
      </Modal>
    </>
  );
}
