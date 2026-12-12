import {
  authenticate,
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
} from "@medusajs/framework/http"
import { z } from "zod"
import { rateLimit } from "../lib/rate-limit"
import { roleGuard } from "../lib/roles"

export const PostReviewSchema = z.object({
  product_id: z.string().min(3).max(100),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional(),
  content: z.string().min(10).max(2000),
  author_name: z.string().min(2).max(80),
  email: z.string().email().max(160).optional(),
})
export const PostNewsletterSchema = z.object({ email: z.string().email().max(160) })
export const UpdateReviewSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  featured: z.boolean().optional(),
})

export const PageSchema = z.object({ slug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/), title: z.string().min(1).max(160), body: z.string().max(50000), meta_description: z.string().max(300).nullish(), published: z.boolean().optional() })
export const BannerSchema = z.object({ key: z.string().max(40).optional(), eyebrow: z.string().max(120).nullish(), title: z.string().min(1).max(200), subtitle: z.string().max(400).nullish(), image_url: z.string().max(500).nullish(), cta_label: z.string().max(60).nullish(), cta_href: z.string().max(300).nullish(), position: z.number().int().optional(), active: z.boolean().optional() })

export default defineMiddlewares({
  routes: [
    // Rôles & permissions : appliqués à toute l'API d'administration
    { matcher: "/admin/*", middlewares: [authenticate("user", ["session", "bearer", "api-key"], { allowUnauthenticated: true }), roleGuard] },
    {
      method: ["POST"],
      matcher: "/store/search",
      middlewares: [configureStoreSearch({ allowed_indexes: { product: true } })],
    },
    {
      method: ["POST"],
      matcher: "/store/reviews",
      middlewares: [rateLimit({ windowMs: 60_000, max: 5 }), validateAndTransformBody(PostReviewSchema)],
    },
    {
      method: ["POST"],
      matcher: "/store/newsletter",
      middlewares: [rateLimit({ windowMs: 60_000, max: 5 }), validateAndTransformBody(PostNewsletterSchema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/reviews/:id",
      middlewares: [validateAndTransformBody(UpdateReviewSchema)],
    },
    { method: ["POST"], matcher: "/admin/cms/pages", middlewares: [validateAndTransformBody(PageSchema)] },
    { method: ["POST"], matcher: "/admin/cms/pages/:id", middlewares: [validateAndTransformBody(PageSchema.partial())] },
    { method: ["POST"], matcher: "/admin/cms/banners", middlewares: [validateAndTransformBody(BannerSchema)] },
    { method: ["POST"], matcher: "/admin/cms/banners/:id", middlewares: [validateAndTransformBody(BannerSchema.partial())] },
    // Anti-force brute sur la connexion / l'inscription / la réinitialisation de mot de passe
    { method: ["POST"], matcher: "/auth/*", middlewares: [rateLimit({ windowMs: 60_000, max: 20 })] },
  ],
})
