import type { BranchKey, YearKey } from '../types';
import { SUBJECT_RESOURCE_PACKS, type SubjectResourcePack } from './subjectResources';

export type TestTrack =
  | 'Subject-wise'
  | 'Aptitude & Reasoning'
  | 'Skill-wise'
  | 'Drive Mocks';

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number; // 0..3
  explain: string;
}

export interface QuizDefinition {
  id: string;
  title: string;
  track: TestTrack;
  durationMin: number;
  tag: string;
  /** Curriculum years where this test appears under Subject-wise tests */
  years?: YearKey[];
  /** Matching pack key from SUBJECT_RESOURCE_PACKS */
  subjectKey?: string;
  /** Human-readable subject name */
  subjectName?: string;
  /** Applicable engineering branches */
  branches?: (BranchKey | 'All')[];
  questions: QuizQuestion[];
}

/**
 * Standard Indian BTech year mapping for all 49 engineering subject packs.
 * Ensures every year shows the real subjects studied in that academic year.
 */
export const SUBJECT_YEAR_MAP: Record<string, YearKey[]> = {
  // 1st Year Foundations
  'engg-math': ['1'],
  'engg-physics': ['1'],
  'prog-basics': ['1'],
  'comm-skills': ['1', 'grad'],
  'circuit-theory': ['1', '2'],
  'digital-elec': ['1', '2'],
  'cad-cam': ['1', '2'],
  'core-lab': ['1', '2'],

  // 2nd Year Core
  dsa: ['2', '3', 'grad'],
  oops: ['2', 'grad'],
  'discrete-maths': ['2'],
  dbms: ['2', '3', 'grad'],
  'signals-systems': ['2'],
  analog: ['2'],
  'elec-machines': ['2'],
  measurements: ['2'],
  thermo: ['2'],
  som: ['2'],
  'fluid-mech': ['2'],
  surveying: ['2'],
  concrete: ['2'],
  'linear-algebra': ['2'],
  'prob-stats': ['2'],
  'python-data': ['2', 'grad'],

  // 3rd Year Applied & Placement Core
  os: ['3', 'grad'],
  cn: ['3', 'grad'],
  se: ['3'],
  compiler: ['3'],
  'web-tech': ['3', 'grad'],
  microprocessors: ['3'],
  'comm-systems': ['3'],
  'embedded-c': ['3', '4'],
  'power-systems': ['3'],
  'control-systems': ['3'],
  'power-elec': ['3'],
  manufacturing: ['3'],
  'machine-design': ['3'],
  'heat-transfer': ['3'],
  structural: ['3'],
  geotech: ['3'],
  environmental: ['3'],
  transportation: ['3'],
  ml: ['3', '4', 'grad'],

  // 4th Year Specialization & Career
  cloud: ['4', 'grad'],
  infosec: ['4', 'grad'],
  vlsi: ['4'],
  dl: ['4', 'grad'],
  nlp: ['4', 'grad'],
  'project-mgmt': ['4', 'grad'],
};

interface RawSubjectQuiz {
  key: string;
  title: string;
  tag: string;
  durationMin: number;
  questions: QuizQuestion[];
}

