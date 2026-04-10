"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import type { ProductSearchResult } from "@/types";

interface GuessInputProps {
  onGuess: (sku: string) => void;
  disabled: boolean;
  guessedSkus: Set<string>;
}

export default function GuessInput({
  onGuess,
  disabled,
  guessedSkus,
}: GuessInputProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductSearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const search = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    setLoading(true);
    setShowDropdown(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data: ProductSearchResult[] = await res.json();
        setResults(data);
        setShowDropdown(data.length > 0);
        setSelectedIndex(-1);
      }
    } catch {
      setShowDropdown(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(value), 300);
  };

  const selectProduct = (product: ProductSearchResult) => {
    if (guessedSkus.has(product.sku)) return;
    setQuery("");
    setResults([]);
    setShowDropdown(false);
    onGuess(product.sku);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown) return;

    const selectableResults = results.filter((r) => !guessedSkus.has(r.sku));

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev < selectableResults.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      e.preventDefault();
      const product = selectableResults[selectedIndex];
      if (product) selectProduct(product);
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setShowDropdown(true)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          disabled={disabled}
          placeholder="Leitaðu að vöru..."
          className="w-full rounded-lg border-2 border-ink/15 bg-white px-4 py-3 text-sm font-medium text-ink placeholder:text-grey-mid focus:border-blue focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          autoComplete="off"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-grey-mid border-t-blue" />
          </div>
        )}
      </div>

      {showDropdown && (
        <ul className="absolute z-40 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border-2 border-ink/10 bg-white shadow-[4px_4px_0px_0px_rgba(26,26,46,0.08)]">
          {loading &&
            ["a", "b", "c", "d"].map((id, i) => (
              <li
                key={id}
                className={`flex items-center gap-3 px-3 py-2.5 ${i < 3 ? "border-b border-ink/5" : ""}`}
              >
                <div className="h-9 w-9 animate-pulse rounded bg-grey-light" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-3/4 animate-pulse rounded bg-grey-light" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-grey-light" />
                </div>
              </li>
            ))}
          {!loading && results.map((product, i) => {
            const isGuessed = guessedSkus.has(product.sku);
            const selectableIndex = results
              .filter((r) => !guessedSkus.has(r.sku))
              .indexOf(product);
            const isSelected = selectableIndex === selectedIndex;

            return (
              <li key={product.sku}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectProduct(product);
                  }}
                  disabled={isGuessed}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors ${
                    isGuessed
                      ? "cursor-not-allowed opacity-40"
                      : isSelected
                        ? "bg-yellow/20"
                        : "hover:bg-grey-light/50"
                  } ${i < results.length - 1 ? "border-b border-ink/5" : ""}`}
                >
                  {product.thumbnail_url ? (
                    <Image
                      src={product.thumbnail_url}
                      alt={product.name}
                      width={36}
                      height={36}
                      className="h-9 w-9 rounded object-contain"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded bg-grey-light text-sm">
                      🛒
                    </div>
                  )}
                  <span className="truncate font-medium">{product.name}</span>
                  {isGuessed && (
                    <span className="ml-auto text-xs text-grey-mid">
                      Þegar giskað
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
