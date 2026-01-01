"use client"

import { useEffect, useState } from "react"
import { MainLayout, PageHeader } from "@/components/layout"
import { Select, EmptyState, Card } from "@/components/ui"
import { MapPin } from "lucide-react"

interface PollingCenter {
  id: string
  name: string
  address: string | null
  constituency: { id: string; name: string }
}

interface Constituency {
  id: string
  name: string
  parentId: string | null
  parent: { name: string } | null
}

export default function PollingCentersPage() {
  const [pollingCenters, setPollingCenters] = useState<PollingCenter[]>([])
  const [constituencies, setConstituencies] = useState<Constituency[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedConstituency, setSelectedConstituency] = useState("")
  const [selectedDivision, setSelectedDivision] = useState("")

  useEffect(() => {
    fetchConstituencies()
    fetchPollingCenters()
  }, [selectedConstituency])

  const fetchConstituencies = async () => {
    try {
      const res = await fetch("/api/constituency/all")
      const data = await res.json()
      setConstituencies(data)
    } catch (error) {
      console.error("Error fetching constituencies:", error)
    }
  }

  const fetchPollingCenters = async () => {
    try {
      const params = new URLSearchParams()
      if (selectedConstituency) {
        params.append("constituencyId", selectedConstituency)
      }

      const res = await fetch(`/api/polling-centers?${params.toString()}`)
      const data = await res.json()
      setPollingCenters(data)
    } catch (error) {
      console.error("Error fetching polling centers:", error)
    } finally {
      setLoading(false)
    }
  }

  // Get unique parent constituencies (divisions)
  const divisions = constituencies.filter((c) => c.parentId === null)
  const subConstituencies = selectedDivision
    ? constituencies.filter((c) => c.parentId === selectedDivision)
    : constituencies.filter((c) => c.parentId !== null)

  return (
    <MainLayout>
      <PageHeader title="Polling Centers" />

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <Select
          options={[
            { value: "", label: "All Constituencys" },
            ...subConstituencies.map((c) => ({ value: c.id, label: c.name })),
          ]}
          value={selectedConstituency}
          onChange={(e) => setSelectedConstituency(e.target.value)}
          className="w-48"
        />
        <Select
          options={[
            { value: "", label: "All Divisions" },
            ...divisions.map((c) => ({ value: c.id, label: c.name })),
          ]}
          value={selectedDivision}
          onChange={(e) => {
            setSelectedDivision(e.target.value)
            setSelectedConstituency("")
          }}
          className="w-48"
        />
      </div>

      {/* Polling Centers List */}
      {loading ? (
        <div className="text-center py-12 text-[var(--text-muted)]">Loading...</div>
      ) : pollingCenters.length === 0 ? (
        <EmptyState message="No polling centers found" description="Add polling centers in Constituency management." />
      ) : (
        <div className="grid gap-4">
          {pollingCenters.map((center) => (
            <Card key={center.id} hover className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-[var(--bg-tertiary)] rounded-xl">
                  <MapPin className="w-5 h-5 text-[var(--text-muted)]" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">{center.name}</h3>
                  {center.address && (
                    <p className="text-[var(--text-secondary)] mt-1">{center.address}</p>
                  )}
                  <p className="text-sm text-[var(--text-muted)] mt-2">
                    {center.constituency.name}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </MainLayout>
  )
}
