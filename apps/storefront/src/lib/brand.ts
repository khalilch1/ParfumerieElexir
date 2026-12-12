export const BRAND = {
  name: "Elixir Parfumerie",
  shortName: "Elixir",
  tagline: "Parfumerie de création — Casablanca",
  freeShippingThreshold: 1000, // MAD
  currency: "MAD",
  email: "contact@elixir-parfumerie.ma",
  phone: "+212 5 22 00 00 00",
  address: "Boulevard d'Anfa, 20000 Casablanca, Maroc",
  giftWrapPrice: 50,
} as const

export const FAMILY_IMAGES: Record<string, string> = {
  floral: "/images/family-floral.jpg",
  boise: "/images/family-boise.jpg",
  "ambre-oriental": "/images/family-ambre-oriental.jpg",
  "frais-hesperide": "/images/family-frais-hesperide.jpg",
  gourmand: "/images/family-gourmand.jpg",
  "cuir-epice": "/images/family-cuir-epice.jpg",
}

export const NAV_LINKS = [
  { href: "/store", label: "Tous les parfums" },
  { href: "/collections/nouveautes", label: "Nouveautés" },
  { href: "/collections/best-sellers", label: "Best-sellers" },
  { href: "/categories/familles-olfactives", label: "Familles olfactives" },
  { href: "/marques", label: "Marques" },
  { href: "/collections/coffrets-cadeaux", label: "Coffrets cadeaux" },
  { href: "/categories/echantillons", label: "Échantillons" },
  { href: "/promotions", label: "Promotions" },
]
export const GIFT_WRAP_HANDLE = "emballage-cadeau"
