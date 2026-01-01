"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { MainLayout, PageHeader } from "@/components/layout"
import { Button, Select, Modal, Input, Textarea, EmptyState, Card } from "@/components/ui"
import { Plus, Package, History, Search } from "lucide-react"

interface InventoryItem {
  id: string
  name: string
  description: string | null
  category: string
  unit: string
  quantity: number
  unitPrice: number | null
  storageLocation: string | null
  photoUrl: string | null
}

const unitOptions = [
  { value: "pieces", label: "Pieces" },
  { value: "boxes", label: "Boxes" },
  { value: "kg", label: "Kilograms" },
  { value: "liters", label: "Liters" },
  { value: "meters", label: "Meters" },
  { value: "sets", label: "Sets" },
]

function InventoryContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    unit: "pieces",
    quantity: 0,
    unitPrice: "",
    storageLocation: "",
    photoUrl: "",
  })

  useEffect(() => {
    if (searchParams.get("create") === "true") {
      setIsModalOpen(true)
    }
  }, [searchParams])

  useEffect(() => {
    fetchItems()
  }, [searchQuery, selectedCategory])

  const fetchItems = async () => {
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append("search", searchQuery)
      if (selectedCategory) params.append("category", selectedCategory)

      const res = await fetch(`/api/inventory?${params.toString()}`)
      const data = await res.json()
      setItems(data)
    } catch (error) {
      console.error("Error fetching inventory:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          unitPrice: formData.unitPrice ? parseFloat(formData.unitPrice) : null,
        }),
      })

      if (res.ok) {
        setIsModalOpen(false)
        setFormData({
          name: "",
          description: "",
          category: "",
          unit: "pieces",
          quantity: 0,
          unitPrice: "",
          storageLocation: "",
          photoUrl: "",
        })
        fetchItems()
        router.replace("/inventory")
      }
    } catch (error) {
      console.error("Error creating item:", error)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    router.replace("/inventory")
  }

  // Get unique categories
  const categories = [...new Set(items.map((item) => item.category))].filter(Boolean)

  return (
    <MainLayout>
      <PageHeader
        title="Inventory"
        actions={
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => router.push("/inventory/history")}>
              <History className="w-4 h-4 mr-2" />
              History
            </Button>
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[var(--surface-default)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent transition-all"
          />
        </div>
        <Select
          options={[
            { value: "", label: "All Categories" },
            ...categories.map((c) => ({ value: c, label: c })),
          ]}
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-48"
        />
      </div>

      {/* Items List */}
      {loading ? (
        <div className="text-center py-12 text-[var(--text-muted)]">Loading...</div>
      ) : items.length === 0 ? (
        <EmptyState message="No inventory items found" description="Add your first item to get started!" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} hover className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-[var(--bg-tertiary)] rounded-xl">
                  <Package className="w-5 h-5 text-[var(--text-muted)]" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[var(--text-primary)]">{item.name}</h3>
                  {item.description && (
                    <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2">{item.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-3 text-sm">
                    <span className="px-2 py-1 bg-[var(--bg-tertiary)] text-[var(--text-secondary)] rounded-lg">
                      {item.category}
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {item.quantity} {item.unit}
                    </span>
                  </div>
                  {item.storageLocation && (
                    <p className="text-sm text-[var(--text-muted)] mt-2">{item.storageLocation}</p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Item Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal} title="Add Item" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Item name"
          />
          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description"
          />
          <Input
            label="Category"
            required
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            placeholder="e.g., Banners, Materials"
          />
          <Select
            label="Unit of Measurement"
            required
            options={unitOptions}
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
          />
          <Input
            label="Initial Quantity"
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
          />
          <Input
            label="Unit Price (Optional)"
            type="number"
            step="0.01"
            value={formData.unitPrice}
            onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
            placeholder="0.00"
          />
          <Input
            label="Storage Location (Optional)"
            value={formData.storageLocation}
            onChange={(e) => setFormData({ ...formData, storageLocation: e.target.value })}
            placeholder="e.g., Warehouse A, Shelf 3"
          />
          <Input
            label="Photo URL (Optional)"
            type="url"
            value={formData.photoUrl}
            onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
            placeholder="https://..."
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit">Create Item</Button>
          </div>
        </form>
      </Modal>
    </MainLayout>
  )
}

export default function InventoryPage() {
  return (
    <Suspense fallback={<div className="text-center py-12">Loading...</div>}>
      <InventoryContent />
    </Suspense>
  )
}
