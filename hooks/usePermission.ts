"use client"

import { useState, useEffect } from "react"

interface PermissionCache {
  [key: string]: {
    hasPermission: boolean
    timestamp: number
  }
}

const permissionCache: PermissionCache = {}
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

async function checkPermission(permission: string): Promise<boolean> {
  // Check cache first
  const cached = permissionCache[permission]
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.hasPermission
  }

  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 500))

  // Mock permission check logic
  const hasPermission = Math.random() > 0.3 // 70% chance of having permission

  // Update cache
  permissionCache[permission] = {
    hasPermission,
    timestamp: Date.now(),
  }

  return hasPermission
}

export function usePermission(requiredPermission: string) {
  const [hasPermission, setHasPermission] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {
    let isMounted = true

    async function fetchPermission() {
      setIsLoading(true)
      try {
        const result = await checkPermission(requiredPermission)
        if (isMounted) {
          setHasPermission(result)
        }
      } catch (error) {
        console.error("Error checking permission:", error)
        if (isMounted) {
          setHasPermission(false)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    fetchPermission()

    return () => {
      isMounted = false
    }
  }, [requiredPermission])

  return { hasPermission, isLoading }
}
