"use client";

const SESSION_TOKEN_KEY = "kronan-session-token";
const STREAK_KEY = "kronan-streak";
const LAST_WIN_DATE_KEY = "kronan-last-win-date";

/** Get or create a session token stored in localStorage */
export function getSessionToken(): string {
  if (typeof window === "undefined") return "";

  let token = localStorage.getItem(SESSION_TOKEN_KEY);
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(SESSION_TOKEN_KEY, token);
  }
  return token;
}

/** Get the current win streak from localStorage */
export function getStreak(): number {
  if (typeof window === "undefined") return 0;
  return parseInt(localStorage.getItem(STREAK_KEY) || "0", 10);
}

/** Update the streak after a win */
export function recordWin(dateStr: string): void {
  if (typeof window === "undefined") return;

  const lastWinDate = localStorage.getItem(LAST_WIN_DATE_KEY);
  const yesterday = new Date(dateStr);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  if (lastWinDate === yesterdayStr) {
    // Consecutive day — increment streak
    const streak = getStreak() + 1;
    localStorage.setItem(STREAK_KEY, streak.toString());
  } else if (lastWinDate !== dateStr) {
    // Not consecutive — reset to 1
    localStorage.setItem(STREAK_KEY, "1");
  }

  localStorage.setItem(LAST_WIN_DATE_KEY, dateStr);
}

/** Reset streak on a loss */
export function recordLoss(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STREAK_KEY, "0");
}
