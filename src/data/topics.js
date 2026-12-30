export const topics = [
  {
    id: 'photosynthesis',
    title: 'Photosynthesis',
    subject: 'Biology',
    kind: 'Diagram',
    level: 'Grade 10',
    minutes: 8,
    keywords: ['photosynthesis', 'chloroplast', 'sunlight', 'glucose', 'carbon dioxide', 'oxygen', 'chlorophyll'],
    summary:
      'Plants capture sunlight in chloroplasts and use it to turn carbon dioxide and water into glucose, releasing oxygen.',
    formula: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂',
    demoLine:
      'Photosynthesis uses sunlight in the chloroplast to turn water and carbon dioxide into glucose and oxygen.',
    notes: [
      'Photosynthesis happens mainly in the chloroplasts of leaf cells. Chlorophyll is the pigment that absorbs light.',
      'The leaf takes in carbon dioxide through stomata and water from the roots. Glucose stores energy. Oxygen leaves the leaf as a by-product.',
    ],
    quiz: [
      {
        question: 'Where in a leaf cell does photosynthesis mainly take place?',
        choices: ['Nucleus', 'Chloroplast', 'Ribosome', 'Cell membrane'],
        answer: 1,
        explanation: 'Chloroplasts hold chlorophyll and are the site of photosynthesis.',
      },
      {
        question: 'Which gas do plants take in for photosynthesis?',
        choices: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'],
        answer: 2,
        explanation: 'Carbon dioxide from the air is a raw material for glucose.',
      },
      {
        question: 'What sugar is produced?',
        choices: ['Glucose', 'Fructose only', 'Lactose', 'Salt'],
        answer: 0,
        explanation: 'The carbohydrate stored from photosynthesis in this model is glucose.',
      },
    ],
  },
  {
    id: 'water-cycle',
    title: 'The water cycle',
    subject: 'Earth science',
    kind: 'Animation',
    level: 'Grade 8',
    minutes: 7,
    keywords: ['water cycle', 'evaporation', 'condensation', 'precipitation', 'collection', 'water vapor', 'runoff'],
    summary:
      'Water evaporates, condenses into clouds, falls as precipitation, and collects in rivers, lakes, and groundwater.',
    formula: '',
    demoLine: 'The water cycle moves water by evaporation, condensation, and precipitation.',
    notes: [
      'Heat from the sun turns liquid water into water vapor. That change is evaporation.',
      'Cooling vapor forms droplets in clouds. That is condensation. Rain, snow, and hail are precipitation. Water then collects and can flow back to the ocean.',
    ],
    quiz: [
      {
        question: 'Water vapor cooling into cloud droplets is called what?',
        choices: ['Evaporation', 'Condensation', 'Collection', 'Runoff'],
        answer: 1,
        explanation: 'Condensation is the change from vapor to liquid droplets.',
      },
      {
        question: 'Rain and snow are examples of what?',
        choices: ['Evaporation', 'Precipitation', 'Transpiration only', 'Melting'],
        answer: 1,
        explanation: 'Precipitation is water falling from clouds.',
      },
      {
        question: 'Liquid water becoming vapor is called what?',
        choices: ['Condensation', 'Infiltration', 'Evaporation', 'Freezing'],
        answer: 2,
        explanation: 'Evaporation sends water from lakes and oceans into the air.',
      },
    ],
  },
  {
    id: 'pythagoras',
    title: 'Pythagorean theorem',
    subject: 'Mathematics',
    kind: 'Formula',
    level: 'Grade 9',
    minutes: 6,
    keywords: ['pythagorean', 'pythagoras', 'hypotenuse', 'right triangle', 'squared'],
    summary:
      'On a right triangle, the square of the hypotenuse equals the sum of the squares of the other two sides.',
    formula: 'a² + b² = c²',
    demoLine:
      'The Pythagorean theorem says a squared plus b squared equals c squared on a right triangle.',
    notes: [
      'The hypotenuse is the longest side. It sits opposite the right angle.',
      'If the shorter sides are 3 and 4, then c² = 9 + 16 = 25, so c = 5. The theorem applies only to right triangles.',
    ],
    quiz: [
      {
        question: 'Which side is the hypotenuse?',
        choices: [
          'The shortest side',
          'The side opposite the right angle',
          'Either of the legs',
          'The side next to the right angle only',
        ],
        answer: 1,
        explanation: 'The hypotenuse is opposite the 90 degree angle.',
      },
      {
        question: 'If a = 3 and b = 4, what is c?',
        choices: ['6', '7', '5', '12'],
        answer: 2,
        explanation: '3² + 4² = 9 + 16 = 25, and the square root of 25 is 5.',
      },
      {
        question: 'The theorem applies to which triangles?',
        choices: ['All triangles', 'Right triangles', 'Only equilateral triangles', 'Only obtuse triangles'],
        answer: 1,
        explanation: 'A right angle is required for a² + b² = c².',
      },
    ],
  },
  {
    id: 'newton',
    title: "Newton's second law",
    subject: 'Physics',
    kind: 'Simulation',
    level: 'Grade 10',
    minutes: 8,
    keywords: ['newton', 'second law', 'acceleration', 'mass times', 'force equals'],
    summary:
      'The acceleration of an object depends on the net force on it and on its mass: a larger force produces a larger acceleration.',
    formula: 'F = ma',
    demoLine: "Newton's second law says force equals mass times acceleration.",
    notes: [
      'Force is measured in newtons, mass in kilograms, and acceleration in metres per second squared.',
      'If the mass stays the same and the force doubles, the acceleration doubles. A heavier mass needs more force for the same acceleration.',
    ],
    quiz: [
      {
        question: 'Which equation is Newton’s second law?',
        choices: ['F = ma', 'V = IR', 'a² + b² = c²', 'E = mc²'],
        answer: 0,
        explanation: 'Net force equals mass times acceleration.',
      },
      {
        question: 'Mass stays the same and force doubles. What happens to acceleration?',
        choices: ['It stays the same', 'It halves', 'It doubles', 'It becomes zero'],
        answer: 2,
        explanation: 'Acceleration is force divided by mass, so it doubles with the force.',
      },
      {
        question: 'In this classroom model, force is measured in what unit?',
        choices: ['Joules', 'Newtons', 'Metres', 'Watts'],
        answer: 1,
        explanation: 'The newton is the SI unit of force.',
      },
    ],
  },
  {
    id: 'animal-cell',
    title: 'Animal cell',
    subject: 'Biology',
    kind: 'Illustration',
    level: 'Grade 9',
    minutes: 7,
    keywords: ['animal cell', 'nucleus', 'mitochondria', 'cell membrane', 'cytoplasm', 'ribosome'],
    summary:
      'An animal cell is wrapped in a membrane, controlled by a nucleus, and powered by mitochondria in the cytoplasm.',
    formula: '',
    demoLine: 'An animal cell has a nucleus, mitochondria, and a cell membrane.',
    notes: [
      'The cell membrane controls what enters and leaves. The cytoplasm is the fluid where organelles sit.',
      'The nucleus stores DNA. Mitochondria release energy for the cell. Ribosomes build proteins. Animal cells do not have a cell wall or chloroplasts.',
    ],
    quiz: [
      {
        question: 'Which organelle stores the cell’s DNA?',
        choices: ['Mitochondrion', 'Ribosome', 'Nucleus', 'Membrane'],
        answer: 2,
        explanation: 'The nucleus is the control center and holds the genetic material.',
      },
      {
        question: 'Which organelle releases usable energy?',
        choices: ['Mitochondria', 'Cell wall', 'Chloroplast', 'Vacuole only'],
        answer: 0,
        explanation: 'Mitochondria are the energy-releasing organelles in this model.',
      },
      {
        question: 'What is the outer boundary of an animal cell?',
        choices: ['Cell wall', 'Cell membrane', 'Nucleus', 'Cytoplasm'],
        answer: 1,
        explanation: 'Animal cells have a membrane, not a rigid cell wall.',
      },
    ],
  },
  {
    id: 'fractions',
    title: 'Fractions',
    subject: 'Mathematics',
    kind: 'Animation',
    level: 'Grade 7',
    minutes: 5,
    keywords: ['fraction', 'numerator', 'denominator', 'three quarters', 'equal parts'],
    summary: 'A fraction names equal parts of a whole. In 3/4, three of the four equal parts are selected.',
    formula: '3/4 = 0.75',
    demoLine: 'Three quarters is a fraction that means three of four equal slices.',
    notes: [
      'The denominator (bottom number) tells how many equal parts the whole is split into.',
      'The numerator (top number) tells how many of those parts are counted. 3/4 is more than 1/2 because three quarters of a pie is more than half.',
    ],
    quiz: [
      {
        question: 'In 3/4, what is the 4 called?',
        choices: ['Numerator', 'Denominator', 'Product', 'Remainder'],
        answer: 1,
        explanation: 'The denominator counts the equal parts in the whole.',
      },
      {
        question: 'What does 3/4 mean?',
        choices: [
          'Four of three equal parts',
          'Three of four equal parts',
          'Three plus four',
          'A whole pie',
        ],
        answer: 1,
        explanation: 'Three quarters means three shares out of four equal shares.',
      },
      {
        question: 'Which is larger?',
        choices: ['1/4', '1/2', 'They are equal', 'Neither can be compared'],
        answer: 1,
        explanation: 'One half of a whole is larger than one quarter of the same whole.',
      },
    ],
  },
  {
    id: 'solar-system',
    title: 'The solar system',
    subject: 'Earth science',
    kind: 'Animation',
    level: 'Grade 8',
    minutes: 6,
    keywords: ['solar system', 'planets', 'orbit', 'orbiting', 'the sun', 'gravity'],
    summary: 'The Sun is a star. Planets travel around it on orbits held by gravity.',
    formula: '',
    demoLine: 'The solar system has planets orbiting the sun.',
    notes: [
      'The Sun sits near the center of this model. Planets move on paths called orbits.',
      'Closer planets complete an orbit in less time in this simplified animation. The real solar system has eight planets, moons, and smaller bodies.',
    ],
    quiz: [
      {
        question: 'What do the planets orbit in this model?',
        choices: ['The Moon', 'Earth', 'The Sun', 'Jupiter'],
        answer: 2,
        explanation: 'Planets orbit the Sun, the star at the center of the solar system.',
      },
      {
        question: 'The Sun is what kind of object?',
        choices: ['A planet', 'A star', 'A moon', 'An asteroid'],
        answer: 1,
        explanation: 'The Sun is a star.',
      },
      {
        question: 'What keeps planets on their orbits in this explanation?',
        choices: ['Wind', 'Gravity', 'Magnetism only', 'Rain'],
        answer: 1,
        explanation: 'Gravity from the Sun pulls planets into orbit.',
      },
    ],
  },
  {
    id: 'circuit',
    title: 'A simple circuit',
    subject: 'Physics',
    kind: 'Simulation',
    level: 'Grade 8',
    minutes: 6,
    keywords: ['circuit', 'switch', 'bulb', 'current', 'closed circuit', 'battery'],
    summary: 'A battery, wires, a switch, and a bulb form a loop. The bulb lights only when the switch closes the loop.',
    formula: 'Closed loop → current → light',
    demoLine: 'A simple circuit lights the bulb when the switch closes and current flows.',
    notes: [
      'Current needs a complete path from one terminal of the battery to the other.',
      'An open switch breaks the path, so the bulb stays off. Closing the switch lets current flow through the bulb.',
    ],
    quiz: [
      {
        question: 'When does the bulb light in this model?',
        choices: ['When the switch is open', 'When the switch is closed', 'Only if the wire is removed', 'Never'],
        answer: 1,
        explanation: 'A closed switch completes the circuit.',
      },
      {
        question: 'What moves through the wires when the circuit is complete?',
        choices: ['Current', 'Rain', 'Sound', 'Soil'],
        answer: 0,
        explanation: 'Electric current flows around a closed circuit.',
      },
      {
        question: 'An open switch means the circuit is what?',
        choices: ['Complete', 'Brighter', 'Incomplete', 'A battery'],
        answer: 2,
        explanation: 'An open switch leaves a gap, so current cannot make a full loop.',
      },
    ],
  },
]

export function getTopic(id) {
  return topics.find((topic) => topic.id === id) || null
}
