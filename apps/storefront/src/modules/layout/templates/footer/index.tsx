import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Newsletter from "@modules/home/components/newsletter"
import { BRAND } from "@lib/brand"

const COLS = [
  {
    title: "Boutique",
    links: [
      ["/store", "Tous les parfums"],
      ["/collections/nouveautes", "Nouveautés"],
      ["/collections/best-sellers", "Best-sellers"],
      ["/collections/coffrets-cadeaux", "Coffrets cadeaux"],
      ["/categories/echantillons", "Échantillons"],
      ["/promotions", "Promotions"],
    ],
  },
  {
    title: "La maison",
    links: [
      ["/a-propos", "Notre histoire"],
      ["/marques", "Nos marques"],
      ["/faq", "Questions fréquentes"],
      ["/contact", "Contact"],
    ],
  },
  {
    title: "Informations",
    links: [
      ["/livraison-retours", "Livraison & retours"],
      ["/cgv", "Conditions générales de vente"],
      ["/mentions-legales", "Mentions légales"],
      ["/confidentialite", "Confidentialité & cookies"],
    ],
  },
]

export default function Footer() {
  return (
    <footer className="bg-noir text-ivory mt-32" data-testid="footer">
      <div className="content-container py-20 grid gap-16 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <p className="font-display text-4xl tracking-[0.35em]">ELIXIR</p>
          <p className="text-[10px] tracking-[0.5em] text-gold mt-1">PARFUMERIE</p>
          <p className="mt-8 font-display text-2xl font-light max-w-sm">Recevez nos nouveautés et un échantillon offert.</p>
          <div className="mt-6"><Newsletter /></div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 text-sm font-light">
          {COLS.map((c) => (
            <div key={c.title}>
              <h3 className="eyebrow !text-gold mb-5 font-sans">{c.title}</h3>
              <ul className="flex flex-col gap-3 text-ivory/80">
                {c.links.map(([href, label]) => (
                  <li key={href}><LocalizedClientLink href={href} className="hover:text-gold transition">{label}</LocalizedClientLink></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-ivory/15">
        <div className="content-container py-6 flex flex-col md:flex-row gap-3 justify-between text-xs text-ivory/60">
          <p>© {new Date().getFullYear()} {BRAND.name} · {BRAND.address}</p>
          <p>Prix TTC (TVA 20 % incluse) · Paiement sécurisé · Droit de rétractation de 14 jours</p>
        </div>
      </div>
    </footer>
  )
}
