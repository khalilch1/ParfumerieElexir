import { Button, Text } from "@react-email/components"
import { render } from "@react-email/render"
import * as React from "react"
import { GOLD, Layout, h1, mad } from "./layout"

type Item = { title: string; variant?: string; quantity: number; total: number }
export type OrderEmail = { display_id: number; name: string; items: Item[]; total: number; shipping: string; address: string; payment: string; gift_message?: string; tracking?: string; trackingUrl?: string; storeUrl: string }

const Items = ({ items }: { items: Item[] }) => (
  <table width="100%" style={{ borderCollapse: "collapse", margin: "12px 0" }}>
    <tbody>
      {items.map((i, k) => (
        <tr key={k} style={{ borderBottom: "1px solid #eee" }}>
          <td style={{ padding: "8px 0" }}>{i.title}{i.variant ? <span style={{ color: "#777" }}> — {i.variant}</span> : null}<br /><span style={{ color: "#777", fontSize: 12 }}>Quantité : {i.quantity}</span></td>
          <td style={{ textAlign: "right" }}>{mad(i.total)}</td>
        </tr>
      ))}
    </tbody>
  </table>
)

const Summary = ({ o }: { o: OrderEmail }) => (
  <>
    <Items items={o.items} />
    <Text><strong>Total TTC : {mad(o.total)}</strong> (TVA 20 % incluse)</Text>
    <Text>Livraison : {o.shipping}<br />Adresse : {o.address}<br />Paiement : {o.payment}</Text>
    {o.gift_message ? <Text style={{ fontStyle: "italic", borderLeft: `2px solid ${GOLD}`, paddingLeft: 10 }}>Message cadeau : « {o.gift_message} »</Text> : null}
  </>
)

export const templates = {
  "order-placed": (o: OrderEmail) => ({
    subject: `Confirmation de votre commande n° ${o.display_id}`,
    el: <Layout preview={`Commande n° ${o.display_id} confirmée`}><Text style={h1}>Merci {o.name},</Text><Text>Votre commande n° {o.display_id} est bien enregistrée. Nous préparons votre colis avec soin.</Text><Summary o={o} /></Layout>,
  }),
  "shipment-created": (o: OrderEmail) => ({
    subject: `Votre commande n° ${o.display_id} est expédiée`,
    el: <Layout preview="Votre colis est en route"><Text style={h1}>Votre colis est en route</Text><Text>Bonne nouvelle {o.name}, la commande n° {o.display_id} vient d&apos;être expédiée.{o.tracking ? ` Numéro de suivi : ${o.tracking}.` : ""}</Text>{o.trackingUrl ? <Button href={o.trackingUrl} style={{ background: "#0E0E0E", color: "#fff", padding: "12px 22px" }}>Suivre mon colis</Button> : null}<Summary o={o} /></Layout>,
  }),
  "order-delivered": (o: OrderEmail) => ({
    subject: `Commande n° ${o.display_id} livrée — votre avis nous intéresse`,
    el: <Layout preview="Votre commande est livrée"><Text style={h1}>Livrée !</Text><Text>Nous espérons que vos parfums vous enchantent. Votre avis aide d&apos;autres clients à choisir : partagez-le sur la fiche produit. Vous disposez de 14 jours pour exercer votre droit de rétractation.</Text><Button href={o.storeUrl} style={{ background: "#0E0E0E", color: "#fff", padding: "12px 22px" }}>Donner mon avis</Button></Layout>,
  }),
  "order-canceled": (o: OrderEmail) => ({
    subject: `Commande n° ${o.display_id} annulée`,
    el: <Layout preview="Commande annulée"><Text style={h1}>Commande annulée</Text><Text>Votre commande n° {o.display_id} a été annulée. Si un paiement avait été effectué, le remboursement sera traité sous 5 à 10 jours ouvrés.</Text></Layout>,
  }),
  welcome: (o: { email: string; storeUrl: string }) => ({
    subject: "Bienvenue chez Elixir Parfumerie",
    el: <Layout preview="Bienvenue"><Text style={h1}>Bienvenue dans la maison</Text><Text>Merci de votre inscription. Utilisez le code <strong style={{ color: GOLD }}>BIENVENUE10</strong> pour 10 % sur votre première commande.</Text><Button href={o.storeUrl} style={{ background: "#0E0E0E", color: "#fff", padding: "12px 22px" }}>Découvrir la collection</Button></Layout>,
  }),
  "abandoned-cart": (o: { name?: string; items: Item[]; cartUrl: string }) => ({
    subject: "Vous avez oublié quelque chose…",
    el: <Layout preview="Votre panier vous attend"><Text style={h1}>Votre panier vous attend</Text><Text>{o.name ? `${o.name}, ` : ""}ces parfums sont toujours disponibles :</Text><Items items={o.items} /><Button href={o.cartUrl} style={{ background: "#0E0E0E", color: "#fff", padding: "12px 22px" }}>Reprendre ma commande</Button></Layout>,
  }),
} as const

export async function renderEmail<K extends keyof typeof templates>(key: K, props: Parameters<(typeof templates)[K]>[0]) {
  const t = (templates[key] as (p: any) => { subject: string; el: React.ReactElement })(props)
  return { subject: t.subject, html: await render(t.el) }
}
