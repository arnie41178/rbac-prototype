import type { ReactNode } from "react"
import { usePermission } from "../../hooks/usePermission"
import { CustomLoader } from "@/customization/components/custom-loader"

interface RBACGuardProps {
  action: string
  scope: string
  scopeId?: string
  children: ReactNode
  fallback?: ReactNode
  loadingFallback?: ReactNode
  showDisabled?: boolean
}

export function RBACGuard({
  action,
  scope,
  scopeId,
  children,
  fallback = null,
  loadingFallback,
  showDisabled = false,
}: RBACGuardProps) {
  const { hasPermission, isLoading } = usePermission(action, scope, scopeId)

  if (isLoading) {
    return (
      <>
        {loadingFallback ?? (
          <div className="flex items-center justify-center p-2">
            <CustomLoader remSize={2} />
          </div>
        )}
      </>
    )
  }

  if (!hasPermission) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
