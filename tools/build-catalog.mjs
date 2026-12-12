// Génère apps/backend/src/scripts/data/catalog.json (données de démonstration).
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

const FAMILIES = {
  "Floral": { bg: "#F3E6E4", liquid: "#E9B7B2", text: "Un bouquet délicat où la fleur s'exprime avec noblesse." },
  "Boisé": { bg: "#E8E2D3", liquid: "#B79A6A", text: "Des bois précieux, chauds et profonds, travaillés en transparence." },
  "Ambré & Oriental": { bg: "#EFE0C8", liquid: "#C98A3C", text: "Une signature enveloppante d'ambre, de résines et d'épices douces." },
  "Frais & Hespéridé": { bg: "#E6EDE0", liquid: "#D6DB8A", text: "Une fraîcheur lumineuse, vibrante comme un matin de Méditerranée." },
  "Gourmand": { bg: "#EBDDD0", liquid: "#B9784A", text: "Une gourmandise sophistiquée, sensuelle sans jamais être sucrée à l'excès." },
  "Cuir & Épicé": { bg: "#E2DAD2", liquid: "#7A4B35", text: "Un caractère affirmé, entre cuir fauve et épices rares." },
}
const BRANDS = ["Elixir Maison", "Atelier Noor", "Domaine Atlas", "Jardin de Fès", "Maison Argan", "Les Absolus du Sud"]

