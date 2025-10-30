"use client"

import { useState, useMemo } from "react"
import { Input } from "../../../components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table"
import { Button } from "../../../components/ui/button"
import { IconComponent } from "../../../components/common/genericIconComponent"
import { CustomLoader } from "@/customization/components/custom-loader"
import { ConfirmationModal } from "../../../modals/confirmationModal"
import { useGetAssignments, useGetRoles } from "@/controllers/API/queries/rbac"

interface AssignmentListViewProps {
  onDelete: (assignmentId: string) => void
  onEdit: (assignment: any) => void
}

export function AssignmentListView({ onDelete, onEdit }: AssignmentListViewProps) {
  const [userFilter, setUserFilter] = useState("")
  const [roleFilter, setRoleFilter] = useState("all") // Updated default value
  const [scopeFilter, setScopeFilter] = useState("all") // Updated default value

  const { data: assignments, isLoading } = useGetAssignments({
    role_id: roleFilter !== "all" ? roleFilter : undefined,
    scope: scopeFilter !== "all" ? scopeFilter : undefined,
  })
  const { data: roles } = useGetRoles()

  const filteredAssignments = useMemo(() => {
    if (!assignments) return []

    return assignments.filter((assignment: any) => {
      const matchesUser = userFilter ? assignment.username.toLowerCase().includes(userFilter.toLowerCase()) : true
      return matchesUser
    })
  }, [assignments, userFilter])

  const hasActiveFilters = userFilter || roleFilter !== "all" || scopeFilter !== "all"

  const clearFilters = () => {
    setUserFilter("")
    setRoleFilter("all") // Updated default value
    setScopeFilter("all") // Updated default value
  }

  return (
    <div className="flex h-full flex-col space-y-4">
      <div className="rounded-md bg-blue-50 dark:bg-blue-950/20 p-3 text-sm">
        <div className="flex items-start gap-2">
          <IconComponent name="Info" className="w-4 h-4 mt-0.5" />
          <p>
            Project-level assignments are inherited by contained Flows. Users with project-level roles automatically
            have those permissions for all flows within the project.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Input
          placeholder="Filter by username..."
          value={userFilter}
          onChange={(e) => setUserFilter(e.target.value)}
          className="w-64"
        />
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            {roles?.map((role: any) => (
              <SelectItem key={role.id} value={role.id}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={scopeFilter} onValueChange={setScopeFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by scope" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Scopes</SelectItem>
            <SelectItem value="flow">Flow</SelectItem>
            <SelectItem value="project">Project</SelectItem>
          </SelectContent>
        </Select>
        {hasActiveFilters && (
          <Button variant="ghost" onClick={clearFilters}>
            Clear Filters
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-auto border rounded-lg">
        {isLoading ? (
          <div className="flex h-full items-center justify-center p-8">
            <CustomLoader remSize={8} />
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="flex h-full items-center justify-center p-8 text-muted-foreground">
            No assignments match the current filters.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssignments.map((assignment: any) => (
                <TableRow key={assignment.id}>
                  <TableCell className="font-medium">{assignment.username}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {assignment.role_name}
                      {assignment.is_immutable && (
                        <IconComponent name="Lock" className="w-3 h-3 text-muted-foreground" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{assignment.scope}</TableCell>
                  <TableCell>{assignment.entity_name}</TableCell>
                  <TableCell>{new Date(assignment.created_at).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {!assignment.is_immutable && (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => onEdit(assignment)}>
                            <IconComponent name="Pencil" className="w-4" />
                          </Button>
                          <ConfirmationModal
                            title="Delete Assignment"
                            description="Are you sure you want to delete this role assignment?"
                            onConfirm={() => onDelete(assignment.id)}
                          >
                            <Button variant="ghost" size="sm">
                              <IconComponent name="Trash2" className="w-4" />
                            </Button>
                          </ConfirmationModal>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  )
}
