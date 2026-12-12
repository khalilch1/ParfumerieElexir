"use client"

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import Image from "next/image"
import { useRef } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type HeroBanner = { eyebrow?: string | null; title: string; subtitle?: string | null; image_url?: string | null; cta_label?: string | null; cta_href?: string | null }

const DEFAULT: HeroBanner = { eyebrow: "Nouvelle création · Eau de parfum", title: "Nuit de Fès, l'éclat d'un secret", subtitle: "Safran, rose de Damas et ambre gris : une nuit d'été dans les jardins de la médina.", image_url: "/images/hero.jpg", cta_label: "Découvrir", cta_href: "/products/nuit-de-fes" }

export default function Hero({ banner }: { banner?: HeroBanner | null }) {
  const b = { ...DEFAULT, ...(banner ?? {}) }
  const [first, ...rest] = b.title.split(",")
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"])
  return (
    <section ref={ref} className="relative h-[86svh] min-h-[560px] overflow-hidden bg-noir text-ivory" aria-label="Présentation">
      <motion.div style={{ y }} className="absolute inset-0">
        <Image src={b.image_url || "/images/hero.jpg"} alt="" fill priority sizes="100vw" className="object-cover object-[70%_center] opacity-90" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-noir/85 via-noir/40 to-transparent" />
      <div className="relative content-container h-full flex flex-col justify-center max-w-[1440px]">
        <motion.p initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }} className="eyebrow !text-gold">
          {b.eyebrow}
        </motion.p>
        <motion.h1 initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.4, ease: [0.2, 0.7, 0.2, 1] }} className="display-xl mt-5 max-w-3xl">
          {rest.length ? <>{first},<br /><em className="italic font-light">{rest.join(",").trim()}</em></> : b.title}
        </motion.h1>
        <motion.p initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 0.8 }} className="mt-6 max-w-md text-ivory/80 font-light leading-relaxed">
          {b.subtitle}
        </motion.p>
        <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 1 }} className="mt-10 flex flex-wrap gap-4">
          {b.cta_label && <LocalizedClientLink href={b.cta_href || "/store"} className="btn-luxe" style={{ background: "#B8975A", borderColor: "#B8975A", color: "#0E0E0E" }}>{b.cta_label}</LocalizedClientLink>}
          <LocalizedClientLink href="/store" className="btn-luxe btn-luxe-light">Tous les parfums</LocalizedClientLink>
        </motion.div>
      </div>
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.4em] text-ivory/60 hidden md:block" aria-hidden>DÉFILER</div>
    </section>
  )
}
