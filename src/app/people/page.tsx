"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { MainLayout, PageHeader } from "@/components/layout"
import { Button, Select, Modal, Input, Checkbox, EmptyState, Card, Pagination } from "@/components/ui"
import { Plus, Mail, Phone, MessageCircle, Search, Upload } from "lucide-react"

interface User {
  id: string
  name: string
  email: string | null
  mobile: string | null
  alternativeMobile: string | null
  whatsapp: string | null
  image: string | null
  role: { id: string; name: string } | null
}

interface Role {
  id: string
  name: string
}

function PeopleContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRole, setSelectedRole] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    alternativeMobile: "",
    whatsapp: "",
    roleId: "",
    sendPassword: false,
  })

  useEffect(() => {
    if (searchParams.get("create") === "true") {
      setIsModalOpen(true)
    }
  }, [searchParams])

  useEffect(() => {
    fetchUsers()
    fetchRoles()
  }, [searchQuery, selectedRole])

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append("search", searchQuery)
      if (selectedRole) params.append("roleId", selectedRole)

      const res = await fetch(`/api/people?${params.toString()}`)
      const data = await res.json()
      setUsers(data)
    } catch (error) {
      console.error("Error fetching users:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRoles = async () => {
    try {
      const res = await fetch("/api/roles")
      const data = await res.json()
      setRoles(data)
    } catch (error) {
      console.error("Error fetching roles:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("/api/people", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setIsModalOpen(false)
        setFormData({
          name: "",
          email: "",
          mobile: "",
          alternativeMobile: "",
          whatsapp: "",
          roleId: "",
          sendPassword: false,
        })
        fetchUsers()
        router.replace("/people")
      }
    } catch (error) {
      console.error("Error creating user:", error)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    router.replace("/people")
  }

  // Pagination
  const totalPages = Math.ceil(users.length / itemsPerPage)
  const paginatedUsers = users.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <MainLayout>
      <PageHeader
        title="People"
        subtitle="Manage team members and their system roles"
        actions={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Person
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by name, email, or mobile..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[var(--surface-default)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent transition-all"
          />
        </div>
        <Select
          options={[
            { value: "", label: "All Roles" },
            ...roles.map((r) => ({ value: r.id, label: r.name })),
          ]}
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          className="w-48"
        />
      </div>

      {/* Users List */}
      {loading ? (
        <div className="text-center py-12 text-[var(--text-muted)]">Loading...</div>
      ) : users.length === 0 ? (
        <EmptyState message="No team members found" description="Add your first person to get started!" />
      ) : (
        <>
          <div className="space-y-4">
            {paginatedUsers.map((user) => (
              <Card key={user.id} hover className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                    ) : (
                      <span className="text-lg font-medium text-white">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-[var(--text-primary)]">{user.name}</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-[var(--text-muted)]">
                      {user.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          {user.email}
                        </span>
                      )}
                      {user.mobile && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-4 h-4" />
                          {user.mobile}
                        </span>
                      )}
                      {user.whatsapp && (
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          {user.whatsapp}
                        </span>
                      )}
                    </div>
                  </div>
                  {user.role && (
                    <span className="px-3 py-1 bg-[var(--bg-tertiary)] text-[var(--text-secondary)] rounded-full text-sm font-medium">
                      {user.role.name}
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={users.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}

      {/* Create Person Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal} title="Add Person" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Full name"
          />
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="email@example.com"
          />
          <Input
            label="Mobile"
            value={formData.mobile}
            onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
            placeholder="Phone number"
          />
          <Input
            label="Alternative Mobile"
            value={formData.alternativeMobile}
            onChange={(e) => setFormData({ ...formData, alternativeMobile: e.target.value })}
            placeholder="Alternative phone number"
          />
          <Input
            label="WhatsApp"
            value={formData.whatsapp}
            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
            placeholder="WhatsApp number"
          />
          <Select
            label="System Role"
            required
            options={[
              { value: "", label: "Select a role" },
              ...roles.map((r) => ({ value: r.id, label: r.name })),
            ]}
            value={formData.roleId}
            onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
          />
          <div className="border border-dashed border-[var(--border-default)] rounded-xl p-4 text-center hover:border-[var(--brand-primary)] transition-colors cursor-pointer">
            <Upload className="w-8 h-8 mx-auto text-[var(--text-muted)]" />
            <p className="text-sm text-[var(--text-secondary)] mt-2">Upload Photo</p>
            <p className="text-xs text-[var(--text-muted)]">Recommended: Square image, will be compressed to ~500KB</p>
          </div>
          <Checkbox
            label="Send system-generated password to email"
            checked={formData.sendPassword}
            onChange={(e) => setFormData({ ...formData, sendPassword: e.target.checked })}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit">Add Person</Button>
          </div>
        </form>
      </Modal>
    </MainLayout>
  )
}

export default function PeoplePage() {
  return (
    <Suspense fallback={<div className="text-center py-12">Loading...</div>}>
      <PeopleContent />
    </Suspense>
  )
}
