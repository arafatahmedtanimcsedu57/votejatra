"use client"

import { useEffect, useState } from "react"
import { MainLayout, PageHeader } from "@/components/layout"
import { Select, EmptyState, Card } from "@/components/ui"
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react"
import { formatDateTime } from "@/lib/utils"

interface InventoryHistory {
  id: string
  type: string
  quantity: number
  notes: string | null
  createdAt: string
  item: { id: string; name: string }
  performedBy: { id: string; name: string } | null
}

interface InventoryItem {
  id: string
  name: string
}

export default function InventoryHistoryPage() {
  const [history, setHistory] = useState<InventoryHistory[]>([])
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedItem, setSelectedItem] = useState("")
  const [selectedType, setSelectedType] = useState("")

  useEffect(() => {
    fetchItems()
    fetchHistory()
  }, [selectedItem, selectedType])

  const fetchItems = async () => {
    try {
      const res = await fetch("/api/inventory")
      const data = await res.json()
      setItems(data)
    } catch (error) {
      console.error("Error fetching items:", error)
    }
  }

  const fetchHistory = async () => {
    try {
      const params = new URLSearchParams()
      if (selectedItem) params.append("itemId", selectedItem)
      if (selectedType) params.append("type", selectedType)

      const res = await fetch(`/api/inventory/history?${params.toString()}`)
      const data = await res.json()
      setHistory(data)
    } catch (error) {
      console.error("Error fetching history:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout>
      <PageHeader title={`Inventory History (${history.length})`} />

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <Select
          options={[
            { value: "", label: "All Items" },
            ...items.map((item) => ({ value: item.id, label: item.name })),
          ]}
          value={selectedItem}
          onChange={(e) => setSelectedItem(e.target.value)}
          className="w-48"
        />
        <Select
          options={[
            { value: "", label: "All Types" },
            { value: "in", label: "Stock In" },
            { value: "out", label: "Stock Out" },
          ]}
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="w-48"
        />
      </div>

      {/* History List */}
      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : history.length === 0 ? (
        <EmptyState message="No transactions found" />
      ) : (
        <div className="space-y-4">
          {history.map((entry) => (
            <Card key={entry.id} className="p-4">
              <div className="flex items-center gap-4">
                {entry.type === "in" ? (
                  <ArrowDownCircle className="w-6 h-6 text-green-600" />
                ) : (
                  <ArrowUpCircle className="w-6 h-6 text-red-600" />
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{entry.item.name}</span>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      entry.type === "in"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}>
                      {entry.type === "in" ? "IN" : "OUT"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Quantity: {entry.quantity}
                    {entry.notes && ` - ${entry.notes}`}
                  </p>
                </div>
                <div className="text-right text-sm text-gray-500">
                  <p>{formatDateTime(entry.createdAt)}</p>
                  {entry.performedBy && (
                    <p>By: {entry.performedBy.name}</p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </MainLayout>
  )
}