const RAW_SUBJECT_QUIZZES: RawSubjectQuiz[] = [
  /* ==================== Foundations & 1st Year ==================== */
  {
    key: 'engg-math',
    title: 'Engineering Mathematics Test',
    tag: 'Engg Maths',
    durationMin: 6,
    questions: [
      { q: 'If A is a 3×3 matrix with determinant 4, what is det(2A)?', options: ['8', '16', '32', '64'], answer: 2, explain: 'For an n×n matrix, det(kA) = kⁿ·det(A). Here 2³ × 4 = 32.' },
      { q: 'The curl of the gradient of any smooth scalar field f (∇ × (∇f)) is always:', options: ['1', '0 (zero vector)', '∇²f', 'f'], answer: 1, explain: 'Gradient fields are conservative/irrotational, so their curl is identically zero.' },
      { q: 'What is the Laplace transform of the unit step function u(t)?', options: ['1', '1/s', '1/s²', 'e⁻ˢ'], answer: 1, explain: '∫₀∞ 1·e⁻ˢᵗ dt = 1/s for Re(s) > 0.' },
      { q: 'Which rule approximates integrals using parabolic arcs?', options: ['Trapezoidal rule', 'Simpson’s 1/3 rule', 'Euler method', 'Newton-Raphson'], answer: 1, explain: 'Simpson’s 1/3 rule fits quadratic polynomials through groups of 3 points.' },
    ],
  },
  {
    key: 'engg-physics',
    title: 'Engineering Physics Test',
    tag: 'Physics',
    durationMin: 6,
    questions: [
      { q: 'Which phenomenon explains why optical fibers guide light along curves?', options: ['Diffraction', 'Total internal reflection', 'Polarization', 'Dispersion'], answer: 1, explain: 'Light travels inside a higher-index core and reflects internally off the cladding.' },
      { q: 'In Young’s double-slit experiment, if slit separation doubles, fringe width:', options: ['Doubles', 'Becomes half', 'Quadruples', 'Stays constant'], answer: 1, explain: 'Fringe width β = λD/d is inversely proportional to slit separation d.' },
      { q: 'The energy of a photon with frequency ν is given by:', options: ['h/ν', 'hν', 'hν²', 'mcν'], answer: 1, explain: 'Planck’s relation states E = hν.' },
      { q: 'In an intrinsic semiconductor, electron concentration equals:', options: ['Zero', 'Hole concentration', 'Twice hole concentration', 'Donor density'], answer: 1, explain: 'Pure semiconductors generate electron-hole pairs equally (n = p = nᵢ).' },
    ],
  },
  {
    key: 'prog-basics',
    title: 'Programming Basics (C & Logic)',
    tag: 'Programming',
    durationMin: 6,
    questions: [
      { q: 'In C, what operator gives the memory address of a variable x?', options: ['*x', '&x', '%x', '#x'], answer: 1, explain: 'The address-of operator (&) returns a pointer to x.' },
      { q: 'How many times does a do-while loop execute if its condition starts false?', options: ['0 times', '1 time', '2 times', 'Infinite'], answer: 1, explain: 'A do-while loop evaluates its condition after running the body once.' },
      { q: 'Which memory segment holds local variables of an active function call?', options: ['Heap', 'Stack', 'ROM', 'BSS'], answer: 1, explain: 'Each function call pushes a stack frame holding local variables and return address.' },
      { q: 'In C, array indexing starts at:', options: ['-1', '0', '1', 'Depends on type'], answer: 1, explain: 'C arrays use 0-based indexing because arr[i] equals *(arr + i).' },
    ],
  },
  {
    key: 'comm-skills',
    title: 'Communication & Technical Writing',
    tag: 'Communication',
    durationMin: 5,
    questions: [
      { q: 'In the STAR interview method, what does "R" stand for?', options: ['Reason', 'Result', 'Role', 'Review'], answer: 1, explain: 'STAR stands for Situation, Task, Action, and Result (measurable outcome).' },
      { q: 'Best subject line for an internship application email?', options: ['hi sir pls see', 'Internship', 'B.Tech CSE — Application for Backend Intern (Name)', 'Urgent job needed'], answer: 2, explain: 'Clear, specific subject lines state role, degree, and applicant name.' },
      { q: 'Active listening during a Group Discussion primarily involves:', options: ['Interrupting often', 'Summarizing & building on peer points', 'Speaking loudest', 'Reading notes silently'], answer: 1, explain: 'Strong GD participants acknowledge others and advance the conversation.' },
      { q: 'Which sentence is concise and in active voice?', options: ['The bug was fixed by me.', 'Our team cut API latency by 35%.', 'Latency reductions were made.', 'It was decided that fixing happen.'], answer: 1, explain: 'Active voice + quantified impact makes resumes and reports crisp.' },
    ],
  },
  {
    key: 'core-lab',
    title: 'Core Engineering Lab & Viva',
    tag: 'Core Lab',
    durationMin: 5,
    questions: [
      { q: 'The smallest measurement an instrument can reliably resolve is its:', options: ['Range', 'Least count', 'Drift', 'Span'], answer: 1, explain: 'Least count defines the minimum increment shown on a scale or meter.' },
      { q: 'Random errors in repeated lab readings are best reduced by:', options: ['Ignoring units', 'Taking multiple trials & averaging', 'Rounding heavily', 'Changing formulas'], answer: 1, explain: 'Averaging N independent measurements reduces random error by ~1/√N.' },
      { q: 'When plotting voltage (V) vs current (I) for an Ohmic resistor, the slope represents:', options: ['Capacitance', 'Resistance', 'Inductance', 'Frequency'], answer: 1, explain: 'By Ohm’s law, V = I·R, so dV/dI = R.' },
      { q: 'Before energizing a lab circuit, the safest first check is:', options: ['Raise supply to max', 'Verify polarity, grounding & short circuits', 'Touch exposed leads', 'Remove the fuse'], answer: 1, explain: 'Checking continuity, polarity, and limits prevents damage and shock.' },
    ],
  },

  /* ==================== CSE & IT ==================== */
  {
    key: 'dsa',
    title: 'Data Structures & Algorithms',
    tag: 'DSA',
    durationMin: 7,
    questions: [
      { q: 'Worst-case time complexity of binary search on a sorted array of n items?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 1, explain: 'Each step halves the remaining search space → O(log n).' },
      { q: 'Which data structure uses LIFO (Last In, First Out) ordering?', options: ['Queue', 'Stack', 'Min Heap', 'Graph'], answer: 1, explain: 'A stack pushes and pops from the top element.' },
      { q: 'To detect a cycle in a linked list in O(1) extra space, use:', options: ['HashSet', 'Recursion', 'Floyd’s fast/slow pointers', 'Merge Sort'], answer: 2, explain: 'Fast pointer moves 2× speed and laps slow pointer if a cycle exists.' },
      { q: 'Inorder traversal of a Binary Search Tree yields keys in:', options: ['Reverse order', 'Sorted ascending order', 'Level order', 'Random order'], answer: 1, explain: 'Left → Root → Right visits BST nodes from smallest to largest.' },
      { q: 'Which algorithm finds shortest paths in an unweighted graph?', options: ['DFS', 'BFS', 'Kruskal', 'QuickSort'], answer: 1, explain: 'Breadth-First Search explores layer by layer from the source.' },
    ],
  },
  {
    key: 'oops',
    title: 'Object-Oriented Programming (OOPs)',
    tag: 'OOPs',
    durationMin: 6,
    questions: [
      { q: 'Bundling state and behavior together while restricting direct access is:', options: ['Inheritance', 'Encapsulation', 'Overloading', 'Serialization'], answer: 1, explain: 'Encapsulation hides internal fields behind controlled methods.' },
      { q: 'Runtime polymorphism in C++ or Java is achieved via:', options: ['Function overloading', 'Virtual / overridden methods', 'Static constructors', 'Macros'], answer: 1, explain: 'Dynamic dispatch selects the subclass override based on actual object type.' },
      { q: 'Which SOLID principle states classes should be open for extension but closed for modification?', options: ['SRP', 'OCP', 'LSP', 'DIP'], answer: 1, explain: 'Open/Closed Principle (OCP) lets new behavior be added via extensions/interfaces.' },
      { q: 'Can an abstract class be instantiated directly?', options: ['Yes, always', 'No, only via a concrete subclass', 'Only with static variables', 'Only in Python'], answer: 1, explain: 'Abstract classes represent incomplete blueprints until subclassed.' },
    ],
  },
  {
    key: 'discrete-maths',
    title: 'Discrete Mathematics',
    tag: 'Discrete Maths',
    durationMin: 6,
    questions: [
      { q: 'Number of edges in a tree with n vertices is:', options: ['n', 'n − 1', 'n + 1', 'n(n−1)/2'], answer: 1, explain: 'Every connected acyclic graph on n vertices has exactly n − 1 edges.' },
      { q: 'If 13 pigeons fly into 12 holes, at least one hole has how many pigeons?', options: ['1', '2', '3', '12'], answer: 1, explain: 'By the Pigeonhole Principle, ⌈13/12⌉ = 2.' },
      { q: 'The negation of (P ∧ Q) by De Morgan’s law is:', options: ['¬P ∧ ¬Q', '¬P ∨ ¬Q', 'P ∨ ¬Q', '¬P → Q'], answer: 1, explain: '¬(P ∧ Q) ≡ ¬P ∨ ¬Q.' },
      { q: 'A relation that is reflexive, antisymmetric, and transitive is a:', options: ['Equivalence relation', 'Partial order (Poset)', 'Bijection', 'Group'], answer: 1, explain: 'Equivalence uses symmetry; partial orders use antisymmetry.' },
    ],
  },
  {
    key: 'dbms',
    title: 'DBMS & SQL',
    tag: 'DBMS',
    durationMin: 6,
    questions: [
      { q: 'Which SQL clause filters groups AFTER aggregation (GROUP BY)?', options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], answer: 1, explain: 'WHERE filters rows before grouping; HAVING filters grouped results.' },
      { q: 'What does the "A" in ACID stand for?', options: ['Availability', 'Atomicity', 'Aggregation', 'Alignment'], answer: 1, explain: 'Atomicity ensures all statements in a transaction commit together or roll back.' },
      { q: 'A relation in BCNF guarantees there are no:', options: ['Foreign keys', 'Non-trivial dependencies from non-superkeys', 'Indexes', 'NULL values'], answer: 1, explain: 'For every functional dependency X → Y in BCNF, X must be a superkey.' },
      { q: 'Default index structure used by PostgreSQL / MySQL InnoDB?', options: ['FIFO Queue', 'B+ Tree', 'Stack', 'Undirected graph'], answer: 1, explain: 'B+ Trees give logarithmic lookups and fast sorted range scans.' },
    ],
  },
  {
    key: 'os',
    title: 'Operating Systems',
    tag: 'OS',
    durationMin: 6,
    questions: [
      { q: 'Which is NOT one of the 4 Coffman deadlock conditions?', options: ['Mutual exclusion', 'Hold and wait', 'Preemption allowed', 'Circular wait'], answer: 2, explain: 'Deadlock requires NO preemption.' },
      { q: 'Which scheduling algorithm minimizes average waiting time (when burst times are known)?', options: ['Round Robin', 'SJF (Shortest Job First)', 'FIFO', 'Random'], answer: 1, explain: 'Running shorter jobs first prevents convoy delays.' },
      { q: 'What does a page fault occur when?', options: ['Disk is full', 'Referenced virtual page is not in RAM', 'CPU overheats', 'Pipe closes'], answer: 1, explain: 'The OS loads the missing page from disk into a free frame and updates the page table.' },
      { q: 'Threads inside the same process share:', options: ['Their own call stack', 'Registers only', 'Heap memory & code segment', 'Program counter'], answer: 2, explain: 'Threads share address space (code, data, heap) while keeping private stacks/registers.' },
    ],
  },
  {
    key: 'cn',
    title: 'Computer Networks',
    tag: 'Networks',
    durationMin: 6,
    questions: [
      { q: 'Which protocol translates domain names into IP addresses?', options: ['SMTP', 'DNS', 'FTP', 'ARP'], answer: 1, explain: 'DNS resolves hostnames like example.com to IPv4/IPv6 addresses.' },
      { q: 'Which OSI layer handles IP addressing and packet routing?', options: ['Physical', 'Data Link', 'Network', 'Session'], answer: 2, explain: 'Layer 3 (Network) routes packets between subnets.' },
      { q: 'Which HTTP status code means authentication is required?', options: ['301', '401', '404', '502'], answer: 1, explain: '401 Unauthorized indicates missing or invalid auth credentials.' },
      { q: 'Why do video calls often prefer UDP over TCP?', options: ['Guaranteed retransmit', 'Lower latency without handshake stalls', 'Encryption built-in', 'Slower headers'], answer: 1, explain: 'Real-time media favors timely delivery over waiting for lost packet retries.' },
    ],
  },
  {
    key: 'se',
    title: 'Software Engineering',
    tag: 'Software Engg',
    durationMin: 5,
    questions: [
      { q: 'Black-box testing evaluates software based on:', options: ['Internal loop structure', 'Input/output specifications', 'Variable names', 'Compiler flags'], answer: 1, explain: 'Black-box tests check external requirements without inspecting source internals.' },
      { q: 'In Scrum, a fixed short delivery window (usually 1–2 weeks) is called a:', options: ['Milestone', 'Sprint', 'Backlog', 'Hotfix'], answer: 1, explain: 'Sprints are time-boxed iterations delivering a potentially shippable increment.' },
      { q: 'Low coupling and high cohesion in software modules leads to:', options: ['Harder maintenance', 'Easier testing & cleaner reuse', 'Slower compilation only', 'More global state'], answer: 1, explain: 'Focused modules with minimal interdependencies are far easier to change safely.' },
      { q: 'What is regression testing?', options: ['Deleting old tests', 'Re-running tests to ensure changes did not break existing features', 'Testing UI fonts', 'Stress testing RAM'], answer: 1, explain: 'Regression suites catch unintended side effects after edits.' },
    ],
  },
  {
    key: 'compiler',
    title: 'Compiler Design',
    tag: 'Compilers',
    durationMin: 6,
    questions: [
      { q: 'Which compiler phase groups characters into tokens?', options: ['Syntax analysis', 'Lexical analysis', 'Code generation', 'Optimization'], answer: 1, explain: 'The lexer/scanner turns source text into token streams.' },
      { q: 'Which grammar type is parsed by top-down LL(1) parsers?', options: ['Left-recursive grammars', 'Non-left-recursive context-free grammars', 'Unrestricted grammars', 'Ambiguous only'], answer: 1, explain: 'Left recursion causes infinite recursion in top-down LL parsers.' },
      { q: 'Three-address code is primarily an example of:', options: ['Source code', 'Intermediate representation (IR)', 'Binary machine code', 'CSS layout'], answer: 1, explain: 'IR decouples front-end language rules from target CPU code generation.' },
      { q: 'Moving a loop-invariant expression outside a loop is a:', options: ['Syntax fix', 'Code optimization', 'Lexical check', 'Linker error'], answer: 1, explain: 'Loop-invariant code motion avoids redundant recomputation on every iteration.' },
    ],
  },
  {
    key: 'web-tech',
    title: 'Web Technologies & React',
    tag: 'Web Dev',
    durationMin: 6,
    questions: [
      { q: 'Which React hook caches a derived value until its dependencies change?', options: ['useRef', 'useMemo', 'useId', 'useEffect'], answer: 1, explain: 'useMemo avoids repeating expensive pure calculations on unrelated renders.' },
      { q: 'Best default defense against XSS in React?', options: ['innerHTML', 'Safe JSX text bindings', 'eval()', 'document.write'], answer: 1, explain: 'JSX automatically escapes interpolated strings before DOM rendering.' },
      { q: 'Which array method creates a new array keeping only matching items?', options: ['map', 'filter', 'forEach', 'reduce'], answer: 1, explain: 'filter keeps elements for which the callback returns truthy.' },
      { q: 'Which CSS unit scales relative to the root html font size?', options: ['px', 'rem', 'cm', 'vw'], answer: 1, explain: 'rem respects user browser font-size settings for accessible scaling.' },
    ],
  },
  {
    key: 'cloud',
    title: 'Cloud Computing & DevOps',
    tag: 'Cloud',
    durationMin: 6,
    questions: [
      { q: 'Which cloud model runs your app code without managing OS patches?', options: ['IaaS', 'PaaS', 'On-Prem', 'Bare Metal'], answer: 1, explain: 'Platform as a Service (PaaS) handles servers, OS, and runtime updates.' },
      { q: 'In Docker, what is the read-only template used to launch containers?', options: ['Volume', 'Image', 'Bridge', 'Daemon'], answer: 1, explain: 'Containers are running writable instances created from an image.' },
      { q: 'Which Git command downloads remote commits WITHOUT merging?', options: ['git pull', 'git fetch', 'git push', 'git clean'], answer: 1, explain: 'git fetch updates remote-tracking refs safely.' },
      { q: 'Horizontal scaling increases capacity by:', options: ['Adding a larger CPU to one box', 'Adding more server instances behind a load balancer', 'Deleting logs', 'Renaming branches'], answer: 1, explain: 'Scale-out adds nodes to share traffic and boost fault tolerance.' },
    ],
  },
  {
    key: 'infosec',
    title: 'Information Security',
    tag: 'InfoSec',
    durationMin: 6,
    questions: [
      { q: 'What are the three pillars of the CIA triad?', options: ['Code, Input, Access', 'Confidentiality, Integrity, Availability', 'Cookies, Identity, Auth', 'Cloud, IAM, Audit'], answer: 1, explain: 'Security controls protect secrecy, accuracy, and uptime.' },
      { q: 'Safest way to store user passwords in a database?', options: ['Plaintext', 'Base64', 'Salted bcrypt / Argon2 hash', 'Unsalted MD5'], answer: 2, explain: 'Adaptive salted password hashes resist leaks and brute-force attacks.' },
      { q: 'Parameterized SQL queries prevent which OWASP vulnerability?', options: ['XSS', 'SQL Injection', 'Clickjacking', 'CORS'], answer: 1, explain: 'Prepared statements separate SQL structure from untrusted input values.' },
      { q: 'Least privilege means granting accounts:', options: ['Full root access', 'Only the minimum permissions needed for their task', 'Shared passwords', 'No logging'], answer: 1, explain: 'Restricting privileges minimizes blast radius if credentials leak.' },
    ],
  },

  /* ==================== ECE Core ==================== */
  {
    key: 'digital-elec',
    title: 'Digital Electronics',
    tag: 'Digital Logic',
    durationMin: 6,
    questions: [
      { q: 'Which gate outputs HIGH only when its two inputs differ?', options: ['AND', 'OR', 'XOR', 'XNOR'], answer: 2, explain: 'XOR gives 1 for (0,1) and (1,0), and 0 for matching inputs.' },
      { q: 'How many flip-flops are needed to build a Mod-16 binary counter?', options: ['2', '3', '4', '8'], answer: 2, explain: '2⁴ = 16 states require 4 flip-flops.' },
      { q: 'A 2’s complement representation of -1 in 4 bits is:', options: ['0001', '1001', '1110', '1111'], answer: 3, explain: 'Invert 0001 → 1110, then add 1 → 1111.' },
      { q: 'Which circuit selects one of many inputs to pass to a single output?', options: ['Decoder', 'Multiplexer (MUX)', 'Comparator', 'Register'], answer: 1, explain: 'A MUX acts as a digitally controlled selector switch.' },
    ],
  },
  {
    key: 'signals-systems',
    title: 'Signals & Systems',
    tag: 'Signals',
    durationMin: 6,
    questions: [
      { q: 'Nyquist theorem requires sampling frequency fₛ to be at least:', options: ['f_max', '2 × f_max', 'f_max / 2', '10 × f_max'], answer: 1, explain: 'Sampling at ≥ 2·f_max prevents spectral aliasing.' },
      { q: 'An LTI system is BIBO stable if its impulse response h(t) is:', options: ['Periodic', 'Absolutely integrable', 'Unbounded', 'Strictly causal'], answer: 1, explain: '∫|h(t)|dt < ∞ guarantees bounded outputs for bounded inputs.' },
      { q: 'Convolution in the time domain corresponds to what in frequency domain?', options: ['Addition', 'Multiplication', 'Differentiation', 'Shifting'], answer: 1, explain: 'Y(ω) = X(ω)·H(ω) simplifies LTI analysis.' },
      { q: 'The Region of Convergence (ROC) of a causal LTI system lies:', options: ['Inside the innermost pole', 'Outside the outermost pole', 'On the imaginary axis only', 'Nowhere'], answer: 1, explain: 'Causal right-sided signals converge to the right/outside of all poles.' },
    ],
  },
  {
    key: 'microprocessors',
    title: 'Microprocessors & COA',
    tag: 'Microprocessors',
    durationMin: 6,
    questions: [
      { q: 'Main advantage of a microcontroller over a microprocessor?', options: ['Needs external GPU', 'Integrates CPU, RAM, Flash & peripherals on one chip', 'No C compiler', 'Only 8-bit'], answer: 1, explain: 'MCUs target compact embedded products with built-in I/O and memory.' },
      { q: 'Which memory loses its data when power is removed?', options: ['Flash', 'ROM', 'SRAM / DRAM', 'EEPROM'], answer: 2, explain: 'SRAM and DRAM are volatile working memories.' },
      { q: 'Which mechanism allows peripherals to transfer data directly to RAM without stalling the CPU?', options: ['Polling', 'DMA (Direct Memory Access)', 'ALU shift', 'Pipeline flush'], answer: 1, explain: 'DMA offloads bulk block copies from the processor core.' },
      { q: 'Which cache locality principle explains reusing recently accessed variables?', options: ['Temporal locality', 'Random access', 'Parity bit', 'Paging'], answer: 0, explain: 'Temporal locality means recently used addresses are likely used again soon.' },
    ],
  },
  {
    key: 'analog',
    title: 'Analog Circuits',
    tag: 'Analog',
    durationMin: 6,
    questions: [
      { q: 'In an ideal inverting op-amp with R_in = 10kΩ and R_f = 50kΩ, voltage gain is:', options: ['+5', '-5', '-0.2', '+6'], answer: 1, explain: 'Inverting gain A_v = −R_f / R_in = −50/10 = −5.' },
      { q: 'An ideal op-amp has what input impedance?', options: ['Zero', '50 Ω', 'Infinite', '1 kΩ'], answer: 2, explain: 'Infinite input impedance means zero current enters the inverting/non-inverting pins.' },
      { q: 'Which circuit converts AC into pulsating DC using 4 diodes?', options: ['Half-wave rectifier', 'Bridge rectifier', 'Clamper', 'Voltage divider'], answer: 1, explain: 'A full-wave bridge conducts during both halves without needing a center-tap.' },
      { q: 'Negative feedback in amplifiers generally:', options: ['Increases distortion', 'Improves bandwidth & gain stability', 'Removes power supply', 'Creates oscillation'], answer: 1, explain: 'Negative feedback trades excess gain for linearity, stability, and bandwidth.' },
    ],
  },
  {
    key: 'comm-systems',
    title: 'Communication Systems',
    tag: 'Comm Systems',
    durationMin: 6,
    questions: [
      { q: 'According to Shannon-Hartley theorem, channel capacity increases with:', options: ['Lower SNR', 'Higher bandwidth and higher SNR', 'Zero power', 'Higher noise'], answer: 1, explain: 'C = B·log₂(1 + S/N).' },
      { q: 'Which modulation varies carrier frequency according to the message signal?', options: ['AM', 'FM', 'ASK', 'PCM'], answer: 1, explain: 'Frequency Modulation (FM) encodes amplitude variations as frequency shifts.' },
      { q: 'In standard AM with modulation index m = 1, carrier carries what % of total power?', options: ['25%', '50%', '66.7%', '100%'], answer: 2, explain: 'Total power P_t = P_c(1 + m²/2) = 1.5·P_c → carrier is 1/1.5 = 66.7%.' },
      { q: 'Which digital modulation is most resilient to noise at equal energy?', options: ['ASK', 'BPSK', 'OOK', 'Uncoded pulse'], answer: 1, explain: 'BPSK places symbols antipodally (180° apart) maximizing distance.' },
    ],
  },
  {
    key: 'vlsi',
    title: 'VLSI Design',
    tag: 'VLSI',
    durationMin: 6,
    questions: [
      { q: 'In a static CMOS inverter, what transistors make up the pull-up network?', options: ['NMOS', 'PMOS', 'BJT', 'Zener diodes'], answer: 1, explain: 'PMOS passes strong logic-1 from VDD; NMOS pulls down strongly to GND.' },
      { q: 'Setup time in a flip-flop is the minimum time data must be stable:', options: ['After clock edge', 'Before clock edge', 'During reset only', 'Between two powers'], answer: 1, explain: 'Violating setup time causes metastability or capturing the wrong bit.' },
      { q: 'Dynamic power in CMOS circuits is proportional to:', options: ['α·C·V²·f', 'V / R', 'I²·L', 'C / f'], answer: 0, explain: 'Switching power scales quadratically with supply voltage V and linearly with frequency f.' },
      { q: 'Which hardware description language is widely used for RTL synthesis?', options: ['HTML', 'Verilog / SystemVerilog', 'SQL', 'CSS'], answer: 1, explain: 'Verilog describes synchronous digital hardware for FPGA/ASIC synthesis.' },
    ],
  },
  {
    key: 'embedded-c',
    title: 'Embedded C & Protocols',
    tag: 'Embedded C',
    durationMin: 6,
    questions: [
      { q: 'Which serial bus uses only 2 wires (SDA and SCL) with addressing?', options: ['SPI', 'I2C', 'Parallel', 'RS-232'], answer: 1, explain: 'I2C supports multiple devices over shared SDA/SCL lines.' },
      { q: 'Why mark a memory-mapped hardware register pointer as `volatile` in C?', options: ['Make it faster', 'Stop compiler from caching/optimizing away real hardware reads', 'Encrypt its value', 'Allocate on heap'], answer: 1, explain: 'Hardware registers can change outside the current thread of execution.' },
      { q: 'What does PWM stand for in motor/LED control?', options: ['Power Wave Mode', 'Pulse Width Modulation', 'Phase Wire Matrix', 'Pin Write Memory'], answer: 1, explain: 'Varying duty cycle controls average voltage delivered to a load.' },
      { q: 'Which C expression sets bit 3 of `reg` without changing other bits?', options: ['reg = 3;', 'reg |= (1U << 3);', 'reg &= (1U << 3);', 'reg ^= 0;'], answer: 1, explain: 'OR-ing with a shifted mask sets only the target bit.' },
    ],
  },

  /* ==================== EEE Core ==================== */
  {
    key: 'circuit-theory',
    title: 'Circuit Theory',
    tag: 'Circuits',
    durationMin: 6,
    questions: [
      { q: 'Two 10Ω resistors connected in parallel give an equivalent resistance of:', options: ['20 Ω', '10 Ω', '5 Ω', '2.5 Ω'], answer: 2, explain: '(10 × 10) / (10 + 10) = 5 Ω.' },
      { q: 'KCL (Kirchhoff’s Current Law) is a statement of conservation of:', options: ['Energy', 'Charge', 'Momentum', 'Flux'], answer: 1, explain: 'Total current entering a node equals total current leaving it.' },
      { q: 'Maximum power transfer to a DC load occurs when R_L equals:', options: ['0', 'R_th (Thevenin resistance)', '2·R_th', 'Infinite'], answer: 1, explain: 'Matching R_L = R_th yields peak power transfer (50% efficiency).' },
      { q: 'In a balanced 3-phase Star connection, line voltage V_L equals:', options: ['V_ph', '√2 · V_ph', '√3 · V_ph', '3 · V_ph'], answer: 2, explain: 'For Star (Y), V_L = √3·V_ph and I_L = I_ph.' },
    ],
  },
  {
    key: 'elec-machines',
    title: 'Electrical Machines',
    tag: 'Machines',
    durationMin: 6,
    questions: [
      { q: 'Transformers work on the principle of:', options: ['Static electricity', 'Mutual electromagnetic induction', 'Thermoelectric effect', 'Electrolysis'], answer: 1, explain: 'Changing flux in the primary induces EMF in the secondary winding.' },
      { q: 'Maximum efficiency in a transformer occurs when:', options: ['Core loss = 0', 'Copper loss = Iron (core) loss', 'Load = 0', 'Slip = 1'], answer: 1, explain: 'Variable I²R copper loss equals fixed core loss at peak efficiency.' },
      { q: 'At standstill, the slip of a 3-phase induction motor is:', options: ['0', '0.5', '1', 'Infinity'], answer: 2, explain: 's = (N_s − N_r)/N_s = 1 when rotor speed N_r = 0.' },
      { q: 'Laminating transformer cores primarily reduces:', options: ['Copper loss', 'Eddy current loss', 'Winding weight', 'Turns ratio'], answer: 1, explain: 'Thin insulated laminations break up circulating eddy-current paths.' },
    ],
  },
  {
    key: 'power-systems',
    title: 'Power Systems',
    tag: 'Power Systems',
    durationMin: 6,
    questions: [
      { q: 'Why is bulk electrical power transmitted at very high voltage?', options: ['Increase current', 'Reduce I²R line losses', 'Avoid insulation', 'Lower frequency'], answer: 1, explain: 'At constant power, higher V lowers current I and slashes loss I²R.' },
      { q: 'The Ferranti effect causes receiving-end voltage on a long unloaded line to be:', options: ['Zero', 'Higher than sending-end voltage', 'Exactly half', 'Unchanged'], answer: 1, explain: 'Line shunt capacitance draws leading charging current causing voltage rise.' },
      { q: 'Which fault is most common in overhead transmission lines?', options: ['3-phase symmetrical', 'Single line-to-ground (LG)', 'Double line-to-line', 'Open neutral'], answer: 1, explain: 'Around 70–80% of line faults are single line-to-ground.' },
      { q: 'A Buchholz relay protects which power system asset?', options: ['Overhead busbar', 'Oil-immersed transformer', 'Capacitor bank', 'Solar panel'], answer: 1, explain: 'It detects gas/oil surges caused by internal transformer faults.' },
    ],
  },
  {
    key: 'control-systems',
    title: 'Control Systems',
    tag: 'Control',
    durationMin: 6,
    questions: [
      { q: 'The "I" (Integral) term in a PID controller primarily eliminates:', options: ['Clock jitter', 'Steady-state error', 'Power loss', 'Gain margin'], answer: 1, explain: 'Integrating accumulated error drives constant tracking error toward zero.' },
      { q: 'For a causal linear system to be stable, all closed-loop poles must lie in the:', options: ['Right half s-plane', 'Left half s-plane', 'Origin only', 'Imaginary axis only'], answer: 1, explain: 'Negative real parts cause transient terms e^(−σt) to decay.' },
      { q: 'Routh-Hurwitz criterion checks stability directly from the:', options: ['Nyquist plot', 'Characteristic polynomial', 'Bode slope', 'Input step height'], answer: 1, explain: 'Sign changes in the first column count unstable right-half-plane roots.' },
      { q: 'A damping ratio ζ = 1 corresponds to what response?', options: ['Undamped', 'Underdamped', 'Critically damped', 'Unstable'], answer: 2, explain: 'ζ = 1 gives the fastest return to steady state without overshoot.' },
    ],
  },
  {
    key: 'power-elec',
    title: 'Power Electronics',
    tag: 'Power Elec',
    durationMin: 6,
    questions: [
      { q: 'A Buck DC-DC converter outputs a voltage that is:', options: ['Higher than input', 'Lower than input', 'AC sinusoidal', 'Always negative'], answer: 1, explain: 'For an ideal buck converter, V_out = D · V_in where 0 < D < 1.' },
      { q: 'What device converts DC power into controlled AC power?', options: ['Rectifier', 'Inverter', 'Transformer', 'Diode clamp'], answer: 1, explain: 'Inverters switch DC buses using PWM to synthesize AC waveforms.' },
      { q: 'A Thyristor (SCR) stays latched ON after gate removal as long as anode current exceeds:', options: ['Gate current', 'Holding current', 'Leakage voltage', 'Breakover power'], answer: 1, explain: 'SCR turns off only when current falls below its holding current.' },
      { q: 'Freewheeling diodes across inductive loads prevent:', options: ['Cooling', 'High-voltage inductive kickback spikes', 'Short circuits in battery', 'Low efficiency'], answer: 1, explain: 'They give stored inductor energy (½LI²) a safe decay path.' },
    ],
  },
  {
    key: 'measurements',
    title: 'Measurements & Instrumentation',
    tag: 'Measurements',
    durationMin: 6,
    questions: [
      { q: 'A Wheatstone bridge is best used to measure:', options: ['High AC frequency', 'Medium unknown resistance accurately', 'Magnetic flux', 'Power factor'], answer: 1, explain: 'Null balance removes meter loading error for accurate resistance readings.' },
      { q: 'To extend the current range of an ammeter, connect a:', options: ['High series resistor', 'Low shunt resistor in parallel', 'Capacitor in series', 'Diode bridge'], answer: 1, explain: 'A low-value shunt bypasses excess current around the coil.' },
      { q: 'Which transducer converts mechanical strain into a change in resistance?', options: ['Thermocouple', 'Strain gauge', 'LVDT', 'Piezoelectric crystal'], answer: 1, explain: 'R = ρL/A changes slightly under tensile or compressive strain.' },
      { q: 'PMMC instruments accurately measure:', options: ['AC RMS directly', 'DC average value only', 'RF waves', 'Harmonic power'], answer: 1, explain: 'Permanent magnet moving coil deflection reverses with AC, averaging to zero.' },
    ],
  },

  /* ==================== ME Core ==================== */
  {
    key: 'thermo',
    title: 'Thermodynamics',
    tag: 'Thermo',
    durationMin: 6,
    questions: [
      { q: 'The maximum possible efficiency between heat reservoirs T_H and T_C is given by:', options: ['1 − T_H/T_C', '1 − T_C/T_H', 'T_C/T_H', '(T_H−T_C)/2'], answer: 1, explain: 'Carnot efficiency η = 1 − T_C / T_H (temperatures in Kelvin).' },
      { q: 'In an adiabatic process, there is zero:', options: ['Work transfer', 'Heat transfer (Q = 0)', 'Pressure change', 'Volume change'], answer: 1, explain: 'Adiabatic means thermally insulated so Q = 0.' },
      { q: 'The First Law of Thermodynamics expresses conservation of:', options: ['Entropy', 'Energy', 'Mass only', 'Pressure'], answer: 1, explain: 'δQ = dU + δW balances heat, internal energy, and work.' },
      { q: 'Which cycle models ideal petrol (SI) internal combustion engines?', options: ['Rankine', 'Otto', 'Brayton', 'Stirling'], answer: 1, explain: 'Otto cycle assumes constant-volume heat addition and rejection.' },
    ],
  },
  {
    key: 'som',
    title: 'Strength of Materials',
    tag: 'SOM',
    durationMin: 6,
    questions: [
      { q: 'Factor of safety (FoS) is defined as:', options: ['Working stress / Yield', 'Yield (or Ultimate) stress / Working stress', 'Strain × Stress', 'Load / Area'], answer: 1, explain: 'FoS keeps allowable working stress below material failure limits.' },
      { q: 'Within the elastic limit, Hooke’s law states stress is proportional to:', options: ['Mass', 'Strain', 'Torque', 'Deflection²'], answer: 1, explain: 'σ = E·ε where E is Young’s modulus.' },
      { q: 'For a cantilever beam carrying a point load W at free end (length L), max bending moment is:', options: ['WL/4', 'WL/2', 'WL', 'WL²/2'], answer: 2, explain: 'Maximum moment occurs at the fixed wall: M_max = W·L.' },
      { q: 'Poisson’s ratio for most metals lies roughly between:', options: ['0 and 0.05', '0.25 and 0.35', '0.6 and 0.9', '1.0 and 1.5'], answer: 1, explain: 'Typical engineering metals have ν ≈ 0.25–0.33.' },
    ],
  },
  {
    key: 'fluid-mech',
    title: 'Fluid Mechanics',
    tag: 'Fluid Mech',
    durationMin: 6,
    questions: [
      { q: 'Flow in a circular pipe is typically laminar when Reynolds number (Re) is below:', options: ['200', '2,000', '10,000', '100,000'], answer: 1, explain: 'Pipe flow stays laminar for Re < ~2000–2300 and turns turbulent above 4000.' },
      { q: 'Bernoulli’s equation assumes the fluid flow is:', options: ['Viscous & compressible', 'Inviscid, steady & incompressible along a streamline', 'Turbulent only', 'Supersonic'], answer: 1, explain: 'Ideal Bernoulli balances pressure, kinetic, and elevation heads.' },
      { q: 'Hydrostatic pressure at depth h in an open liquid of density ρ is:', options: ['ρg/h', 'ρgh', 'ρh²', 'g/ρh'], answer: 1, explain: 'Gauge pressure grows linearly with depth: P = ρgh.' },
      { q: 'The SI unit of dynamic viscosity (μ) is:', options: ['N/m', 'Pa·s (kg/m·s)', 'm²/s', 'J/kg'], answer: 1, explain: 'τ = μ(du/dy) gives units of N·s/m² = Pa·s.' },
    ],
  },
  {
    key: 'manufacturing',
    title: 'Manufacturing Processes',
    tag: 'Manufacturing',
    durationMin: 6,
    questions: [
      { q: 'Which casting defect occurs when molten metal fails to fill the entire mold cavity?', options: ['Blowhole', 'Misrun', 'Shrinkage', 'Flash'], answer: 1, explain: 'Misrun happens when fluidity is too low or pouring temperature drops too early.' },
      { q: 'In welding, TIG stands for:', options: ['Thermal Iron Gas', 'Tungsten Inert Gas', 'Tube Induced Glow', 'Titanium Industrial Grade'], answer: 1, explain: 'TIG uses a non-consumable tungsten electrode shielded by argon/helium.' },
      { q: 'Turning operations on a lathe primarily create:', options: ['Flat slots', 'Cylindrical surfaces', 'Stamped sheets', 'Sand cores'], answer: 1, explain: 'Rotating the workpiece against a single-point tool produces cylinders/tapers.' },
      { q: 'Which manufacturing process gives the highest dimensional accuracy for complex plastic parts?', options: ['Sand casting', 'Injection molding', 'Arc welding', 'Blacksmith forging'], answer: 1, explain: 'Precision steel dies produce repeatable tight-tolerance polymer parts.' },
    ],
  },
  {
    key: 'cad-cam',
    title: 'CAD / CAM & Graphics',
    tag: 'CAD / CAM',
    durationMin: 5,
    questions: [
      { q: 'Standard engineering drawing projection used widely in India (BIS) is:', options: ['First-angle projection', 'Zero-angle', 'Isometric only', 'Perspective'], answer: 0, explain: 'BIS follows ISO first-angle orthographic projection.' },
      { q: 'In CNC G-code programming, G00 commands:', options: ['Circular interpolation', 'Rapid positioning move', 'Linear cutting feed', 'Spindle stop'], answer: 1, explain: 'G00 moves the tool quickly between points without cutting.' },
      { q: 'GD&T flatness controls whether a surface stays within:', options: ['One cylinder', 'Two parallel planes', 'A single line', 'One point'], answer: 1, explain: 'Flatness sets the allowable separation between parallel bounding planes.' },
      { q: 'Parametric 3D CAD lets you modify designs quickly by changing:', options: ['Screen brightness', 'Driving dimensions & constraints', 'Mouse DPI', 'Paper size'], answer: 1, explain: 'Feature history rebuilds automatically when parameters update.' },
    ],
  },
  {
    key: 'machine-design',
    title: 'Machine Design',
    tag: 'Machine Design',
    durationMin: 6,
    questions: [
      { q: 'For brittle materials under static load, the preferred failure theory is:', options: ['Distortion energy', 'Maximum Principal Stress (Rankine)', 'Tresca', 'Soderberg'], answer: 1, explain: 'Brittle materials fracture when peak tensile principal stress hits ultimate strength.' },
      { q: 'Which line gives the most conservative design criterion for fatigue loading?', options: ['Gerber parabola', 'Soderberg line', 'Euler curve', 'Rankine'], answer: 1, explain: 'Soderberg uses yield strength on the mean-stress axis for conservative safety.' },
      { q: 'The pitch circle diameter of a spur gear with module m and z teeth is:', options: ['m / z', 'm × z', 'm + z', '2mz'], answer: 1, explain: 'd = m·z defines gear sizing and center distance.' },
      { q: 'Rolling-contact bearings are rated primarily using:', options: ['Color code', 'Dynamic load rating (L₁₀ life)', 'Shaft paint', 'Keyway width'], answer: 1, explain: 'L₁₀ gives the revolutions survived by 90% of identical bearings.' },
    ],
  },
  {
    key: 'heat-transfer',
    title: 'Heat Transfer',
    tag: 'Heat Transfer',
    durationMin: 6,
    questions: [
      { q: 'Heat transfer that needs NO material medium is:', options: ['Conduction', 'Convection', 'Radiation', 'Advection'], answer: 2, explain: 'Thermal radiation travels as electromagnetic waves even in vacuum.' },
      { q: 'Fourier’s law describes heat transfer by:', options: ['Conduction', 'Convection', 'Radiation', 'Boiling'], answer: 0, explain: 'q = −k·A·(dT/dx) relates heat flux to temperature gradient.' },
      { q: 'Which dimensionless number compares convection to conduction across a fluid boundary?', options: ['Mach', 'Nusselt (Nu)', 'Weber', 'Froude'], answer: 1, explain: 'Nu = hL/k quantifies convective enhancement over pure conduction.' },
      { q: 'Between parallel-flow and counter-flow heat exchangers, which is thermally more effective?', options: ['Parallel flow', 'Counter flow', 'Identical always', 'Insulated pipe'], answer: 1, explain: 'Counter flow maintains a larger log-mean temperature difference (LMTD).' },
    ],
  },

  /* ==================== CE Core ==================== */
  {
    key: 'structural',
    title: 'Structural Analysis',
    tag: 'Structures',
    durationMin: 6,
    questions: [
      { q: 'A simply supported beam with span L and uniform load w has max bending moment:', options: ['wL²/4', 'wL²/8', 'wL²/12', 'wL/2'], answer: 1, explain: 'Midspan moment of a UDL simply supported beam is wL²/8.' },
      { q: 'A structure whose unknowns exceed equilibrium equations is:', options: ['Statically determinate', 'Statically indeterminate', 'Unstable', 'A pin'], answer: 1, explain: 'Extra compatibility equations are needed when unknowns > equilibrium equations.' },
      { q: 'Which method distributes unbalanced moments iteratively at rigid frame joints?', options: ['Newton-Raphson', 'Moment Distribution (Hardy Cross)', 'Darcy method', 'Bernoulli'], answer: 1, explain: 'Hardy Cross distributes joint moments by relative stiffness factors.' },
      { q: 'In a truss, ideal members carry only:', options: ['Bending moment', 'Axial tension or compression', 'Torsion', 'Lateral shear'], answer: 1, explain: 'Pin-jointed loads applied at nodes produce purely axial member forces.' },
    ],
  },
  {
    key: 'geotech',
    title: 'Geotechnical Engineering',
    tag: 'Geotech',
    durationMin: 6,
    questions: [
      { q: 'Void ratio (e) of a soil is defined as volume of voids divided by:', options: ['Total volume', 'Volume of soil solids', 'Volume of water', 'Dry mass'], answer: 1, explain: 'e = V_v / V_s (whereas porosity n = V_v / V).' },
      { q: 'Darcy’s law governs laminar flow through soil as:', options: ['v = k·i', 'v = k/i', 'v = i²/k', 'v = ρgh'], answer: 0, explain: 'Discharge velocity equals permeability coefficient k times hydraulic gradient i.' },
      { q: 'Atterberg limits determine the:', options: ['Specific gravity', 'Consistency limits of fine-grained soils', 'Bearing capacity factor', 'Bulk density'], answer: 1, explain: 'Liquid, plastic, and shrinkage limits classify cohesive clays and silts.' },
      { q: 'Long-term volume reduction of saturated clay under sustained load is:', options: ['Elastic rebound', 'Consolidation', 'Erosion', 'Compaction'], answer: 1, explain: 'Consolidation happens as excess pore water slowly drains out.' },
    ],
  },
  {
    key: 'surveying',
    title: 'Surveying',
    tag: 'Surveying',
    durationMin: 5,
    questions: [
      { q: 'Lines on a map connecting points of equal elevation are:', options: ['Isobars', 'Contours', 'Meridians', 'Chords'], answer: 1, explain: 'Contour spacing reveals terrain slope steepness.' },
      { q: 'In compass surveying, local attraction mainly affects:', options: ['Chain length', 'Magnetic needle bearings', 'Plumb bob mass', 'Tripod legs'], answer: 1, explain: 'Ferrous objects nearby pull the magnetic needle off true magnetic north.' },
      { q: 'Back sight (BS) in levelling is the first reading taken on a:', options: ['Turning peak', 'Point of known elevation (Benchmark)', 'Tree', 'Zero line'], answer: 1, explain: 'HI = RL(BM) + BS sets the Height of Instrument.' },
      { q: 'Which modern instrument combines electronic distance measurement with angle tracking?', options: ['Dumpy level', 'Total Station', 'Optical square', 'Plane table'], answer: 1, explain: 'Total stations capture angles, slope distance, and 3D coordinates digitally.' },
    ],
  },
  {
    key: 'concrete',
    title: 'Concrete Technology',
    tag: 'Concrete',
    durationMin: 5,
    questions: [
      { q: 'Lower water-to-cement ratio (with proper compaction) generally results in:', options: ['Lower strength', 'Higher compressive strength & durability', 'Instant cracking', 'Zero setting'], answer: 1, explain: 'By Abrams’ law, excess water creates capillary pores that weaken concrete.' },
      { q: 'The slump test measures fresh concrete’s:', options: ['Ultimate tensile strength', 'Workability', 'Cement fineness', 'Color'], answer: 1, explain: 'Greater slump indicates higher fluidity/workability for placement.' },
      { q: 'For M20 concrete, the characteristic compressive strength at 28 days is:', options: ['10 MPa', '20 MPa', '25 MPa', '40 MPa'], answer: 1, explain: 'In IS 456, M20 specifies 20 N/mm² (MPa) characteristic cube strength.' },
      { q: 'Gypsum is added during cement manufacturing to:', options: ['Increase color', 'Retard flash setting', 'Reduce weight', 'Make it waterproof'], answer: 1, explain: 'Gypsum slows rapid C₃A hydration so concrete stays workable.' },
    ],
  },
  {
    key: 'environmental',
    title: 'Environmental Engineering',
    tag: 'Environmental',
    durationMin: 6,
    questions: [
      { q: 'BOD stands for:', options: ['Biochemical Oxygen Demand', 'Base Oxide Density', 'Biological Output Data', 'Basic Ozone Dose'], answer: 0, explain: 'BOD measures oxygen consumed by microbes decomposing organic waste.' },
      { q: 'Recommended residual chlorine in drinking water distribution is roughly:', options: ['0 mg/L', '0.2–0.5 mg/L', '10 mg/L', '50 mg/L'], answer: 1, explain: 'Trace free chlorine guards against re-contamination in pipelines.' },
      { q: 'Activated sludge process is a:', options: ['Physical screen', 'Secondary biological treatment', 'Chemical dye', 'Desalination membrane'], answer: 1, explain: 'Aerobic microorganisms break down dissolved organic load in aeration tanks.' },
      { q: 'Which gas is most associated with acid rain?', options: ['Oxygen', 'Sulfur dioxide (SO₂) & NOₓ', 'Helium', 'Neon'], answer: 1, explain: 'SO₂ and NOₓ react with atmospheric moisture to form dilute acids.' },
    ],
  },
  {
    key: 'transportation',
    title: 'Transportation Engineering',
    tag: 'Transport',
    durationMin: 5,
    questions: [
      { q: 'Superelevation (banking) on highway curves counteracts:', options: ['Rain runoff only', 'Centrifugal force', 'Tire tread', 'Sunlight'], answer: 1, explain: 'Tilting the pavement inward helps vehicles round curves safely.' },
      { q: 'CBR test is primarily used to design:', options: ['Steel trusses', 'Flexible pavement thickness', 'Bridge piers', 'Sewer pipes'], answer: 1, explain: 'California Bearing Ratio evaluates subgrade soil strength for roads.' },
      { q: 'Stopping Sight Distance (SSD) equals:', options: ['Braking distance only', 'Lag distance + Braking distance', 'Curve radius', 'Road width'], answer: 1, explain: 'Drivers need reaction (lag) distance plus physical braking distance.' },
      { q: 'Standard Indian Railways Broad Gauge track width is:', options: ['1.000 m', '1.435 m', '1.676 m', '2.000 m'], answer: 2, explain: 'Indian Broad Gauge measures 1,676 mm between inner rail faces.' },
    ],
  },

  /* ==================== AI / ML & Data ==================== */
  {
    key: 'linear-algebra',
    title: 'Linear Algebra',
    tag: 'Linear Algebra',
    durationMin: 6,
    questions: [
      { q: 'The number of linearly independent columns in a matrix is its:', options: ['Trace', 'Rank', 'Determinant', 'Norm'], answer: 1, explain: 'Rank equals both column rank and row rank.' },
      { q: 'For a vector v and matrix A, Av = λv defines λ as an:', options: ['Inverse', 'Eigenvalue', 'Bias term', 'Gradient'], answer: 1, explain: 'Eigenvectors only scale (by λ) under linear transformation A.' },
      { q: 'Two non-zero vectors are orthogonal when their dot product equals:', options: ['1', '-1', '0', '2'], answer: 2, explain: 'u·v = ||u|| ||v|| cos(90°) = 0.' },
      { q: 'Which dimensionality reduction method uses SVD on centered data?', options: ['k-NN', 'PCA', 'Naive Bayes', 'Decision Tree'], answer: 1, explain: 'Principal Component Analysis projects onto top variance eigenvectors.' },
    ],
  },
  {
    key: 'prob-stats',
    title: 'Probability & Statistics',
    tag: 'Prob & Stats',
    durationMin: 6,
    questions: [
      { q: 'Bayes’ theorem computes posterior probability P(A|B) from:', options: ['Prior P(A), likelihood P(B|A) & evidence P(B)', 'Mean only', 'Median & mode', 'Determinant'], answer: 0, explain: 'P(A|B) = P(B|A)·P(A) / P(B).' },
      { q: 'For independent events A and B, P(A ∩ B) equals:', options: ['P(A) + P(B)', 'P(A) × P(B)', 'P(A) − P(B)', '1'], answer: 1, explain: 'Independence means one outcome does not alter the other’s probability.' },
      { q: 'The Central Limit Theorem states sample means approach which distribution as n grows?', options: ['Uniform', 'Normal (Gaussian)', 'Exponential', 'Poisson'], answer: 1, explain: 'Regardless of parent shape (finite variance), sample mean approaches Normal.' },
      { q: 'A p-value below α = 0.05 usually leads you to:', options: ['Accept null unconditionally', 'Reject the null hypothesis', 'Delete data', 'Increase variance'], answer: 1, explain: 'Observed results would be rare under the null hypothesis.' },
    ],
  },
  {
    key: 'ml',
    title: 'Machine Learning',
    tag: 'ML',
    durationMin: 6,
    questions: [
      { q: 'Overfitting happens when a model:', options: ['Has too few parameters', 'Memorizes training noise & performs poorly on test data', 'Trains too fast', 'Uses regularization'], answer: 1, explain: 'Big gap between train score and validation score signals overfitting.' },
      { q: 'Best evaluation metric for heavily imbalanced fraud detection?', options: ['Raw accuracy', 'Precision, Recall & F1-score', 'File size', 'Epoch number'], answer: 1, explain: '99% accuracy is trivial when 99% of transactions are legitimate.' },
      { q: 'L1 (Lasso) regularization tends to produce:', options: ['Sparse weights (exact zeros)', 'Larger weights', 'More columns', 'Longer arrays'], answer: 0, explain: 'The absolute-value penalty pushes weak feature coefficients to 0.' },
      { q: 'Random Forest reduces variance primarily by:', options: ['Single deep tree', 'Bagging many trees trained on bootstrap samples', 'Skipping splits', 'Dropping labels'], answer: 1, explain: 'Averaging diverse decorrelated trees stabilizes predictions.' },
    ],
  },
  {
    key: 'dl',
    title: 'Deep Learning',
    tag: 'Deep Learning',
    durationMin: 6,
    questions: [
      { q: 'Which algorithm computes parameter gradients layer-by-layer using the chain rule?', options: ['K-Means', 'Backpropagation', 'PCA', 'Dijkstra'], answer: 1, explain: 'Backprop propagates loss error backward to update weights.' },
      { q: 'Why does ReLU help train deep networks better than sigmoid?', options: ['Bounded at 1', 'Avoids vanishing gradients for positive inputs', 'No matrix math', 'Zero memory'], answer: 1, explain: 'ReLU has constant gradient 1 for x > 0.' },
      { q: 'Dropout during training prevents overfitting by:', options: ['Deleting the test set', 'Randomly zeroing activations each step', 'Increasing learning rate to 10', 'Skipping normalization'], answer: 1, explain: 'Dropout stops neurons from co-adapting tightly.' },
      { q: 'What mechanism powers Transformer models to relate tokens across a sentence?', options: ['Self-attention', 'Bubble sort', 'Max pooling only', 'Static hashes'], answer: 0, explain: 'Query-Key-Value attention scores relationships across arbitrary distances.' },
    ],
  },
  {
    key: 'nlp',
    title: 'NLP & Modern LLMs',
    tag: 'NLP',
    durationMin: 6,
    questions: [
      { q: 'Which technique grounds LLM answers in retrieved trusted documents?', options: ['Higher temperature', 'RAG (Retrieval-Augmented Generation)', 'Removing prompts', 'Larger fonts'], answer: 1, explain: 'RAG injects relevant source chunks into context to cut hallucinations.' },
      { q: 'Tokenization in modern LLMs typically uses:', options: ['Full paragraphs as 1 token', 'Subword units (e.g. BPE)', 'RGB pixels', 'Assembly opcodes'], answer: 1, explain: 'Subword tokenization balances vocabulary size with rare word handling.' },
      { q: 'Cosine similarity between two identical non-zero embeddings is:', options: ['0', '0.5', '1', '-1'], answer: 2, explain: 'Angle θ = 0° gives cos(0°) = 1.' },
      { q: 'Why keep a small golden evaluation set when iterating on AI features?', options: ['Decorate UI', 'Objectively catch accuracy regressions', 'Bypass databases', 'Slow CI'], answer: 1, explain: 'Automated evals verify whether prompt or model edits truly improve quality.' },
    ],
  },
  {
    key: 'python-data',
    title: 'Python & Data Engineering',
    tag: 'Python & Data',
    durationMin: 6,
    questions: [
      { q: 'Why is dictionary lookup in Python O(1) on average?', options: ['Binary search', 'Hash table', 'Linked list', 'Stack'], answer: 1, explain: 'Python dicts map keys via open-addressing hash tables.' },
      { q: 'Why prefer vectorized NumPy operations over plain Python loops?', options: ['Uses less RAM only', 'Runs tight C loops on contiguous arrays', 'Skips math', 'Random order'], answer: 1, explain: 'Vectorization avoids per-element Python bytecode overhead.' },
      { q: 'In Pandas, which method fills missing NaN values?', options: ['dropna()', 'fillna()', 'groupby()', 'merge()'], answer: 1, explain: 'fillna() replaces missing cells with a constant or strategy.' },
      { q: 'Which columnar file format is widely favored for analytics lakes?', options: ['TXT', 'Parquet', 'BMP', 'INI'], answer: 1, explain: 'Parquet compresses columns tightly and supports predicate pushdown.' },
    ],
  },

  /* ==================== Management ==================== */
  {
    key: 'project-mgmt',
    title: 'Project Management & Agile',
    tag: 'Project Mgmt',
    durationMin: 5,
    questions: [
      { q: 'In Critical Path Method (CPM), tasks on the critical path have what float/slack?', options: ['Zero', '10 days', 'Negative always', 'Infinite'], answer: 0, explain: 'Any delay on a critical-path activity delays the entire project.' },
      { q: 'What does a Work Breakdown Structure (WBS) do?', options: ['Calculates taxes', 'Decomposes project scope into manageable deliverables', 'Replaces Git', 'Formats CSS'], answer: 1, explain: 'WBS organizes tasks hierarchically for scheduling and estimation.' },
      { q: 'Break-even point occurs when total revenue equals:', options: ['Profit', 'Total fixed + variable costs', 'Zero', 'Marketing budget'], answer: 1, explain: 'At break-even, net profit is exactly zero.' },
      { q: 'A short meeting where teams review what went well and what to improve after a sprint is a:', options: ['Kickoff', 'Retrospective', 'Code freeze', 'Tender'], answer: 1, explain: 'Retrospectives drive continuous process improvement.' },
    ],
  },
];

