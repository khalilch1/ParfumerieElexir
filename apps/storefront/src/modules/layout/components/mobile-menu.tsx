"use client"

import * as Dialog from "@radix-ui/react-dialog"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useState } from "react"
import { NAV_LINKS } from "@lib/brand"


export default function MobileMenu() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="p-2 -ml-2 small:hidden" aria-label="Ouvrir le menu" data-testid="nav-menu-button">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M3 8h18M3 16h12" /></svg>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-noir/50" />
        <Dialog.Content className="fixed inset-y-0 left-0 z-[61] w-[86%] max-w-sm bg-ivory p-8 flex flex-col" aria-describedby={undefined}>
          <Dialog.Title className="eyebrow mb-8">Menu</Dialog.Title>
          <nav className="flex flex-col gap-5">
            {NAV_LINKS.map((l) => (
              <LocalizedClientLink key={l.href} href={l.href} onClick={() => setOpen(false)} className="font-display text-3xl font-light">
                {l.label}
              </LocalizedClientLink>
            ))}
          </nav>
          <div className="mt-auto pt-8 border-t hairline text-sm flex flex-col gap-3">
            <LocalizedClientLink href="/account" onClick={() => setOpen(false)}>Mon compte</LocalizedClientLink>
            <LocalizedClientLink href="/favoris" onClick={() => setOpen(false)}>Mes favoris</LocalizedClientLink>
            <LocalizedClientLink href="/contact" onClick={() => setOpen(false)}>Contact</LocalizedClientLink>
          </div>
          <Dialog.Close className="absolute top-5 right-5 p-2" aria-label="Fermer"><span aria-hidden className="text-2xl">×</span></Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
