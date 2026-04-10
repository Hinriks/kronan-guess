"use client";

import type { GuessResult } from "@/types";

import GuessRow from "./GuessRow";

const COLUMNS = [
  {
    label: "Flokkur",
    tooltip: "Er varan í sama flokki og rétta varan? (t.d. mjólkurvörur, kjöt, grænmeti)",
  },
  {
    label: "Verð",
    tooltip: "Er verðið nálægt? ✓ = innan 5%, ⬆ = rétta varan er dýrari, ⬇ = ódýrari",
  },
  {
    label: "Land",
    tooltip: "Er varan frá sama upprunalandi og rétta varan?",
  },
  {
    label: "Merki",
    tooltip: "Fjöldi merkja sem varan á sameiginlegt með réttu vörunni (t.d. lífrænt, grænmetis)",
  },
];

interface GuessTableProps {
  guesses: GuessResult[];
  latestIndex: number;
}

export default function GuessTable({ guesses, latestIndex }: GuessTableProps) {
  if (guesses.length === 0) return null;

  return (
    <div className="w-full max-w-xl space-y-2">
      {/* Legend — mirrors the row layout so labels align with clue cells */}
      <div className="flex items-center gap-2 px-2 sm:gap-3 sm:px-3">
        <div className="shrink-0 w-10" />
        <div className="min-w-0 flex-1" />
        <div className="flex shrink-0 gap-3 sm:gap-4">
          {COLUMNS.map((col) => (
            <span
              key={col.label}
              className="group relative flex w-12 items-center justify-center gap-1 sm:w-14"
            >
              <span className="text-xs font-semibold text-grey-dark sm:text-sm">
                {col.label}
              </span>
              <span className="inline-flex h-3.5 w-3.5 shrink-0 cursor-help items-center justify-center rounded-full bg-grey-light text-[9px] font-medium leading-none text-grey-dark">
                ?
              </span>
              <span className="pointer-events-none absolute -top-1 left-1/2 z-50 hidden w-44 -translate-x-1/2 -translate-y-full rounded-md border border-ink/10 bg-ink px-2.5 py-1.5 text-[11px] leading-snug text-white shadow-md group-hover:block">
                {col.tooltip}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Rows */}
      <div className="space-y-2">
        {[...guesses].reverse().map((guess, i) => (
          <GuessRow key={guess.sku} guess={guess} animate={guesses.length - 1 - i === latestIndex} />
        ))}
      </div>
    </div>
  );
}
