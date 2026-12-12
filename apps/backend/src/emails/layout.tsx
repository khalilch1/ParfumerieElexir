import { Body, Container, Head, Hr, Html, Preview, Section, Text } from "@react-email/components"
import * as React from "react"

export const GOLD = "#B8975A"

export function Layout({ preview, children }: { preview: string; children: React.ReactNode }) {
  return (
    <Html lang="fr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ background: "#FAF7F2", fontFamily: "Georgia, 'Times New Roman', serif", margin: 0, padding: "32px 0", color: "#0E0E0E" }}>
        <Container style={{ maxWidth: 560, background: "#ffffff", padding: "40px 36px" }}>
          <Text style={{ textAlign: "center", letterSpacing: 6, fontSize: 20, margin: 0 }}>ELIXIR</Text>
          <Text style={{ textAlign: "center", letterSpacing: 4, fontSize: 10, color: GOLD, margin: "2px 0 24px" }}>PARFUMERIE</Text>
          <Hr style={{ borderColor: GOLD, margin: "0 0 24px" }} />
          <Section style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 14, lineHeight: "22px" }}>{children}</Section>
          <Hr style={{ borderColor: "#e8e2d6", margin: "28px 0 12px" }} />
          <Text style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 11, color: "#777", textAlign: "center" }}>
            Elixir Parfumerie · Boulevard d&apos;Anfa, Casablanca · Droit de rétractation de 14 jours
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const h1 = { fontSize: 24, fontWeight: 400, margin: "0 0 12px" } as const
export const mad = (n: number) => `${(Math.round(n * 100) / 100).toLocaleString("fr-FR")} MAD`
