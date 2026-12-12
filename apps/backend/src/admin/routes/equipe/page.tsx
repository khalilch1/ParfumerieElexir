import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Users } from "@medusajs/icons"
import { Badge, Container, Heading, Select, Table, Text, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { sdk } from "../../lib/sdk"

const ROLES: Record<string, string> = {
  owner: "Propriétaire — accès total",
  manager: "Gestionnaire — tout sauf équipe, clés API et paramètres sensibles",
  order_preparer: "Préparateur de commandes — commandes, expéditions, stocks",
  marketing: "Marketing — promotions, produits, contenu, newsletter",
}

const StaffPage = () => {
  const qc = useQueryClient()
  const { data, error } = useQuery<{ users: { id: string; email: string; first_name?: string; last_name?: string; role: string }[]; roles: Record<string, string> }>({
    queryKey: ["staff"], queryFn: () => sdk.client.fetch("/admin/elixir/staff"),
  })
  const setRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => sdk.client.fetch("/admin/elixir/staff", { method: "POST", body: { id, role } }),
    onSuccess: () => { toast.success("Rôle mis à jour"); qc.invalidateQueries({ queryKey: ["staff"] }) },
    onError: (e: Error) => toast.error(e.message),
  })
  return (
    <Container className="p-0">
      <div className="px-6 py-4"><Heading>Équipe & rôles</Heading><Text size="small" className="text-ui-fg-subtle">Invitez des collaborateurs dans Paramètres → Utilisateurs, puis attribuez-leur un rôle ici.</Text></div>
      {error && <Text className="px-6 pb-4 text-ui-fg-error">Accès réservé au propriétaire.</Text>}
      <Table>
        <Table.Header><Table.Row><Table.HeaderCell>Utilisateur</Table.HeaderCell><Table.HeaderCell>Rôle</Table.HeaderCell></Table.Row></Table.Header>
        <Table.Body>
          {(data?.users ?? []).map((u) => (
            <Table.Row key={u.id}>
              <Table.Cell>{[u.first_name, u.last_name].filter(Boolean).join(" ") || u.email}<br /><Text size="small" className="text-ui-fg-subtle">{u.email}</Text></Table.Cell>
              <Table.Cell>
                <Select value={u.role} onValueChange={(role) => setRole.mutate({ id: u.id, role })}>
                  <Select.Trigger className="w-[420px]"><Select.Value /></Select.Trigger>
                  <Select.Content>{Object.entries(ROLES).map(([k, l]) => <Select.Item key={k} value={k}>{l}</Select.Item>)}</Select.Content>
                </Select>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <div className="px-6 py-4"><Badge color="grey">Les permissions sont appliquées côté serveur sur toute l&apos;API d&apos;administration.</Badge></div>
    </Container>
  )
}

export const config = defineRouteConfig({ label: "Équipe & rôles", icon: Users })
export default StaffPage
