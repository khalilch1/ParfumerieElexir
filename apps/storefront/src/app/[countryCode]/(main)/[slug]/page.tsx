import { Metadata } from "next"
import { notFound } from "next/navigation"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { sdk } from "@lib/config"

export const revalidate = 60

type Page = { slug: string; title: string; body: string; meta_description?: string | null }

const getPage = (slug: string) =>
  sdk.client.fetch<{ page: Page }>(`/store/pages/${slug}`, { next: { revalidate: 60 } } as any).then((r) => r.page).catch(() => null)

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = await getPage((await props.params).slug)
  if (!page) return {}
  return { title: page.title, description: page.meta_description ?? undefined }
}

export default async function ContentPage(props: { params: Promise<{ slug: string }> }) {
  const page = await getPage((await props.params).slug)
  if (!page) notFound()
  return (
    <article className="content-container max-w-3xl py-16 small:py-24" data-testid="policy-page">
      <p className="eyebrow">Elixir Parfumerie</p>
      <h1 className="display-lg mt-3 mb-4">{page.title}</h1>
      <div className="rule-gold mb-10" />
      <div className="prose-elixir">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{page.body}</ReactMarkdown>
      </div>
    </article>
  )
}
