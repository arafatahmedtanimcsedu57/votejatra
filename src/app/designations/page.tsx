"use client"

import { useEffect, useState } from "react"
import { MainLayout, PageHeader } from "@/components/layout"
import { Button, Modal, Input, EmptyState, Card } from "@/components/ui"
import { Plus, Edit, Trash2 } from "lucide-react"

interface Designation {
  id: string
  title: string
  weight: number
}

export default function DesignationsPage() {
  const [designations, setDesignations] = useState<Designation[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDesignation, setEditingDesignation] = useState<Designation | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    weight: 0,
  })

  useEffect(() => {
    fetchDesignations()
  }, [])

  const fetchDesignations = async () => {
    try {
      const res = await fetch("/api/designations")
      const data = await res.json()
      setDesignations(data)
    } catch (error) {
      console.error("Error fetching designations:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = editingDesignation
        ? `/api/designations/${editingDesignation.id}`
        : "/api/designations"
      const method = editingDesignation ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setIsModalOpen(false)
        setEditingDesignation(null)
        setFormData({ title: "", weight: 0 })
        fetchDesignations()
      }
    } catch (error) {
      console.error("Error saving designation:", error)
    }
  }

  const handleEdit = (designation: Designation) => {
    setEditingDesignation(designation)
    setFormData({
      title: designation.title,
      weight: designation.weight,
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this designation?")) return

    try {
      const res = await fetch(`/api/designations/${id}`, { method: "DELETE" })
      if (res.ok) {
        fetchDesignations()
      }
    } catch (error) {
      console.error("Error deleting designation:", error)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingDesignation(null)
    setFormData({ title: "", weight: 0 })
  }

  return (
    <MainLayout>
      <PageHeader
        title="Designations"
        subtitle="Manage committee member designations and their priority weights"
        actions={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Designation
          </Button>
        }
      />

      {/* Designations List */}
      {loading ? (
        <div className="text-center py-12 text-[var(--text-muted)]">Loading...</div>
      ) : designations.length === 0 ? (
        <EmptyState message="No designations yet" description="Click 'Add Designation' to create one." />
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full">
            <thead className="bg-[var(--bg-tertiary)]">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-[var(--text-primary)]">Title</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-[var(--text-primary)]">Weight (Priority)</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-[var(--text-primary)]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {designations.map((designation) => (
                <tr key={designation.id} className="hover:bg-[var(--bg-tertiary)] transition-colors">
                  <td className="px-6 py-4 text-sm text-[var(--text-primary)]">{designation.title}</td>
                  <td className="px-6 py-4 text-sm text-[var(--text-secondary)]">{designation.weight}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(designation)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(designation.id)}
                        className="text-[var(--error)] hover:bg-[var(--error-light)]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Create/Edit Designation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingDesignation ? "Edit Designation" : "Add Designation"}
        size="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., President, Secretary, Treasurer"
          />
          <div>
            <Input
              label="Weight (Priority)"
              type="number"
              required
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: parseInt(e.target.value) || 0 })}
            />
            <p className="text-xs text-[var(--text-muted)] mt-1">Higher weight = Higher priority</p>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit">{editingDesignation ? "Save" : "Create"}</Button>
          </div>
        </form>
      </Modal>
    </MainLayout>
  )
}
