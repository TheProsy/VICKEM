"use client"

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react"
import { Badge, Modal } from "./ui"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import { can } from "@/lib/permissions"
import { dateTime } from "@/lib/format"
import type { SyncStatus } from "@/lib/types"

const STATUS_META: Record<
  SyncStatus,
  { label: string; tone: "amber" | "blue" | "green" | "red" }
> = {
  pending: { label: "Pending sync", tone: "amber" },
  syncing: { label: "Syncing", tone: "blue" },
  synced: { label: "Synced", tone: "green" },
  failed: { label: "Failed", tone: "red" },
  conflict_review: { label: "Conflict review", tone: "red" },
}

export function SyncCentreModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { state, session, online, simulatedOffline, syncing, actions } = useFarm()
  const { toast } = useToast()

  const canResolveConflicts = can(session?.role, "dashboard.full")
  const pendingCount = state.syncQueue.filter((item) => item.status === "pending").length
  const attentionCount = state.syncQueue.filter(
    (item) => item.status === "failed" || item.status === "conflict_review"
  ).length
  const syncedCount = state.syncQueue.filter((item) => item.status === "synced").length

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Offline Sync Centre"
      wide
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-stone-600">
            <input
              type="checkbox"
              checked={simulatedOffline}
              onChange={(event) => actions.setSimulatedOffline(event.target.checked)}
            />
            Simulate offline mode (for field testing)
          </label>
          <div className="flex items-center gap-2">
            {syncedCount > 0 && (
              <button
                type="button"
                onClick={actions.clearSyncedItems}
                className="inline-flex items-center gap-1 rounded-md border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear synced
              </button>
            )}
            <button
              type="button"
              disabled={!online || pendingCount === 0 || syncing}
              onClick={() => {
                actions.syncNow()
                toast({
                  title: "Sync complete",
                  description: "Queued records have been processed.",
                })
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-forest-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-forest-600 disabled:opacity-50"
            >
              <RefreshCw className={syncing ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
              Sync pending ({pendingCount})
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-sm">
          <div className="flex items-center gap-2">
            {online ? (
              <Wifi className="h-4 w-4 text-forest-600" aria-hidden="true" />
            ) : (
              <WifiOff className="h-4 w-4 text-harvest-600" aria-hidden="true" />
            )}
            <span className="font-medium text-stone-900">
              {online ? "Connected — ready to sync" : "Offline — saving daily records to IndexedDB"}
            </span>
          </div>
          <div className="flex gap-3 text-xs text-stone-500">
            <span>Pending: {pendingCount}</span>
            <span>Action required: {attentionCount}</span>
            <span>Synced: {syncedCount}</span>
          </div>
        </div>

        <p className="text-xs text-stone-500">
          Daily tasks, egg production, mortality, feed issues and health observations queue locally with a unique idempotency key when offline. Sales and payments require an active connection.
        </p>

        {state.syncQueue.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-stone-200 py-10 text-center">
            <CheckCircle2 className="h-8 w-8 text-forest-500" aria-hidden="true" />
            <p className="text-sm font-medium text-stone-700">No queued offline records</p>
            <p className="max-w-sm text-xs text-stone-500">
              Any daily operational records captured while offline appear here with their sync state.
            </p>
          </div>
        ) : (
          <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {state.syncQueue.map((item) => {
              const meta = STATUS_META[item.status]
              return (
                <li
                  key={item.id}
                  className="rounded-lg border border-stone-200 bg-white p-3 text-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-stone-900">{item.module}</span>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </div>
                      <p className="mt-1 text-stone-700">{item.summary}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Captured {dateTime(item.createdAt)}
                        </span>
                        <span>By {item.actor}</span>
                        <span>Device {item.deviceId}</span>
                        {item.syncedAt && <span>Synced {dateTime(item.syncedAt)}</span>}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.status === "failed" && (
                        <button
                          type="button"
                          disabled={!online}
                          onClick={() => actions.retrySyncItem(item.id)}
                          className="rounded-md border border-stone-300 px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
                        >
                          Retry
                        </button>
                      )}
                      {item.status === "conflict_review" && canResolveConflicts && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              actions.resolveSyncConflict(item.id, "apply", "Manager approved")
                              toast({ title: "Conflict approved & synced" })
                            }}
                            className="rounded-md bg-forest-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-forest-600"
                          >
                            Approve & sync
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              actions.resolveSyncConflict(item.id, "discard", "Duplicate entry")
                              toast({ title: "Duplicate record discarded" })
                            }}
                            className="rounded-md border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                          >
                            Discard
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  {(item.conflictReason || item.errorMessage) && (
                    <div className="mt-2 flex items-start gap-1.5 rounded-md bg-red-50 px-2.5 py-1.5 text-xs text-red-800">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{item.conflictReason ?? item.errorMessage}</span>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Modal>
  )
}
