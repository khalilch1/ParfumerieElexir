import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Cormorant_Garamond, Jost } from "next/font/google"
import "styles/globals.css"
import "styles/theme.css"
import CookieBanner from "@modules/common/components/cookie-banner"

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
})
const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-jost",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: { default: "Elixir Parfumerie — Parfums de création", template: "%s | Elixir Parfumerie" },
  description:
    "Elixir Parfumerie, maison de parfums de création à Casablanca. Eaux de parfum, extraits, coffrets cadeaux. Livraison au Maroc.",
  openGraph: { siteName: "Elixir Parfumerie", locale: "fr_MA", type: "website" },
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-mode="light" className={`${cormorant.variable} ${jost.variable}`}>
      <body>
        <main className="relative">{props.children}</main>
        <CookieBanner />
      </body>
    </html>
  )
}
