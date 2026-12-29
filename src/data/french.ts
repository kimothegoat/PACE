export type FrenchCategoryId = 'speaking' | 'vocabulary' | 'grammar' | 'writing' | 'listening'

export interface QuizQuestion {
  prompt: string
  options: string[]
  answerIndex: number
  explanation: string
}

export interface FrenchLesson {
  id: string
  category: FrenchCategoryId
  title: string
  summary: string
  level: 'A1' | 'A2' | 'B1'
  minutes: number
  xp: number
  intro: string
  phrases: { fr: string; en: string }[]
  questions: QuizQuestion[]
}

export interface FrenchCategory {
  id: FrenchCategoryId
  label: string
  blurb: string
  color: string
  icon: 'mic' | 'book' | 'layers' | 'pen' | 'headphones'
  /** Honest note about what lands in a later phase. */
  nextPhase: string
  lessons: FrenchLesson[]
}

export const frenchCategories: FrenchCategory[] = [
  {
    id: 'speaking',
    label: 'Speaking',
    blurb: 'Everyday sentences you can say out loud with confidence.',
    color: '#3988F7',
    icon: 'mic',
    nextPhase: 'Live speaking practice with pronunciation feedback arrives in Phase 2.',
    lessons: [
      {
        id: 'speaking-greetings',
        category: 'speaking',
        title: 'Greetings & introductions',
        summary: 'Say hello, introduce yourself and ask how someone is doing.',
        level: 'A1',
        minutes: 8,
        xp: 20,
        intro:
          'In everyday French, "Bonjour" works until early evening, and "Bonsoir" takes over after that. Keep introductions short: name, then a polite question.',
        phrases: [
          { fr: 'Bonjour, je m’appelle Alex.', en: 'Hello, my name is Alex.' },
          { fr: 'Comment ça va ?', en: 'How are you? (informal)' },
          { fr: 'Comment allez-vous ?', en: 'How are you? (polite)' },
        ],
        questions: [
          {
            prompt: 'It is 8pm and you walk into a friend’s house. What do you say?',
            options: ['Bonjour', 'Bonsoir', 'Bonne nuit'],
            answerIndex: 1,
            explanation: '"Bonsoir" is used from early evening onwards. "Bonne nuit" only means goodnight at bedtime.',
          },
          {
            prompt: 'Which sentence introduces yourself?',
            options: ['Je m’appelle Alex.', 'J’ai appelé Alex.', 'Je appelle Alex.'],
            answerIndex: 0,
            explanation: '"Je m’appelle" means "my name is". The elided form m’appelle is required before a vowel.',
          },
        ],
      },
      {
        id: 'speaking-cafe',
        category: 'speaking',
        title: 'Ordering at a café',
        summary: 'Politely order food and drinks, ask for the bill and say thank you.',
        level: 'A1',
        minutes: 9,
        xp: 20,
        intro:
          'Politeness matters in French cafés. "Je voudrais" is softer than "je veux", and adding "s’il vous plaît" keeps it friendly.',
        phrases: [
          { fr: 'Je voudrais un café, s’il vous plaît.', en: 'I would like a coffee, please.' },
          { fr: 'L’addition, s’il vous plaît.', en: 'The bill, please.' },
          { fr: 'Vous avez des options sans gluten ?', en: 'Do you have gluten-free options?' },
        ],
        questions: [
          {
            prompt: 'Which is the most polite way to order?',
            options: ['Je veux un café.', 'Je voudrais un café, s’il vous plaît.', 'Donne-moi un café.'],
            answerIndex: 1,
            explanation: '"Je voudrais … s’il vous plaît" is the standard polite request in shops and cafés.',
          },
          {
            prompt: 'How do you ask for the bill?',
            options: ['L’addition, s’il vous plaît.', 'La cuisine, s’il vous plaît.', 'Le menu, merci.'],
            answerIndex: 0,
            explanation: '"L’addition" is the bill in a café or restaurant.',
          },
        ],
      },
      {
        id: 'speaking-school',
        category: 'speaking',
        title: 'Talking about school',
        summary: 'Describe your classes, timetable and school routine.',
        level: 'A2',
        minutes: 10,
        xp: 25,
        intro:
          'Use "j’ai" for what you have, and "je suis" for what you are. Say "cours" for a lesson and "emploi du temps" for a timetable.',
        phrases: [
          { fr: 'J’ai cours de maths le lundi matin.', en: 'I have maths class on Monday mornings.' },
          { fr: 'Mon emploi du temps est chargé.', en: 'My timetable is busy.' },
          { fr: 'Les cours commencent à huit heures et demie.', en: 'Classes start at half past eight.' },
        ],
        questions: [
          {
            prompt: 'Which sentence means "My timetable is busy"?',
            options: ['Mon emploi du temps est chargé.', 'Ma classe est finie.', 'Je suis chargé demain.'],
            answerIndex: 0,
            explanation: '"Emploi du temps" = timetable, "chargé" = busy / heavily loaded.',
          },
          {
            prompt: 'What is "le lundi" in "J’ai cours le lundi"?',
            options: ['On Monday', 'A Monday in the past', 'Next Monday'],
            answerIndex: 0,
            explanation: 'Using "le" before a weekday means "on …s" (every Monday), not one specific Monday.',
          },
        ],
      },
    ],
  },
  {
    id: 'vocabulary',
    label: 'Vocabulary',
    blurb: 'High-frequency words and phrases that unlock real conversations.',
    color: '#38C793',
    icon: 'book',
    nextPhase: 'Spaced-repetition flashcard decks arrive in Phase 2.',
    lessons: [
      {
        id: 'vocab-essentials',
        category: 'vocabulary',
        title: '50 everyday essentials',
        summary: 'The core words that show up in almost every conversation.',
        level: 'A1',
        minutes: 7,
        xp: 20,
        intro: 'Start with words you can actually use: people, places, needs and time. Example sentences make them memorable.',
        phrases: [
          { fr: 'aujourd’hui', en: 'today' },
          { fr: 'demain', en: 'tomorrow' },
          { fr: 'qu’est-ce que c’est ?', en: 'what is that?' },
        ],
        questions: [
          {
            prompt: 'What does "demain" mean?',
            options: ['Yesterday', 'Tomorrow', 'This morning'],
            answerIndex: 1,
            explanation: '"Demain" = tomorrow, "hier" = yesterday, "ce matin" = this morning.',
          },
          {
            prompt: 'Which phrase asks "what is that?"',
            options: ['Où est-ce ?', 'Qu’est-ce que c’est ?', 'Qui est-ce ?'],
            answerIndex: 1,
            explanation: '"Qu’est-ce que c’est ?" asks what something is. "Qui est-ce ?" asks who someone is.',
          },
        ],
      },
      {
        id: 'vocab-routine',
        category: 'vocabulary',
        title: 'Daily routine verbs',
        summary: 'Describe waking up, getting ready, studying and relaxing.',
        level: 'A2',
        minutes: 8,
        xp: 20,
        intro: 'Reflexive verbs dominate this topic: "se réveiller" (to wake up), "se préparer" (to get ready) and "se détendre" (to relax).',
        phrases: [
          { fr: 'Je me réveille à sept heures.', en: 'I wake up at seven.' },
          { fr: 'Je me détends après les cours.', en: 'I relax after class.' },
          { fr: 'Je me couche à vingt-deux heures.', en: 'I go to bed at 10pm.' },
        ],
        questions: [
          {
            prompt: 'Which verb means "to relax"?',
            options: ['se dépêcher', 'se détendre', 'se réveiller'],
            answerIndex: 1,
            explanation: '"Se détendre" = to relax. "Se dépêcher" = to hurry, "se réveiller" = to wake up.',
          },
          {
            prompt: 'Complete: "Je ___ à sept heures." (I wake up at seven.)',
            options: ['me réveille', 'se réveille', 'réveille'],
            answerIndex: 0,
            explanation: 'Reflexive pronouns agree with the subject: je → me, il/elle → se.',
          },
        ],
      },
      {
        id: 'vocab-opinions',
        category: 'vocabulary',
        title: 'Opinions & connectors',
        summary: 'Agree, disagree and link your ideas like a natural speaker.',
        level: 'B1',
        minutes: 9,
        xp: 25,
        intro: 'Opinions sound smoother with connectors such as "cependant" (however), "d’ailleurs" (besides) and "par contre" (on the other hand).',
        phrases: [
          { fr: 'À mon avis, c’est une bonne idée.', en: 'In my opinion, that is a good idea.' },
          { fr: 'Par contre, je manque de temps.', en: 'On the other hand, I am short on time.' },
          { fr: 'Je ne suis pas d’accord.', en: 'I do not agree.' },
        ],
        questions: [
          {
            prompt: 'Which connector contrasts two ideas?',
            options: ['Par contre', 'Ensuite', 'Parce que'],
            answerIndex: 0,
            explanation: '"Par contre" = on the other hand. "Ensuite" = then, "parce que" = because.',
          },
          {
            prompt: 'How do you say "In my opinion"?',
            options: ['À mon avis', 'À voix haute', 'À la fin'],
            answerIndex: 0,
            explanation: '"À mon avis" introduces a personal opinion.',
          },
        ],
      },
    ],
  },
  {
    id: 'grammar',
    label: 'Grammar',
    blurb: 'The patterns that make your sentences correct and clear.',
    color: '#9D7BF5',
    icon: 'layers',
    nextPhase: 'Adaptive grammar drills with instant corrections arrive in Phase 2.',
    lessons: [
      {
        id: 'grammar-articles',
        category: 'grammar',
        title: 'Articles: le, la, les',
        summary: 'Choose the right article for the gender and number of a noun.',
        level: 'A1',
        minutes: 8,
        xp: 20,
        intro: 'Every French noun has a gender. Learn the article together with the word: "le livre", "la table", "les amis".',
        phrases: [
          { fr: 'le livre', en: 'the book (masculine)' },
          { fr: 'la table', en: 'the table (feminine)' },
          { fr: 'les amis', en: 'the friends (plural)' },
        ],
        questions: [
          {
            prompt: 'Which article goes with "table"?',
            options: ['le', 'la', 'les'],
            answerIndex: 1,
            explanation: '"Table" is feminine, so it takes "la table".',
          },
          {
            prompt: 'Which article is plural?',
            options: ['le', 'la', 'les'],
            answerIndex: 2,
            explanation: '"Les" marks plural nouns, whatever their gender.',
          },
        ],
      },
      {
        id: 'grammar-present',
        category: 'grammar',
        title: 'Present tense of -er verbs',
        summary: 'Conjugate regular verbs such as parler, étudier and aimer.',
        level: 'A1',
        minutes: 9,
        xp: 20,
        intro: 'For regular -er verbs, drop the -er and add e, es, e, ons, ez, ent.',
        phrases: [
          { fr: 'je parle', en: 'I speak' },
          { fr: 'nous étudions', en: 'we study' },
          { fr: 'ils aiment', en: 'they like' },
        ],
        questions: [
          {
            prompt: 'Complete: "Nous ___ le français." (étudier)',
            options: ['étudions', 'étudient', 'étudie'],
            answerIndex: 0,
            explanation: 'Nous takes the ending -ons → nous étudions.',
          },
          {
            prompt: 'Complete: "Ils ___ le sport." (aimer)',
            options: ['aime', 'aiment', 'aimez'],
            answerIndex: 1,
            explanation: 'Ils/elles take the ending -ent → ils aiment.',
          },
        ],
      },
      {
        id: 'grammar-past',
        category: 'grammar',
        title: 'Passé composé basics',
        summary: 'Talk about what you did with avoir + past participle.',
        level: 'A2',
        minutes: 10,
        xp: 25,
        intro: 'Most verbs use avoir + past participle: "j’ai étudié", "tu as fini". Learn common irregular participles as whole words: fait, eu, été.',
        phrases: [
          { fr: 'J’ai étudié hier soir.', en: 'I studied last night.' },
          { fr: 'Tu as fini tes devoirs ?', en: 'Have you finished your homework?' },
          { fr: 'Nous avons été au parc.', en: 'We went to the park.' },
        ],
        questions: [
          {
            prompt: 'Which auxiliary verb is used with "étudier"?',
            options: ['être', 'avoir', 'aller'],
            answerIndex: 1,
            explanation: 'Étudier is a regular verb and uses "avoir": j’ai étudié.',
          },
          {
            prompt: 'What is the passé composé of "finir" for "je"?',
            options: ['j’ai fini', 'je finis', 'j’ai finir'],
            answerIndex: 0,
            explanation: 'Avoir + past participle: j’ai fini.',
          },
        ],
      },
    ],
  },
  {
    id: 'writing',
    label: 'Writing',
    blurb: 'Short, useful texts: messages, journals and everyday notes.',
    color: '#F2B34B',
    icon: 'pen',
    nextPhase: 'In-app writing tasks with model corrections arrive in Phase 2.',
    lessons: [
      {
        id: 'writing-message',
        category: 'writing',
        title: 'A short message to a friend',
        summary: 'Write a friendly text: greeting, update, question, sign-off.',
        level: 'A2',
        minutes: 8,
        xp: 20,
        intro: 'Keep messages short and warm. Start with "Coucou", give one update, ask one question, finish with "À plus".',
        phrases: [
          { fr: 'Coucou ! Ça te dit de sortir samedi ?', en: 'Hey! Fancy going out on Saturday?' },
          { fr: 'Je suis disponible à partir de quatorze heures.', en: 'I am free from 2pm.' },
          { fr: 'À plus !', en: 'See you!' },
        ],
        questions: [
          {
            prompt: 'Which phrase asks if someone wants to go out?',
            options: ['Ça te dit de sortir ?', 'C’est fini ?', 'Tu as fini ?'],
            answerIndex: 0,
            explanation: '"Ça te dit de… ?" is an informal way to ask "do you fancy… ?".',
          },
          {
            prompt: 'Which sign-off suits a friend?',
            options: ['Cordialement,', 'À plus !', 'Veuillez agréer…'],
            answerIndex: 1,
            explanation: '"À plus" is friendly and informal. "Cordialement" is for formal messages.',
          },
        ],
      },
      {
        id: 'writing-journal',
        category: 'writing',
        title: 'Journaling your day',
        summary: 'Write three sentences about what you did and how it felt.',
        level: 'A2',
        minutes: 9,
        xp: 25,
        intro: 'A journal works well with three steps: what I did (passé composé), how I feel (je me sens), what is next (demain).',
        phrases: [
          { fr: 'Aujourd’hui, j’ai travaillé sur mes maths.', en: 'Today I worked on my maths.' },
          { fr: 'Je me sens calme et concentré.', en: 'I feel calm and focused.' },
          { fr: 'Demain, je veux finir mon chapitre.', en: 'Tomorrow I want to finish my chapter.' },
        ],
        questions: [
          {
            prompt: 'Which sentence describes a finished action today?',
            options: ['J’ai travaillé.', 'Je travaille.', 'Je vais travailler.'],
            answerIndex: 0,
            explanation: 'J’ai travaillé is the passé composé – a completed action.',
          },
          {
            prompt: 'How do you say "I feel calm"?',
            options: ['Je suis calme', 'Je me sens calme', 'J’ai calme'],
            answerIndex: 1,
            explanation: '"Je me sens + adjective" means "I feel …".',
          },
        ],
      },
      {
        id: 'writing-email',
        category: 'writing',
        title: 'A polite formal email',
        summary: 'Structure a clear message with a request and a proper closing.',
        level: 'B1',
        minutes: 10,
        xp: 25,
        intro: 'Formal French uses "Madame, Monsieur" to open and a structured closing such as "Cordialement" or the fuller "Je vous prie de…".',
        phrases: [
          { fr: 'Madame, Monsieur,', en: 'Dear Sir or Madam,' },
          { fr: 'Je vous écris au sujet de la sortie scolaire.', en: 'I am writing about the school trip.' },
          { fr: 'Cordialement,', en: 'Kind regards,' },
        ],
        questions: [
          {
            prompt: 'Which opening fits a formal email?',
            options: ['Coucou,', 'Madame, Monsieur,', 'Salut les amis,'],
            answerIndex: 1,
            explanation: '"Madame, Monsieur" is the standard formal opening when the recipient is unknown.',
          },
          {
            prompt: 'Which closing is the most formal?',
            options: ['À plus !', 'Bisous', 'Cordialement,'],
            answerIndex: 2,
            explanation: '"Cordialement" and full "Veuillez agréer…" forms are formal closings.',
          },
        ],
      },
    ],
  },
  {
    id: 'listening',
    label: 'Listening',
    blurb: 'Train your ear on the sounds that French actually uses.',
    color: '#38B8C7',
    icon: 'headphones',
    nextPhase: 'Audio recordings with comprehension checks arrive in Phase 2.',
    lessons: [
      {
        id: 'listening-numbers',
        category: 'listening',
        title: 'Numbers & prices',
        summary: 'Recognise prices, times and quantities when you hear them fast.',
        level: 'A1',
        minutes: 7,
        xp: 20,
        intro: 'French prices use "euros" after the number, and "cenquante" style liaison can blur words. Notice the final consonants you would not expect: "sept euros" (set-uh-ro).',
        phrases: [
          { fr: 'Ça fait sept euros cinquante.', en: 'That comes to seven euros fifty.' },
          { fr: 'Le cours commence à dix heures et quart.', en: 'The class starts at quarter past ten.' },
          { fr: 'Il y a deux cents personnes.', en: 'There are two hundred people.' },
        ],
        questions: [
          {
            prompt: '"Ça fait sept euros cinquante" – how much is it?',
            options: ['7,50 €', '17,50 €', '7,05 €'],
            answerIndex: 0,
            explanation: 'Sept euros cinquante = 7,50 €.',
          },
          {
            prompt: '"Dix heures et quart" – what time is that?',
            options: ['10:45', '10:15', '10:04'],
            answerIndex: 1,
            explanation: '"Et quart" means quarter past → 10:15.',
          },
        ],
      },
      {
        id: 'listening-questions',
        category: 'listening',
        title: 'Spotting questions',
        summary: 'Catch the intonation and markers that tell you it is a question.',
        level: 'A2',
        minutes: 8,
        xp: 20,
        intro: 'Spoken questions often skip "est-ce que" and rely on rising intonation, or start with markers like "où", "quand", "combien".',
        phrases: [
          { fr: 'Tu viens ce soir ?', en: 'Are you coming tonight?' },
          { fr: 'Combien de temps ça dure ?', en: 'How long does it last?' },
          { fr: 'Où est la salle de classe ?', en: 'Where is the classroom?' },
        ],
        questions: [
          {
            prompt: '"Combien de temps…" asks about…',
            options: ['Price', 'Duration', 'Location'],
            answerIndex: 1,
            explanation: '"Combien de temps" = how much time / how long. "Combien" alone asks about a price.',
          },
          {
            prompt: 'A rising voice at the end of "Tu viens ce soir" signals…',
            options: ['A statement', 'A question', 'A negation'],
            answerIndex: 1,
            explanation: 'In informal speech, rising intonation turns a statement into a yes/no question.',
          },
        ],
      },
      {
        id: 'listening-liaison',
        category: 'listening',
        title: 'Liaisons & rhythm',
        summary: 'Understand why "les amis" sounds like one word.',
        level: 'B1',
        minutes: 9,
        xp: 25,
        intro: 'In liaison, a normally silent final consonant links to the next vowel: "les_amis" (lay-z-ami), "vous_avez" (voo-z-avay).',
        phrases: [
          { fr: 'les amis', en: 'the friends (lay-z-ami)' },
          { fr: 'vous avez', en: 'you have (voo-z-avay)' },
          { fr: 'un petit appartement', en: 'a small flat' },
        ],
        questions: [
          {
            prompt: 'In "vous avez", the final "s" of vous…',
            options: ['is silent', 'sounds like a "z"', 'sounds like an "s"'],
            answerIndex: 1,
            explanation: 'Liaison before a vowel turns the final "s" into a /z/ sound.',
          },
          {
            prompt: 'In "les amis", how do the words link?',
            options: ['No link, both words stay separate', 'The "s" sounds like /z/ before "amis"', 'The "s" is dropped completely'],
            answerIndex: 1,
            explanation: 'Liaison links "les" and "amis": the "s" becomes /z/.',
          },
        ],
      },
    ],
  },
]

export const allLessons: FrenchLesson[] = frenchCategories.flatMap((category) => category.lessons)

export function findLesson(lessonId: string): { lesson: FrenchLesson; category: FrenchCategory } | null {
  for (const category of frenchCategories) {
    const lesson = category.lessons.find((item) => item.id === lessonId)
    if (lesson) return { lesson, category }
  }
  return null
}

export const categoryById = Object.fromEntries(frenchCategories.map((c) => [c.id, c])) as Record<
  FrenchCategoryId,
  FrenchCategory
>
