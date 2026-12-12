"use client"

import { useEffect, useState } from "react"

export default function Countdown({ endsAt }: { endsAt: string }) {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, new Date(endsAt).getTime() - Date.now()))
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [endsAt])
  if (left === null) return <div className="h-12" />
  const d = Math.floor(left / 864e5), h = Math.floor((left % 864e5) / 36e5), m = Math.floor((left % 36e5) / 6e4), s = Math.floor((left % 6e4) / 1e3)
  const cell = (v: number, l: string) => (
    <div className="text-center w-14"><div className="font-display text-3xl tabular-nums">{String(v).padStart(2, "0")}</div><div className="text-[9px] tracking-[0.2em] uppercase text-ui-fg-muted">{l}</div></div>
  )
  return <div className="flex gap-2" role="timer" aria-label="Temps restant">{cell(d, "jours")}{cell(h, "heures")}{cell(m, "min")}{cell(s, "sec")}</div>
}
