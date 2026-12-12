import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { AdminProduct, DetailWidgetProps } from "@medusajs/framework/types"
import { Button, Container, Heading, Input, Label, Select, Text, Textarea, toast } from "@medusajs/ui"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { sdk } from "../lib/sdk"

const FAMILIES = ["Floral", "Boisé", "Ambré & Oriental", "Frais & Hespéridé", "Gourmand", "Cuir & Épicé"]
const GENDERS = ["Femme", "Homme", "Mixte"]

// Champs spécifiques parfum, stockés dans les métadonnées du produit.
const PerfumeFieldsWidget = ({ data }: DetailWidgetProps<AdminProduct>) => {
  const qc = useQueryClient()
  const m = (data.metadata ?? {}) as Record<string, string>
  const [f, setF] = useState({
    olfactive_family: m.olfactive_family ?? "", gender: m.gender ?? "", notes_top: m.notes_top ?? "",
    notes_heart: m.notes_heart ?? "", notes_base: m.notes_base ?? "", ingredients: m.ingredients ?? "",
  })
  const save = useMutation({
    mutationFn: () => sdk.admin.product.update(data.id, { metadata: { ...(data.metadata ?? {}), ...f } }),
    onSuccess: () => { toast.success("Fiche parfum enregistrée"); qc.invalidateQueries({ queryKey: ["product"] }) },
    onError: (e: Error) => toast.error(e.message),
  })
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }))

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Fiche parfum</Heading>
          <Text size="small" className="text-ui-fg-subtle">Marque : champ « Type » du produit · Notes séparées par des virgules</Text>
        </div>
        <Button size="small" onClick={() => save.mutate()} isLoading={save.isPending}>Enregistrer</Button>
      </div>
      <div className="grid grid-cols-2 gap-4 px-6 py-4">
        <div className="flex flex-col gap-1.5">
          <Label>Famille olfactive</Label>
          <Select value={f.olfactive_family} onValueChange={set("olfactive_family")}>
            <Select.Trigger><Select.Value placeholder="Choisir" /></Select.Trigger>
            <Select.Content>{FAMILIES.map((x) => <Select.Item key={x} value={x}>{x}</Select.Item>)}</Select.Content>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Genre</Label>
          <Select value={f.gender} onValueChange={set("gender")}>
            <Select.Trigger><Select.Value placeholder="Choisir" /></Select.Trigger>
            <Select.Content>{GENDERS.map((x) => <Select.Item key={x} value={x}>{x}</Select.Item>)}</Select.Content>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5"><Label>Notes de tête</Label><Input value={f.notes_top} onChange={(e) => set("notes_top")(e.target.value)} placeholder="Safran, Bergamote" /></div>
        <div className="flex flex-col gap-1.5"><Label>Notes de cœur</Label><Input value={f.notes_heart} onChange={(e) => set("notes_heart")(e.target.value)} placeholder="Rose de Damas, Oud" /></div>
        <div className="flex flex-col gap-1.5 col-span-2"><Label>Notes de fond</Label><Input value={f.notes_base} onChange={(e) => set("notes_base")(e.target.value)} placeholder="Ambre gris, Musc blanc" /></div>
        <div className="flex flex-col gap-1.5 col-span-2"><Label>Ingrédients</Label><Textarea value={f.ingredients} onChange={(e) => set("ingredients")(e.target.value)} rows={3} /></div>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({ zone: "product.details.after" })
export default PerfumeFieldsWidget
