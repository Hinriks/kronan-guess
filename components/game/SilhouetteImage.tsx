"use client";

import Image from "next/image";

interface SilhouetteImageProps {
  imageUrl: string | null;
  revealed: boolean;
  hintUsed: boolean;
  onUseHint: () => void;
}

export default function SilhouetteImage({
  imageUrl,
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

  // Hint used — show max blurred image (static, doesn't change with guesses)
  if (hintUsed && imageUrl) {
    return (
      <div className="relative flex items-center justify-center overflow-hidden rounded-lg border-2 border-ink/10 bg-white p-4 select-none">
        <Image
          src={imageUrl}
          alt=""
          width={256}
          height={256}
          className={`${imgClasses} reveal-filter-0`}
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
