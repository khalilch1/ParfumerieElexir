import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ChatBubbleLeftRight } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Table, Text, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { sdk } from "../../lib/sdk"

type Review = { id: string; product_title?: string; rating: number; title?: string; content: string; author_name: string; status: string; featured: boolean }

const ReviewsPage = () => {
  const qc = useQueryClient()
  const [status, setStatus] = useState("pending")
  const { data } = useQuery<{ reviews: Review[]; count: number }>({
    queryKey: ["reviews", status],
    queryFn: () => sdk.client.fetch(`/admin/reviews?status=${status}`),
  })
  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: object }) => sdk.client.fetch(`/admin/reviews/${id}`, { method: "POST", body }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["reviews"] }); toast.success("Avis mis à jour") },
  })
  const remove = useMutation({
    mutationFn: (id: string) => sdk.client.fetch(`/admin/reviews/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews"] }),
  })
  return (
    <Container className="p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div><Heading>Avis clients</Heading><Text size="small" className="text-ui-fg-subtle">Modérez les avis avant publication sur la boutique.</Text></div>
        <div className="flex gap-2">
          {[["pending", "En attente"], ["approved", "Publiés"], ["rejected", "Refusés"]].map(([k, l]) => (
            <Button key={k} size="small" variant={status === k ? "primary" : "secondary"} onClick={() => setStatus(k)}>{l}</Button>
          ))}
        </div>
      </div>
      <Table>
        <Table.Header><Table.Row><Table.HeaderCell>Produit</Table.HeaderCell><Table.HeaderCell>Note</Table.HeaderCell><Table.HeaderCell>Avis</Table.HeaderCell><Table.HeaderCell>Auteur</Table.HeaderCell><Table.HeaderCell>Actions</Table.HeaderCell></Table.Row></Table.Header>
        <Table.Body>
          {(data?.reviews ?? []).length === 0 && <Table.Row><Table.Cell>Aucun avis</Table.Cell><Table.Cell /><Table.Cell /><Table.Cell /><Table.Cell /></Table.Row>}
          {(data?.reviews ?? []).map((r) => (
            <Table.Row key={r.id}>
              <Table.Cell>{r.product_title}</Table.Cell>
              <Table.Cell><Badge color="orange">{r.rating} / 5</Badge></Table.Cell>
              <Table.Cell className="max-w-md whitespace-normal"><strong>{r.title}</strong><br />{r.content}</Table.Cell>
              <Table.Cell>{r.author_name}</Table.Cell>
              <Table.Cell>
                <div className="flex flex-wrap gap-2">
                  {r.status !== "approved" && <Button size="small" onClick={() => update.mutate({ id: r.id, body: { status: "approved" } })}>Publier</Button>}
                  {r.status !== "rejected" && <Button size="small" variant="secondary" onClick={() => update.mutate({ id: r.id, body: { status: "rejected" } })}>Refuser</Button>}
                  <Button size="small" variant="secondary" onClick={() => update.mutate({ id: r.id, body: { featured: !r.featured } })}>{r.featured ? "Retirer de l'accueil" : "Mettre à l'accueil"}</Button>
                  <Button size="small" variant="danger" onClick={() => remove.mutate(r.id)}>Supprimer</Button>
                </div>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Container>
  )
}

export const config = defineRouteConfig({ label: "Avis clients", icon: ChatBubbleLeftRight })
export default ReviewsPage
