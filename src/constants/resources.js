export const RESOURCE_CATEGORIES = [
  { id: 'stress', label: 'Stress', emoji: '😤', icon: 'Wind' },
  { id: 'sleep', label: 'Sleep', emoji: '😴', icon: 'Moon' },
  { id: 'mood', label: 'Mood', emoji: '🌈', icon: 'Smile' },
  { id: 'movement', label: 'Movement', emoji: '🏃', icon: 'Flame' },
  { id: 'connection', label: 'Connection', emoji: '🤝', icon: 'Heart' },
  { id: 'wellness', label: 'Wellness', emoji: '🧘', icon: 'Sparkles' },
];

export const RESOURCES = [
  {
    id: 'nhs-stress-help',
    category: 'stress',
    title: 'Get help with stress',
    summary: 'NHS guidance on causes and symptoms of stress, self-help steps, and when to get support.',
    source: 'NHS',
    url: 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/stress/',
  },
  {
    id: 'nhs-stress-busters',
    category: 'stress',
    title: '10 stress busters',
    summary: 'NHS practical tips for reducing stress through action, social support, exercise, and healthier coping.',
    source: 'NHS',
    url: 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/tips-to-reduce-stress/',
  },

  {
    id: 'nhs-sleep-faster',
    category: 'sleep',
    title: 'Fall asleep faster and sleep better',
    summary: 'NHS advice on sleep hygiene, relaxation, mindfulness, and improving the sleep environment.',
    source: 'NHS — Every Mind Matters',
    url: 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/',
  },
  {
    id: 'nhs-sleep-problems',
    category: 'sleep',
    title: 'Sleep problems',
    summary: 'NHS guidance on common sleep problems, sleep hygiene, and when poor sleep needs further support.',
    source: 'NHS — Every Mind Matters',
    url: 'https://www.nhs.uk/every-mind-matters/mental-health-issues/sleep/',
  },

  {
    id: 'nhs-low-mood',
    category: 'mood',
    title: 'Get help with low mood, sadness or depression',
    summary: 'NHS guidance on low mood symptoms, self-help approaches, and when to seek help.',
    source: 'NHS',
    url: 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/low-mood-sadness-depression/',
  },
  {
    id: 'nhs-depression-overview',
    category: 'mood',
    title: 'Depression in adults — overview',
    summary: 'NHS overview of depression, its symptoms, causes, treatment, and support options.',
    source: 'NHS',
    url: 'https://www.nhs.uk/mental-health/conditions/depression-in-adults/overview/',
  },

  {
    id: 'nhs-exercise-hub',
    category: 'movement',
    title: 'Exercise',
    summary: 'NHS hub for physical activity guidance, including activity levels for different ages and abilities.',
    source: 'NHS',
    url: 'https://www.nhs.uk/live-well/exercise/',
  },
  {
    id: 'nhs-exercise-benefits',
    category: 'movement',
    title: 'Benefits of exercise',
    summary: 'NHS explanation of how physical activity supports physical health, mood, and long-term wellbeing.',
    source: 'NHS',
    url: 'https://www.nhs.uk/live-well/exercise/exercise-health-benefits/',
  },

  {
    id: 'nhs-loneliness',
    category: 'connection',
    title: 'Feeling lonely',
    summary: 'NHS guidance on loneliness, practical coping steps, and sources of support.',
    source: 'NHS',
    url: 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/feeling-lonely/',
  },
  {
    id: 'nhs-healthy-relationships',
    category: 'connection',
    title: 'Maintaining healthy relationships and mental wellbeing',
    summary: 'NHS advice on building and maintaining supportive relationships for mental wellbeing.',
    source: 'NHS — Every Mind Matters',
    url: 'https://www.nhs.uk/every-mind-matters/lifes-challenges/maintaining-healthy-relationships-and-mental-wellbeing/',
  },

  {
    id: 'nhs-five-steps',
    category: 'wellness',
    title: '5 steps to mental wellbeing',
    summary: 'NHS evidence-based steps for improving mental wellbeing through connection, activity, learning, giving, and mindfulness.',
    source: 'NHS',
    url: 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/',
  },
  {
    id: 'nhs-mindfulness',
    category: 'wellness',
    title: 'Mindfulness',
    summary: 'NHS guidance on mindfulness and how paying attention to the present can support mental wellbeing.',
    source: 'NHS',
    url: 'https://www.nhs.uk/mental-health/self-help/tips-and-support/mindfulness/',
  },
];

export const SUGGESTED_GOALS = [
  { title: 'Go for a 10-minute walk', icon: 'Flame' },
  { title: 'Drink 8 glasses of water', icon: 'GlassWater' },
  { title: 'Stretch for 5 minutes', icon: 'Wind' },
  { title: 'Message a friend', icon: 'MessageCircle' },
  { title: 'Do a breathing exercise', icon: 'Wind' },
  { title: 'Read for 10 minutes', icon: 'BookOpen' },
  { title: 'Eat a piece of fruit', icon: 'Apple' },
  { title: 'Take a screen break', icon: 'Monitor' },
  { title: 'Listen to calming music', icon: 'Music' },
  { title: 'Write down 3 grateful things', icon: 'PenLine' },
  { title: 'Tidy one small area', icon: 'Sparkles' },
  { title: 'Step outside for fresh air', icon: 'Sun' },
];

export const REFLECTION_PROMPTS = [
  'What gave you energy today?',
  'What helped you feel calm today?',
  'What are you grateful for right now?',
  'What was the best moment of your day?',
  'What is one kind thing you did for yourself today?',
  'What made you smile today?',
  'What is something you learned today?',
  'Who made a positive impact on your day?',
];

export const MOOD_OPTIONS = [
  { value: 1, label: 'Very Low' },
  { value: 2, label: 'Low' },
  { value: 3, label: 'Okay' },
  { value: 4, label: 'Good' },
  { value: 5, label: 'Great' },
];

export const ENERGY_OPTIONS = [
  { value: 1, label: 'Drained' },
  { value: 2, label: 'Low' },
  { value: 3, label: 'Moderate' },
  { value: 4, label: 'Good' },
  { value: 5, label: 'Energised' },
];

export const FEELING_TAGS = [
  'Calm', 'Anxious', 'Happy', 'Sad', 'Stressed',
  'Grateful', 'Tired', 'Motivated', 'Lonely', 'Hopeful',
  'Irritated', 'Relaxed', 'Focused', 'Overwhelmed', 'Content',
];
