/* YouTube IDs are curated. Matching happens on-device. No private notes are sent to a service. */
const lessons = [
  [
    'fNk_zzaMoSs',
    'Vectors | Chapter 1, Essence of linear algebra',
    'linear algebra|vectors|vector|mathematics|math',
  ],
  [
    'XkY2DOUCWMU',
    'Matrix multiplication as composition | Chapter 4, Essence of linear algebra',
    'linear algebra|matrices|matrix|matrix multiplication',
  ],
  ['WUvTyaaNkzM', 'The essence of calculus', 'calculus|analysis 1|mathematics|math|limits'],
  [
    'rfG8ce4nNh0',
    'Integration and the fundamental theorem of calculus | Chapter 8, Essence of calculus',
    'calculus|integral|integrals|integration',
  ],
  [
    'f15zA0PhSek',
    'Equations with variables on both sides · Khan Academy',
    'algebra|equations|linear equation|math|mathematics',
  ],
  [
    '9DxrF6Ttws4',
    'Simple equations: examples solving a variety of forms | Linear equations | Algebra I | Khan Academy',
    'algebra|linear equations|equations',
  ],
  ['g8VCHoSk5_o', 'Trigonometry', 'trigonometry|sine|cosine|geometry'],
  ['HfACrKJ_Y2w', 'Calculus 1 - Full College Course', 'calculus|mathematics'],
  ['sxQaBpKfDRk', 'What Is Statistics: Crash Course Statistics #1', 'statistics|stats|data science'],
  [
    'OyddY7DlV58',
    'Probability Part 1: Rules and Patterns: Crash Course Statistics #13',
    'probability|statistics|probabilities',
  ],
  [
    'Gv9_4yMHFhI',
    'A Gentle Introduction to Machine Learning',
    'machine learning|ml|artificial intelligence|ai|data science',
  ],
  ['yIYKR4sgzI8', 'StatQuest: Logistic Regression', 'logistic regression|classification|regression'],
  [
    'IHZwWFHWa-w',
    'Gradient descent, how neural networks learn | Deep Learning Chapter 2',
    'gradient descent|backpropagation|deep learning|neural networks|ml',
  ],
  [
    '4xWpQe3G9qI',
    'A simple image convolution',
    'computer vision|image processing|convolution|vision|cnn',
  ],
  ['KuXjwB4LzSA', 'But what is a convolution?', 'convolutions|convolution|cnn'],
  [
    '0wGBpgIrd9M',
    'Event Cameras: a New Way of Sensing - Davide Scaramuzza - ICCP 2024 Keynote',
    'event based vision|event cameras|ebv|neuromorphic|dvs',
  ],
  [
    'A-m_1UQ-sbI',
    "Low-Latency Robotics with Event Cameras - Davide Scaramuzza - IROS'25 Keynote",
    'robotics|event cameras|ebv',
  ],
  [
    'mxT233EdY5c',
    'What is Cloud Computing? | Amazon Web Services',
    'cloud computing|aws|cloud|large scale it|lsit',
  ],
  [
    'SqcXvc3ZmRU',
    'System Design Primer : How to start with distributed systems?',
    'distributed systems|large scale it|scalability|system design|lsit',
  ],
  [
    'qYhRvH9tJKw',
    'What is a MICROSERVICE ARCHITECTURE and what are its advantages?',
    'microservices|software architecture|large scale it|lsit',
  ],
  [
    'HXV3zeQKqGY',
    'SQL Tutorial - Full Database Course for Beginners',
    'databases|database|sql|mysql|data management',
  ],
  [
    '26ls5lNiijk',
    'Relational Database Design – Full Course',
    'database design|databases|relational database|sql',
  ],
  ['_uQrJ0TkZlc', 'Python Full Course for Beginners', 'python|programming|coding'],
  [
    'kqtD5dpn9C8',
    'Python for Beginners - Learn Coding with Python in 1 Hour',
    'python|python programming',
  ],
  [
    '8mAITcNt710',
    'Harvard CS50 – Full Computer Science University Course',
    'computer science|cs|programming|cs50',
  ],
  [
    '8hly31xKli0',
    'Algorithms and Data Structures Tutorial - Full Course for Beginners',
    'algorithms|algorithm|data structures|dsa|computer science',
  ],
  [
    'zg9ih6SVACc',
    'Data Structures - Computer Science Course for Beginners',
    'data structures|computer science',
  ],
  [
    'SSo_EIwHSd4',
    'How does a blockchain work - Simply Explained',
    'blockchain|blockchains|block chains',
  ],
  ['kKKM8Y-u7ds', "Newton's Laws: Crash Course Physics #5", 'physics|mechanics|newton|forces'],
  ['7gf6YpdvtE0', 'Newtonian Gravity: Crash Course Physics #8', 'gravity|newton|mechanics|physics'],
  [
    '7kb1VT0J3DE',
    'Quantum Mechanics - Part 1: Crash Course Physics #43',
    'quantum|quantum physics|physics',
  ],
  [
    'LyyAYlPuixQ',
    'What is Quantum Physics? An explanation for beginners',
    'quantum physics|quantum mechanics',
  ],
  [
    'PmvLB5dIEp8',
    'What Is Organic Chemistry?: Crash Course Organic Chemistry #1',
    'chemistry|organic chemistry|molecules',
  ],
  ['4INdeZ5HYpw', 'A crash course in organic chemistry | Jakob Magolan', 'organic chemistry|chemistry'],
  ['tZE_fQFK8EY', 'Introduction to Biology: Crash Course Biology #1', 'biology|biology 1|life science'],
  ['jsDxw63QqK0', 'A Tour of the Cell: Crash Course Biology #23', 'cell|cells|biology|cell biology'],
  [
    '3ez10ADR_gM',
    'Intro to Economics: Crash Course Econ #1',
    'economics|economy|microeconomics|macroeconomics',
  ],
  ['vo4pMVb0R6M', 'Intro to Psychology: Crash Course Psychology #1', 'psychology|psych'],
  ['EQr_eJOFy4Q', 'Crash Course World History Marathon • Full Series', 'history|world history'],
  ['lTTvKwCylFY', 'The French Revolution: Crash Course World History #29', 'french revolution|history'],
  ['CzHotHaXGk0', 'Basic English Grammar - Noun, Verb, Adjective, Adverb', 'english|grammar|ielts'],
  ['cQP8WApzIQQ', 'Distributed systems · Introduction', 'distributed systems|large scale it|lsit'],
  ['7VbL89mKK3M', 'L1: What is a distributed system?', 'distributed systems|distributed computing'],
  ['xk4_1vDrzzo', 'Java Full Course for free ', 'java|object oriented|oop|oom'],
  [
    '26QPDBe-NB8',
    'Operating Systems: Crash Course Computer Science #18',
    'operating systems|os|computer science',
  ],
  [
    'IjrqtXlFGYA',
    'Introduction to Human-Computer Interaction (HCI): Lecture 1 Part 1',
    'hci|intelligent user interfaces|iui|user interface|ux design|human computer interaction',
  ],
  [
    '-BCmlDXGQws',
    'Human Computer Interaction (In English) - Intro video',
    'hci|interaction design|iui',
  ],
  ['9brk313DjV8', 'Limits and Continuity', 'limits|continuity|calculus|numerical methods'],
  ['hAkG54E-zH8', 'Limits, Continuity, and Piecewise Functions', 'limits|continuity|piecewise'],
  [
    'itrXYg41-V0',
    'Introduction to propositional logic',
    'discrete mathematics|logic|propositional|discrete math|discrete structures',
  ],
  [
    'AVl3wK2yTEc',
    'Propositional Logic: The Complete Crash Course',
    'logic|discrete math|propositional logic',
  ],
  ['G3e-cpL7ofc', 'HTML & CSS Full Course - Beginner to Pro', 'web development|html|css'],
  ['EerdGm-ehJQ', 'JavaScript Tutorial Full Course - Beginner to Pro', 'javascript|web development|js'],
  [
    'aircAruvnKk',
    'But what is a neural network? | Deep learning chapter 1',
    'neural network|neural networks|deep learning|ml|ai|machine learning',
  ],
  [
    'nk2CQITm_eo',
    'Linear Regression, Clearly Explained',
    'linear regression|regression|statistics|machine learning',
  ],
  [
    'efR1C6CvhmE',
    'Support Vector Machines Part 1 (of 3): Main Ideas',
    'support vector machines|support vector machine|svm|svms',
  ],
  ['4b5d3muPQmA', 'StatQuest: K-means clustering', 'k means|kmeans|clustering|unsupervised learning'],
  [
    '_L39rN6gz7Y',
    'Decision and Classification Trees, Clearly Explained',
    'decision trees|decision tree|classification|random forest',
  ],
  [
    '9vKqVkMQHKk',
    'The paradox of the derivative | Chapter 2, Essence of calculus',
    'derivatives|derivative|differentiation|calculus|math',
  ],
  [
    'PFDu9oVAE-g',
    'Eigenvectors and eigenvalues | Chapter 14, Essence of linear algebra',
    'eigenvectors|eigenvalues|linear algebra',
  ],
  ['lx8RcYcYVuU', 'Optimization Problems - Calculus', 'optimization|optimisation|calculus'],
  [
    'HZGCoVF3YvM',
    'Bayes theorem, the geometry of changing beliefs',
    'bayes theorem|bayes|bayesian|probability|statistics',
  ],
  ['1EJ84QqkxWc', 'First Principles of Computer Vision', 'computer vision|vision|image processing|ebv'],
  [
    '5AUypv5BNbI',
    'Optical Flow - Computerphile',
    'optical flow|computer vision|event based vision|ebv',
  ],
  ['lsMQRaeKNDk', 'What is a REST API?', 'rest api|api|rest|apis|web development|lsit'],
  ['aSrqRSk43lY', 'Kubernetes Explained', 'kubernetes|k8s|cloud computing|devops'],
  ['fqMOX6JJhGo', 'Docker and containers for beginners', 'docker|containers|cloud|devops'],
  [
    'WO6P92v61y4',
    'Intro to Computer Networks - Crash Course',
    'networking|networks|computer networks|network|internet',
  ],
  [
    'O753uuutqH8',
    'Software Engineering: Crash Course Computer Science #16',
    'software engineering|software development|software',
  ],
  [
    '-Eiw_-v__Vo',
    'Big O Notation: A Few Examples',
    'big o|complexity|algorithms|time complexity|data structures',
  ],
  [
    'YtebGVx-Fxw',
    'Entropy (for data science) Clearly Explained',
    'entropy|data science|information theory',
  ],
  [
    'rzFX5NWojp0',
    'The Normal Distribution, Clearly Explained',
    'normal distribution|gaussian|standard deviation|statistics',
  ],
  ['FSyAehMdpyI', 'The Nucleus: Crash Course Chemistry #1', 'chemistry|atoms|nucleus|atomic'],
  [
    'YG15m2VwSjA',
    'Visualizing the chain rule and product rule | Chapter 4, Essence of calculus',
    'chain rule|product rule|calculus|derivatives',
  ],
  ['vLnPwxZdW4Y', 'C++ Tutorial for Beginners - Full Course', 'c++|cpp'],
  [
    'JGPKzxzXI_4',
    '[Numerical Analysis]: Newton-Raphson Method',
    'numerical methods|numerical analysis|newton raphson|root finding',
  ],
  ['yYX4bvQSqbo', 'ACCOUNTING BASICS: a Guide to (Almost) Everything', 'accounting|finance'],
  ['1A_CAkYt3GY', 'What is Philosophy?: Crash Course Philosophy #1', 'philosophy|ethics'],
  [
    'uBGl2BujkPQ',
    'Introduction to Anatomy & Physiology: Crash Course Anatomy & Physiology #1',
    'anatomy|physiology|biology',
  ],
  [
    'nbBvuuNVfco',
    'Singular Value Decomposition (SVD): Mathematical Overview',
    'svd|singular value decomposition|linear algebra',
  ],
  [
    'AA6RfgP-AHU',
    'The Pythagorean theorem intro | Right triangles and trigonometry | Geometry | Khan Academy',
    'geometry|pythagorean|trigonometry|triangles',
  ],
  [
    '52ZlXsFJULI',
    'Adding and subtracting fractions | Fractions | Pre-Algebra | Khan Academy',
    'fractions|arithmetic|pre algebra|algebra',
  ],
  ['7S_tz1z_5bA', 'SQL Course for Beginners [Full Course]', 'database|mysql|sql|databases'],
  ['T5VYmIereuY', 'Introduction to Computer Architecture', 'computer architecture|hardware|cpu'],
  [
    'mzexJPoXBCM',
    'How to Study & Learn Using Active Recall | Dr. Cal Newport & Dr. Andrew Huberman',
    'active recall|study tips|spaced repetition|exam preparation',
  ],
];
function findVideos(title, description, topic) {
  const words = (s) =>
    ' ' +
    s
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}+]+/gu, ' ')
      .trim() +
    ' ';
  const match = (q, tags) =>
    Math.max(
      0,
      ...tags
        .split('|')
        .map((tag, i) =>
          words(q).includes(' ' + tag + ' ') ? 1 + tag.length * 0.04 + (i === 0 ? 0.12 : 0) : 0
        )
    );
  return lessons
    .map(([id, text, tags]) => ({
      id,
      text,
      score: 9 * match(topic, tags) + 4 * match(title, tags) + 1.2 * match(description, tags),
    }))
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}
function videoHTML(c, t) {
  const topic = t?.title || '',
    query = [c.title, topic].filter(Boolean).join(' ');
  const suggestions = findVideos(c.title, c.desc, topic);
  const links = suggestions
    .map(
      ({ id, text }) =>
        '<a class="video" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=' +
        id +
        '">' +
        icon('CirclePlay') +
        '<span class="clamp">' +
        esc(text) +
        '</span>' +
        icon('ExternalLink') +
        '</a>'
    )
    .join('');
  const search = (q, label) =>
    '<a class="video-search" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=' +
    encodeURIComponent(query + ' ' + q) +
    '">' +
    icon('Search') +
    '<span>' +
    esc(label) +
    '</span></a>';
  return (
    (links
      ? '<div class="grid mobile-one">' + links + '</div>'
      : '<p class="caption">No exact matches in the library. Explore these searches on YouTube.</p>') +
    '<div class="row wrap">' +
    search('lecture explained', 'Search lectures') +
    search('tutorial worked examples', 'Worked examples') +
    '</div>'
  );
}
