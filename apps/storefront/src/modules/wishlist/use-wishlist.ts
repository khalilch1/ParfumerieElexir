"use client"

import { useCallback, useEffect, useState } from "react"

const KEY = "elixir_wishlist"
const EVT = "elixir:wishlist"

const read = (): string[] => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]") } catch { return [] }
}

/** Liste de souhaits stockée dans le navigateur (synchronisée entre onglets et composants). */
export function useWishlist() {
  const [ids, setIds] = useState<string[]>([])
  useEffect(() => {
    setIds(read())
    const sync = () => setIds(read())
    window.addEventListener(EVT, sync)
    window.addEventListener("storage", sync)
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener("storage", sync) }
  }, [])
  const toggle = useCallback((id: string) => {
    const cur = read()
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    localStorage.setItem(KEY, JSON.stringify(next))
    window.dispatchEvent(new Event(EVT))
  }, [])
  return { ids, has: (id: string) => ids.includes(id), toggle }
}
