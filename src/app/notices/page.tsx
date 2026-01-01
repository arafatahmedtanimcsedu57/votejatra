"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { MainLayout, PageHeader } from "@/components/layout"
import { Button, Modal, Input, Textarea, Checkbox, EmptyState, Card } from "@/components/ui"
import { Plus, Pin, Trash2 } from "lucide-react"
import { formatDate } from "@/lib/utils"

interface Notice {
  id: string
  subject: string
  details: string
  isPinned: boolean
  createdAt: string
}

function NoticesContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    subject: "",
    details: "",
    isPinned: false,
  })

  useEffect(() => {
    if (searchParams.get("create") === "true") {
      setIsModalOpen(true)
    }
  }, [searchParams])

  useEffect(() => {
    fetchNotices()
  }, [])

  const fetchNotices = async () => {
    try {
      const res = await fetch("/api/notices")
      const data = await res.json()
      setNotices(data)
    } catch (error) {
      console.error("Error fetching notices:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setIsModalOpen(false)
        setFormData({ subject: "", details: "", isPinned: false })
        fetchNotices()
        router.replace("/notices")
      }
    } catch (error) {
      console.error("Error creating notice:", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this notice?")) return

    try {
      const res = await fetch(`/api/notices/${id}`, { method: "DELETE" })
      if (res.ok) {
        fetchNotices()
      }
    } catch (error) {
      console.error("Error deleting notice:", error)
    }
  }

  const togglePin = async (notice: Notice) => {
    try {
      const res = await fetch(`/api/notices/${notice.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...notice,
          isPinned: !notice.isPinned,
        }),
      })

      if (res.ok) {
        fetchNotices()
      }
    } catch (error) {
      console.error("Error updating notice:", error)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    router.replace("/notices")
  }

  return (
    <MainLayout>
      <PageHeader
        title="Notices"
        subtitle="Manage organizational notices and announcements"
        actions={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Notice
          </Button>
        }
      />

      {/* Notices List */}
      {loading ? (
        <div className="text-center py-12 text-[var(--text-muted)]">Loading...</div>
      ) : notices.length === 0 ? (
        <EmptyState message="No notices yet" description="Create your first notice to get started!" />
      ) : (
        <div className="space-y-4">
          {notices.map((notice) => (
            <Card key={notice.id} hover className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">{notice.subject}</h3>
                    {notice.isPinned && (
                      <Pin className="w-4 h-4 text-[var(--brand-primary)] fill-current" />
                    )}
                  </div>
                  <p className="text-[var(--text-secondary)] mt-2 whitespace-pre-wrap">{notice.details}</p>
                  <p className="text-sm text-[var(--text-muted)] mt-3">{formatDate(notice.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => togglePin(notice)}
                    title={notice.isPinned ? "Unpin" : "Pin"}
                  >
                    <Pin className={`w-4 h-4 ${notice.isPinned ? "fill-current text-[var(--brand-primary)]" : ""}`} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(notice.id)}
                    className="text-[var(--error)] hover:bg-[var(--error-light)]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Notice Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal} title="Add Notice" size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Subject"
            required
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="Notice subject"
          />
          <Textarea
            label="Details"
            required
            value={formData.details}
            onChange={(e) => setFormData({ ...formData, details: e.target.value })}
            placeholder="Notice details and description..."
          />
          <Checkbox
            label="Pin this notice (pinned notices appear on dashboard)"
            checked={formData.isPinned}
            onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit">Add Notice</Button>
          </div>
        </form>
      </Modal>
    </MainLayout>
  )
}

export default function NoticesPage() {
  return (
    <Suspense fallback={<div className="text-center py-12">Loading...</div>}>
      <NoticesContent />
    </Suspense>
  )
}
