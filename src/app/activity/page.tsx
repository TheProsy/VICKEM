"use client"

import { useMemo, useState } from "react"
import { Download } from "lucide-react"
import { FarmShell } from "@/components/farm/farm-shell"
import {
  AccessDenied,
  Badge,
  Card,
  DataTable,
  PageHeader,
  TextInput,
} from "@/components/farm/ui"
import { useFarm } from "@/lib/store"
import { can } from "@/lib/permissions"
import { dateTime } from "@/lib/format"
import { downloadCsv } from "@/lib/export"

export default function ActivityPage() {
  const { state, session } = useFarm()
  const [query, setQuery] = useState("")

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return state.activity
    return state.activity.filter(
      (entry) =>
        entry.actor.toLowerCase().includes(term) ||
        entry.action.toLowerCase().includes(term) ||
        entry.module.toLowerCase().includes(term) ||
        entry.details.toLowerCase().includes(term)
    )
  }, [state.activity, query])

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "activity.view")) {
    return (
      <FarmShell>
        <AccessDenied message="Activity logs are available to owners and managers." />
      </FarmShell>
    )
  }

  return (
    <FarmShell>
      <PageHeader
        title="Activity Logs"
        subtitle="Every record, edit and void is captured with who did it and when."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <TextInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search activity…"
              className="w-56"
            />
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  "vicfarm-activity-log.csv",
                  ["Timestamp", "Actor", "Role", "Module", "Action", "Details"],
                  rows.map((entry) => [
                    entry.at,
                    entry.actor,
                    entry.role,
                    entry.module,
                    entry.action,
                    entry.details,
                  ]),
                  {
                    farmName: state.settings.farmName,
                    reportTitle: "Activity & Audit Log",
                    dateRange: "All recorded events",
                  }
                )
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-stone-500">Logged events</p>
          <p className="mt-1 text-2xl font-bold">{state.activity.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-stone-500">Sync queue</p>
          <p className="mt-1 text-2xl font-bold">
            {state.syncQueue.filter((item) => item.status === "pending").length}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-stone-500">Latest event</p>
          <p className="mt-1 truncate text-sm font-medium text-stone-800">
            {state.activity[0]?.details ?? "—"}
          </p>
        </Card>
      </div>

      <Card title="Audit trail">
        <DataTable
          rows={rows}
          keyOf={(entry) => entry.id}
          empty="No activity matches your search."
          columns={[
            {
              header: "When",
              cell: (entry) => (
                <span className="text-xs text-stone-500">{dateTime(entry.at)}</span>
              ),
            },
            {
              header: "Actor",
              cell: (entry) => (
                <div>
                  <p className="font-medium text-stone-800">{entry.actor}</p>
                  <p className="text-xs capitalize text-stone-400">{entry.role}</p>
                </div>
              ),
            },
            {
              header: "Module",
              cell: (entry) => <Badge>{entry.module}</Badge>,
            },
            { header: "Action", cell: (entry) => entry.action },
            {
              header: "Details",
              cell: (entry) => (
                <span className="text-xs text-stone-600">{entry.details}</span>
              ),
            },
          ]}
        />
      </Card>

      {state.syncQueue.length > 0 && (
        <div className="mt-6">
          <Card title="Sync queue">
            <DataTable
              rows={state.syncQueue}
              keyOf={(item) => item.id}
              empty="Nothing queued."
              columns={[
                { header: "Module", cell: (item) => item.module },
                { header: "Summary", cell: (item) => item.summary },
                {
                  header: "Status",
                  cell: (item) => (
                    <Badge
                      tone={
                        item.status === "pending"
                          ? "amber"
                          : item.status === "synced"
                            ? "green"
                            : "red"
                      }
                    >
                      {item.status}
                    </Badge>
                  ),
                },
                {
                  header: "Created",
                  cell: (item) => (
                    <span className="text-xs text-stone-500">
                      {dateTime(item.createdAt)}
                    </span>
                  ),
                },
              ]}
            />
          </Card>
        </div>
      )}
    </FarmShell>
  )
}
