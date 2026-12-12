import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ChartBar } from "@medusajs/icons"
import { Badge, Container, Heading, Table, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { sdk } from "../../lib/sdk"

type Stats = {
  days: number; revenue: number; orders: number; average_basket: number
  series: { date: string; revenue: number; orders: number }[]
  top_products: { title: string; quantity: number; revenue: number }[]
  low_stock: { sku?: string; title?: string; available: number }[]
  low_stock_threshold: number
}

const mad = (n: number) => `${Math.round(n).toLocaleString("fr-FR")} MAD`

const Chart = ({ data }: { data: Stats["series"] }) => {
  const W = 760, H = 180, P = 28
  const max = Math.max(1, ...data.map((d) => d.revenue))
  const step = (W - P * 2) / Math.max(1, data.length - 1)
  const pts = data.map((d, i) => [P + i * step, H - P - (d.revenue / max) * (H - P * 2)])
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Chiffre d'affaires par jour">
      {[0, 0.5, 1].map((t) => <line key={t} x1={P} x2={W - P} y1={H - P - t * (H - P * 2)} y2={H - P - t * (H - P * 2)} stroke="#e4e4e7" strokeDasharray="3 3" />)}
      <path d={`${path} L${P + (data.length - 1) * step},${H - P} L${P},${H - P} Z`} fill="#B8975A" opacity="0.12" />
      <path d={path} fill="none" stroke="#B8975A" strokeWidth="2" />
      <text x={P} y={12} fontSize="10" fill="#71717a">{mad(max)}</text>
      <text x={P} y={H - 8} fontSize="10" fill="#71717a">{data[0]?.date}</text>
      <text x={W - P} y={H - 8} fontSize="10" fill="#71717a" textAnchor="end">{data[data.length - 1]?.date}</text>
    </svg>
  )
}

const DashboardPage = () => {
  const [days, setDays] = useState(30)
  const { data, isLoading } = useQuery<Stats>({
    queryKey: ["elixir-stats", days],
    queryFn: () => sdk.client.fetch(`/admin/elixir/stats?days=${days}`),
  })
  return (
    <div className="flex flex-col gap-4">
      <Container className="p-0">
        <div className="flex items-center justify-between px-6 py-4">
          <Heading>Tableau de bord Elixir</Heading>
          <div className="flex gap-2">
            {[7, 30, 90].map((d) => (
              <button key={d} onClick={() => setDays(d)} className={`px-3 py-1 rounded-md text-sm border ${days === d ? "bg-ui-bg-interactive text-ui-fg-on-color" : "bg-ui-bg-base"}`}>{d} j</button>
            ))}
          </div>
        </div>
        {isLoading || !data ? <Text className="px-6 pb-6">Chargement…</Text> : (
          <>
            <div className="grid grid-cols-3 gap-4 px-6 pb-4">
              {[["Chiffre d'affaires", mad(data.revenue)], ["Commandes", String(data.orders)], ["Panier moyen", mad(data.average_basket)]].map(([k, v]) => (
                <div key={k} className="rounded-lg border p-4"><Text size="small" className="text-ui-fg-subtle">{k}</Text><Heading level="h2" className="mt-1">{v}</Heading></div>
              ))}
            </div>
            <div className="px-6 pb-6"><Chart data={data.series} /></div>
          </>
        )}
      </Container>
      {data && (
        <div className="grid grid-cols-2 gap-4">
          <Container className="p-0">
            <div className="px-6 py-4"><Heading level="h2">Meilleures ventes</Heading></div>
            <Table>
              <Table.Header><Table.Row><Table.HeaderCell>Produit</Table.HeaderCell><Table.HeaderCell>Qté</Table.HeaderCell><Table.HeaderCell>CA</Table.HeaderCell></Table.Row></Table.Header>
              <Table.Body>
                {data.top_products.length === 0 && <Table.Row><Table.Cell>Aucune vente sur la période</Table.Cell><Table.Cell /><Table.Cell /></Table.Row>}
                {data.top_products.map((p) => <Table.Row key={p.title}><Table.Cell>{p.title}</Table.Cell><Table.Cell>{p.quantity}</Table.Cell><Table.Cell>{mad(p.revenue)}</Table.Cell></Table.Row>)}
              </Table.Body>
            </Table>
          </Container>
          <Container className="p-0">
            <div className="px-6 py-4"><Heading level="h2">Alertes de stock bas</Heading><Text size="small" className="text-ui-fg-subtle">Seuil : {data.low_stock_threshold} unités</Text></div>
            <Table>
              <Table.Header><Table.Row><Table.HeaderCell>Référence</Table.HeaderCell><Table.HeaderCell>Disponible</Table.HeaderCell></Table.Row></Table.Header>
              <Table.Body>
                {data.low_stock.length === 0 && <Table.Row><Table.Cell>Aucune alerte</Table.Cell><Table.Cell /></Table.Row>}
                {data.low_stock.map((s, i) => <Table.Row key={i}><Table.Cell>{s.sku ?? s.title}</Table.Cell><Table.Cell><Badge color={s.available <= 0 ? "red" : "orange"}>{s.available}</Badge></Table.Cell></Table.Row>)}
              </Table.Body>
            </Table>
          </Container>
        </div>
      )}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Tableau de bord", icon: ChartBar })
export default DashboardPage