/**
 * Built quiz catalog for all 49 engineering subjects, linked 1:1 with
 * SUBJECT_RESOURCE_PACKS so every subject in every year has a dedicated test.
 */
export const SUBJECT_TEST_BANK: QuizDefinition[] = RAW_SUBJECT_QUIZZES.map((entry) => {
  const pack = SUBJECT_RESOURCE_PACKS.find((p) => p.key === entry.key);
  return {
    id: `sub-${entry.key}`,
    title: entry.title,
    track: 'Subject-wise' as const,
    durationMin: entry.durationMin,
    tag: entry.tag,
    subjectKey: entry.key,
    subjectName: pack?.displayName || entry.title,
    years: SUBJECT_YEAR_MAP[entry.key] || ['2'],
    branches: pack?.branches || ['All'],
    questions: entry.questions,
  };
});

/** Return all subject packs that belong to the given year (optionally filtered by branch). */
export function getSubjectsForYear(
  year: YearKey,
  branch: BranchKey | 'all' = 'all'
): SubjectResourcePack[] {
  return SUBJECT_RESOURCE_PACKS.filter((pack) => {
    const years = SUBJECT_YEAR_MAP[pack.key] || [];
    if (!years.includes(year)) return false;
    if (branch === 'all') return true;
    return pack.branches.includes('All') || pack.branches.includes(branch);
  });
}

