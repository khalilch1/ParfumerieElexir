import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

/** Limiteur de débit en mémoire (une instance). En production multi-instances, utiliser Redis. */
export function rateLimit({ windowMs, max }: { windowMs: number; max: number }) {
  const hits = new Map<string, { n: number; reset: number }>()
  return (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.ip || "unknown"
    const key = `${ip}:${req.path}`
    const now = Date.now()
    const entry = hits.get(key)
    if (!entry || entry.reset < now) {
      hits.set(key, { n: 1, reset: now + windowMs })
    } else if (++entry.n > max) {
      res.setHeader("Retry-After", Math.ceil((entry.reset - now) / 1000))
      return res.status(429).json({ message: "Trop de requêtes, veuillez réessayer dans un instant." })
    }
    if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k)
    next()
  }
}

export const stripHtml = (s: string) => s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()
