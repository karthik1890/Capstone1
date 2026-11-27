import type { StudySetRecord } from './types';

export const SUBJECT_CATEGORIES = [
  'Computer Science',
  'Java Programming',
  'Python Programming',
  'HTML and CSS',
  'JavaScript',
  'Mathematics',
  'General Knowledge',
  'Science',
] as const;

export const SEED_AUTHOR_ID = 'user_studymate_curator';

export const SAMPLE_STUDY_SETS: Omit<StudySetRecord, 'createdAt' | 'updatedAt'>[] = [
  {
    _id: 'set_cs_dsa',
    title: 'Data Structures & Algorithms Essentials',
    description:
      'Core computer science abstractions, Big-O time complexity benchmarks, trees, graphs, and hashing patterns.',
    subject: 'Computer Science',
    userId: SEED_AUTHOR_ID,
    authorName: 'StudyMate Curators',
    isPublic: true,
    studyCount: 412,
    cards: [
      {
        _id: 'cs_1',
        term: 'Big-O Notation',
        definition:
          'A mathematical notation describing the upper bound of an algorithm’s time or space complexity as input size grows.',
      },
      {
        _id: 'cs_2',
        term: 'Binary Search',
        definition:
          'A divide-and-conquer search algorithm on a sorted array that repeatedly halves the search interval in O(log n) time.',
      },
      {
        _id: 'cs_3',
        term: 'Hash Table',
        definition:
          'A key-value data structure using a hash function to compute array bucket indices, providing O(1) average lookup.',
      },
      {
        _id: 'cs_4',
        term: 'Stack',
        definition:
          'A linear Last-In, First-Out (LIFO) data structure supporting push and pop operations from the top element.',
      },
      {
        _id: 'cs_5',
        term: 'Queue',
        definition:
          'A linear First-In, First-Out (FIFO) data structure where elements are enqueued at the rear and dequeued at the front.',
      },
      {
        _id: 'cs_6',
        term: 'Breadth-First Search (BFS)',
        definition:
          'A graph traversal algorithm that visits vertices level by level using a queue, finding shortest paths in unweighted graphs.',
      },
      {
        _id: 'cs_7',
        term: 'Dynamic Programming',
        definition:
          'An optimization technique that solves complex problems by storing results of overlapping subproblems to avoid recomputation.',
      },
      {
        _id: 'cs_8',
        term: 'Binary Search Tree (BST)',
        definition:
          'A binary tree where every left child is smaller than its parent node and every right child is greater.',
      },
    ],
  },
  {
    _id: 'set_java_oop',
    title: 'Core Java OOP & Collections',
    description:
      'Object-oriented principles, JVM architecture, interfaces, exception handling, and Java Collections Framework.',
    subject: 'Java Programming',
    userId: SEED_AUTHOR_ID,
    authorName: 'Prof. Aarav Mehta',
    isPublic: true,
    studyCount: 358,
    cards: [
      {
        _id: 'java_1',
        term: 'JVM (Java Virtual Machine)',
        definition:
          'An abstract computing machine that executes compiled Java bytecode and enables platform independence.',
      },
      {
        _id: 'java_2',
        term: 'Encapsulation',
        definition:
          'Bundling data fields and methods within a class while restricting direct external access using private modifiers and getters/setters.',
      },
      {
        _id: 'java_3',
        term: 'Polymorphism',
        definition:
          'The ability of an object or method to take multiple forms via method overloading or runtime method overriding.',
      },
      {
        _id: 'java_4',
        term: 'Interface',
        definition:
          'A contract specifying abstract methods (and default/static methods) that implementing classes must fulfill.',
      },
      {
        _id: 'java_5',
        term: 'ArrayList vs LinkedList',
        definition:
          'ArrayList uses a dynamic array for fast O(1) random access, whereas LinkedList uses a doubly linked list for fast O(1) insertions at ends.',
      },
      {
        _id: 'java_6',
        term: 'HashMap',
        definition:
          'A map implementation storing unique keys mapped to values using hashing, allowing one null key and O(1) average retrieval.',
      },
      {
        _id: 'java_7',
        term: 'final Keyword',
        definition:
          'Prevents reassignment of variables, overriding of methods, or inheritance of classes in Java.',
      },
      {
        _id: 'java_8',
        term: 'Checked Exception',
        definition:
          'An exception verified at compile time (such as IOException) that must be caught with try-catch or declared using throws.',
      },
    ],
  },
  {
    _id: 'set_python_fundamentals',
    title: 'Python Fundamentals & Idioms',
    description:
      'Essential Python data structures, list comprehensions, generators, decorators, and clean Pythonic idioms.',
    subject: 'Python Programming',
    userId: SEED_AUTHOR_ID,
    authorName: 'Elena Vance',
    isPublic: true,
    studyCount: 489,
    cards: [
      {
        _id: 'py_1',
        term: 'List Comprehension',
        definition:
          'A concise single-line syntax for creating a new list by applying an expression to each item in an iterable.',
      },
      {
        _id: 'py_2',
        term: 'Tuple',
        definition:
          'An ordered, immutable sequence in Python typically used to group heterogeneous data values.',
      },
      {
        _id: 'py_3',
        term: 'Dictionary (dict)',
        definition:
          'An ordered, mutable mapping of hashable keys to arbitrary values with O(1) average lookup.',
      },
      {
        _id: 'py_4',
        term: 'Generator (yield)',
        definition:
          'A function that returns a lazy iterator producing values one at a time using yield without storing the full sequence in memory.',
      },
      {
        _id: 'py_5',
        term: 'Decorator',
        definition:
          'A higher-order function prefixed with @ that wraps another function to extend its behavior without modifying its source.',
      },
      {
        _id: 'py_6',
        term: 'Virtual Environment (venv)',
        definition:
          'An isolated Python workspace that keeps project-specific packages and dependencies separate from the global interpreter.',
      },
      {
        _id: 'py_7',
        term: '*args and **kwargs',
        definition:
          'Parameter syntax allowing functions to accept a variable number of positional arguments (*args) and keyword arguments (**kwargs).',
      },
      {
        _id: 'py_8',
        term: 'Context Manager (with)',
        definition:
          'An object implementing __enter__ and __exit__ that guarantees automatic setup and cleanup of resources like files.',
      },
    ],
  },
  {
    _id: 'set_html_css',
    title: 'Modern HTML5 & CSS3 Layout',
    description:
      'Semantic HTML elements, Flexbox, CSS Grid, responsive breakpoints, accessibility, and the box model.',
    subject: 'HTML and CSS',
    userId: SEED_AUTHOR_ID,
    authorName: 'Marcus Chen',
    isPublic: true,
    studyCount: 325,
    cards: [
      {
        _id: 'hc_1',
        term: 'Semantic HTML',
        definition:
          'HTML tags such as <header>, <nav>, <main>, <article>, and <footer> that convey document structure and meaning to browsers and screen readers.',
      },
      {
        _id: 'hc_2',
        term: 'CSS Box Model',
        definition:
          'The rectangular layout model wrapping every element, consisting of content, padding, border, and margin.',
      },
      {
        _id: 'hc_3',
        term: 'box-sizing: border-box',
        definition:
          'Includes padding and border inside an element’s declared width and height instead of adding them outward.',
      },
      {
        _id: 'hc_4',
        term: 'Flexbox',
        definition:
          'A one-dimensional CSS layout system for distributing space and aligning items along a main row or column axis.',
      },
      {
        _id: 'hc_5',
        term: 'CSS Grid',
        definition:
          'A two-dimensional CSS layout system enabling explicit placement of items across both rows and columns.',
      },
      {
        _id: 'hc_6',
        term: 'Media Query',
        definition:
          'A CSS rule (@media) that applies styles conditionally based on viewport width, orientation, or user preferences.',
      },
      {
        _id: 'hc_7',
        term: 'rem Unit',
        definition:
          'A relative CSS length unit scaled to the font size of the root <html> element, supporting accessible scaling.',
      },
      {
        _id: 'hc_8',
        term: 'ARIA Attributes',
        definition:
          'Accessible Rich Internet Applications attributes that improve screen-reader semantics for dynamic UI widgets.',
      },
    ],
  },
  {
    _id: 'set_javascript_es6',
    title: 'Modern JavaScript ES6+ & Async',
    description:
      'Closures, event loop, Promises, async/await, destructuring, and DOM event delegation.',
    subject: 'JavaScript',
    userId: SEED_AUTHOR_ID,
    authorName: 'StudyMate Curators',
    isPublic: true,
    studyCount: 514,
    cards: [
      {
        _id: 'js_1',
        term: 'Closure',
        definition:
          'A function bundled together with references to its lexical environment, retaining access to outer variables after the outer function returns.',
      },
      {
        _id: 'js_2',
        term: 'Promise',
        definition:
          'An object representing the eventual completion or failure of an asynchronous operation, existing in pending, fulfilled, or rejected states.',
      },
      {
        _id: 'js_3',
        term: 'async / await',
        definition:
          'Syntactic sugar over Promises that lets asynchronous code be written and read like synchronous control flow.',
      },
      {
        _id: 'js_4',
        term: 'Event Loop',
        definition:
          'JavaScript’s concurrency mechanism that moves queued callbacks from the microtask and task queues onto the call stack when empty.',
      },
      {
        _id: 'js_5',
        term: 'Destructuring Assignment',
        definition:
          'Unpacking values from arrays or properties from objects into distinct variables using concise bracket or brace syntax.',
      },
      {
        _id: 'js_6',
        term: 'Spread Operator (...)',
        definition:
          'Expands an iterable or object properties into individual elements for shallow copying, merging, or passing arguments.',
      },
      {
        _id: 'js_7',
        term: 'Event Delegation',
        definition:
          'Attaching a single event listener to a parent container to handle events bubbling up from multiple child elements.',
      },
      {
        _id: 'js_8',
        term: 'Strict Equality (===)',
        definition:
          'Compares both value and data type without performing implicit type coercion.',
      },
    ],
  },
  {
    _id: 'set_math_calc',
    title: 'Calculus & Linear Algebra Foundations',
    description:
      'Derivatives, integrals, matrices, eigenvalues, and probability essentials for STEM students.',
    subject: 'Mathematics',
    userId: SEED_AUTHOR_ID,
    authorName: 'Dr. Clara Okafor',
    isPublic: true,
    studyCount: 276,
    cards: [
      {
        _id: 'math_1',
        term: 'Derivative',
        definition:
          'The instantaneous rate of change of a function with respect to a variable, equal to the slope of its tangent line.',
      },
      {
        _id: 'math_2',
        term: 'Definite Integral',
        definition:
          'The signed net area under a curve between two bounds, computed via the Fundamental Theorem of Calculus.',
      },
      {
        _id: 'math_3',
        term: 'Chain Rule',
        definition:
          'A differentiation rule for composite functions: the derivative of f(g(x)) equals f\'(g(x)) * g\'(x).',
      },
      {
        _id: 'math_4',
        term: 'Eigenvalue',
        definition:
          'A scalar lambda satisfying Av = lambda * v for a linear transformation A and a non-zero eigenvector v.',
      },
      {
        _id: 'math_5',
        term: 'Determinant',
        definition:
          'A scalar value computed from a square matrix indicating whether the matrix is invertible (non-zero) and its volume scaling factor.',
      },
      {
        _id: 'math_6',
        term: 'Dot Product',
        definition:
          'An algebraic operation taking two equal-length vectors and returning a single scalar measuring their alignment.',
      },
      {
        _id: 'math_7',
        term: 'Bayes’ Theorem',
        definition:
          'A formula describing the conditional probability of an event based on prior knowledge of related conditions.',
      },
      {
        _id: 'math_8',
        term: 'Standard Deviation',
        definition:
          'The square root of variance, measuring how spread out values are around the mean of a dataset.',
      },
    ],
  },
  {
    _id: 'set_gk_milestones',
    title: 'World History, Geography & Civic Milestones',
    description:
      'Key global geography facts, historical turning points, international institutions, and cultural landmarks.',
    subject: 'General Knowledge',
    userId: SEED_AUTHOR_ID,
    authorName: 'StudyMate Curators',
    isPublic: true,
    studyCount: 241,
    cards: [
      {
        _id: 'gk_1',
        term: 'Magna Carta (1215)',
        definition:
          'A royal charter of rights signed in England establishing the principle that even the monarch is subject to the law.',
      },
      {
        _id: 'gk_2',
        term: 'Mariana Trench',
        definition:
          'The deepest oceanic trench on Earth, located in the western Pacific Ocean, reaching nearly 11,000 meters deep.',
      },
      {
        _id: 'gk_3',
        term: 'Printing Press (1440)',
        definition:
          'Johannes Gutenberg’s movable-type invention that dramatically lowered book costs and accelerated the Renaissance and Scientific Revolution.',
      },
      {
        _id: 'gk_4',
        term: 'United Nations (1945)',
        definition:
          'An intergovernmental organization founded after World War II to promote international peace, security, and cooperation.',
      },
      {
        _id: 'gk_5',
        term: 'Prime Meridian',
        definition:
          'The zero-degree longitude line passing through Greenwich, London, serving as the reference for global time zones.',
      },
      {
        _id: 'gk_6',
        term: 'Silk Road',
        definition:
          'An ancient network of Eurasian trade routes linking East Asia and the Mediterranean for commerce and cultural exchange.',
      },
      {
        _id: 'gk_7',
        term: 'Renewable Energy',
        definition:
          'Energy collected from naturally replenished sources such as sunlight, wind, rain, tides, and geothermal heat.',
      },
      {
        _id: 'gk_8',
        term: 'Gross Domestic Product (GDP)',
        definition:
          'The total monetary market value of all finished goods and services produced within a country’s borders in a given period.',
      },
    ],
  },
  {
    _id: 'set_science_bio_phys',
    title: 'Cellular Biology & Physics Principles',
    description:
      'Foundational laws of thermodynamics, Newton’s mechanics, cell organelles, DNA replication, and photosynthesis.',
    subject: 'Science',
    userId: SEED_AUTHOR_ID,
    authorName: 'Dr. Nina Patel',
    isPublic: true,
    studyCount: 304,
    cards: [
      {
        _id: 'sci_1',
        term: 'Mitochondria',
        definition:
          'Double-membraned eukaryotic organelles that generate most of a cell’s ATP energy through cellular respiration.',
      },
      {
        _id: 'sci_2',
        term: 'Photosynthesis',
        definition:
          'The biochemical process by which plants convert light energy, water, and carbon dioxide into glucose and oxygen.',
      },
      {
        _id: 'sci_3',
        term: 'Osmosis',
        definition:
          'The passive diffusion of water molecules across a selectively permeable membrane from lower to higher solute concentration.',
      },
      {
        _id: 'sci_4',
        term: 'Newton’s Second Law',
        definition:
          'States that the net force acting on an object equals its mass multiplied by its acceleration (F = ma).',
      },
      {
        _id: 'sci_5',
        term: 'Conservation of Energy',
        definition:
          'A fundamental law of physics stating that energy cannot be created or destroyed, only transformed between forms.',
      },
      {
        _id: 'sci_6',
        term: 'Covalent Bond',
        definition:
          'A chemical bond formed when two atoms share one or more pairs of outer-shell electrons.',
      },
      {
        _id: 'sci_7',
        term: 'DNA Polymerase',
        definition:
          'An enzyme that synthesizes new DNA strands by adding complementary nucleotides during DNA replication.',
      },
      {
        _id: 'sci_8',
        term: 'Ohm’s Law',
        definition:
          'Relates voltage, current, and resistance in an electrical circuit: V = I * R.',
      },
    ],
  },
];