/** Return the curriculum years a quiz applies to. */
export function getQuizYears(quiz: QuizDefinition): YearKey[] {
  if (quiz.years && quiz.years.length > 0) return quiz.years;
  return ['3', '4', 'grad'];
}

/**
 * Filter Subject-wise tests strictly to the subjects in the requested year.
 * Optionally filter further by branch or a specific subject key.
 */
export function filterTestsByYearAndSubject(
  catalog: QuizDefinition[],
  year: YearKey,
  opts: {
    branch?: BranchKey | 'all';
    subjectKey?: string;
    trackedSubjectKeys?: string[];
  } = {}
): QuizDefinition[] {
  const { branch = 'all', subjectKey = 'all', trackedSubjectKeys = [] } = opts;
  const trackedSet = new Set(trackedSubjectKeys);

  return catalog
    .filter((q) => {
      if (q.track !== 'Subject-wise') return false;
      const years = getQuizYears(q);
      if (!years.includes(year)) return false;
      if (subjectKey !== 'all' && q.subjectKey !== subjectKey) return false;
      if (branch !== 'all' && q.branches) {
        const matchesBranch =
          q.branches.includes('All') ||
          q.branches.includes(branch) ||
          (q.subjectKey ? trackedSet.has(q.subjectKey) : false);
        if (!matchesBranch) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const aTracked = a.subjectKey && trackedSet.has(a.subjectKey) ? 0 : 1;
      const bTracked = b.subjectKey && trackedSet.has(b.subjectKey) ? 0 : 1;
      if (aTracked !== bTracked) return aTracked - bTracked;
      return (a.subjectName || a.title).localeCompare(b.subjectName || b.title);
    });
}

/** Match a user-entered subject title to its SUBJECT_RESOURCE_PACKS key (if any). */
export function findSubjectKeyForName(
  subjectName: string,
  branch: BranchKey
): string | undefined {
  const clean = subjectName.trim().toLowerCase();
  if (!clean) return undefined;

  const exact = SUBJECT_RESOURCE_PACKS.find(
    (p) =>
      p.displayName.toLowerCase() === clean ||
      p.aliases.some((a) => a === clean)
  );
  if (exact) return exact.key;

  const tokens = clean.split(/[^a-z0-9+]+/).filter((t) => t.length >= 2);
  let best: SubjectResourcePack | null = null;
  let bestScore = 0;

  for (const p of SUBJECT_RESOURCE_PACKS) {
    let score = 0;
    for (const alias of p.aliases) {
      if (alias.length >= 3 && clean.includes(alias)) score += 10 + alias.length;
      else if (alias.length === 2 && tokens.includes(alias)) score += 8;
      else if (tokens.some((t) => t.length >= 4 && (alias.includes(t) || t.includes(alias)))) score += 3;
    }
    if (p.branches.includes(branch)) score += 2;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best && bestScore >= 6 ? best.key : undefined;
}
