import Reveal from "@modules/common/components/reveal"

const TIERS = [
  { key: "notes_top", label: "Notes de tête", sub: "Les premières minutes", w: "w-[46%]" },
  { key: "notes_heart", label: "Notes de cœur", sub: "Le caractère du parfum", w: "w-[72%]" },
  { key: "notes_base", label: "Notes de fond", sub: "Le sillage, pendant des heures", w: "w-full" },
]

/** Pyramide olfactive : trois étages, de la tête au fond. */
export default function OlfactivePyramid({ metadata }: { metadata: Record<string, string> }) {
  if (!metadata.notes_top && !metadata.notes_heart && !metadata.notes_base) return null
  return (
    <section aria-labelledby="pyramide" className="py-16 border-t hairline">
      <p className="eyebrow">Composition</p>
      <h2 id="pyramide" className="display-md mt-2 mb-10">La pyramide olfactive</h2>
      <div className="flex flex-col items-center gap-3" data-testid="olfactive-pyramid">
        {TIERS.map((t, i) => (
          <Reveal key={t.key} delay={i * 0.15} className={`${t.w} max-w-2xl`}>
            <div className="border border-gold/60 bg-ivory-dark/60 px-4 py-5 text-center" style={{ clipPath: undefined }}>
              <p className="text-[10px] tracking-[0.3em] uppercase text-gold-dark">{t.label}</p>
              <p className="font-display text-xl mt-1">{metadata[t.key]}</p>
              <p className="text-[11px] text-ui-fg-muted mt-1">{t.sub}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
