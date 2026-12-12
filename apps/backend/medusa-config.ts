import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const stripeKey = process.env.STRIPE_API_KEY

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    // Render (URL externe) et la plupart des Postgres managés exigent SSL : DATABASE_SSL=true
    databaseDriverOptions: process.env.DATABASE_SSL === "true" ? { connection: { ssl: { rejectUnauthorized: false } } } : {},
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  admin: {
    backendUrl: process.env.BACKEND_URL,
    // Thème Elixir : ivoire / noir / or champagne
    vite: () => ({
      plugins: [
        {
          name: "elixir-admin-brand",
          transformIndexHtml(html: string) {
            const css = `:root{--bg-interactive:#0E0E0E;--fg-interactive:#8F7340;--fg-interactive-hover:#B8975A;--border-interactive:#B8975A;--bg-highlight:#F1E8D4;--bg-subtle:#F7F3EA;--bg-base:#FDFBF7;}.dark{--bg-interactive:#B8975A;--fg-interactive:#D9C396;--border-interactive:#B8975A;}`
            return html.replace(/<title>.*?<\/title>/, "<title>Elixir Parfumerie — Administration</title>").replace("</head>", `<style>${css}</style></head>`)
          },
        },
      ],
    }),
  },
  modules: [
    { resolve: "./src/modules/review" },
    { resolve: "./src/modules/newsletter" },
    { resolve: "./src/modules/cms" },
    // E-mails : Resend si RESEND_API_KEY est défini, sinon journal console (dev)
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            resolve: "./src/modules/email-provider",
            id: "elixir-email",
            options: { channels: ["email"], api_key: process.env.RESEND_API_KEY, from: process.env.EMAIL_FROM ?? "Elixir Parfumerie <onboarding@resend.dev>" },
          },
        ],
      },
    },
    // Paiements : "système" (= paiement à la livraison) + Stripe si une clé est fournie.
    {
      resolve: "@medusajs/medusa/payment",
      options: {
        providers: stripeKey
          ? [
              {
                resolve: "@medusajs/medusa/payment-stripe",
                id: "stripe",
                options: {
                  apiKey: stripeKey,
                  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
                  capture: true,
                },
              },
            ]
          : [],
      },
    },
  ],
})
