/**
 * Données de démonstration — Elixir Parfumerie.
 *
 *   npm run seed            (depuis apps/backend)
 *
 * Crée : boutique MAD, région Maroc (TVA 20 % incluse), transporteurs,
 * 20 parfums + coffrets + échantillons, catégories, collections, marques
 * (types de produit), promotions, vente flash et stocks.
 * Le script s'arrête sans rien faire si la région « Maroc » existe déjà.
 */
import fs from "node:fs"
import path from "node:path"
import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createCollectionsWorkflow,
  createCustomerGroupsWorkflow,
  createInventoryLevelsWorkflow,
  createPriceListsWorkflow,
  updatePricePreferencesWorkflow,
  createProductCategoriesWorkflow,
  createProductTagsWorkflow,
  createProductsWorkflow,
  createPromotionsWorkflow,
  createCampaignsWorkflow,
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  createApiKeysWorkflow,
  updateStoresWorkflow,
  createSalesChannelsWorkflow,
} from "@medusajs/medusa/core-flows"
import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies"

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:9000"
const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

async function safe0(fn: () => Promise<unknown>, logger: any) { try { await fn() } catch (e: any) { logger.warn(`Préférence de prix : ${e.message}`) } }

export default async function seed({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const productModule = container.resolve(Modules.PRODUCT)
  const fulfillmentModule = container.resolve(Modules.FULFILLMENT)

  const { data: existing } = await query.graph({ entity: "region", fields: ["id"], filters: { name: "Maroc" } })
  if (existing.length) {
    logger.info("Région « Maroc » déjà présente : seed ignoré.")
    return
  }

  const catalog = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "src/scripts/data/catalog.json"), "utf8")
  )

  // ---------------------------------------------------------------- boutique
  logger.info("Boutique et canal de vente…")
  const { data: stores } = await query.graph({ entity: "store", fields: ["id", "default_sales_channel_id"] })
  const store = stores[0]
  let salesChannelId = store.default_sales_channel_id as string | null
  if (!salesChannelId) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: { salesChannelsData: [{ name: "Boutique en ligne", description: "elixir-parfumerie.ma" }] },
    })
    salesChannelId = result[0].id
  }
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        name: "Elixir Parfumerie",
        supported_currencies: [{ currency_code: "mad", is_default: true }],
        default_sales_channel_id: salesChannelId!,
      },
    },
  })

  const { data: keys } = await query.graph({ entity: "api_key", fields: ["id", "token"], filters: { type: "publishable" } })
  let publishable = keys[0]
  if (!publishable) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: { api_keys: [{ title: "Vitrine Elixir", type: "publishable", created_by: "" }] },
    })
    publishable = result[0] as any
  }
  await linkSalesChannelsToApiKeyWorkflow(container).run({ input: { id: publishable.id, add: [salesChannelId!] } })

  // ------------------------------------------------------------ région & TVA
  logger.info("Région Maroc (MAD, TVA 20 % incluse)…")
  const paymentProviders = ["pp_system_default"]
  if (process.env.STRIPE_API_KEY) paymentProviders.push("pp_stripe_stripe")
  const { result: regions } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Maroc",
          currency_code: "mad",
          countries: ["ma"],
          payment_providers: paymentProviders,
          metadata: {
            ...DEFAULT_REGION_STORE_POLICIES,
            return_window_days: 14,
            free_returns: false,
            shipping_rate: 35,
            free_shipping_threshold: 1000,
            handling_days_min: 0,
            handling_days_max: 1,
            transit_days_min: 2,
            transit_days_max: 4,
          },
        },
      ],
    },
  })
  const region = regions[0]
  await createTaxRegionsWorkflow(container).run({
    input: [
      {
        country_code: "ma",
        provider_id: "tp_system",
        default_tax_rate: { rate: 20, code: "TVA20", name: "TVA 20 %" },
      },
    ],
  })
  await safe0(() => updatePricePreferencesWorkflow(container).run({ input: { selector: { attribute: "region_id", value: region.id }, update: { is_tax_inclusive: true } } }), logger)
  await safe0(() => updatePricePreferencesWorkflow(container).run({ input: { selector: { attribute: "currency_code", value: "mad" }, update: { is_tax_inclusive: true } } }), logger)

  // -------------------------------------------------- stock & livraison
  logger.info("Entrepôt et transporteurs…")
  const { result: [stockLocation] } = await createStockLocationsWorkflow(container).run({
    input: {
      locations: [
        { name: "Boutique & atelier — Casablanca", address: { city: "Casablanca", country_code: "MA", address_1: "Boulevard d'Anfa" } },
      ],
    },
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })
  await linkSalesChannelsToStockLocationWorkflow(container).run({ input: { id: stockLocation.id, add: [salesChannelId!] } })

  const { data: profiles } = await query.graph({ entity: "shipping_profile", fields: ["id"] })
  const shippingProfile = profiles[0]
  const fulfillmentSet = await fulfillmentModule.createFulfillmentSets({
    name: "Livraison Maroc",
    type: "shipping",
    service_zones: [{ name: "Maroc", geo_zones: [{ country_code: "ma", type: "country" }] }],
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  })

  const FREE_FROM = 1000
  const option = (name: string, code: string, description: string, amount: number, freeFrom?: number) => ({
    name,
    price_type: "flat" as const,
    provider_id: "manual_manual",
    service_zone_id: fulfillmentSet.service_zones[0].id,
    shipping_profile_id: shippingProfile.id,
    type: { label: name, description, code },
    prices: [
      { currency_code: "mad", amount },
      { region_id: region.id, amount },
      ...(freeFrom
        ? [
            { currency_code: "mad", amount: 0, rules: [{ attribute: "item_total", operator: "gte" as const, value: freeFrom }] },
            { region_id: region.id, amount: 0, rules: [{ attribute: "item_total", operator: "gte" as const, value: freeFrom }] },
          ]
        : []),
    ],
    rules: [
      { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
      { attribute: "is_return", value: "false", operator: "eq" as const },
    ],
  })
  try {
    await createShippingOptionsWorkflow(container).run({
      input: [
        option("Amana — Standard", "amana", "Livraison en 3 à 5 jours ouvrés. Offerte dès 1 000 MAD.", 35, FREE_FROM),
        option("Chronopost — Express", "chronopost", "Livraison en 24 à 48 h dans les grandes villes.", 70, 2500),
        option("Retrait en boutique — Casablanca", "pickup", "Retrait gratuit : Boulevard d'Anfa, Casablanca (sous 24 h).", 0),
      ],
    })
  } catch (e: any) {
    logger.warn(`Options de livraison avec seuil refusées (${e.message}) — création sans seuil.`)
    await createShippingOptionsWorkflow(container).run({
      input: [
        option("Amana — Standard", "amana", "Livraison en 3 à 5 jours ouvrés.", 35),
        option("Chronopost — Express", "chronopost", "Livraison en 24 à 48 h dans les grandes villes.", 70),
        option("Retrait en boutique — Casablanca", "pickup", "Retrait gratuit : Boulevard d'Anfa, Casablanca.", 0),
      ],
    })
  }

  // ------------------------------------------------ catégories, collections
  logger.info("Catégories, collections, marques, tags…")
  const familyNames: string[] = Object.keys(catalog.families)
  const { result: parentCats } = await createProductCategoriesWorkflow(container).run({
    input: {
      product_categories: [
        { name: "Familles olfactives", handle: "familles-olfactives", is_active: true },
        { name: "Coffrets", handle: "coffrets", is_active: true },
        { name: "Échantillons", handle: "echantillons", is_active: true },
      ],
    },
  })
  const parent = parentCats.find((c) => c.handle === "familles-olfactives")!
  const { result: familyCats } = await createProductCategoriesWorkflow(container).run({
    input: {
      product_categories: familyNames.map((n) => ({ name: n, handle: slug(n), is_active: true, parent_category_id: parent.id })),
    },
  })
  const catByName: Record<string, string> = {}
  for (const c of [...parentCats, ...familyCats]) catByName[c.name] = c.id

  const { result: collections } = await createCollectionsWorkflow(container).run({
    input: {
      collections: [
        { title: "Nouveautés", handle: "nouveautes" },
        { title: "Best-sellers", handle: "best-sellers" },
        { title: "Coffrets cadeaux", handle: "coffrets-cadeaux" },
        { title: "Ventes flash", handle: "ventes-flash" },
        { title: "Collection signature", handle: "collection-signature" },
      ],
    },
  })
  const col = (handle: string) => collections.find((c) => c.handle === handle)!.id

  const types = await productModule.createProductTypes(catalog.brands.map((b: string) => ({ value: b })))
  const typeByBrand: Record<string, string> = Object.fromEntries(types.map((t) => [t.value, t.id]))

  const tagValues = ["Femme", "Homme", "Mixte", "Nouveau", "Best-seller", "Cadeau", "Échantillon"]
  const { result: tags } = await createProductTagsWorkflow(container).run({
    input: { product_tags: tagValues.map((value) => ({ value })) },
  })
  const tagId = (v: string) => tags.find((t) => t.value === v)!.id

  // ------------------------------------------------------------- produits
  logger.info("Produits (20 parfums, coffrets, échantillons)…")
  const urls = (h: string) => [`${BACKEND_URL}/static/products/${h}-1.jpg`, `${BACKEND_URL}/static/products/${h}-2.jpg`]
  const flashHandles = ["agrumes-d-essaouira", "figue-de-taroudant", "the-a-la-menthe"]
  const saleHandles = ["rose-de-damas", "cedre-atlas", "pivoine-de-printemps"]

  const productsInput = catalog.products.map((p: any) => {
    const isPerfume = p.kind === "perfume"
    const productTags = [] as { id: string }[]
    if (isPerfume) productTags.push({ id: tagId(p.gender) })
    if (p.flags.includes("new")) productTags.push({ id: tagId("Nouveau") })
    if (p.flags.includes("bestseller")) productTags.push({ id: tagId("Best-seller") })
    if (!isPerfume) productTags.push({ id: tagId(p.family === "Échantillons" ? "Échantillon" : "Cadeau") })

    let collection_id: string | undefined
    if (flashHandles.includes(p.handle)) collection_id = col("ventes-flash")
    else if (p.flags.includes("new")) collection_id = col("nouveautes")
    else if (p.flags.includes("bestseller")) collection_id = col("best-sellers")
    else if (!isPerfume && p.family === "Coffrets") collection_id = col("coffrets-cadeaux")
    else collection_id = col("collection-signature")
    if (!isPerfume && p.family === "Coffrets") collection_id = col("coffrets-cadeaux")

    let options: { title: string; values: string[] }[]
    let variants: any[]
    if (isPerfume) {
      options = [
        { title: "Contenance", values: p.sizes.map((s: number) => `${s} ml`) },
        { title: "Concentration", values: p.concentrations },
      ]
      variants = p.variants.map((v: any) => ({
        title: `${v.size} · ${v.concentration}`,
        sku: v.sku,
        weight: v.weight,
        manage_inventory: true,
        options: { Contenance: v.size, Concentration: v.concentration },
        prices: [{ amount: v.price, currency_code: "mad" }],
      }))
    } else if (p.giftcard) {
      options = [{ title: "Montant", values: ["500 MAD", "1000 MAD", "2000 MAD"] }]
      variants = [500, 1000, 2000].map((a) => ({
        title: `${a} MAD`, sku: `ELX-CARTE-${a}`, manage_inventory: false, options: { Montant: `${a} MAD` },
        prices: [{ amount: a, currency_code: "mad" }],
      }))
    } else {
      options = [{ title: "Format", values: ["Standard"] }]
      variants = [{
        title: "Standard", sku: `ELX-${p.handle.toUpperCase().replace(/-/g, "").slice(0, 12)}`, manage_inventory: true,
        weight: 400, options: { Format: "Standard" }, prices: [{ amount: p.price, currency_code: "mad" }],
      }]
    }

    return {
      title: p.title,
      handle: p.handle,
      subtitle: p.tagline,
      description: p.description ?? p.tagline,
      status: ProductStatus.PUBLISHED,
      thumbnail: urls(p.handle)[0],
      images: urls(p.handle).map((url) => ({ url })),
      category_ids: [isPerfume ? catByName[p.family] : catByName[p.family]],
      collection_id,
      type_id: typeByBrand[p.brand],
      tags: productTags,
      options,
      variants,
      shipping_profile_id: shippingProfile.id,
      sales_channels: [{ id: salesChannelId! }],
      metadata: isPerfume
        ? {
            brand: p.brand,
            olfactive_family: p.family,
            gender: p.gender,
            notes_top: p.notes.top.join(", "),
            notes_heart: p.notes.heart.join(", "),
            notes_base: p.notes.base.join(", "),
            ingredients: p.ingredients,
            gift_wrap_available: "true",
          }
        : { brand: p.brand, gift_wrap_available: "false" },
    }
  })

  // Parfums + coffrets : par lots pour limiter la taille des transactions.
  for (let i = 0; i < productsInput.length; i += 9) {
    await createProductsWorkflow(container).run({ input: { products: productsInput.slice(i, i + 9) } })
  }

  // --------------------------------------------------------------- stocks
  logger.info("Stocks…")
  const { data: items } = await query.graph({
    entity: "inventory_item",
    fields: ["id", "sku"],
  })
  const lowStock = new Set(["ELX-OUDROYAL-EXTRAIT-50", "ELX-CAFENOIR-EDP-50"])
  let n = 0
  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: items.map((it: any) => {
        n++
        const qty = it.sku && lowStock.has(it.sku) ? 3 : 8 + ((n * 7) % 52)
        return { location_id: stockLocation.id, inventory_item_id: it.id, stocked_quantity: qty }
      }),
    },
  })

  // ---------------------------------------------- prix barrés (soldes d'hiver)
  logger.info("Soldes d'hiver (prix barrés)…")
  const { data: saleProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "variants.id", "variants.prices.amount"],
    filters: { handle: saleHandles },
  })
  const salePrices = saleProducts.flatMap((p: any) =>
    p.variants.map((v: any) => ({
      variant_id: v.id,
      currency_code: "mad",
      amount: Math.round((v.prices[0].amount * 0.8) / 10) * 10,
    }))
  )
  await createPriceListsWorkflow(container).run({
    input: {
      price_lists_data: [
        {
          title: "Soldes d'hiver",
          description: "−20 % sur une sélection de parfums",
          type: "sale" as any,
          status: "active" as any,
          prices: salePrices,
        } as any,
      ],
    },
  })

  // ---------------------------------------------------- clients, promotions
  await createCustomerGroupsWorkflow(container).run({
    input: { customersData: [{ name: "VIP" }, { name: "Nouveaux clients" }, { name: "Inactifs" }] },
  })

  logger.info("Promotions…")
  const flashEnds = new Date(Date.now() + 5 * 24 * 3600 * 1000)
  const safe = async (label: string, fn: () => Promise<unknown>) => {
    try { await fn(); logger.info(`  ✓ ${label}`) } catch (e: any) { logger.warn(`  ✗ ${label} : ${e.message}`) }
  }
  await safe("BIENVENUE10 (−10 %)", () =>
    createPromotionsWorkflow(container).run({
      input: { promotionsData: [{
        code: "BIENVENUE10", type: "standard", status: "active", is_automatic: false,
        application_method: { type: "percentage", target_type: "order", allocation: "across", value: 10, currency_code: "mad" },
      }] },
    }))
  await safe("LIVRAISONOFFERTE (livraison offerte)", () =>
    createPromotionsWorkflow(container).run({
      input: { promotionsData: [{
        code: "LIVRAISONOFFERTE", type: "standard", status: "active", is_automatic: false,
        application_method: { type: "percentage", target_type: "shipping_methods", allocation: "each", value: 100, max_quantity: 1, currency_code: "mad" },
      }] },
    }))
  await safe("−100 MAD dès 1 500 MAD (automatique)", () =>
    createPromotionsWorkflow(container).run({
      input: { promotionsData: [{
        code: "AUTO-100-DES-1500", type: "standard", status: "active", is_automatic: true,
        application_method: { type: "fixed", target_type: "order", allocation: "across", value: 100, currency_code: "mad" },
        rules: [{ attribute: "item_total", operator: "gte", values: ["1500"] }] as any,
      }] },
    }))
  await safe("Vente flash −15 % (campagne avec compte à rebours)", async () => {
    const { result: [campaign] } = await createCampaignsWorkflow(container).run({
      input: { campaignsData: [{
        name: "Vente flash", campaign_identifier: "VENTE-FLASH",
        description: "−15 % sur les fraîcheurs d'été",
        starts_at: new Date(), ends_at: flashEnds,
      }] },
    })
    await createPromotionsWorkflow(container).run({
      input: { promotionsData: [{
        code: "FLASH15", type: "standard", status: "active", is_automatic: true, campaign_id: campaign.id,
        application_method: {
          type: "percentage", target_type: "items", allocation: "each", value: 15, max_quantity: 10, currency_code: "mad",
          target_rules: [{ attribute: "items.product.collection_id", operator: "in", values: [col("ventes-flash")] }],
        },
      }] },
    })
  })
  await safe("2 achetés = 1 offert sur la collection signature", () =>
    createPromotionsWorkflow(container).run({
      input: { promotionsData: [{
        code: "2POUR1", type: "buyget", status: "active", is_automatic: false,
        application_method: {
          type: "percentage", target_type: "items", allocation: "each", value: 100, currency_code: "mad",
          apply_to_quantity: 1, max_quantity: 1, buy_rules_min_quantity: 2,
          target_rules: [{ attribute: "items.product.collection_id", operator: "in", values: [col("collection-signature")] }],
          buy_rules: [{ attribute: "items.product.collection_id", operator: "in", values: [col("collection-signature")] }],
        } as any,
      }] },
    }))

  logger.info("Seed terminé ✔")
  logger.info(`Clé publiable de la vitrine : ${(publishable as any).token ?? "(voir Admin → Paramètres → Clés API)"}`)
}
