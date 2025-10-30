"use client"

import type { ReactNode } from "react"
import { usePermission } from "@/hooks/usePermission"

interface RBACGuardProps {
  children: ReactNode
  requiredPermission: string
  fallback?: ReactNode
  loadingComponent?: ReactNode
}

export default function RBACGuard({
  children,
  requiredPermission,
  fallback = <div className="text-muted-foreground">Access denied</div>,
  loadingComponent = <div className="text-muted-foreground">Loading...</div>,
}: RBACGuardProps) {
  const { hasPermission, isLoading } = usePermission(requiredPermission)

  if (isLoading) {
    return <>{loadingComponent}</>
  }

  if (!hasPermission) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
