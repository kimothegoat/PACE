import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Circle,
  Dumbbell,
  KeyRound,
  Languages,
  ListChecks,
  Send,
  Sparkles,
  WifiOff,
} from 'lucide-react'
import { Card, CardHeader, PageHeader, SampleBadge } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { PaceMark } from '@/components/ui/Logo'
import { api, ApiError } from '@/lib/api'
import { sortByStart, frenchMetrics, fitnessMetrics } from '@/lib/metrics'
import { PRIORITY_META } from '@/lib/labels'
import { formatTime } from '@/lib/dates'
import { useApp } from '@/state/AppContext'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

const SUGGESTIONS = [
  'Plan my day around my commitments',
  'What should I focus on this afternoon?',
  'Suggest a 20-minute French practice',
  'Review my week and pick one small change',
]

const MAX_INPUT = 2000

export default function Assistant() {
  const { state, todayISO, assistant, assistantChecked, refreshAssistant, sampleTasksFor, commitmentsFor } = useApp()
  const { push } = useToast()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!assistantChecked) void refreshAssistant()
  }, [assistantChecked, refreshAssistant])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length, sending])

  const configured = Boolean(assistant?.configured)

  const context = useMemo(() => {
    if (!state) return null
    const now = new Date()
    const todayTasks = sortByStart([...state.tasks.filter((task) => task.date === todayISO), ...sampleTasksFor(todayISO)])
    return {
      todayTasks,
      commitments: commitmentsFor(todayISO),
      priorities: todayTasks.filter((task) => !task.completed && task.priority === 'high').slice(0, 4),
      french: frenchMetrics(state, now),
      fitness: fitnessMetrics(state, now),
    }
  }, [state, todayISO, sampleTasksFor, commitmentsFor])

  if (!state || !context) return null

  async function send(raw: string) {
    const content = raw.trim().slice(0, MAX_INPUT)
    if (!content || sending) return
    if (!configured) {
      push('The assistant is not connected yet — add an AI provider key on the server first.', 'info')
      return
    }
    const history: ChatMessage[] = [...messages, { role: 'user', content }]
    setMessages(history)
    setInput('')
    setSending(true)
    try {
      const response = await api.assistantChat(history)
      setMessages([...history, { role: 'assistant', content: response.reply }])
    } catch (error) {
      push(
        error instanceof ApiError ? error.message : 'The assistant could not reply. Check the provider key and try again.',
        'error',
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ask"
        title="PACE Assistant"
        description="A conversational surface for your day. When an AI provider is connected, replies use your schedule, French progress and fitness plan as context."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex min-h-[460px] flex-col lg:col-span-2 lg:min-h-[600px]" padded={false}>
          <div className="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 text-accent-hi">
                <PaceMark className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[14px] font-semibold text-ink">PACE Assistant</p>
                <p className="text-[11.5px] text-faint">Your day, in conversation</p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium ${
                configured
                  ? 'border-success/40 bg-success/10 text-success'
                  : 'border-line bg-base-soft text-muted'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${configured ? 'bg-success' : 'bg-faint'}`} />
              {configured ? 'Connected' : 'Not connected'}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            {messages.length ? (
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={`${index}-${message.role}`}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' ? (
                      <span className="mr-2.5 mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/15">
                        <PaceMark className="h-4 w-4" />
                      </span>
                    ) : null}
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                        message.role === 'user'
                          ? 'rounded-br-md bg-accent text-white'
                          : 'rounded-bl-md border border-line-soft bg-base-soft text-ink'
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))}
                {sending ? (
                  <div className="flex justify-start">
                    <span className="mr-2.5 mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/15">
                      <PaceMark className="h-4 w-4" />
                    </span>
                    <div className="rounded-2xl rounded-bl-md border border-line-soft bg-base-soft px-4 py-2.5 text-[13.5px] text-muted">
                      Thinking…
                    </div>
                  </div>
                ) : null}
                <div ref={endRef} />
              </div>
            ) : configured ? (
              <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface text-accent-hi">
                  <Sparkles className="h-5 w-5" />
                </span>
                <p className="mt-4 text-[15px] font-semibold text-ink">Ask about your day</p>
                <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted">
                  Try a suggested action below, or type your own question. Replies come from {assistant?.provider} ({assistant?.model})
                  through the PACE server.
                </p>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-4 py-6 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface text-muted">
                  <WifiOff className="h-5 w-5" />
                </span>
                <p className="mt-4 text-[15px] font-semibold text-ink">AI replies are not connected yet</p>
                <p className="mt-1 max-w-md text-[13px] leading-relaxed text-muted">
                  The chat layout, suggested actions and context panel are ready. Replies switch on as soon as an AI provider key is added
                  to the server — no sample or pretend answers are shown in the meantime.
                </p>
                <div className="mt-4 w-full max-w-md rounded-xl border border-line-soft bg-base-soft/70 p-3.5 text-left">
                  <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink">
                    <KeyRound className="h-3.5 w-3.5 text-accent-hi" /> Connect a provider
                  </p>
                  <ul className="mt-2 space-y-1 text-[12px] leading-relaxed text-muted">
                    <li>
                      1. Open <span className="text-ink">Settings → Environment variables</span> and add{' '}
                      <code className="rounded bg-surface px-1 py-0.5 font-mono text-[11px] text-ink">OPENAI_API_KEY</code>.
                    </li>
                    <li>
                      2. Optionally set{' '}
                      <code className="rounded bg-surface px-1 py-0.5 font-mono text-[11px] text-ink">OPENAI_MODEL</code> to choose a model.
                    </li>
                    <li>3. Restart or redeploy — the key stays on the server and is never sent to the browser.</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-line-soft p-3">
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void send(suggestion)}
                  disabled={sending}
                  className="rounded-full border border-line bg-base-soft px-3 py-1.5 text-[12px] text-muted transition hover:border-accent/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-end gap-2">
              <label className="sr-only" htmlFor="assistant-input">
                Message PACE Assistant
              </label>
              <textarea
                id="assistant-input"
                rows={2}
                maxLength={MAX_INPUT}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    void send(input)
                  }
                }}
                placeholder={configured ? 'Ask about your day…' : 'Connect a provider to start chatting…'}
                className="max-h-40 min-h-[46px] flex-1 resize-none rounded-xl border border-line bg-base-soft px-3.5 py-2.5 text-sm text-ink placeholder:text-faint transition focus:border-accent/70 focus:outline-none disabled:opacity-60"
                disabled={!configured || sending}
              />
              <Button
                variant="primary"
                icon={Send}
                disabled={!configured || sending || !input.trim()}
                onClick={() => void send(input)}
              >
                {sending ? 'Sending…' : 'Send'}
              </Button>
            </div>
            <p className="mt-2 text-[11px] text-faint">
              {configured
                ? 'Replies are generated by your configured provider via the PACE server. API keys never reach the browser.'
                : 'Suggested actions stay disabled until an AI provider is connected on the server.'}
            </p>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Today's schedule"
              subtitle={`${context.todayTasks.length} tasks · ${context.commitments.length} commitments`}
              icon={<ListChecks className="h-4 w-4" />}
              action={
                <Link to="/planner" className="text-[12px] font-medium text-accent-hi hover:underline">
                  Open planner
                </Link>
              }
            />
            {context.todayTasks.length ? (
              <ul className="mt-3 space-y-1.5">
                {context.todayTasks.map((task) => (
                  <li key={task.id} className="flex items-center gap-2 text-[12.5px]">
                    {task.completed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 shrink-0 text-faint" />
                    )}
                    <span className="w-11 shrink-0 text-faint">{formatTime(task.start)}</span>
                    <span className={`min-w-0 flex-1 truncate ${task.completed ? 'text-faint line-through' : 'text-ink'}`}>
                      {task.title}
                    </span>
                    {task.sample ? <SampleBadge /> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
                Nothing scheduled today yet. Add tasks in the planner and they will show up here as context.
              </p>
            )}
          </Card>

          <Card>
            <CardHeader title="Today's priorities" subtitle="Open high-priority items" icon={<Sparkles className="h-4 w-4" />} />
            {context.priorities.length ? (
              <ul className="mt-3 space-y-2">
                {context.priorities.map((task) => (
                  <li key={task.id} className="flex items-center gap-2.5 rounded-lg border border-line-soft bg-base-soft/60 px-2.5 py-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: PRIORITY_META[task.priority].color }}
                    />
                    <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{task.title}</span>
                    <span className="shrink-0 text-[11.5px] text-faint">{formatTime(task.start)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
                No open high-priority tasks today. Add a task with high priority to surface it here.
              </p>
            )}
          </Card>

          <Card>
            <CardHeader title="Learning & fitness" subtitle="Snapshot the assistant will use as context" icon={<Languages className="h-4 w-4" />} />
            <div className="mt-3 space-y-2.5 text-[12.5px]">
              <div className="flex items-center justify-between rounded-lg border border-line-soft bg-base-soft/60 px-3 py-2">
                <span className="flex items-center gap-2 text-muted">
                  <Languages className="h-4 w-4 text-accent-hi" /> French course
                </span>
                <Link to="/french" className="font-medium text-ink hover:text-accent-hi">
                  {context.french.percent}% · {context.french.completedLessons}/{context.french.totalLessons}
                </Link>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line-soft bg-base-soft/60 px-3 py-2">
                <span className="flex items-center gap-2 text-muted">
                  <Dumbbell className="h-4 w-4 text-success" /> Weekly workouts
                </span>
                <Link to="/fitness" className="font-medium text-ink hover:text-success">
                  {context.fitness.completedSessions}/{context.fitness.plannedSessions} · {context.fitness.minutes} min
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
