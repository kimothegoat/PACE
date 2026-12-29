import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, Eye, EyeOff, RotateCcw, Trophy, Volume2, XCircle } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useApp } from '@/state/AppContext'
import { useToast } from '@/components/ui/Toast'
import type { FrenchLesson } from '@/data/french'

interface LessonModalProps {
  lesson: FrenchLesson | null
  categoryLabel: string
  color: string
  alreadyDone: boolean
  onClose: () => void
}

export function LessonModal({ lesson, categoryLabel, color, alreadyDone, onClose }: LessonModalProps) {
  const { completeLesson } = useApp()
  const { push } = useToast()

  const [revealed, setRevealed] = useState<number[]>([])
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [saved, setSaved] = useState(false)
  const [speaking, setSpeaking] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  const lessonId = lesson?.id
  useEffect(() => {
    setRevealed([])
    setIndex(0)
    setChosen(null)
    setScore(0)
    setFinished(false)
    setSaved(false)
    setSpeaking(null)
  }, [lessonId])

  if (!lesson) return null

  const total = lesson.questions.length
  const question = total ? lesson.questions[Math.min(index, total - 1)] : null
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  function toggleTranslation(phraseIndex: number) {
    setRevealed((current) =>
      current.includes(phraseIndex) ? current.filter((item) => item !== phraseIndex) : [...current, phraseIndex],
    )
  }

  function speak(text: string, phraseIndex: number) {
    if (!canSpeak) {
      push('This browser has no speech playback — read the phrase out loud yourself.', 'info')
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'fr-FR'
    utterance.rate = 0.9
    utterance.onend = () => setSpeaking((current) => (current === phraseIndex ? null : current))
    utterance.onerror = () => setSpeaking((current) => (current === phraseIndex ? null : current))
    setSpeaking(phraseIndex)
    window.speechSynthesis.speak(utterance)
  }

  function pick(option: number) {
    if (chosen !== null || !question) return
    setChosen(option)
    if (option === question.answerIndex) setScore((current) => current + 1)
  }

  function advance() {
    if (index + 1 >= total) {
      setFinished(true)
      return
    }
    setIndex((current) => current + 1)
    setChosen(null)
  }

  function replay() {
    setRevealed([])
    setIndex(0)
    setChosen(null)
    setScore(0)
    setFinished(false)
    setSaved(false)
  }

  async function saveCompletion() {
    setSaving(true)
    await completeLesson({ lessonId: lesson!.id, category: lesson!.category, score, minutes: lesson!.minutes })
    setSaving(false)
    setSaved(true)
    push('Lesson saved to your French progress.', 'success')
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={lesson.title}
      description={`${categoryLabel} · ${lesson.level} · ${lesson.minutes} min · +${lesson.xp} XP`}
      size="lg"
      footer={
        saved ? (
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        ) : finished ? (
          <>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button variant="primary" icon={CheckCircle2} onClick={() => void saveCompletion()} disabled={saving}>
              {saving ? 'Saving…' : 'Complete lesson'}
            </Button>
          </>
        ) : (
          <>
            <span className="mr-auto text-[12.5px] text-faint">
              {total ? `Question ${Math.min(index + 1, total)} of ${total}` : 'Say every phrase out loud'}
            </span>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </>
        )
      }
    >
      <div className="space-y-6">
        <p className="rounded-xl border border-line-soft border-l-2 bg-base-soft/70 px-4 py-3 text-[13.5px] leading-relaxed text-muted" style={{ borderLeftColor: color }}>
          {lesson.intro}
          {alreadyDone ? (
            <span className="mt-2 block text-[12px] text-faint">You completed this lesson before — replaying adds practice minutes.</span>
          ) : null}
        </p>

        <section>
          <h3 className="text-[13px] font-semibold tracking-wide text-muted uppercase">Say it out loud</h3>
          <ul className="mt-2.5 space-y-2">
            {lesson.phrases.map((phrase, phraseIndex) => {
              const show = revealed.includes(phraseIndex)
              return (
                <li key={phrase.fr} className="rounded-xl border border-line-soft bg-base-soft/60 p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[15px] leading-snug font-medium text-ink">{phrase.fr}</p>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speak(phrase.fr, phraseIndex)}
                        aria-label={`Play pronunciation: ${phrase.fr}`}
                        title={canSpeak ? 'Hear a reference pronunciation' : 'Speech playback is not available in this browser'}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-white/[0.06] ${
                          speaking === phraseIndex ? 'text-accent-hi' : 'text-faint hover:text-ink'
                        }`}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleTranslation(phraseIndex)}
                        aria-label={show ? 'Hide translation' : 'Show translation'}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-faint transition hover:bg-white/[0.06] hover:text-ink"
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  {show ? <p className="mt-1 text-[13px] text-muted">{phrase.en}</p> : null}
                </li>
              )
            })}
          </ul>
        </section>

        {finished ? (
          <section className="rounded-xl border border-line-soft bg-base-soft/60 p-5 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent-hi">
              <Trophy className="h-5.5 w-5.5" />
            </span>
            <p className="mt-3 text-[17px] font-semibold text-ink">
              {total ? `${score} / ${total} correct` : 'Drill finished'}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted">
              {total && score === total
                ? 'Clean sweep. Say the phrases once more out loud before you move on — it helps them stick.'
                : 'Good work. Re-read the phrase list above, then save the lesson to add it to your progress.'}
            </p>
            {!saved ? (
              <div className="mt-4 flex justify-center">
                <Button variant="ghost" size="sm" icon={RotateCcw} onClick={replay}>
                  Replay drills
                </Button>
              </div>
            ) : null}
          </section>
        ) : question ? (
          <section>
            <h3 className="text-[13px] font-semibold tracking-wide text-muted uppercase">Check yourself</h3>
            <div className="mt-2.5 rounded-xl border border-line-soft bg-base-soft/60 p-4">
              <p className="text-[14px] leading-snug font-medium text-ink">{question.prompt}</p>
              <div className="mt-3 space-y-2">
                {question.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === question.answerIndex
                  const isChosen = chosen === optionIndex
                  let tone = 'border-line bg-base-soft text-muted hover:border-accent/40 hover:text-ink'
                  if (chosen !== null) {
                    if (isCorrect) tone = 'border-success/55 bg-success/10 text-ink'
                    else if (isChosen) tone = 'border-danger/55 bg-danger/10 text-ink'
                    else tone = 'border-line bg-base-soft text-faint opacity-60'
                  }
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={chosen !== null}
                      onClick={() => pick(optionIndex)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-[13.5px] transition ${tone}`}
                    >
                      <span>{option}</span>
                      {chosen !== null && isCorrect ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : null}
                      {chosen !== null && isChosen && !isCorrect ? <XCircle className="h-4 w-4 shrink-0 text-danger" /> : null}
                    </button>
                  )
                })}
              </div>
              {chosen !== null ? (
                <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <p className="text-[13px] leading-relaxed text-muted">{question.explanation}</p>
                  <Button variant="primary" size="sm" iconRight={ArrowRight} onClick={advance} className="shrink-0">
                    {index + 1 >= total ? 'See result' : 'Next question'}
                  </Button>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    </Modal>
  )
}
