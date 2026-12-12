"use client"

import * as Dialog from "@radix-ui/react-dialog"
import Image from "next/image"
import { useState } from "react"

type Img = { id?: string; url: string }

/** Galerie : grande image avec zoom au survol (desktop) et plein écran au clic. */
export default function Gallery({ images, title }: { images: Img[]; title: string }) {
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState({ x: 50, y: 50, zoom: false })
  const current = images[active] ?? images[0]
  if (!current) return <div className="aspect-[4/5] bg-ivory-dark" />

  return (
    <div className="flex flex-col-reverse small:flex-row gap-4" data-testid="product-gallery">
      {images.length > 1 && (
        <ul className="flex small:flex-col gap-3" aria-label="Miniatures">
          {images.map((img, i) => (
            <li key={img.url}>
              <button onClick={() => setActive(i)} aria-label={`Voir l'image ${i + 1}`} aria-current={i === active}
                className={`relative block h-20 w-16 overflow-hidden border transition ${i === active ? "border-noir" : "border-transparent opacity-70 hover:opacity-100"}`}>
                <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <button
            className="relative flex-1 aspect-[4/5] overflow-hidden bg-ivory-dark cursor-zoom-in"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, zoom: true })
            }}
            onMouseLeave={() => setPos((p) => ({ ...p, zoom: false }))}
            aria-label="Agrandir l'image"
          >
            <Image src={current.url} alt={title} fill priority sizes="(max-width:1024px) 100vw, 55vw"
              className="object-cover transition-transform duration-300 ease-out"
              style={{ transform: pos.zoom ? "scale(1.9)" : "scale(1)", transformOrigin: `${pos.x}% ${pos.y}%` }} />
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-noir/90" />
          <Dialog.Content className="fixed inset-0 z-[71] grid place-items-center p-4" aria-describedby={undefined}>
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            <div className="relative h-[88vh] w-[min(92vw,70vh)]">
              <Image src={current.url} alt={title} fill sizes="90vw" className="object-contain" />
            </div>
            <Dialog.Close className="absolute top-5 right-6 text-ivory text-4xl" aria-label="Fermer">×</Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
