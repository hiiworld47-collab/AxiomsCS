import type { Subject } from '../types/curriculum';

export const SUBJECTS_PART_2: Subject[] = [
  {
    id: 'theory-of-computation',
    order: '06',
    title: 'Theory of Computation',
    shortTitle: 'Theory of Computation',
    track: 'code',
    tagline: 'Finite automata, regular expressions, CFGs, pushdown automata, Turing machines & P vs NP.',
    overview:
      'What problems can a computer solve at all—and which ones are fundamentally too slow or impossible? Theory of Computation maps the mathematical limits of computing machines.',
    accentHex: '#7C3AED',
    diagramId: 'toc-hierarchy',
    topics: [
      {
        id: 'dfa-nfa-regex',
        title: 'Finite Automata (DFA / NFA) & Regular Expressions',
        level: 'Basic',
        readTime: '7 min',
        summary:
          'Finite Automata are tiny memory-limited machines that decide whether a string matches a pattern—like validating emails or scanning keywords in code.',
        analogy:
          'A vending machine is a Finite Automaton: its “state” is how much money you’ve inserted so far ($0, $0.50, $1.00). Dropping a coin triggers a predictable transition to the next state.',
        sections: [
          {
            heading: 'DFA vs NFA',
            bullets: [
              'DFA (Deterministic): From any state and input symbol, there is EXACTLY ONE next state.',
              'NFA (Non-Deterministic): May have multiple choices or free ε-transitions without reading input.',
              'Surprising theorem: DFAs and NFAs recognize the EXACT same set of Regular Languages (converted via Subset Construction).',
              'Regular Expressions and Finite Automata are equivalent (Kleene’s Theorem).',
            ],
          },
          {
            heading: 'What Regular Languages Cannot Do',
            body: 'Because finite automata have fixed, finite memory, they cannot count arbitrarily high. For example, matching {aⁿbⁿ : n ≥ 0} or checking deeply nested HTML tags is impossible with pure regex—proven with the Pumping Lemma.',
          },
        ],
        keyPoints: [
          'DFA simulation runs in O(n) time and O(1) memory.',
          'The Pumping Lemma proves a language is NOT regular by contradiction.',
          'State minimization merges indistinguishable states to make hardware/scanners compact.',
        ],
        quiz: {
          id: 'toc-q1',
          question: 'Which language CANNOT be recognized by any Deterministic Finite Automaton (DFA)?',
          options: [
            'Strings ending with "01"',
            'Strings with an even number of 1s',
            'Equal number of 0s followed by 1s (0ⁿ1ⁿ for any n)',
            'Binary multiples of 3',
          ],
          correctIndex: 2,
          explanation: 'A DFA has only finite memory states, so it cannot count an arbitrarily large n of 0s to match n 1s.',
        },
      },
      {
        id: 'cfg-pda-chomsky',
        title: 'Context-Free Grammars, PDAs & Chomsky Hierarchy',
        level: 'Intermediate',
        readTime: '7 min',
        summary:
          'Adding a single unbounded stack turns a Finite Automaton into a Pushdown Automaton (PDA), enabling nested syntax like programming languages and arithmetic.',
        analogy:
          'Think of a recipe book where a step called “Make Sauce” expands into smaller ingredients. Context-Free Grammars describe language structure using reusable expansion rules.',
        sections: [
          {
            heading: 'The Chomsky Hierarchy',
            table: {
              caption: 'Four Levels of Formal Languages',
              headers: ['Type', 'Language Class', 'Machine Model', 'Example'],
              rows: [
                ['Type 3', 'Regular', 'Finite Automaton (DFA/NFA)', 'Identifiers, email regex'],
                ['Type 2', 'Context-Free', 'Pushdown Automaton (Stack)', 'Balanced parens, JSON, code syntax'],
                ['Type 1', 'Context-Sensitive', 'Linear Bounded Automaton', 'aⁿbⁿcⁿ'],
                ['Type 0', 'Recursively Enumerable', 'Turing Machine', 'All computable programs'],
              ],
            },
          },
        ],
        keyPoints: [
          'Ambiguous grammars yield two different parse trees for the same input—bad for compilers (e.g., operator precedence).',
          'Chomsky Normal Form (A → BC or A → a) lets the CYK algorithm parse any CFG in O(n³).',
          'Unlike DFAs/NFAs, deterministic PDAs are strictly weaker than non-deterministic PDAs.',
        ],
        quiz: {
          id: 'toc-q2',
          question: 'What single extra capability upgrades a Finite Automaton into a Pushdown Automaton (PDA)?',
          options: ['Random access disk', 'A LIFO stack of unlimited height', 'Multiple CPU cores', 'A hash table'],
          correctIndex: 1,
          explanation: 'A stack lets a PDA remember arbitrarily deep nesting such as matching parentheses and nested blocks.',
        },
      },
      {
        id: 'turing-decidability-pnp',
        title: 'Turing Machines, Undecidability & P vs NP',
        level: 'Advanced',
        readTime: '8 min',
        summary:
          'A Turing Machine—just a tape, a read/write head, and finite rules—can compute anything any modern supercomputer can compute. Yet even it cannot solve every problem.',
        analogy:
          'A jigsaw puzzle is like an NP problem: finding the solution might take hours, yet checking whether a completed puzzle is right takes seconds.',
        sections: [
          {
            heading: 'The Halting Problem (Undecidable)',
            body: 'Alan Turing proved in 1936 that no general program can inspect every arbitrary program + input and always accurately predict whether it will eventually stop or loop forever.',
          },
          {
            heading: 'P, NP, and NP-Complete',
            bullets: [
              'P: Solvable quickly in polynomial time (e.g. sorting, shortest path).',
              'NP: A proposed solution can be VERIFIED quickly in polynomial time (e.g. Sudoku, SAT, Traveling Salesman decision version).',
              'NP-Complete: The hardest problems inside NP; finding a polynomial algorithm for even one (like 3-SAT) would instantly solve ALL of NP in polynomial time (P = NP).',
            ],
          },
        ],
        keyPoints: [
          'Decidable = halts with Yes/No on every input. Undecidable = no algorithm always answers correctly.',
          'Church-Turing Thesis: any intuitive algorithm can be simulated by a Turing Machine.',
          'When facing an NP-hard problem in production, engineers use approximation algorithms, heuristics, or bounded inputs.',
        ],
        quiz: {
          id: 'toc-q3',
          question: 'What defines an NP problem?',
          options: [
            'It can never be solved by a computer',
            'A candidate solution can be verified in polynomial time',
            'It must run in O(n) time',
            'It requires quantum hardware',
          ],
          correctIndex: 1,
          explanation: 'NP stands for Nondeterministic Polynomial time—meaning solutions are verifiable efficiently by a deterministic computer.',
        },
      },
    ],
  },
  {
    id: 'compiler-design',
    order: '07',
    title: 'Compiler Design',
    shortTitle: 'Compiler Design',
    track: 'code',
    tagline: 'Lexers, parsers, ASTs, semantic checks, intermediate code, optimization & codegen.',
    overview:
      'Every time you write clean human-readable code in C++, Rust, Java, or TypeScript, a compiler translates your thoughts into blistering machine instructions without losing meaning.',
    accentHex: '#0F766E',
    diagramId: 'compiler-phases',
    topics: [
      {
        id: 'lexical-syntax-analysis',
        title: 'Lexical Analysis (Tokens) & Parsing (AST)',
        level: 'Basic',
        readTime: '7 min',
        summary:
          'First the lexer groups raw characters into meaningful words (tokens); then the parser arranges those tokens into a structured Abstract Syntax Tree (AST).',
        analogy:
          'Reading a sentence happens in two steps: your eyes group letters into words (“let”, “x”, “=”, “5”), and your brain understands grammar (this is an assignment statement).',
        sections: [
          {
            heading: 'The 6 Phases of a Compiler',
            bullets: [
              '1. Lexical Analysis (Scanner): Source text → Tokens (identifiers, keywords, literals).',
              '2. Syntax Analysis (Parser): Tokens → Abstract Syntax Tree (AST).',
              '3. Semantic Analysis: Checks types, undeclared variables, and scope rules using a Symbol Table.',
              '4. Intermediate Code Gen: Emits clean platform-neutral IR (e.g. Three-Address Code, LLVM IR).',
              '5. Optimization: Removes dead code, folds constants, unrolls loops.',
              '6. Target Code Gen: Assigns registers and outputs assembly / machine code.',
            ],
          },
        ],
        codeExamples: [
          {
            language: 'javascript',
            label: 'JavaScript (Mini Tokenizer)',
            explanation: 'A crisp regex-driven lexer turning source text into structured tokens.',
            code: `function tokenize(input) {
  const tokens = [];
  const regex = /\\s*([0-9]+|[a-zA-Z_][a-zA-Z0-9_]*|[+\\-*/=()])/g;
  let match;
  while ((match = regex.exec(input)) !== null) {
    const lexeme = match[1];
    const type = /^[0-9]+$/.test(lexeme)
      ? "NUMBER"
      : /^[+\\-*/=()]$/.test(lexeme)
      ? "OP"
      : "IDENT";
    tokens.push({ type, value: lexeme });
  }
  return tokens;
}

console.log(tokenize("total = price + 42"));`,
          },
        ],
        keyPoints: [
          'Lexers run on Regular Expressions / DFAs; Parsers run on Context-Free Grammars (LL/LR).',
          'Top-Down parsers (LL, Recursive Descent) build the tree from root to leaves; Bottom-Up parsers (LR/LALR) reduce leaves to root.',
          'The Symbol Table maps every identifier to its type, scope, and memory offset.',
        ],
        quiz: {
          id: 'cd-q1',
          question: 'Which compiler phase catches a type mismatch like assigning a string to an integer variable?',
          options: ['Lexical Analysis', 'Syntax Analysis', 'Semantic Analysis', 'Register Allocation'],
          correctIndex: 2,
          explanation: 'Semantic Analysis checks meaning—such as variable declarations, scope, and type compatibility.',
        },
      },
      {
        id: 'ir-optimization-codegen',
        title: 'Intermediate Representation, Optimization & Code Generation',
        level: 'Advanced',
        readTime: '8 min',
        summary:
          'Modern toolchains like LLVM decouple language frontends from CPU backends using a clean Intermediate Representation, letting one optimizer make C++, Swift, and Rust fast.',
        analogy:
          'Instead of hiring 100 translators for every pair of 10 languages, everyone translates into one shared neutral language (IR) in the middle.',
        sections: [
          {
            heading: 'Classic Machine-Independent Optimizations',
            bullets: [
              'Constant Folding: Compute `3 * 24 * 60` at compile time → `4320`.',
              'Dead Code Elimination: Remove branches and unused variables whose results never matter.',
              'Loop Invariant Code Motion: Hoist calculations that never change inside a loop out before the loop begins.',
              'Common Subexpression Elimination: Compute `a + b` once and reuse the register.',
              'SSA Form (Static Single Assignment): Every variable is assigned exactly once, making data-flow analysis crystal clear.',
            ],
          },
        ],
        keyPoints: [
          'JIT (Just-In-Time) compilers in V8 (JavaScript) and the JVM optimize hot functions dynamically at runtime.',
          'Register Allocation maps unlimited virtual variables to limited physical CPU registers using Graph Coloring.',
          'Three-Address Code (t1 = b * c; t2 = a + t1) simplifies instruction selection and optimization.',
        ],
        quiz: {
          id: 'cd-q2',
          question: 'Replacing `int seconds = 60 * 60 * 24;` with `int seconds = 86400;` during compilation is known as:',
          options: ['Loop Unrolling', 'Constant Folding', 'Lexical Scanning', 'Dynamic Dispatch'],
          correctIndex: 1,
          explanation: 'Constant folding evaluates expressions made entirely of known constants at compile time.',
        },
      },
    ],
  },
  {
    id: 'software-engineering',
    order: '08',
    title: 'Software Engineering',
    shortTitle: 'Software Engineering',
    track: 'engineering',
    tagline: 'SDLC, Agile, SOLID principles, design patterns, testing pyramids, Git & system architecture.',
    overview:
      'Writing code that works once is easy; writing code a team can safely change three years later is engineering. Learn architectural discipline, maintainability, testing strategies, and clean collaboration.',
    accentHex: '#0369A1',
    diagramId: 'sdlc-cycle',
    topics: [
      {
        id: 'sdlc-agile-solid',
        title: 'SDLC Models, Agile & SOLID Design Principles',
        level: 'Basic',
        readTime: '7 min',
        summary:
          'Agile replaces rigid year-long plans with short feedback loops, while SOLID principles keep classes and modules easy to extend without breaking neighbors.',
        analogy:
          'Building software with Waterfall is like building a bridge before letting anyone walk on it. Agile builds a sturdy footbridge in week two, listens to real commuters, and strengthens it iteratively.',
        sections: [
          {
            heading: 'The 5 SOLID Principles Made Simple',
            bullets: [
              'S — Single Responsibility: A module should have one clear reason to change.',
              'O — Open/Closed: Open for extension, closed for modifying battle-tested core code.',
              'L — Liskov Substitution: Subtypes must work seamlessly wherever their parent type is expected.',
              'I — Interface Segregation: Prefer small, focused interfaces over giant catch-all ones.',
              'D — Dependency Inversion: High-level logic should depend on abstractions, not concrete database/API drivers.',
            ],
          },
        ],
        keyPoints: [
          'Aim for high cohesion (related code together) and low coupling (minimal tangled dependencies).',
          'Code reviews spread knowledge, catch subtle logic errors, and protect consistency.',
          'Scrum runs in fixed sprints (1–4 weeks) with planning, daily standups, review, and retrospective.',
        ],
        quiz: {
          id: 'se-q1',
          question: 'Which SOLID principle states that a class should have only one clear reason to change?',
          options: ['Open/Closed', 'Single Responsibility', 'Interface Segregation', 'Dependency Inversion'],
          correctIndex: 1,
          explanation: 'Single Responsibility Principle (SRP) keeps modules focused, readable, and easy to test.',
        },
      },
      {
        id: 'patterns-testing-ci',
        title: 'Design Patterns, Testing Pyramid & CI/CD',
        level: 'Intermediate',
        readTime: '8 min',
        summary:
          'Design patterns are proven blueprints for recurring structural problems, and automated testing lets teams ship updates daily with confidence.',
        analogy:
          'Automated tests act like safety nets under trapeze artists—when you refactor a messy module, green tests immediately confirm you didn’t break existing user flows.',
        sections: [
          {
            heading: 'Essential Design Patterns',
            table: {
              caption: 'High-Impact Patterns You’ll See Everywhere',
              headers: ['Pattern', 'Category', 'Problem It Solves'],
              rows: [
                ['Factory', 'Creational', 'Create objects without hardcoding concrete classes'],
                ['Singleton', 'Creational', 'Ensure exactly one shared instance (e.g. config pool)'],
                ['Adapter', 'Structural', 'Translate one incompatible interface into another'],
                ['Observer', 'Behavioral', 'Notify multiple subscribers automatically on state change'],
                ['Strategy', 'Behavioral', 'Swap interchangeable algorithms cleanly at runtime'],
              ],
            },
          },
          {
            heading: 'The Testing Pyramid',
            bullets: [
              'Base (Many, Fast): Unit tests verify individual pure functions in milliseconds.',
              'Middle (Moderate): Integration tests verify APIs, databases, and services cooperate properly.',
              'Top (Few, High-Value): End-to-End (E2E) tests drive the real UI like an actual user.',
            ],
          },
        ],
        keyPoints: [
          'CI (Continuous Integration) automatically builds, lints, and tests every pull request.',
          'CD (Continuous Delivery/Deployment) rolls verified builds safely into staging and production.',
          'Blue-Green and Canary deployments minimize downtime and blast radius.',
        ],
        quiz: {
          id: 'se-q2',
          question: 'Which layer of the Testing Pyramid should contain the largest number of fast automated tests?',
          options: ['Manual QA', 'End-to-End (E2E) Tests', 'Unit Tests', 'Chaos Engineering'],
          correctIndex: 2,
          explanation: 'Unit tests are cheap, fast, and pinpoint exact bugs immediately—forming the broad base of the pyramid.',
        },
      },
    ],
  },
  {
    id: 'fullstack-web-dev',
    order: '09',
    title: 'Full-Stack Web Development',
    shortTitle: 'Full-Stack Web',
    track: 'engineering',
    tagline: 'Semantic HTML, modern CSS, React state, REST/GraphQL APIs, auth & performance.',
    overview:
      'Build fast, accessible, responsive products end to end—from reactive browser interfaces and clean API contracts to secure databases, caching, and Web Vitals optimization.',
    accentHex: '#2563EB',
    diagramId: 'web-request',
    topics: [
      {
        id: 'html-css-js-dom',
        title: 'How the Web Works, Modern React & Browser Rendering',
        level: 'Basic',
        readTime: '7 min',
        summary:
          'Browsers parse HTML into the DOM, CSS into the CSSOM, combine them into a Render Tree, lay out geometry, and paint pixels at 60+ FPS.',
        analogy:
          'React works like an architect revising blueprints on a tracing pad: instead of tearing down and rebuilding the entire house when one window moves, it compares the old and new plan and swaps only that window.',
        sections: [
          {
            heading: 'Core Frontend Pillars',
            bullets: [
              'Semantic HTML (<main>, <nav>, <article>, <button>) improves accessibility and SEO effortlessly.',
              'Flexbox aligns items in 1 dimension (row OR column); CSS Grid orchestrates 2-dimensional layouts.',
              'Component State & Props: Data flows one way down the tree, making UI updates predictable and easy to debug.',
              'Animate only transform and opacity for silky GPU-accelerated compositor performance.',
            ],
          },
        ],
        codeExamples: [
          {
            language: 'javascript',
            label: 'JavaScript (Async Fetch)',
            explanation: 'Clean async/await pattern with proper HTTP status checking and AbortController support.',
            code: `async function loadUser(userId, signal) {
  const res = await fetch(\`/api/users/\${encodeURIComponent(userId)}\`, { signal });
  if (!res.ok) {
    throw new Error(\`Request failed with status \${res.status}\`);
  }
  return await res.json();
}`,
          },
        ],
        keyPoints: [
          'Never skip semantic elements—use <button> for actions and <a> for navigation.',
          'Core Web Vitals measure real user joy: LCP (load speed), INP (responsiveness), CLS (visual stability).',
          'Debounce high-frequency inputs (like search bars) so you don’t flood backend APIs.',
        ],
        quiz: {
          id: 'web-q1',
          question: 'Which two CSS properties can browsers animate on the GPU compositor without triggering expensive layout recalculations?',
          options: ['width and height', 'top and left', 'transform and opacity', 'margin and padding'],
          correctIndex: 2,
          explanation: 'transform and opacity bypass layout and paint stages on modern browsers for smooth 60fps animations.',
        },
      },
      {
        id: 'rest-auth-cors',
        title: 'REST APIs, Cookies vs JWT, CORS & Performance',
        level: 'Intermediate',
        readTime: '8 min',
        summary:
          'Clean backend APIs model resources predictably with HTTP verbs, validate every input on the server, and protect sessions safely.',
        analogy:
          'A session cookie is like a locked wristband checked by the concert venue; a JWT is like a signed digital ticket stamped by the organizer so any gate can verify it without calling headquarters.',
        sections: [
          {
            heading: 'HTTP Methods & Idempotency',
            table: {
              caption: 'REST API Conventions',
              headers: ['Method', 'Purpose', 'Idempotent?'],
              rows: [
                ['GET', 'Read resource(s)', 'Yes'],
                ['POST', 'Create new resource', 'No'],
                ['PUT', 'Replace full resource', 'Yes'],
                ['PATCH', 'Partially update resource', 'Usually'],
                ['DELETE', 'Remove resource', 'Yes'],
              ],
            },
          },
          {
            heading: 'Authentication Best Practices',
            bullets: [
              'Always hash passwords with Argon2 or bcrypt—never store plaintext or plain SHA-256.',
              'Store sensitive session tokens in HttpOnly, Secure, SameSite cookies to mitigate XSS theft.',
              'CORS is a browser safety gate controlled by server headers (Access-Control-Allow-Origin).',
            ],
          },
        ],
        keyPoints: [
          'Always validate and sanitize untrusted input on the server—client validation is purely UX.',
          'Use pagination (cursor-based for huge datasets) instead of returning 100,000 rows in one response.',
          'HTTP caching (Cache-Control, ETag) eliminates redundant network round trips.',
        ],
        quiz: {
          id: 'web-q2',
          question: 'Which HTTP method is designed to be idempotent—meaning repeating the identical request leaves the server in the same state?',
          options: ['POST', 'PUT', 'CONNECT', 'None of them'],
          correctIndex: 1,
          explanation: 'PUT replaces a resource at a known URI, so executing it twice yields the exact same final state.',
        },
      },
    ],
  },
];
