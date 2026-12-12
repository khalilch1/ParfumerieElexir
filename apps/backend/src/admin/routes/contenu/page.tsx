import { defineRouteConfig } from "@medusajs/admin-sdk"
import { DocumentText } from "@medusajs/icons"
import { Button, Container, Heading, Input, Label, Switch, Text, Textarea, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { sdk } from "../../lib/sdk"

type Page = { id: string; slug: string; title: string; body: string; meta_description?: string | null; published: boolean }
type Banner = { id: string; key: string; eyebrow?: string | null; title: string; subtitle?: string | null; image_url?: string | null; cta_label?: string | null; cta_href?: string | null; active: boolean }

function PageEditor({ page }: { page: Page }) {
  const qc = useQueryClient()
  const [f, setF] = useState(page)
  const save = useMutation({
    mutationFn: () => sdk.client.fetch(`/admin/cms/pages/${page.id}`, { method: "POST", body: { title: f.title, body: f.body, meta_description: f.meta_description, published: f.published } }),
    onSuccess: () => { toast.success(`Page « ${f.title} » enregistrée`); qc.invalidateQueries({ queryKey: ["cms-pages"] }) },
    onError: (e: Error) => toast.error(e.message),
  })
  return (
    <details className="px-6 py-3 group">
      <summary className="cursor-pointer flex items-center justify-between"><span><strong>{page.title}</strong> <Text size="small" className="inline text-ui-fg-subtle">/{page.slug}</Text></span></summary>
      <div className="mt-4 grid gap-3">
        <div><Label>Titre</Label><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div><Label>Contenu (Markdown : ## titre, **gras**, - liste)</Label><Textarea rows={14} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></div>
        <div><Label>Description SEO</Label><Input value={f.meta_description ?? ""} onChange={(e) => setF({ ...f, meta_description: e.target.value })} /></div>
        <div className="flex items-center gap-2"><Switch checked={f.published} onCheckedChange={(v) => setF({ ...f, published: v })} /><Label>Publiée</Label></div>
        <div><Button onClick={() => save.mutate()} isLoading={save.isPending}>Enregistrer</Button></div>
      </div>
    </details>
  )
}

function BannerEditor({ banner }: { banner: Banner }) {
  const qc = useQueryClient()
  const [f, setF] = useState(banner)
  const save = useMutation({
    mutationFn: () => sdk.client.fetch(`/admin/cms/banners/${banner.id}`, { method: "POST", body: { eyebrow: f.eyebrow, title: f.title, subtitle: f.subtitle, image_url: f.image_url, cta_label: f.cta_label, cta_href: f.cta_href, active: f.active } }),
    onSuccess: () => { toast.success("Bannière enregistrée"); qc.invalidateQueries({ queryKey: ["cms-banners"] }) },
    onError: (e: Error) => toast.error(e.message),
  })
  const field = (k: keyof Banner, label: string, ph?: string) => (
    <div><Label>{label}</Label><Input value={(f[k] as string) ?? ""} placeholder={ph} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>
  )
  return (
    <div className="px-6 py-4 grid gap-3">
      <Text size="small" className="text-ui-fg-subtle">Bannière « {banner.key} » — le titre peut contenir une virgule : la partie après la virgule s&apos;affiche en italique.</Text>
      {field("eyebrow", "Sur-titre")}{field("title", "Titre")}{field("subtitle", "Texte")}
      {field("image_url", "Image (URL ou /images/hero.jpg)", "https://…")}
      <div className="grid grid-cols-2 gap-3">{field("cta_label", "Libellé du bouton")}{field("cta_href", "Lien du bouton", "/products/nuit-de-fes")}</div>
      <div className="flex items-center gap-2"><Switch checked={f.active} onCheckedChange={(v) => setF({ ...f, active: v })} /><Label>Active</Label></div>
      <div><Button onClick={() => save.mutate()} isLoading={save.isPending}>Enregistrer</Button></div>
    </div>
  )
}

const ContentPageAdmin = () => {
  const qc = useQueryClient()
  const pages = useQuery<{ items: Page[] }>({ queryKey: ["cms-pages"], queryFn: () => sdk.client.fetch("/admin/cms/pages") })
  const banners = useQuery<{ items: Banner[] }>({ queryKey: ["cms-banners"], queryFn: () => sdk.client.fetch("/admin/cms/banners") })
  const [slug, setSlug] = useState("")
  const create = useMutation({
    mutationFn: () => sdk.client.fetch("/admin/cms/pages", { method: "POST", body: { slug, title: slug, body: "## Nouveau titre\n\nVotre texte…", published: false } }),
    onSuccess: () => { setSlug(""); qc.invalidateQueries({ queryKey: ["cms-pages"] }) },
    onError: (e: Error) => toast.error(e.message),
  })
  return (
    <div className="flex flex-col gap-4">
      <Container className="p-0">
        <div className="px-6 py-4"><Heading>Bannière d&apos;accueil</Heading></div>
        {(banners.data?.items ?? []).map((b) => <BannerEditor key={b.id} banner={b} />)}
      </Container>
      <Container className="p-0 divide-y">
        <div className="px-6 py-4 flex items-end justify-between gap-4">
          <div><Heading>Pages éditoriales</Heading><Text size="small" className="text-ui-fg-subtle">À propos, FAQ, livraison, CGV… visibles sur la boutique à l&apos;adresse /ma/&lt;identifiant&gt;.</Text></div>
          <div className="flex gap-2 items-end"><div><Label>Nouvelle page (identifiant)</Label><Input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="ma-page" /></div><Button variant="secondary" disabled={!slug} onClick={() => create.mutate()}>Créer</Button></div>
        </div>
        {(pages.data?.items ?? []).map((p) => <PageEditor key={p.id} page={p} />)}
      </Container>
      <Container><a className="underline text-ui-fg-interactive" href="/admin/newsletter" download>Exporter les abonnés à la newsletter (CSV)</a></Container>
    </div>
  )
}

export const config = defineRouteConfig({ label: "Contenu", icon: DocumentText })
export default ContentPageAdmin