// [handle, titre, marque, famille, genre, concentrations, tailles, prix 50ml EDP (MAD), tête, cœur, fond, accroche, ingrédients, drapeaux]
const P = [
 ["nuit-de-fes","Nuit de Fès","Jardin de Fès","Ambré & Oriental","Mixte",["EDP","Extrait"],[30,50,100],1890,["Safran","Bergamote"],["Rose de Damas","Oud"],["Ambre gris","Musc blanc"],"Une nuit d'été dans les jardins de la médina.","Alcool de grain, parfum, eau. Safran, rose de Damas, oud, ambre.",["bestseller"]],
 ["fleur-d-oranger","Fleur d'Oranger Absolue","Jardin de Fès","Floral","Femme",["EDT","EDP"],[30,50,100],1250,["Néroli","Mandarine"],["Fleur d'oranger","Jasmin sambac"],["Musc","Bois de cèdre"],"La fleur d'oranger de Fès, pure et solaire.","Alcool de grain, parfum, eau. Néroli, fleur d'oranger, jasmin.",["new"]],
 ["rose-de-damas","Rose de Damas","Atelier Noor","Floral","Femme",["EDP"],[30,50,100],1490,["Litchi","Poivre rose"],["Rose de Damas","Pivoine"],["Patchouli","Vanille"],"La rose dans toute sa splendeur veloutée.","Alcool de grain, parfum, eau. Rose, pivoine, patchouli.",["bestseller"]],
 ["oud-royal","Oud Royal","Les Absolus du Sud","Ambré & Oriental","Homme",["EDP","Extrait"],[50,100],2650,["Cardamome","Safran"],["Oud","Rose"],["Ambre","Santal","Cuir"],"Le roi des bois, dans un écrin d'épices.","Alcool de grain, parfum. Oud, santal, ambre, safran.",["bestseller"]],
 ["cedre-atlas","Cèdre de l'Atlas","Domaine Atlas","Boisé","Homme",["EDT","EDP"],[50,100],1390,["Genévrier","Citron"],["Cèdre de l'Atlas","Vétiver"],["Mousse de chêne","Ambre"],"La forêt de cèdres du Moyen Atlas au petit matin.","Alcool de grain, parfum, eau. Cèdre, vétiver, genévrier.",[]],
 ["santal-blanc","Santal Blanc","Elixir Maison","Boisé","Mixte",["EDP"],[30,50,100],1690,["Cardamome","Poire"],["Santal crémeux","Iris"],["Musc","Bois de cachemire"],"Un santal lacté, doux comme une peau.","Alcool de grain, parfum. Santal, iris, musc.",["new"]],
 ["ambre-sahara","Ambre Sahara","Domaine Atlas","Ambré & Oriental","Mixte",["EDP","Extrait"],[50,100],1790,["Encens","Orange sanguine"],["Labdanum","Cannelle"],["Ambre","Benjoin"],"Les dunes au coucher du soleil, chaudes et dorées.","Alcool de grain, parfum. Labdanum, encens, benjoin, ambre.",[]],
 ["agrumes-d-essaouira","Agrumes d'Essaouira","Maison Argan","Frais & Hespéridé","Mixte",["EDT"],[30,50,100],990,["Citron","Bergamote","Pamplemousse"],["Thé vert","Menthe"],["Musc blanc","Vétiver"],"L'air marin et les agrumes du Sud.","Alcool de grain, parfum, eau. Citron, bergamote, thé vert.",["new","bestseller"]],
 ["figue-de-taroudant","Figue de Taroudant","Maison Argan","Frais & Hespéridé","Femme",["EDT","EDP"],[30,50,100],1150,["Figue verte","Bergamote"],["Feuille de figuier","Coco"],["Bois de cèdre","Musc"],"Une figue lactée et verte, gorgée de soleil.","Alcool de grain, parfum, eau. Figue, coco, cèdre.",[]],
 ["vanille-d-argan","Vanille d'Argan","Maison Argan","Gourmand","Femme",["EDP"],[30,50,100],1350,["Amande","Poire"],["Vanille de Madagascar","Huile d'argan"],["Tonka","Praliné"],"Une vanille veloutée, enrichie d'huile d'argan.","Alcool de grain, parfum. Vanille, argan, fève tonka.",["bestseller"]],
 ["cafe-noir","Café Noir","Atelier Noor","Gourmand","Homme",["EDP"],[50,100],1450,["Café torréfié","Cardamome"],["Cacao","Cannelle"],["Vanille","Cuir"],"Un expresso serré, sombre et addictif.","Alcool de grain, parfum. Café, cacao, vanille, cuir.",[]],
 ["cuir-de-marrakech","Cuir de Marrakech","Les Absolus du Sud","Cuir & Épicé","Homme",["EDP","Extrait"],[50,100],2150,["Safran","Poivre noir"],["Cuir fauve","Cumin"],["Oud","Ambre"],"Les tanneries ocres, la peau, l'épice, la chaleur.","Alcool de grain, parfum. Cuir, safran, poivre, oud.",[]],
 ["poivre-et-safran","Poivre & Safran","Elixir Maison","Cuir & Épicé","Mixte",["EDP"],[30,50,100],1590,["Poivre rose","Safran"],["Iris","Cuir"],["Bois sec","Ambre"],"Le contraste précieux des épices et de l'iris.","Alcool de grain, parfum. Safran, poivre, iris.",["new"]],
 ["jasmin-de-nuit","Jasmin de Nuit","Atelier Noor","Floral","Femme",["EDP","Extrait"],[30,50,100],1550,["Mandarine","Fleur de tiaré"],["Jasmin sambac","Tubéreuse"],["Musc","Vanille"],"Un jasmin capiteux qui s'ouvre à la tombée du jour.","Alcool de grain, parfum. Jasmin, tubéreuse, musc.",["bestseller"]],
 ["iris-poudre","Iris Poudré","Elixir Maison","Floral","Femme",["EDP"],[30,50,100],1750,["Aldéhydes","Bergamote"],["Iris de Florence","Rose"],["Musc","Bois de santal"],"Une poudre d'iris à la douceur de cachemire.","Alcool de grain, parfum. Iris, rose, santal.",[]],
 ["the-a-la-menthe","Thé à la Menthe","Jardin de Fès","Frais & Hespéridé","Mixte",["EDT"],[30,50,100],950,["Menthe nanah","Citron vert"],["Thé vert","Gingembre"],["Musc blanc","Cèdre"],"Le rituel du thé, transposé en parfum.","Alcool de grain, parfum, eau. Menthe, thé, gingembre.",["bestseller"]],
 ["bois-de-thuya","Bois de Thuya","Domaine Atlas","Boisé","Homme",["EDT","EDP"],[50,100],1350,["Bergamote","Poivre"],["Thuya","Cyprès"],["Vétiver","Ambre"],"Le thuya d'Essaouira, bois sculpté et résineux.","Alcool de grain, parfum, eau. Thuya, cyprès, vétiver.",[]],
 ["miel-de-l-atlas","Miel de l'Atlas","Maison Argan","Gourmand","Mixte",["EDP"],[30,50,100],1490,["Safran","Orange"],["Miel","Fleur d'oranger"],["Cire d'abeille","Ambre"],"Le miel de montagne, doré et sauvage.","Alcool de grain, parfum. Miel, safran, cire d'abeille.",["new"]],
 ["encens-et-myrrhe","Encens & Myrrhe","Les Absolus du Sud","Ambré & Oriental","Mixte",["EDP","Extrait"],[50,100],2250,["Encens","Poivre rose"],["Myrrhe","Labdanum"],["Benjoin","Santal"],"Une prière de fumées sacrées.","Alcool de grain, parfum. Encens, myrrhe, labdanum, benjoin.",[]],
 ["pivoine-de-printemps","Pivoine de Printemps","Elixir Maison","Floral","Femme",["EDT","EDP"],[30,50,100],1190,["Pamplemousse","Pomme"],["Pivoine","Freesia"],["Musc blanc","Cèdre"],"Un premier matin de printemps dans le jardin.","Alcool de grain, parfum, eau. Pivoine, freesia, musc.",[]],
]

