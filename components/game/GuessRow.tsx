"use client";

import Image from "next/image";

import type { GuessResult } from "@/types";

interface GuessRowProps {
  guess: GuessResult;
  animate: boolean;
}

export default function GuessRow({ guess, animate }: GuessRowProps) {
  const baseClue = animate ? "clue-flip opacity-0" : "";

  return (
    <div className="flex items-center gap-2 rounded-lg border-2 border-ink/10 bg-white p-2 sm:gap-3 sm:p-3">
      {/* Thumbnail */}
      <div className="flex-shrink-0">
        {guess.thumbnail_url ? (
          <Image
            src={guess.thumbnail_url}
            alt={guess.name}
            width={40}
            height={40}
            className="h-10 w-10 rounded object-contain"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded bg-grey-light text-sm">
            🛒
          </div>
        )}
      </div>

      {/* Product name */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-ink sm:text-sm">
          {guess.name}
        </p>
      </div>

      {/* Clue cells */}
      <div className="flex flex-shrink-0 gap-3 sm:gap-4">
        {/* Category */}
        <div
          className={`flex h-10 w-12 items-center justify-center rounded-md text-sm sm:h-11 sm:w-14 ${
            guess.clues.category === "correct"
              ? "bg-green text-white"
              : "bg-red/15 text-red"
          } ${baseClue} ${animate ? "clue-flip-delay-1" : ""}`}
          title={`Flokkur: ${guess.clues.category === "correct" ? "Rétt" : "Rangt"}`}
        >
          {guess.clues.category === "correct" ? "✓" : "✗"}
        </div>

        {/* Price */}
        <div
          className={`flex h-10 w-12 items-center justify-center rounded-md text-sm sm:h-11 sm:w-14 ${
            guess.clues.price === "correct"
              ? "bg-green text-white"
              : "bg-yellow/30 text-ink"
          } ${baseClue} ${animate ? "clue-flip-delay-2" : ""}`}
          title={`Verð: ${
            guess.clues.price === "correct"
              ? "Rétt"
              : guess.clues.price === "higher"
                ? "Rétta varan er dýrari"
                : "Rétta varan er ódýrari"
          }`}
        >
          {guess.clues.price === "correct"
            ? "✓"
            : guess.clues.price === "higher"
              ? "⬆"
              : "⬇"}
        </div>

        {/* Country */}
        <div
          className={`flex h-10 w-12 items-center justify-center rounded-md text-sm sm:h-11 sm:w-14 ${
            guess.clues.country === "correct"
              ? "bg-green text-white"
              : "bg-red/15 text-red"
          } ${baseClue} ${animate ? "clue-flip-delay-3" : ""}`}
          title={`Upprunaland: ${guess.clues.country === "correct" ? "Rétt" : "Rangt"}`}
        >
          {guess.clues.country === "correct" ? "✓" : "✗"}
        </div>

        {/* Tags count */}
        <div
          className={`flex h-10 w-12 items-center justify-center rounded-md text-xs font-bold sm:h-11 sm:w-14 ${
            guess.clues.tags.length > 0
              ? "bg-green/20 text-green"
              : "bg-grey-light text-grey-mid"
          } ${baseClue} ${animate ? "clue-flip-delay-4" : ""}`}
          title={`Sameiginleg merki: ${guess.clues.tags.length > 0 ? guess.clues.tags.join(", ") : "Engin"}`}
        >
          {guess.clues.tags.length}
        </div>
      </div>
    </div>
  );
}
