"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { ChevronLeft, ChevronRight, Check } from "lucide-react"

interface RoleAssignment {
  id?: string
  username: string
  role: string
  scope: string
  entityId: string
  immutable?: boolean
}

interface CreateAssignmentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (assignment: Omit<RoleAssignment, "id" | "immutable">) => void
  initialData?: RoleAssignment
  isEdit?: boolean
}

const STEPS = [
  { id: 1, title: "Select User", description: "Choose the user for this assignment" },
  { id: 2, title: "Select Scope", description: "Define the scope of access" },
  { id: 3, title: "Select Entity", description: "Specify the entity" },
  { id: 4, title: "Select Role", description: "Assign a role" },
]

const MOCK_USERS = ["john_doe", "jane_smith", "bob_wilson", "alice_johnson"]
const SCOPES = ["global", "project", "flow"]
const BASE_ROLES = ["editor", "viewer"]

const MOCK_PROJECTS = ["proj-123", "proj-456", "proj-789"]
const MOCK_FLOWS = ["flow-abc", "flow-def", "flow-ghi"]

export default function CreateAssignmentModal({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  isEdit = false,
}: CreateAssignmentModalProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<Omit<RoleAssignment, "id" | "immutable">>({
    username: "",
    role: "",
    scope: "",
    entityId: "",
  })
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [createdAssignment, setCreatedAssignment] = useState<Omit<RoleAssignment, "id" | "immutable"> | null>(null)

  useEffect(() => {
    if (initialData) {
      setFormData({
        username: initialData.username,
        role: initialData.role,
        scope: initialData.scope,
        entityId: initialData.entityId,
      })
      setCurrentStep(4)
    } else {
      setFormData({
        username: "",
        role: "",
        scope: "",
        entityId: "",
      })
      setCurrentStep(1)
    }
  }, [initialData, open])

  useEffect(() => {
    if (formData.scope === "global") {
      setFormData((prev) => ({ ...prev, entityId: "*" }))
    } else if (formData.scope && formData.entityId === "*") {
      setFormData((prev) => ({ ...prev, entityId: "" }))
    }
  }, [formData.scope])

  const getAvailableRoles = () => {
    if (formData.scope === "global") {
      return ["admin", ...BASE_ROLES]
    }
    return BASE_ROLES
  }

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = () => {
    setCreatedAssignment(formData)
    setShowSuccessModal(true)
  }

  const handleSuccessConfirm = () => {
    if (createdAssignment) {
      onSubmit(createdAssignment)
    }
    setShowSuccessModal(false)
    setCreatedAssignment(null)
    setFormData({
      username: "",
      role: "",
      scope: "",
      entityId: "",
    })
    setCurrentStep(1)
    onOpenChange(false)
  }

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.username !== ""
      case 2:
        return formData.scope !== ""
      case 3:
        return formData.entityId !== ""
      case 4:
        return formData.role !== ""
      default:
        return false
    }
  }

  const isFormComplete = () => {
    return formData.username !== "" && formData.role !== "" && formData.scope !== "" && formData.entityId !== ""
  }

  const getEntityOptions = () => {
    if (formData.scope === "project") {
      return MOCK_PROJECTS
    } else if (formData.scope === "flow") {
      return MOCK_FLOWS
    }
    return []
  }

  return (
    <>
      <Dialog open={open && !showSuccessModal} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Assignment" : "Create New Assignment"}</DialogTitle>
            <DialogDescription>{STEPS[currentStep - 1].description}</DialogDescription>
          </DialogHeader>

          <div className="py-6">
            {/* Progress Indicator */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                {STEPS.map((step, index) => (
                  <div key={step.id} className="flex items-center">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                        currentStep > step.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : currentStep === step.id
                            ? "border-primary text-primary"
                            : "border-muted text-muted-foreground"
                      }`}
                    >
                      {currentStep > step.id ? <Check className="h-5 w-5" /> : step.id}
                    </div>
                    {index < STEPS.length - 1 && (
                      <div className={`h-0.5 w-16 ${currentStep > step.id ? "bg-primary" : "bg-muted"}`} />
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between">
                {STEPS.map((step) => (
                  <div
                    key={step.id}
                    className={`text-xs ${currentStep >= step.id ? "text-foreground" : "text-muted-foreground"}`}
                    style={{ width: "80px", textAlign: "center" }}
                  >
                    {step.title}
                  </div>
                ))}
              </div>
            </div>

            {/* Step Content */}
            <div className="space-y-4">
              {currentStep === 1 && (
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Select
                    value={formData.username}
                    onValueChange={(value) => setFormData({ ...formData, username: value })}
                  >
                    <SelectTrigger id="username">
                      <SelectValue placeholder="Select a user" />
                    </SelectTrigger>
                    <SelectContent>
                      {MOCK_USERS.map((user) => (
                        <SelectItem key={user} value={user}>
                          {user}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-2">
                  <Label htmlFor="scope">Scope Type</Label>
                  <Select value={formData.scope} onValueChange={(value) => setFormData({ ...formData, scope: value })}>
                    <SelectTrigger id="scope">
                      <SelectValue placeholder="Select a scope type" />
                    </SelectTrigger>
                    <SelectContent>
                      {SCOPES.map((scope) => (
                        <SelectItem key={scope} value={scope}>
                          {scope.charAt(0).toUpperCase() + scope.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    Global: System-wide access | Project: Project-specific access | Flow: Flow-specific access
                  </p>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-2">
                  <Label htmlFor="entityId">Select Entity</Label>
                  {formData.scope === "global" ? (
                    <Input id="entityId" value="*" disabled className="bg-muted" />
                  ) : (
                    <Select
                      value={formData.entityId}
                      onValueChange={(value) => setFormData({ ...formData, entityId: value })}
                    >
                      <SelectTrigger id="entityId">
                        <SelectValue placeholder={`Select a ${formData.scope === "project" ? "project" : "flow"}`} />
                      </SelectTrigger>
                      <SelectContent>
                        {getEntityOptions().map((entity) => (
                          <SelectItem key={entity} value={entity}>
                            {entity}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <p className="text-sm text-muted-foreground">
                    {formData.scope === "global"
                      ? "Global scope applies to all entities"
                      : `Select the ${formData.scope} for this assignment`}
                  </p>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                      <SelectTrigger id="role">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAvailableRoles().map((role) => (
                          <SelectItem key={role} value={role}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formData.scope === "global" && (
                      <p className="text-sm text-muted-foreground">
                        Admin role is only available for global scope assignments
                      </p>
                    )}
                  </div>

                  {/* Review Summary */}
                  <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
                    <h4 className="font-semibold text-sm">Assignment Summary</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">User:</span>
                        <span className="font-medium">{formData.username}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Scope:</span>
                        <span className="font-medium">{formData.scope}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Entity:</span>
                        <span className="font-medium font-mono">{formData.entityId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Role:</span>
                        <span className="font-medium">{formData.role}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <div className="flex w-full justify-between">
              <Button variant="outline" onClick={handleBack} disabled={currentStep === 1}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                {currentStep < STEPS.length ? (
                  <Button onClick={handleNext} disabled={!isStepValid()}>
                    Next
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} disabled={!isFormComplete()}>
                    <Check className="mr-2 h-4 w-4" />
                    {isEdit ? "Update" : "Create"} Assignment
                  </Button>
                )}
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              Assignment Created Successfully
            </DialogTitle>
            <DialogDescription>The role assignment has been created with the following details:</DialogDescription>
          </DialogHeader>

          <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
            <h4 className="font-semibold text-sm">Assignment Summary</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center py-1">
                <span className="text-sm text-muted-foreground">User:</span>
                <span className="font-medium">{createdAssignment?.username}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-sm text-muted-foreground">Scope:</span>
                <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-secondary text-secondary-foreground">
                  {createdAssignment?.scope}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-sm text-muted-foreground">Entity:</span>
                <span className="font-medium font-mono text-sm">{createdAssignment?.entityId}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-sm text-muted-foreground">Role:</span>
                <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-primary/10 text-primary">
                  {createdAssignment?.role}
                </span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={handleSuccessConfirm} className="w-full">
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
