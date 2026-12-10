"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle2, Circle, ClipboardCheck, Egg, Plus, Skull } from "lucide-react"
import { FarmShell } from "@/components/farm/farm-shell"
import {
  Badge,
  Card,
  Field,
  Modal,
  PageHeader,
  Progress,
  Stat,
  TextArea,
  TextInput,
} from "@/components/farm/ui"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import { can } from "@/lib/permissions"
import { todayISO } from "@/lib/format"
import { todayEggs } from "@/lib/selectors"

const quickLinks = [
  { href: "/eggs", label: "Record egg production", icon: Egg },
  { href: "/mortality", label: "Record mortality", icon: Skull },
  { href: "/feed", label: "Issue feed", icon: ClipboardCheck },
]

export default function TodayPage() {
  const { state, session, online, actions } = useFarm()
  const { toast } = useToast()
  const [taskOpen, setTaskOpen] = useState(false)
  const [taskTitle, setTaskTitle] = useState("")
  const [taskDesc, setTaskDesc] = useState("")

  const done = state.tasks.filter((task) => task.done).length
  const today = todayISO()
  const deathsToday = state.mortality
    .filter((record) => record.date === today)
    .reduce((sum, record) => sum + record.qty, 0)
  const submittedToday = (state.dailyReports ?? []).some((r) => r.date === today)
  const canManageTasks = can(session?.role, "dashboard.full")

  const handleAddTask = () => {
    try {
      actions.addTask(taskTitle, taskDesc)
      toast({ title: "Task added", description: taskTitle })
      setTaskOpen(false)
      setTaskTitle("")
      setTaskDesc("")
    } catch (error) {
      toast({
        title: "Could not add task",
        description: error instanceof Error ? error.message : "Enter a title.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Today's Farm Tasks"
        subtitle="A simple checklist for daily farm work. Tick items as you complete them."
        actions={
          <div className="flex flex-wrap gap-2">
            {canManageTasks && (
              <button
                type="button"
                onClick={() => setTaskOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                <Plus className="h-4 w-4" /> Add task
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                actions.submitDailyReport()
                toast({
                  title: online
                    ? "Daily report submitted"
                    : "Saved offline - pending sync",
                  description: online
                    ? "Your records for today have been sent to the manager."
                    : "Daily report queued locally until internet returns.",
                })
              }}
              className="min-h-[40px] rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
            >
              {submittedToday ? "Resubmit daily report" : "Submit daily report"}
            </button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Tasks complete" value={`${done}/${state.tasks.length}`} tone="good" />
        <Stat label="Eggs collected today" value={todayEggs(state)} hint="Saleable (good) eggs" />
        <Stat
          label="Deaths today"
          value={deathsToday}
          tone={deathsToday > 0 ? "bad" : "default"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Checklist" className="lg:col-span-2">
          <div className="mb-4">
            <Progress value={done} max={state.tasks.length} />
            <p className="mt-1 text-xs text-stone-400">
              {done} of {state.tasks.length} tasks complete
            </p>
          </div>
          <ul className="divide-y divide-stone-100">
            {state.tasks.map((task) => (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => actions.toggleTask(task.id)}
                  className="flex min-h-[48px] w-full items-start gap-3 py-3 text-left"
                >
                  {task.done ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest-600" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-stone-300" />
                  )}
                  <span>
                    <span
                      className={
                        task.done
                          ? "block text-sm text-stone-400 line-through"
                          : "block text-sm font-medium text-stone-800"
                      }
                    >
                      {task.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-stone-400">
                      {task.description}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card title="Quick actions">
            <div className="space-y-2">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-3 rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-stone-700 hover:border-forest-300 hover:bg-forest-50"
                >
                  <link.icon className="h-4 w-4 text-forest-600" />
                  {link.label}
                </Link>
              ))}
            </div>
          </Card>

          <Card title="Farm status">
            <ul className="space-y-2 text-sm">
              <li className="flex items-center justify-between">
                <span className="text-stone-500">Active batches</span>
                <Badge tone="green">{state.batches.length}</Badge>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-stone-500">Pending orders</span>
                <Badge tone="amber">
                  {state.orders.filter((order) => order.status === "new").length}
                </Badge>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-stone-500">Sync queue</span>
                <Badge>
                  {state.syncQueue.filter((item) => item.status === "pending").length}
                </Badge>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-stone-500">Daily report</span>
                <Badge tone={submittedToday ? "green" : "amber"}>
                  {submittedToday ? "Submitted" : "Pending"}
                </Badge>
              </li>
            </ul>
          </Card>
        </div>
      </div>

      <Modal
        open={taskOpen}
        onClose={() => setTaskOpen(false)}
        title="Add daily task"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTaskOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddTask}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Save task
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Task title">
            <TextInput
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Disinfect House B drinkers"
            />
          </Field>
          <Field label="Instructions (optional)">
            <TextArea
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              placeholder="Short guidance for the attendant"
            />
          </Field>
        </div>
      </Modal>
    </FarmShell>
  )
}
