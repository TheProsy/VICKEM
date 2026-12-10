"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export type ToastVariant = "default" | "destructive"

export interface ToastOptions {
  title?: string
  description?: string
  variant?: ToastVariant
}

interface ToastRecord extends ToastOptions {
  id: number
  leaving?: boolean
}

type Listener = (toasts: ToastRecord[]) => void

let toasts: ToastRecord[] = []
const listeners = new Set<Listener>()
let counter = 0

function emit() {
  const snapshot = [...toasts]
  listeners.forEach((listener) => listener(snapshot))
}

export function toast(options: ToastOptions) {
  const id = ++counter
  toasts = [...toasts, { ...options, id }]
  emit()
  window.setTimeout(() => {
    toasts = toasts.map((item) =>
      item.id === id ? { ...item, leaving: true } : item
    )
    emit()
    window.setTimeout(() => {
      toasts = toasts.filter((item) => item.id !== id)
      emit()
    }, 200)
  }, 3800)
}

export function useToast() {
  return { toast }
}

export function Toaster() {
  const [items, setItems] = React.useState<ToastRecord[]>([])

  React.useEffect(() => {
    listeners.add(setItems)
    setItems([...toasts])
    return () => {
      listeners.delete(setItems)
    }
  }, [])

  if (items.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 print:hidden">
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "rounded-lg border bg-white p-4 shadow-lg",
            item.leaving ? "animate-toast-out" : "animate-toast-in",
            item.variant === "destructive" ? "border-danger-500" : "border-stone-200"
          )}
        >
          {item.title && (
            <p
              className={cn(
                "font-medium",
                item.variant === "destructive" && "text-danger-500"
              )}
            >
              {item.title}
            </p>
          )}
          {item.description && (
            <p className="mt-1 text-sm text-stone-500">{item.description}</p>
          )}
        </div>
      ))}
    </div>
  )
}
