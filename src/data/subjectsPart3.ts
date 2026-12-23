import type { Subject } from '../types/curriculum';

export const SUBJECTS_PART_3: Subject[] = [
  {
    id: 'cloud-computing',
    order: '10',
    title: 'Cloud Computing',
    shortTitle: 'Cloud Computing',
    track: 'engineering',
    tagline: 'IaaS/PaaS/SaaS, containers, Docker, Kubernetes, autoscaling, serverless & reliability.',
    overview:
      'Instead of buying physical racks that sit idle 80% of the time, cloud platforms rent global compute, storage, and networking on demand—scaling smoothly from 10 users to 10 million.',
    accentHex: '#0284C7',
    diagramId: 'cloud-layers',
    topics: [
      {
        id: 'cloud-service-models',
        title: 'Cloud Fundamentals: IaaS, PaaS, SaaS & Regions',
        level: 'Basic',
        readTime: '6 min',
        summary:
          'Cloud service models decide how much infrastructure you manage yourself versus how much the provider handles automatically.',
        analogy:
          'Think of pizza: On-Premise is making dough from scratch at home; IaaS is buying store dough and baking it in your oven; PaaS is getting a hot pizza delivered to your table; SaaS is dining out at the restaurant.',
        sections: [
          {
            heading: 'Service Model Comparison',
            table: {
              caption: 'Who Manages What?',
              headers: ['Model', 'You Manage', 'Provider Manages', 'Examples'],
              rows: [
                ['IaaS', 'OS, Runtime, App, Data', 'Servers, Storage, Network', 'AWS EC2, Compute Engine'],
                ['PaaS', 'Your App & Data', 'OS, Scaling, Runtime, Patches', 'Cloud Run, App Engine, Render'],
                ['SaaS', 'Settings & User Data', 'Everything underneath', 'Workspace, Slack, GitHub'],
              ],
            },
          },
          {
            heading: 'Horizontal vs Vertical Scaling',
            bullets: [
              'Vertical Scaling (Scale Up): Bigger CPU/RAM on one server—hits physical ceilings fast.',
              'Horizontal Scaling (Scale Out): Add more identical servers behind a Load Balancer—virtually limitless & fault-tolerant.',
              'Regions & Availability Zones: Independent data centers separated by miles guard against single-building outages.',
            ],
          },
        ],
        keyPoints: [
          'Elasticity means automatically scaling UP on traffic spikes and DOWN at 3 AM to save money.',
          'Stateless app servers make horizontal autoscaling effortless—store shared state in DBs or Redis.',
          'SLA 99.9% (“three nines”) allows ~8.76 hours of downtime per year; 99.99% allows ~52 minutes.',
        ],
        quiz: {
          id: 'cloud-q1',
          question: 'Which cloud model lets you deploy your code container while the provider automatically handles servers, OS patches, and scaling?',
          options: ['Bare Metal', 'IaaS', 'PaaS / Serverless', 'DNS Hosting'],
          correctIndex: 2,
          explanation: 'Platform-as-a-Service (PaaS) and serverless platforms abstract away OS and server management completely.',
        },
      },
      {
        id: 'docker-kubernetes-sre',
        title: 'Containers, Docker, Kubernetes & Reliability',
        level: 'Intermediate',
        readTime: '8 min',
        summary:
          'Docker packages your app and all its exact dependencies into one portable image, eliminating “works on my machine” forever. Kubernetes orchestrates hundreds of those containers automatically.',
        analogy:
          'Before shipping containers, cargo had to be unpacked and repacked at every port. Docker is the standardized steel shipping container that fits seamlessly on any ship, train, or truck.',
        sections: [
          {
            heading: 'VMs vs Containers',
            bullets: [
              'Virtual Machine (VM): Emulates a full guest OS + hardware (~GBs, boots in tens of seconds).',
              'Container: Shares the host Linux kernel using namespaces & cgroups (~MBs, starts in milliseconds).',
              'Kubernetes Concepts: Pod (smallest deployable unit), Deployment (desired replica count & rolling updates), Service (stable DNS/load balancer).',
            ],
          },
        ],
        keyPoints: [
          'Keep Docker images tiny using multi-stage builds and minimal base images.',
          'Health probes (liveness & readiness) prevent load balancers from sending traffic to broken containers.',
          'Observability stands on three pillars: Logs (what happened), Metrics (numbers over time), and Traces (request path across services).',
        ],
        quiz: {
          id: 'cloud-q2',
          question: 'Why do containers start dramatically faster than traditional Virtual Machines?',
          options: [
            'Containers skip network protocols',
            'Containers share the host OS kernel instead of booting a separate OS',
            'Containers run without RAM',
            'Containers only work for Python scripts',
          ],
          correctIndex: 1,
          explanation: 'By isolating processes with kernel namespaces and cgroups, containers avoid booting a full guest OS.',
        },
      },
    ],
  },
  {
    id: 'cybersecurity',
    order: '11',
    title: 'Cybersecurity',
    shortTitle: 'Cybersecurity',
    track: 'engineering',
    tagline: 'CIA triad, modern cryptography, OWASP Top 10 web defenses, auth & zero-trust.',
    overview:
      'Security is not an afterthought you bolt on before launch—it is the craft of protecting confidentiality, integrity, and availability against real human attackers and accidental mistakes.',
    accentHex: '#0D9488',
    image: '/src/assets/images/subject_security_crypto_1798049521617.jpg',
    diagramId: 'cia-triad',
    topics: [
      {
        id: 'cia-cryptography',
        title: 'CIA Triad, Hashing vs Encryption & Public-Key Crypto',
        level: 'Basic',
        readTime: '7 min',
        summary:
          'Security balances three pillars—Confidentiality, Integrity, and Availability—powered by math that locks secrets in transit and detects tampering instantly.',
        analogy:
          'Asymmetric encryption is like a mailbox with a public slot: anyone can drop a letter inside using your Public Key, yet only you hold the Private Key to open the box and read it.',
        sections: [
          {
            heading: 'Encoding vs Hashing vs Encryption',
            table: {
              caption: 'Never Confuse These Three!',
              headers: ['Technique', 'Reversible?', 'Key Needed?', 'Use Case'],
              rows: [
                ['Encoding (Base64)', 'Yes (trivial)', 'No', 'Safe data transport format — NOT security'],
                ['Hashing (SHA-256, Argon2)', 'No (one-way)', 'No (use salt!)', 'Passwords, file integrity verification'],
                ['Encryption (AES, RSA)', 'Yes', 'Yes', 'HTTPS traffic, database secrets at rest'],
              ],
            },
          },
          {
            heading: 'Symmetric vs Asymmetric Cryptography',
            bullets: [
              'Symmetric (AES-256): Same secret key locks and unlocks—blazingly fast for large files and network streams.',
              'Asymmetric (RSA, ECC): Public/Private key pair—solves the problem of securely agreeing on a shared key over the public Internet.',
              'Digital Signatures: Sign a hash with your Private Key; anyone verifies authenticity with your Public Key.',
            ],
          },
        ],
        keyPoints: [
          'Always store passwords with a unique random salt + slow key-derivation function (Argon2id or bcrypt).',
          'Base64 is encoding, NOT encryption—anyone can decode it in one second.',
          'Defense in Depth layers firewalls, least-privilege IAM, encryption, and monitoring so one breach fails to topple everything.',
        ],
        quiz: {
          id: 'sec-q1',
          question: 'Which approach is the safest way to store user passwords in a database?',
          options: [
            'Base64 encode them',
            'Encrypt them with a shared hardcoded key',
            'Hash them with a unique random salt using Argon2 or bcrypt',
            'Reverse the string and store in uppercase',
          ],
          correctIndex: 2,
          explanation: 'Unique salts defeat rainbow tables, and slow algorithms like Argon2/bcrypt severely slow down brute-force attacks.',
        },
      },
      {
        id: 'owasp-defenses-zerotrust',
        title: 'OWASP Top 10 Defenses & Zero-Trust Architecture',
        level: 'Intermediate',
        readTime: '8 min',
        summary:
          'Most real-world breaches exploit surprisingly common bugs like SQL Injection, XSS, CSRF, or overly broad permissions—all straightforward to prevent systematically.',
        analogy:
          'SQL Injection happens when a clerk treats a customer’s handwritten note as an official company instruction instead of just writing it down inside a name box.',
        sections: [
          {
            heading: 'Top Attacks and Exact Fixes',
            bullets: [
              'SQL Injection: Always use parameterized queries / prepared statements—never concatenate user strings into SQL.',
              'XSS (Cross-Site Scripting): Escape output by default (React does this safely!), avoid raw HTML injection, add Content Security Policy (CSP).',
              'CSRF (Cross-Site Request Forgery): Use SameSite cookies + CSRF tokens on state-changing requests.',
              'Broken Access Control: Enforce ownership and role checks on the SERVER for every API route—never trust hidden client buttons.',
            ],
          },
        ],
        keyPoints: [
          'Principle of Least Privilege: grant users and services only the minimum permissions needed to do their job.',
          'Zero Trust assumes no network is automatically safe—“never trust, always verify” every request.',
          'Keep secrets strictly in server environment variables, never committed to Git or bundled into browser JS.',
        ],
        quiz: {
          id: 'sec-q2',
          question: 'What is the most reliable defense against SQL Injection attacks?',
          options: [
            'Hiding database column names',
            'Using parameterized queries (prepared statements)',
            'Only allowing POST requests',
            'Encoding inputs with Base64',
          ],
          correctIndex: 1,
          explanation: 'Parameterized queries strictly separate SQL code structure from user-supplied data so input can never execute as SQL.',
        },
      },
    ],
  },
  {
    id: 'aptitude-interviews',
    order: '12',
    title: 'Aptitude & Interview Questions',
    shortTitle: 'Aptitude & Interviews',
    track: 'career',
    tagline: 'Quantitative reasoning, probability, behavioral STAR answers, system design & coding strategy.',
    overview:
      'Great engineers also communicate their thinking cleanly under pressure. This module distills high-yield aptitude shortcuts, algorithmic problem-solving frameworks, and structured interview storytelling.',
    accentHex: '#B45309',
    diagramId: 'interview-funnel',
    topics: [
      {
        id: 'quant-probability-puzzles',
        title: 'Quantitative Aptitude, Probability & Logic Shortcuts',
        level: 'Basic',
        readTime: '7 min',
        summary:
          'Most campus and screening tests reward spotting clean patterns—percentages, ratios, work rates, permutations, and Bayes-style probability intuition.',
        analogy:
          'Think of speed/work problems like filling a bathtub: instead of guessing hours directly, add the fractions filled per hour (rate = 1/time).',
        sections: [
          {
            heading: 'Four High-Yield Mental Shortcuts',
            bullets: [
              'Work Rate: If A finishes in 6h and B in 3h, combined rate = 1/6 + 1/3 = 1/2 tank/hr → 2 hours together.',
              'Successive % Change: +20% then −20% is NOT 0%! Formula: a + b + (ab/100) = 20 − 20 − 4 = −4%.',
              'Permutations vs Combinations: Order matters → nPr = n!/(n−r)!. Order does NOT matter → nCr = n!/[r!(n−r)!].',
              'Average Speed (same distance each way): Harmonic mean = 2xy / (x + y), NOT (x + y) / 2.',
            ],
          },
          {
            heading: 'Classic Probability Intuition',
            body: 'The complement trick saves huge time: P(at least one success) = 1 − P(zero successes). For example, the chance of getting at least one Head in 3 coin flips is 1 − (1/2)³ = 7/8.',
          },
        ],
        keyPoints: [
          'Convert fractions ↔ percentages quickly (1/8 = 12.5%, 1/6 ≈ 16.67%, 1/7 ≈ 14.28%).',
          'For seating puzzles, draw a quick diagram and lock the most constrained clue first.',
          'Always double-check units (km/h vs m/s: multiply km/h by 5/18 to get m/s).',
        ],
        quiz: {
          id: 'int-q1',
          question: 'A product price rises by 25% and is then discounted by 20%. What is the net change from the original price?',
          options: ['+5%', '0% (No change)', '-5%', '+2%'],
          correctIndex: 1,
          explanation: '100 → +25% = 125. Then 20% off 125 is 25, returning right back to 100 (net 0% change).',
        },
      },
      {
        id: 'coding-system-design-star',
        title: 'Technical Coding, System Design & STAR Behavioral Guide',
        level: 'Intermediate',
        readTime: '8 min',
        summary:
          'Interviewers aren’t hunting for memorized perfection—they want to see how you clarify ambiguity, explore trade-offs, test edge cases, and collaborate aloud.',
        analogy:
          'A coding interview is pair-programming with a future teammate. Narrating your plan calmly turns silence into collaboration and catches bugs early.',
        sections: [
          {
            heading: 'The 5-Step Coding Interview Loop',
            bullets: [
              '1. Clarify: Ask about input size, duplicates, sorted order, negative numbers, and empty inputs.',
              '2. Brute Force First: State the simple working idea and its Big-O in 30 seconds.',
              '3. Optimize: Spot repeated work → introduce Hash Map, Two Pointers, Sliding Window, Binary Search, or DP.',
              '4. Code Cleanly: Use clear names, helper functions, and talk through tricky lines.',
              '5. Dry-Run & Edge Cases: Trace a tiny example line by line (empty list, 1 element, all duplicates).',
            ],
          },
          {
            heading: 'Behavioral Answers Using STAR',
            bullets: [
              'S — Situation: Brief 1-sentence context.',
              'T — Task: What specific challenge or ownership rested on you?',
              'A — Action: Focus on “I” — concrete technical & communication choices you made.',
              'R — Result: Quantify the measurable outcome and what you learned.',
            ],
          },
        ],
        keyPoints: [
          'In System Design: clarify requirements & scale → high-level diagram → database schema → bottlenecks (cache, queue, CDN, sharding).',
          'Never jump straight into typing code before agreeing on your approach and complexity.',
          'Prepare 3–4 versatile STAR stories covering conflict, failure/lesson, leadership, and ambiguous technical ownership.',
        ],
        quiz: {
          id: 'int-q2',
          question: 'When starting a technical coding interview, what should you do FIRST after reading the problem?',
          options: [
            'Immediately type code as fast as possible',
            'Ask clarifying questions about constraints, edge cases, and expected outputs',
            'Write unit tests for unrelated features',
            'Ask the interviewer for the optimal answer',
          ],
          correctIndex: 1,
          explanation: 'Clarifying constraints (like array size, sortedness, or null inputs) prevents solving the wrong problem.',
        },
      },
    ],
  },
];
