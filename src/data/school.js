export const people = {
  teacher: {
    name: 'Mr. Adeyemi',
    role: 'Biology teacher',
    org: 'Northbridge Academy',
  },
  student: {
    name: 'Maya Chen',
    role: 'Grade 10 student',
    org: 'Northbridge Academy',
  },
  educator: {
    name: 'Lena Ortiz',
    role: 'Independent educator',
    org: 'Public talks',
  },
  learner: {
    name: 'Jordan Hale',
    role: 'Independent learner',
    org: 'Self-study',
  },
}

const bioRoster = [
  { name: 'Maya Chen', status: 'Present' },
  { name: 'Leo Park', status: 'Present' },
  { name: 'Sofia Alvarez', status: 'Present' },
  { name: 'Jonah Wright', status: 'Away' },
  { name: 'Priya Nair', status: 'Present' },
  { name: 'Amina Rahman', status: 'Present' },
]

const physicsRoster = [
  { name: 'Maya Chen', status: 'Present' },
  { name: 'Noah Kim', status: 'Present' },
  { name: 'Elias Berg', status: 'Present' },
  { name: 'Sofia Alvarez', status: 'Present' },
  { name: 'Jonah Wright', status: 'Present' },
  { name: 'Priya Nair', status: 'Late' },
]

const mathRoster = [
  { name: 'Leo Park', status: 'Present' },
  { name: 'Amina Rahman', status: 'Present' },
  { name: 'Noah Kim', status: 'Present' },
  { name: 'Elias Berg', status: 'Present' },
  { name: 'Priya Nair', status: 'Present' },
  { name: 'Jonah Wright', status: 'Present' },
]

export const classes = [
  {
    id: 'bio-10',
    name: 'Grade 10 Biology',
    subject: 'Biology',
    period: 'Period 2',
    time: '09:15–10:00',
    room: 'Lab 3',
    code: 'VIS-204',
    topicId: 'photosynthesis',
    focus: 'Speak about photosynthesis and show the chloroplast diagram as you talk.',
    demoLine:
      'Photosynthesis uses sunlight in the chloroplast to turn water and carbon dioxide into glucose and oxygen.',
    students: bioRoster,
  },
  {
    id: 'phys-10',
    name: 'Grade 10 Physics',
    subject: 'Physics',
    period: 'Period 4',
    time: '11:00–11:45',
    room: 'Room 12',
    code: 'VIS-318',
    topicId: 'newton',
    focus: 'Use the force simulation while you explain F = ma.',
    demoLine: "Newton's second law says force equals mass times acceleration.",
    students: physicsRoster,
  },
  {
    id: 'math-9',
    name: 'Grade 9 Mathematics',
    subject: 'Mathematics',
    period: 'Period 6',
    time: '13:30–14:15',
    room: 'Room 4',
    code: 'VIS-117',
    topicId: 'pythagoras',
    focus: 'Walk through a 3-4-5 triangle and the formula a² + b² = c².',
    demoLine: 'The Pythagorean theorem says a squared plus b squared equals c squared on a right triangle.',
    students: mathRoster,
  },
]

export const studentHome = {
  nextClassId: 'bio-10',
  quizTopicId: 'newton',
  recentTopicIds: ['photosynthesis', 'water-cycle', 'animal-cell'],
  revisionTopicIds: ['photosynthesis', 'water-cycle', 'animal-cell', 'fractions'],
  noteTopicIds: ['photosynthesis', 'water-cycle', 'animal-cell', 'fractions', 'solar-system'],
}

export const educatorTalks = ['photosynthesis', 'water-cycle', 'solar-system', 'circuit']

export function getClass(id) {
  return classes.find((item) => item.id === id) || null
}
