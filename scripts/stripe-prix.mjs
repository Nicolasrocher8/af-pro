// Crée chez Stripe (mode test seulement) le produit « MyCadet Premium » et ses deux prix.
// Usage : npm run stripe:prix   (lit STRIPE_SECRET_KEY dans .env.local ; la clé n'est jamais affichée)
// Peut être relancé : ce qui existe déjà n'est pas recréé.
import Stripe from "stripe";

const cle = process.env.STRIPE_SECRET_KEY ?? "";
if (!cle.startsWith("sk_test_") && !cle.startsWith("rk_test_")) {
  console.error("Il faut une clé de TEST (sk_test_…) dans .env.local. Rien n'a été créé.");
  process.exit(1);
}
const stripe = new Stripe(cle);

const OFFRES = [
  { cle: "af-pro-mensuel", montant: 999, intervalle: "month", nom: "Premium mensuel" },
  { cle: "af-pro-annuel", montant: 7900, intervalle: "year", nom: "Premium annuel" },
];

const existants = await stripe.prices.list({ lookup_keys: OFFRES.map((o) => o.cle), active: true, limit: 10 });
let produit = existants.data[0]?.product;
if (!produit) {
  const trouves = await stripe.products.search({ query: "metadata['af_pro']:'premium'" });
  produit = trouves.data[0]?.id ?? (await stripe.products.create({ name: "MyCadet Premium", metadata: { af_pro: "premium" } })).id;
}
for (const o of OFFRES) {
  if (existants.data.some((p) => p.lookup_key === o.cle)) {
    console.log(`Déjà là : ${o.nom}`);
    continue;
  }
  await stripe.prices.create({
    product: typeof produit === "string" ? produit : produit.id,
    currency: "eur",
    unit_amount: o.montant,
    recurring: { interval: o.intervalle },
    lookup_key: o.cle,
    nickname: o.nom,
  });
  console.log(`Créé : ${o.nom} (${(o.montant / 100).toFixed(2).replace(".", ",")} €)`);
}
console.log("Terminé.");
