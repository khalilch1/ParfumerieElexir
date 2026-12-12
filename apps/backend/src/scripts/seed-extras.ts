/**
 * Contenu éditorial (pages, bannière d'accueil) et produit « Emballage cadeau ».
 * Les textes juridiques sont des MODÈLES à faire valider/compléter avant la mise en ligne.
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, ProductStatus } from "@medusajs/framework/utils"
import { createProductsWorkflow, createProductTagsWorkflow } from "@medusajs/medusa/core-flows"
import { CMS_MODULE } from "../modules/cms"
import type CmsModuleService from "../modules/cms/service"

const SOC = "Elixir Parfumerie SARL (société fictive de démonstration)"

const PAGES: Record<string, { title: string; description: string; body: string }> = {
  "a-propos": {
    title: "Notre histoire",
    description: "Elixir Parfumerie, maison de parfums de création née à Casablanca.",
    body: `Elixir Parfumerie est née d'une conviction : un parfum est une mémoire que l'on porte sur soi.

## Un atelier à Casablanca
Nos parfumeurs composent chaque fragrance à partir de matières nobles — rose de Damas, oud, safran, fleur d'oranger de Fès, cèdre de l'Atlas — sélectionnées auprès de producteurs partenaires.

## Le temps, premier ingrédient
Chaque jus macère plusieurs semaines avant d'être filtré, puis assemblé à la main dans nos flacons.

## Nos engagements
- Des formules concentrées, pensées pour durer
- Des flacons rechargeables et des écrins en papier certifié
- Un service client dédié, par téléphone et par email`,
  },
  faq: {
    title: "Questions fréquentes",
    description: "Réponses sur les commandes, la livraison, les retours et les parfums.",
    body: `## Quelle différence entre EDT, EDP et Extrait ?
L'Eau de Toilette (EDT) est la plus légère, l'Eau de Parfum (EDP) la plus polyvalente, l'Extrait de Parfum le plus concentré et le plus tenace.

## Comment choisir mon parfum ?
Commencez par notre **Set de 6 échantillons** : testez chez vous pendant plusieurs jours. Le prix du set est déductible de votre première commande.

## Quels sont les délais de livraison ?
Commande préparée sous 24 h. Livraison en 3 à 5 jours ouvrés avec Amana, 24 à 48 h avec Chronopost Express dans les grandes villes. Retrait gratuit en boutique à Casablanca.

## À partir de quel montant la livraison est-elle offerte ?
Dès **1 000 MAD** d'achats avec Amana, dès **2 500 MAD** avec Chronopost Express.

## Puis-je payer à la livraison ?
Oui, le paiement à la livraison est proposé partout au Maroc. Le paiement par carte bancaire est également disponible.

## Puis-je retourner un parfum ?
Oui, sous **14 jours** après réception, produit neuf, non ouvert et dans son emballage d'origine.

## Proposez-vous l'emballage cadeau ?
Oui : ajoutez l'emballage cadeau (50 MAD) et un message personnalisé directement dans votre panier.`,
  },
  "livraison-retours": {
    title: "Livraison & retours",
    description: "Transporteurs, tarifs, délais et conditions de retour.",
    body: `## Modes de livraison au Maroc
| Mode | Délai | Tarif | Offert dès |
|---|---|---|---|
| Amana — Standard | 3 à 5 jours ouvrés | 35 MAD | 1 000 MAD |
| Chronopost — Express | 24 à 48 h | 70 MAD | 2 500 MAD |
| Retrait en boutique (Casablanca) | Sous 24 h | Gratuit | — |

Les commandes passées avant 14 h (jours ouvrés) sont expédiées le jour même. Un email avec numéro de suivi vous est envoyé à l'expédition.

## Droit de rétractation — 14 jours
Vous disposez de 14 jours à compter de la réception pour retourner votre commande, sans justification. Le produit doit être neuf, non ouvert et dans son emballage d'origine. Les frais de retour sont à votre charge, sauf produit défectueux ou erreur de notre part.

## Comment retourner ?
Depuis votre compte, rubrique *Commandes*, ou en nous écrivant à contact@elixir-parfumerie.ma. Le remboursement intervient sous 14 jours après réception du colis, par le même moyen de paiement.

## Colis endommagé
Signalez-le sous 48 h avec photos : nous remplaçons ou remboursons.`,
  },
  cgv: {
    title: "Conditions générales de vente",
    description: "Conditions générales de vente d'Elixir Parfumerie.",
    body: `> Modèle de démonstration : à faire valider par un conseil juridique avant mise en production.

## 1. Vendeur
${SOC}, Boulevard d'Anfa, 20000 Casablanca, Maroc. Email : contact@elixir-parfumerie.ma.

## 2. Produits et prix
Les prix sont indiqués en dirhams marocains (MAD), toutes taxes comprises (TVA 20 %). Elixir Parfumerie se réserve le droit de modifier ses prix à tout moment ; le prix applicable est celui affiché au moment de la commande.

## 3. Commande
La commande est validée après confirmation du paiement (ou de la commande pour le paiement à la livraison). Un email de confirmation est envoyé.

## 4. Paiement
Par carte bancaire (paiement sécurisé 3D Secure) ou à la livraison en espèces. Les données bancaires ne sont jamais conservées par Elixir Parfumerie.

## 5. Livraison
Voir la page *Livraison & retours*. Les délais sont indicatifs.

## 6. Droit de rétractation
14 jours à compter de la réception, selon les modalités de la page *Livraison & retours*.

## 7. Garanties et responsabilité
Tout produit défectueux sera remplacé ou remboursé. La responsabilité d'Elixir Parfumerie ne saurait être engagée en cas d'usage non conforme.

## 8. Données personnelles
Voir la *Politique de confidentialité*.

## 9. Droit applicable
Droit marocain. Tribunaux compétents : Casablanca.`,
  },
  "mentions-legales": {
    title: "Mentions légales",
    description: "Informations légales sur l'éditeur du site.",
    body: `> Modèle de démonstration : compléter avec les informations réelles de la société.

**Éditeur :** ${SOC}
**Adresse :** Boulevard d'Anfa, 20000 Casablanca, Maroc
**Email :** contact@elixir-parfumerie.ma — **Téléphone :** +212 5 22 00 00 00
**RC / ICE / IF :** à compléter
**Directeur de la publication :** à compléter

**Hébergement :** à compléter (hébergeur du site et de la base de données).

## Propriété intellectuelle
L'ensemble des contenus (textes, visuels, marque Elixir Parfumerie) est protégé. Toute reproduction sans autorisation est interdite.`,
  },
  confidentialite: {
    title: "Confidentialité & cookies",
    description: "Comment nous traitons vos données personnelles et vos cookies.",
    body: `> Modèle de démonstration : à adapter au traitement réel (CNDP — loi 09-08, et RGPD le cas échéant).

## Données collectées
Identité, coordonnées, adresses, historique de commandes, adresse email pour la newsletter (avec votre consentement).

## Finalités
Gestion des commandes et de la livraison, service client, prévention de la fraude, communication commerciale (avec consentement).

## Durée de conservation
Données de commande : 5 ans. Données de prospection : 3 ans après le dernier contact.

## Vos droits
Accès, rectification, effacement, opposition, portabilité. Depuis votre compte (*Profil → Mes données*), vous pouvez **exporter** ou **supprimer** vos données, ou nous écrire à contact@elixir-parfumerie.ma.

## Cookies
- **Essentiels** (panier, connexion) : toujours actifs.
- **Mesure d'audience** : uniquement avec votre accord, modifiable à tout moment.

Aucun cookie publicitaire n'est utilisé.`,
  },
  contact: {
    title: "Contact",
    description: "Contactez le service client d'Elixir Parfumerie.",
    body: `Une question sur une commande, un conseil pour choisir votre parfum ? Notre équipe vous répond sous 24 h ouvrées.

- **Email :** contact@elixir-parfumerie.ma
- **Téléphone :** +212 5 22 00 00 00 (du lundi au samedi, 10 h – 19 h)
- **Boutique :** Boulevard d'Anfa, 20000 Casablanca

Indiquez votre numéro de commande pour un traitement plus rapide.`,
  },
}

export default async function seedExtras({ container }: ExecArgs) {
  const cms: CmsModuleService = container.resolve(CMS_MODULE)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  for (const [slug, p] of Object.entries(PAGES)) {
    const [exists] = await cms.listContentPages({ slug })
    if (!exists) await cms.createContentPages({ slug, title: p.title, body: p.body, meta_description: p.description, published: true })
  }
  if (!(await cms.listBanners({ key: "hero" }, { take: 1 })).length) {
    await cms.createBanners({
      key: "hero", eyebrow: "Nouvelle création · Eau de parfum", title: "Nuit de Fès, l'éclat d'un secret",
      subtitle: "Safran, rose de Damas et ambre gris : une nuit d'été dans les jardins de la médina, composée à Casablanca.",
      image_url: "/images/hero.jpg", cta_label: "Découvrir", cta_href: "/products/nuit-de-fes", position: 0, active: true,
    })
  }
  logger.info("Pages éditoriales et bannière d'accueil prêtes.")

  // Produit « Emballage cadeau » (service ajouté au panier)
  const { data: existing } = await query.graph({ entity: "product", fields: ["id"], filters: { handle: "emballage-cadeau" } })
  if (!existing.length) {
    const { data: sc } = await query.graph({ entity: "sales_channel", fields: ["id"] })
    const { data: prof } = await query.graph({ entity: "shipping_profile", fields: ["id"] })
    const { data: tags } = await query.graph({ entity: "product_tag", fields: ["id", "value"], filters: { value: "Service" } })
    let tagId = (tags as any[])[0]?.id
    if (!tagId) {
      const { result } = await createProductTagsWorkflow(container).run({ input: { product_tags: [{ value: "Service" }] } })
      tagId = result[0].id
    }
    await createProductsWorkflow(container).run({
      input: {
        products: [{
          title: "Emballage cadeau", handle: "emballage-cadeau", status: ProductStatus.PUBLISHED,
          description: "Papier texturé ivoire, ruban or champagne et carte de vœux.",
          options: [{ title: "Format", values: ["Standard"] }],
          tags: [{ id: tagId }],
          shipping_profile_id: (prof as any[])[0].id,
          sales_channels: [{ id: (sc as any[])[0].id }],
          variants: [{ title: "Standard", sku: "ELX-EMBALLAGE", manage_inventory: false, options: { Format: "Standard" }, prices: [{ amount: 50, currency_code: "mad" }] }],
        } as any],
      },
    })
    logger.info("Produit « Emballage cadeau » créé.")
  }
}