const SIZE_F = { 30: 0.7, 50: 1, 100: 1.65 }
const CONC_F = { EDT: 0.8, EDP: 1, Extrait: 1.5 }
const CONC_LABEL = { EDT: "Eau de Toilette", EDP: "Eau de Parfum", Extrait: "Extrait de Parfum" }

const perfumes = P.map(([handle, title, brand, family, gender, concs, sizes, base, top, heart, bottom, tagline, ingredients, flags], i) => ({
  kind: "perfume", handle, title, brand, family, gender, concentrations: concs, sizes, tagline, ingredients,
  notes: { top, heart, base: bottom }, flags, colors: FAMILIES[family], rank: i,
  description: `${tagline} ${FAMILIES[family].text} Notes de tête : ${top.join(", ")}. Notes de cœur : ${heart.join(", ")}. Notes de fond : ${bottom.join(", ")}.`,
  variants: concs.flatMap((c) => sizes.map((s) => ({
    size: `${s} ml`, concentration: c, sku: `ELX-${handle.toUpperCase().replace(/-/g, "").slice(0, 8)}-${c.toUpperCase()}-${s}`,
    price: Math.round((base * SIZE_F[s] * CONC_F[c]) / 10) * 10, weight: Math.round(180 + s * 2.2),
  }))),
}))

const gifts = [
  { kind: "gift", handle: "coffret-decouverte", title: "Coffret Découverte", brand: "Elixir Maison", tagline: "Cinq signatures en flacons de 10 ml.", price: 690, family: "Coffrets", colors: FAMILIES["Boisé"], flags: ["new"] },
  { kind: "gift", handle: "coffret-orient", title: "Coffret Orient", brand: "Les Absolus du Sud", tagline: "Oud Royal 50 ml, Encens & Myrrhe 10 ml, bougie parfumée.", price: 3190, family: "Coffrets", colors: FAMILIES["Ambré & Oriental"], flags: ["bestseller"] },
  { kind: "gift", handle: "coffret-jardin", title: "Coffret Jardin", brand: "Jardin de Fès", tagline: "Fleur d'Oranger 50 ml et crème parfumée pour le corps.", price: 1790, family: "Coffrets", colors: FAMILIES["Floral"], flags: [] },
  { kind: "gift", handle: "coffret-prestige", title: "Coffret Prestige", brand: "Elixir Maison", tagline: "Trois flacons de 30 ml dans un écrin gravé.", price: 2490, family: "Coffrets", colors: FAMILIES["Cuir & Épicé"], flags: ["bestseller"] },
  { kind: "gift", handle: "echantillon-signature", title: "Échantillon Signature (2 ml)", brand: "Elixir Maison", tagline: "Un échantillon au choix, déductible de votre première commande.", price: 40, family: "Échantillons", colors: FAMILIES["Frais & Hespéridé"], flags: [] },
  { kind: "gift", handle: "set-echantillons", title: "Set de 6 Échantillons", brand: "Elixir Maison", tagline: "Six échantillons de 2 ml pour trouver votre parfum.", price: 190, family: "Échantillons", colors: FAMILIES["Gourmand"], flags: [] },
  { kind: "gift", handle: "carte-cadeau", title: "Carte Cadeau Elixir", brand: "Elixir Maison", tagline: "Offrez le choix : une carte cadeau à valeur libre.", price: 500, family: "Coffrets", colors: FAMILIES["Floral"], flags: [], giftcard: true },
]
const out = { families: FAMILIES, brands: BRANDS, concLabel: CONC_LABEL, products: [...perfumes, ...gifts] }
const dest = path.join(root, "apps/backend/src/scripts/data/catalog.json")
fs.writeFileSync(dest, JSON.stringify(out, null, 1))
console.log("catalog.json :", out.products.length, "produits")
