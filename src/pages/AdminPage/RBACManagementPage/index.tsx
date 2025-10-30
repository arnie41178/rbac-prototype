"use client"

import { useState } from "react"
import { Button } from "../../../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card"
import { CustomLoader } from "@/customization/components/custom-loader"
import { BaseModal } from "@/modals/baseModal"
import { IconComponent } from "../../../components/common/genericIconComponent"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select"
import { useAlertStore } from "../../../stores/alertStore"
import { useGetRoles, usePostAssignment, usePatchAssignment, useDeleteAssignment } from "@/controllers/API/queries/rbac"
import { CreateAssignmentModal } from "./CreateAssignmentModal"
import { AssignmentListView } from "./AssignmentListView"

export default function RBACManagementPage() {
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null)
  const [newRoleId, setNewRoleId] = useState("")

  const { data: roles, isLoading: rolesLoading } = useGetRoles()
  const { mutate: createAssignment } = usePostAssignment()
  const { mutate: updateAssignment } = usePatchAssignment()
  const { mutate: deleteAssignment } = useDeleteAssignment()

  const setSuccessData = useAlertStore((state) => state.setSuccessData)
  const setErrorData = useAlertStore((state) => state.setErrorData)

  const handleCreateAssignment = (assignmentData: any) => {
    createAssignment(assignmentData, {
      onSuccess: () => {
        setSuccessData({ title: "Assignment created successfully" })
      },
      onError: (error: any) => {
        setErrorData({
          title: "Failed to create assignment",
          list: [error.response?.data?.detail || "Unknown error"],
        })
      },
    })
  }

  const handleEditAssignment = (assignment: any) => {
    setSelectedAssignment(assignment)
    setNewRoleId(assignment.role_id)
    setEditModalOpen(true)
  }

  const handleUpdateAssignment = () => {
    if (!selectedAssignment) return

    updateAssignment(
      {
        assignmentId: selectedAssignment.id,
        role_id: newRoleId,
      },
      {
        onSuccess: () => {
          setSuccessData({ title: "Assignment updated successfully" })
          setEditModalOpen(false)
          setSelectedAssignment(null)
        },
        onError: (error: any) => {
          setErrorData({
            title: "Failed to update assignment",
            list: [error.response?.data?.detail || "Unknown error"],
          })
        },
      },
    )
  }

  const handleDeleteAssignment = (assignmentId: string) => {
    deleteAssignment(assignmentId, {
      onSuccess: () => {
        setSuccessData({ title: "Assignment deleted successfully" })
      },
      onError: (error: any) => {
        setErrorData({
          title: "Failed to delete assignment",
          list: [error.response?.data?.detail || "Unknown error"],
        })
      },
    })
  }

  return (
    <div className="flex h-full flex-col space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">RBAC Management</h2>
          <p className="text-muted-foreground">Manage role-based access control assignments for users</p>
        </div>
        <CreateAssignmentModal onConfirm={handleCreateAssignment} asChild>
          <Button>New Assignment</Button>
        </CreateAssignmentModal>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Roles</CardTitle>
          <CardDescription>Default roles with their permission levels</CardDescription>
        </CardHeader>
        <CardContent>
          {rolesLoading ? (
            <div className="flex items-center justify-center p-4">
              <CustomLoader remSize={4} />
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {roles?.map((role: any) => (
                <div key={role.id} className="rounded-lg border p-3 space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold">{role.name}</h4>
                    {role.is_global && (
                      <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-0.5 rounded">
                        Global
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex-1 min-h-0">
        <AssignmentListView onDelete={handleDeleteAssignment} onEdit={handleEditAssignment} />
      </div>

      <BaseModal size="small" open={editModalOpen} setOpen={setEditModalOpen}>
        <BaseModal.Header description="Update role assignment">
          <span>Edit Assignment</span>
          <IconComponent name="ShieldCheck" />
        </BaseModal.Header>
        <BaseModal.Content>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">User</label>
              <p className="text-sm text-muted-foreground">{selectedAssignment?.username}</p>
            </div>
            <div>
              <label className="text-sm font-medium">Scope</label>
              <p className="text-sm text-muted-foreground">
                {selectedAssignment?.scope} - {selectedAssignment?.entity_name}
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">New Role</label>
              <Select value={newRoleId} onValueChange={setNewRoleId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {roles?.map((role: any) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateAssignment}>Update</Button>
            </div>
          </div>
        </BaseModal.Content>
      </BaseModal>
    </div>
  )
}
