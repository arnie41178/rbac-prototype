"use client"

import type React from "react"

import { useState, useMemo } from "react"
import { BaseModal } from "@/modals/baseModal"
import { Button } from "../../../components/ui/button"
import { IconComponent } from "../../../components/common/genericIconComponent"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select"
import { CustomLoader } from "@/customization/components/custom-loader"
import { useGetUsers, useGetProjects, useGetFlows } from "@/controllers/API/queries/data"
import { useGetRoles } from "@/controllers/API/queries/rbac"

interface CreateAssignmentModalProps {
  children: React.ReactNode
  onConfirm: (assignmentData: any) => void
  asChild?: boolean
}

export function CreateAssignmentModal({ children, onConfirm, asChild }: CreateAssignmentModalProps) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(1)
  const [selectedUserId, setSelectedUserId] = useState("")
  const [selectedScope, setSelectedScope] = useState("")
  const [selectedScopeId, setSelectedScopeId] = useState("")
  const [selectedRoleId, setSelectedRoleId] = useState("")

  const { data: users, isLoading: usersLoading } = useGetUsers()
  const { data: roles, isLoading: rolesLoading } = useGetRoles()
  const { data: projects, isLoading: projectsLoading } = useGetProjects()
  const { data: flows, isLoading: flowsLoading } = useGetFlows()

  const selectedUser = useMemo(() => users?.find((u: any) => u.id === selectedUserId), [users, selectedUserId])

  const selectedRole = useMemo(() => roles?.find((r: any) => r.id === selectedRoleId), [roles, selectedRoleId])

  const scopeEntities = useMemo(() => {
    if (selectedScope === "project") return projects
    if (selectedScope === "flow") return flows
    return []
  }, [selectedScope, projects, flows])

  const selectedEntity = useMemo(
    () => scopeEntities?.find((e: any) => e.id === selectedScopeId),
    [scopeEntities, selectedScopeId],
  )

  const canProceed = useMemo(() => {
    if (step === 1) return !!selectedUserId
    if (step === 2) return !!selectedScope
    if (step === 3) return !!selectedScopeId
    if (step === 4) return !!selectedRoleId
    return false
  }, [step, selectedUserId, selectedScope, selectedScopeId, selectedRoleId])

  const handleCreateAssignment = () => {
    onConfirm({
      user_id: selectedUserId,
      role_id: selectedRoleId,
      scope: selectedScope,
      scope_id: selectedScopeId,
    })
    resetModal()
  }

  const resetModal = () => {
    setStep(1)
    setSelectedUserId("")
    setSelectedScope("")
    setSelectedScopeId("")
    setSelectedRoleId("")
    setOpen(false)
  }

  return (
    <BaseModal size="medium" open={open} setOpen={setOpen}>
      <BaseModal.Trigger asChild={asChild}>{children}</BaseModal.Trigger>
      <BaseModal.Header description="Create a new role assignment">
        <span>New Assignment</span>
        <IconComponent name="ShieldPlus" />
      </BaseModal.Header>
      <BaseModal.Content>
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4].map((num) => (
              <div
                key={num}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                  step === num
                    ? "bg-primary text-primary-foreground"
                    : step > num
                      ? "bg-primary/20 text-primary"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {num}
              </div>
            ))}
          </div>

          <div className="min-h-[200px]">
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Select User</h3>
                  <p className="text-sm text-muted-foreground mb-4">Choose the user to assign a role to</p>
                </div>
                {usersLoading ? (
                  <div className="flex justify-center p-8">
                    <CustomLoader remSize={4} />
                  </div>
                ) : (
                  <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a user" />
                    </SelectTrigger>
                    <SelectContent>
                      {users?.map((user: any) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.username}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Select Scope</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Choose whether this assignment applies to a project or flow
                  </p>
                </div>
                <Select value={selectedScope} onValueChange={setSelectedScope}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select scope type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="project">Project</SelectItem>
                    <SelectItem value="flow">Flow</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    Select {selectedScope === "project" ? "Project" : "Flow"}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Choose the specific {selectedScope === "project" ? "project" : "flow"} for this assignment
                  </p>
                </div>
                {projectsLoading || flowsLoading ? (
                  <div className="flex justify-center p-8">
                    <CustomLoader remSize={4} />
                  </div>
                ) : (
                  <Select value={selectedScopeId} onValueChange={setSelectedScopeId}>
                    <SelectTrigger>
                      <SelectValue placeholder={`Select a ${selectedScope}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {scopeEntities?.map((entity: any) => (
                        <SelectItem key={entity.id} value={entity.id}>
                          {entity.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Select Role</h3>
                  <p className="text-sm text-muted-foreground mb-4">Choose the role to assign</p>
                </div>
                {rolesLoading ? (
                  <div className="flex justify-center p-8">
                    <CustomLoader remSize={4} />
                  </div>
                ) : (
                  <>
                    <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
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
                    {selectedRoleId && (
                      <div className="mt-4 p-4 bg-muted rounded-lg">
                        <h4 className="font-semibold mb-2">Review Assignment</h4>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">User: </span>
                            <span className="font-medium">{selectedUser?.username}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Role: </span>
                            <span className="font-medium">{selectedRole?.name}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Scope: </span>
                            <span className="font-medium capitalize">{selectedScope}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Entity: </span>
                            <span className="font-medium">{selectedEntity?.name}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-between">
            <Button variant="outline" disabled={step === 1} onClick={() => setStep(step - 1)}>
              Back
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={resetModal}>
                Cancel
              </Button>
              {step < 4 ? (
                <Button disabled={!canProceed} onClick={() => setStep(step + 1)}>
                  Next
                </Button>
              ) : (
                <Button disabled={!canProceed} onClick={handleCreateAssignment}>
                  Create Assignment
                </Button>
              )}
            </div>
          </div>
        </div>
      </BaseModal.Content>
    </BaseModal>
  )
}
