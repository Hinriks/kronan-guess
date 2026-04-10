export default function HowToPlay() {
  return (
    <div className="space-y-4">
      <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
        Hvernig á að spila
      </h2>

      <p className="text-sm text-grey-dark">
        Finndu hvaða vara frá Krónan er vara dagsins. Leitaðu að vöru, veldu
        hana og fáðu vísbendingar. Þú færð 6 tilraunir á dag.
      </p>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-ink">Vísbendingar</h3>

        <div className="space-y-2 text-sm">
          {/* Category */}
          <div className="flex items-center gap-3 rounded-lg border-2 border-ink/10 bg-white p-3">
            <div className="flex gap-1.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-green text-sm text-white">
                ✓
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-red/15 text-sm text-red">
                ✗
              </span>
            </div>
            <div>
              <span className="font-semibold">Flokkur</span>
              <p className="text-grey-dark">
                Er varan í sama flokki? Grænt = rétt, rautt = rangt.
              </p>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3 rounded-lg border-2 border-ink/10 bg-white p-3">
            <div className="flex gap-1.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-green text-sm text-white">
                ✓
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-yellow/30 text-sm text-ink">
                ⬆
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-yellow/30 text-sm text-ink">
                ⬇
              </span>
            </div>
            <div>
              <span className="font-semibold">Verð</span>
              <p className="text-grey-dark">
                Grænt = verð innan 5%. Ör upp = rétta varan er dýrari. Ör
                niður = ódýrari.
              </p>
            </div>
          </div>

          {/* Country */}
          <div className="flex items-center gap-3 rounded-lg border-2 border-ink/10 bg-white p-3">
            <div className="flex gap-1.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-green text-sm text-white">
                ✓
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-red/15 text-sm text-red">
                ✗
              </span>
            </div>
            <div>
              <span className="font-semibold">Upprunaland</span>
              <p className="text-grey-dark">
                Er varan frá sama landi? Grænt = rétt, rautt = rangt.
              </p>
            </div>
          </div>

          {/* Tags */}
          <div className="flex items-center gap-3 rounded-lg border-2 border-ink/10 bg-white p-3">
            <div className="flex gap-1.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-green/20 text-xs font-bold text-green">
                3
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-grey-light text-xs font-bold text-grey-mid">
                0
              </span>
            </div>
            <div>
              <span className="font-semibold">Merkingar</span>
              <p className="text-grey-dark">
                Fjöldi sameiginlegra merkja (t.d. lífrænt, skráargatið). Hærri
                tala = nær lausninni.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-ink">Vísbending</h3>
        <p className="text-sm text-grey-dark">
          Smelltu á „Fá vísbendingu" til að sjá skuggamynd af vörunni. Með
          hverri röngri giskun kemst meira af myndinni í ljós.
        </p>
      </div>

      <p className="text-center text-xs text-grey-mid">
        Ný vara á hverjum degi — komdu aftur á morgun!
      </p>
    </div>
  );
}
