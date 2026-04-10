"use client";

import Image from "next/image";

interface SilhouetteImageProps {
  imageUrl: string | null;
  guessCount: number;
  revealed: boolean;
  hintUsed: boolean;
  onUseHint: () => void;
}

const BLUR_CLASSES = [
  "reveal-filter-0",
  "reveal-filter-1",
  "reveal-filter-2",
  "reveal-filter-3",
  "reveal-filter-4",
  "reveal-filter-5",
];

export default function SilhouetteImage({
  imageUrl,
  guessCount,
  revealed,
  hintUsed,
  onUseHint,
}: SilhouetteImageProps) {
  const imgClasses = "h-48 w-48 object-contain sm:h-64 sm:w-64";

  // Game over — show full image
  if (revealed && imageUrl) {
    return (
      <div className="relative flex items-center justify-center overflow-hidden rounded-lg border-2 border-ink/10 bg-white p-4">
        <Image
          src={imageUrl}
          alt="Vara dagsins"
          width={256}
          height={256}
          className={`${imgClasses} silhouette-revealed`}
          priority
        />
      </div>
    );
  }

  // Hint used — black silhouette that progressively reveals via blur
  if (hintUsed && imageUrl) {
    const filterClass =
      guessCount === 0
        ? "silhouette-black"
        : BLUR_CLASSES[Math.min(guessCount, BLUR_CLASSES.length - 1)];

    return (
      <div className="relative flex items-center justify-center overflow-hidden rounded-lg border-2 border-ink/10 bg-white p-4 select-none">
        <Image
          src={imageUrl}
          alt=""
          width={256}
          height={256}
          className={`${imgClasses} transition-all duration-600 ${filterClass}`}
          draggable={false}
          priority
        />
      </div>
    );
  }

  // Default — question mark with hint button
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex h-48 w-48 items-center justify-center rounded-lg border-2 border-ink/10 bg-white sm:h-64 sm:w-64">
        <span className="font-[family-name:var(--font-display)] text-7xl text-grey-mid sm:text-8xl">
          ?
        </span>
      </div>
      {!revealed && (
        <button
          type="button"
          onClick={onUseHint}
          className="btn-press rounded-lg border-2 border-blue/20 bg-blue/10 px-4 py-2 text-sm font-semibold text-blue transition-colors hover:bg-blue/20"
        >
          Fá vísbendingu
        </button>
      )}
    </div>
  );
}
