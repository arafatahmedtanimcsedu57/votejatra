"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { MainLayout, PageHeader } from "@/components/layout"
import { Button, Select, Modal, Input, Textarea, EmptyState, Card } from "@/components/ui"
import { Plus, Calendar, MapPin, User } from "lucide-react"
import { formatDateTime } from "@/lib/utils"

interface Event {
  id: string
  title: string
  description: string | null
  eventType: string
  startTime: string
  endTime: string
  notes: string | null
  location: { id: string; name: string } | null
  coordinator: { id: string; name: string; email: string } | null
}

interface Constituency {
  id: string
  name: string
}

interface UserType {
  id: string
  name: string
  email: string
}

const eventTypes = [
  { value: "", label: "All Types" },
  { value: "Meeting", label: "Meeting" },
  { value: "Rally", label: "Rally" },
  { value: "Campaign", label: "Campaign" },
  { value: "Training", label: "Training" },
  { value: "Other", label: "Other" },
]

function EventsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>([])
  const [constituencies, setConstituencies] = useState<Constituency[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedArea, setSelectedArea] = useState("")
  const [selectedType, setSelectedType] = useState("")
  const [showUpcoming, setShowUpcoming] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventType: "Meeting",
    startTime: "",
    endTime: "",
    locationId: "",
    coordinatorId: "",
    notes: "",
  })

  useEffect(() => {
    if (searchParams.get("create") === "true") {
      setIsModalOpen(true)
    }
  }, [searchParams])

  useEffect(() => {
    fetchEvents()
    fetchConstituencies()
    fetchUsers()
  }, [selectedArea, selectedType, showUpcoming])

  const fetchEvents = async () => {
    try {
      const params = new URLSearchParams()
      if (selectedArea) params.append("areaId", selectedArea)
      if (selectedType) params.append("type", selectedType)
      if (showUpcoming) params.append("upcoming", "true")

      const res = await fetch(`/api/events?${params.toString()}`)
      const data = await res.json()
      setEvents(data)
    } catch (error) {
      console.error("Error fetching events:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchConstituencies = async () => {
    try {
      const res = await fetch("/api/constituency")
      const data = await res.json()
      setConstituencies(data)
    } catch (error) {
      console.error("Error fetching constituencies:", error)
    }
  }

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/people")
      const data = await res.json()
      setUsers(data)
    } catch (error) {
      console.error("Error fetching users:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setIsModalOpen(false)
        setFormData({
          title: "",
          description: "",
          eventType: "Meeting",
          startTime: "",
          endTime: "",
          locationId: "",
          coordinatorId: "",
          notes: "",
        })
        fetchEvents()
        router.replace("/events")
      }
    } catch (error) {
      console.error("Error creating event:", error)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    router.replace("/events")
  }

  return (
    <MainLayout>
      <PageHeader
        title="Events"
        actions={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Event
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <Select
          options={[
            { value: "", label: "All Areas" },
            ...constituencies.map((c) => ({ value: c.id, label: c.name })),
          ]}
          value={selectedArea}
          onChange={(e) => setSelectedArea(e.target.value)}
          className="w-48"
        />
        <Select
          options={eventTypes}
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="w-48"
        />
        <Button
          variant={showUpcoming ? "primary" : "outline"}
          onClick={() => setShowUpcoming(!showUpcoming)}
        >
          Show Upcoming Only
        </Button>
      </div>

      {/* Events List */}
      {loading ? (
        <div className="text-center py-12 text-[var(--text-muted)]">Loading...</div>
      ) : events.length === 0 ? (
        <EmptyState message="No events found" description="Create your first event to get started!" />
      ) : (
        <div className="grid gap-4">
          {events.map((event) => (
            <Card key={event.id} hover className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">{event.title}</h3>
                  {event.description && (
                    <p className="text-[var(--text-secondary)] mt-1">{event.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-3 text-sm text-[var(--text-muted)]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDateTime(event.startTime)} - {formatDateTime(event.endTime)}
                    </span>
                    {event.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {event.location.name}
                      </span>
                    )}
                    {event.coordinator && (
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {event.coordinator.name}
                      </span>
                    )}
                  </div>
                </div>
                <span className="px-3 py-1 bg-[var(--bg-tertiary)] text-[var(--text-secondary)] rounded-full text-sm font-medium">
                  {event.eventType}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Event Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal} title="Add Event" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Event title"
          />
          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of the event"
          />
          <Select
            label="Event Type"
            required
            options={eventTypes.filter((t) => t.value !== "")}
            value={formData.eventType}
            onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Time"
              type="datetime-local"
              required
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            />
            <Input
              label="End Time"
              type="datetime-local"
              required
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            />
          </div>
          <Select
            label="Location (Area)"
            options={[
              { value: "", label: "Select area" },
              ...constituencies.map((c) => ({ value: c.id, label: c.name })),
            ]}
            value={formData.locationId}
            onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
          />
          <Select
            label="Coordinator"
            options={[
              { value: "", label: "Select coordinator" },
              ...users.map((u) => ({ value: u.id, label: `${u.name} (${u.email || "No email"})` })),
            ]}
            value={formData.coordinatorId}
            onChange={(e) => setFormData({ ...formData, coordinatorId: e.target.value })}
          />
          <Textarea
            label="Additional Notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Any additional information or instructions"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit">Create Event</Button>
          </div>
        </form>
      </Modal>
    </MainLayout>
  )
}

export default function EventsPage() {
  return (
    <Suspense fallback={<div className="text-center py-12">Loading...</div>}>
      <EventsContent />
    </Suspense>
  )
}
