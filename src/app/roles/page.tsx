"use client"

import { useEffect, useState } from "react"
import { MainLayout, PageHeader } from "@/components/layout"
import { Button, Modal, Input, Textarea, Checkbox, EmptyState, Card, Pagination } from "@/components/ui"
import { Plus, Edit, Trash2, Users } from "lucide-react"

interface Permission {
  id: string
  module: string
  canView: boolean
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
}

interface Role {
  id: string
  name: string
  description: string | null
  permissions: Permission[]
  _count: { users: number }
}

const MODULES = [
  "Events",
  "Inventory",
  "Team",
  "Areas",
  "Committee",
  "Volunteers",
  "Polling Agents",
  "Roles",
  "Reports",
]

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    permissions: MODULES.map((module) => ({
      module,
      canView: false,
      canCreate: false,
      canEdit: false,
      canDelete: false,
    })),
  })

  useEffect(() => {
    fetchRoles()
  }, [])

  const fetchRoles = async () => {
    try {
      const res = await fetch("/api/roles")
      const data = await res.json()
      setRoles(data)
    } catch (error) {
      console.error("Error fetching roles:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = editingRole ? `/api/roles/${editingRole.id}` : "/api/roles"
      const method = editingRole ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setIsModalOpen(false)
        setEditingRole(null)
        resetForm()
        fetchRoles()
      }
    } catch (error) {
      console.error("Error saving role:", error)
    }
  }

  const handleEdit = (role: Role) => {
    setEditingRole(role)
    setFormData({
      name: role.name,
      description: role.description || "",
      permissions: MODULES.map((module) => {
        const existing = role.permissions.find((p) => p.module === module)
        return {
          module,
          canView: existing?.canView || false,
          canCreate: existing?.canCreate || false,
          canEdit: existing?.canEdit || false,
          canDelete: existing?.canDelete || false,
        }
      }),
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this role?")) return

    try {
      const res = await fetch(`/api/roles/${id}`, { method: "DELETE" })
      if (res.ok) {
        fetchRoles()
      }
    } catch (error) {
      console.error("Error deleting role:", error)
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      permissions: MODULES.map((module) => ({
        module,
        canView: false,
        canCreate: false,
        canEdit: false,
        canDelete: false,
      })),
    })
  }

  const updatePermission = (
    moduleIndex: number,
    field: "canView" | "canCreate" | "canEdit" | "canDelete",
    value: boolean
  ) => {
    const newPermissions = [...formData.permissions]
    newPermissions[moduleIndex] = {
      ...newPermissions[moduleIndex],
      [field]: value,
    }
    setFormData({ ...formData, permissions: newPermissions })
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingRole(null)
    resetForm()
  }

  // Pagination
  const totalPages = Math.ceil(roles.length / itemsPerPage)
  const paginatedRoles = roles.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Calculate total permissions for a role
  const countPermissions = (role: Role) => {
    return role.permissions.reduce((count, p) => {
      return count + (p.canView ? 1 : 0) + (p.canCreate ? 1 : 0) + (p.canEdit ? 1 : 0) + (p.canDelete ? 1 : 0)
    }, 0)
  }

  return (
    <MainLayout>
      <PageHeader
        title="Roles & Permissions"
        subtitle="Manage roles and their permissions"
        actions={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Role
          </Button>
        }
      />

      {/* Roles List */}
      {loading ? (
        <div className="text-center py-12 text-[var(--text-muted)]">Loading...</div>
      ) : roles.length === 0 ? (
        <EmptyState message="No roles found" description="Create your first role to get started!" />
      ) : (
        <>
          <div className="space-y-4">
            {paginatedRoles.map((role) => (
              <Card key={role.id} hover className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-[var(--text-primary)]">{role.name}</h3>
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-[var(--bg-tertiary)] text-[var(--text-secondary)] rounded-lg text-sm">
                        <Users className="w-3 h-3" />
                        {role._count.users} users
                      </span>
                    </div>
                    {role.description && (
                      <p className="text-[var(--text-secondary)] mt-1">{role.description}</p>
                    )}
                    <p className="text-sm text-[var(--text-muted)] mt-2">
                      {role.permissions.length} modules, {countPermissions(role)} permissions
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(role)}>
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(role.id)}
                      className="text-[var(--error)] hover:bg-[var(--error-light)]"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={roles.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}

      {/* Create/Edit Role Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingRole ? "Edit Role" : "Create Role"}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Role Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Content Manager"
          />
          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of this role's responsibilities..."
          />

          <div>
            <p className="text-sm font-medium text-[var(--text-primary)] mb-2">Permissions</p>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Select which modules and actions this role can access
            </p>

            <div className="border border-[var(--border-default)] rounded-xl overflow-hidden">
              <table className="w-full">
                <thead className="bg-[var(--bg-tertiary)]">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[var(--text-primary)]">Module</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-[var(--text-primary)]">View</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-[var(--text-primary)]">Create</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-[var(--text-primary)]">Edit</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-[var(--text-primary)]">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {formData.permissions.map((perm, index) => (
                    <tr key={perm.module} className="hover:bg-[var(--bg-tertiary)] transition-colors">
                      <td className="px-4 py-3 text-sm text-[var(--text-primary)]">{perm.module}</td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={perm.canView}
                          onChange={(e) => updatePermission(index, "canView", e.target.checked)}
                          className="w-4 h-4 text-[var(--brand-primary)] border-[var(--border-default)] rounded focus:ring-[var(--brand-primary)]"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={perm.canCreate}
                          onChange={(e) => updatePermission(index, "canCreate", e.target.checked)}
                          className="w-4 h-4 text-[var(--brand-primary)] border-[var(--border-default)] rounded focus:ring-[var(--brand-primary)]"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={perm.canEdit}
                          onChange={(e) => updatePermission(index, "canEdit", e.target.checked)}
                          className="w-4 h-4 text-[var(--brand-primary)] border-[var(--border-default)] rounded focus:ring-[var(--brand-primary)]"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        {perm.module !== "Reports" ? (
                          <input
                            type="checkbox"
                            checked={perm.canDelete}
                            onChange={(e) => updatePermission(index, "canDelete", e.target.checked)}
                            className="w-4 h-4 text-[var(--brand-primary)] border-[var(--border-default)] rounded focus:ring-[var(--brand-primary)]"
                          />
                        ) : (
                          <span className="text-[var(--text-muted)]">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit">{editingRole ? "Save Changes" : "Create"}</Button>
          </div>
        </form>
      </Modal>
    </MainLayout>
  )
}
