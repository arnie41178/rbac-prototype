"use client"

import { useContext } from "react"
import { useQuery } from "@tanstack/react-query"
import { AuthContext } from "../contexts/authContext"
import { api } from "../controllers/API"

interface PermissionCheckResponse {
  authorized: boolean
  reason?: string
}

export function usePermission(action: string, scope: string, scopeId?: string) {
  const { userData } = useContext(AuthContext)

  const { data, isLoading, error } = useQuery<PermissionCheckResponse>({
    queryKey: ["permission", action, scope, scopeId, userData?.id],
    queryFn: async () => {
      const params = new URLSearchParams({ action, scope })
      if (scopeId) params.append("scope_id", scopeId)
      const response = await api.get<PermissionCheckResponse>(`/api/v1/rbac/check-permission?${params.toString()}`)
      return response.data
    },
    enabled: !!userData,
    staleTime: 30000,
    gcTime: 300000,
  })

  return {
    hasPermission: data?.authorized ?? false,
    isLoading,
    error,
    reason: data?.reason,
  }
}
