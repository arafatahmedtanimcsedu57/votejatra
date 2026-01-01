"use client"

import { useEffect, useState } from "react"
import { MainLayout, PageHeader } from "@/components/layout"
import { Button, Modal, Input, EmptyState, Card } from "@/components/ui"
import { Plus, ChevronDown, ChevronRight } from "lucide-react"

interface Constituency {
  id: string
  name: string
  parentId: string | null
  children: Constituency[]
}

export default function ConstituencyPage() {
  const [constituencies, setConstituencies] = useState<Constituency[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    name: "",
  })

  useEffect(() => {
    fetchConstituencies()
  }, [])

  const fetchConstituencies = async () => {
    try {
      const res = await fetch("/api/constituency")
      const data = await res.json()
      setConstituencies(data)
      // Auto-expand all top-level items
      const topLevelIds = new Set<string>(data.map((c: Constituency) => c.id))
      setExpandedIds(topLevelIds)
    } catch (error) {
      console.error("Error fetching constituencies:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("/api/constituency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          parentId: selectedParentId,
        }),
      })

      if (res.ok) {
        setIsModalOpen(false)
        setFormData({ name: "" })
        setSelectedParentId(null)
        fetchConstituencies()
      }
    } catch (error) {
      console.error("Error creating constituency:", error)
    }
  }

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedIds)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedIds(newExpanded)
  }

  const openAddModal = (parentId: string | null = null) => {
    setSelectedParentId(parentId)
    setIsModalOpen(true)
  }

  const renderConstituency = (constituency: Constituency, level: number = 0) => {
    const isExpanded = expandedIds.has(constituency.id)
    const hasChildren = constituency.children && constituency.children.length > 0

    return (
      <div key={constituency.id} className="border-l-2 border-[var(--border-default)]">
        <div
          className="flex items-center gap-2 py-2 px-4 hover:bg-[var(--bg-tertiary)] transition-colors"
          style={{ paddingLeft: `${level * 24 + 16}px` }}
        >
          {hasChildren ? (
            <button
              onClick={() => toggleExpand(constituency.id)}
              className="p-1 hover:bg-[var(--border-default)] rounded-lg transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              )}
            </button>
          ) : (
            <div className="w-6" />
          )}
          <span className="font-medium text-[var(--text-primary)]">{constituency.name}</span>
        </div>

        {isExpanded && hasChildren && (
          <div>
            {constituency.children.map((child) => renderConstituency(child, level + 1))}
          </div>
        )}

        {isExpanded && (
          <button
            onClick={() => openAddModal(constituency.id)}
            className="text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)] text-sm py-1 font-medium"
            style={{ paddingLeft: `${(level + 1) * 24 + 40}px` }}
          >
            + Add Sub-Area
          </button>
        )}
      </div>
    )
  }

  return (
    <MainLayout>
      <PageHeader title="Constituency" />

      {loading ? (
        <div className="text-center py-12 text-[var(--text-muted)]">Loading...</div>
      ) : constituencies.length === 0 ? (
        <Card className="p-6">
          <EmptyState message="No constituencies found" description="Add your first constituency to get started!" />
          <div className="text-center mt-4">
            <Button onClick={() => openAddModal(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Constituency
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="p-6">
          {constituencies.map((constituency) => renderConstituency(constituency))}
          <button
            onClick={() => openAddModal(null)}
            className="text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)] text-sm py-2 px-4 font-medium"
          >
            + Add Constituency
          </button>
        </Card>
      )}

      {/* Create Constituency Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedParentId(null)
        }}
        title={selectedParentId ? "Add Sub-Area" : "Add Constituency"}
        size="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder={selectedParentId ? "e.g., Ward 16" : "e.g., Dhaka 17"}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsModalOpen(false)
                setSelectedParentId(null)
              }}
            >
              Cancel
            </Button>
            <Button type="submit">Add</Button>
          </div>
        </form>
      </Modal>
    </MainLayout>
  )
}
