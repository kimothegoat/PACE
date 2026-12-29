export interface Exercise {
  name: string
  sets: string
  reps: string
  detail: string
}

export interface WorkoutDay {
  id: string
  /** JS weekday number: 0 = Sunday … 6 = Saturday. */
  jsDay: number
  dayLabel: string
  title: string
  focus: string
  durationMin: number
  intensity: 'easy' | 'moderate' | 'challenging' | 'rest'
  rest: boolean
  note: string
  exercises: Exercise[]
}

/**
 * Starter home routine: bodyweight only, no equipment, nothing high impact.
 * Users can log each session; the routine itself is a built-in plan.
 */
export const fitnessPlan: WorkoutDay[] = [
  {
    id: 'mon-full-body',
    jsDay: 1,
    dayLabel: 'Mon',
    title: 'Full body starter',
    focus: 'Whole-body strength',
    durationMin: 25,
    intensity: 'moderate',
    rest: false,
    note: 'Move at a pace where you can still talk. Two rounds is plenty.',
    exercises: [
      { name: 'Bodyweight squat', sets: '2', reps: '10 reps', detail: 'Knees track over toes, sit back gently.' },
      { name: 'Wall press-up', sets: '2', reps: '10 reps', detail: 'Hands on the wall, body in one straight line.' },
      { name: 'Glute bridge', sets: '2', reps: '12 reps', detail: 'Squeeze at the top, lower slowly.' },
      { name: 'Plank hold', sets: '2', reps: '20–30 s', detail: 'Stop before your lower back dips.' },
      { name: 'March in place', sets: '1', reps: '2 min', detail: 'Relaxed arms, steady breathing.' },
    ],
  },
  {
    id: 'tue-mobility',
    jsDay: 2,
    dayLabel: 'Tue',
    title: 'Mobility & core',
    focus: 'Flexibility and control',
    durationMin: 20,
    intensity: 'easy',
    rest: false,
    note: 'Slow and smooth. This session should feel like a reset.',
    exercises: [
      { name: 'Cat–cow', sets: '1', reps: '8 reps', detail: 'Move with your breath.' },
      { name: 'Dead bug', sets: '2', reps: '8 each side', detail: 'Keep your lower back pressed down.' },
      { name: 'Bird dog', sets: '2', reps: '8 each side', detail: 'Reach long, no twisting.' },
      { name: 'Hip-flexor stretch', sets: '1', reps: '30 s each side', detail: 'Gentle lunge, tuck the pelvis.' },
      { name: 'Side plank (knees down)', sets: '2', reps: '15–20 s each side', detail: 'Stack shoulders over elbow.' },
    ],
  },
  {
    id: 'wed-upper',
    jsDay: 3,
    dayLabel: 'Wed',
    title: 'Upper body & posture',
    focus: 'Push, pull, posture',
    durationMin: 25,
    intensity: 'moderate',
    rest: false,
    note: 'Use a backpack with a few books instead of weights.',
    exercises: [
      { name: 'Incline press-up', sets: '2', reps: '8–10 reps', detail: 'Hands on a table or bed frame.' },
      { name: 'Backpack rows', sets: '2', reps: '12 reps', detail: 'Pull elbows past your ribs, squeeze your back.' },
      { name: 'Shoulder taps', sets: '2', reps: '10 each side', detail: 'Plank position, hips still.' },
      { name: 'Chair triceps dips', sets: '2', reps: '8 reps', detail: 'Bend the elbows, keep shoulders down.' },
      { name: 'Wall angels', sets: '1', reps: '10 reps', detail: 'Back against a wall, arms slide up.' },
    ],
  },
  {
    id: 'thu-rest',
    jsDay: 4,
    dayLabel: 'Thu',
    title: 'Active recovery',
    focus: 'Rest day',
    durationMin: 15,
    intensity: 'rest',
    rest: true,
    note: 'No workout needed today. A walk counts as a win.',
    exercises: [
      { name: 'Walk outside', sets: '1', reps: '10–20 min', detail: 'Fresh air, easy pace.' },
      { name: 'Gentle stretch', sets: '1', reps: '5 min', detail: 'Neck, hips and hamstrings.' },
    ],
  },
  {
    id: 'fri-lower',
    jsDay: 5,
    dayLabel: 'Fri',
    title: 'Lower body strength',
    focus: 'Legs and stability',
    durationMin: 25,
    intensity: 'challenging',
    rest: false,
    note: 'Focus on control rather than speed on every rep.',
    exercises: [
      { name: 'Reverse lunge', sets: '2', reps: '8 each leg', detail: 'Step back, keep the front knee stacked.' },
      { name: 'Squat pulse', sets: '2', reps: '12 reps', detail: 'Small pulses in the lower half.' },
      { name: 'Single-leg glute bridge', sets: '2', reps: '8 each side', detail: 'Keep hips level.' },
      { name: 'Calf raises', sets: '2', reps: '15 reps', detail: 'Slow down on the way down.' },
      { name: 'Wall sit', sets: '2', reps: '20–30 s', detail: 'Thighs parallel to the floor.' },
    ],
  },
  {
    id: 'sat-cardio',
    jsDay: 6,
    dayLabel: 'Sat',
    title: 'Low-impact cardio',
    focus: 'Heart and coordination',
    durationMin: 20,
    intensity: 'moderate',
    rest: false,
    note: 'Three easy rounds, resting between each. Low impact throughout.',
    exercises: [
      { name: 'Step touches', sets: '3', reps: '45 s', detail: 'Arms swinging naturally.' },
      { name: 'Shadow boxing', sets: '3', reps: '45 s', detail: 'Light, quick punches.' },
      { name: 'Low-impact skaters', sets: '3', reps: '40 s', detail: 'Step wide, no jumping.' },
      { name: 'Standing knee marches', sets: '3', reps: '40 s', detail: 'Lift the knee, brace the core.' },
    ],
  },
  {
    id: 'sun-rest',
    jsDay: 0,
    dayLabel: 'Sun',
    title: 'Full rest & reset',
    focus: 'Rest day',
    durationMin: 0,
    intensity: 'rest',
    rest: true,
    note: 'A proper rest day. Review your week and plan the next one.',
    exercises: [
      { name: 'Optional stretch', sets: '1', reps: '5 min', detail: 'Only if it feels good.' },
      { name: 'Plan next week', sets: '1', reps: '10 min', detail: 'Pick three sessions that fit your schedule.' },
    ],
  },
]

export const workoutById = Object.fromEntries(fitnessPlan.map((w) => [w.id, w])) as Record<string, WorkoutDay>

export const INTENSITY_LABELS: Record<WorkoutDay['intensity'], string> = {
  easy: 'Easy',
  moderate: 'Moderate',
  challenging: 'Challenging',
  rest: 'Rest',
}
