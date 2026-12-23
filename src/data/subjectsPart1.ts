import type { Subject } from '../types/curriculum';

export const SUBJECTS_PART_1: Subject[] = [
  {
    id: 'digital-logic-coa',
    order: '01',
    title: 'Digital Logic & Computer Architecture',
    shortTitle: 'Digital Logic & COA',
    track: 'systems',
    tagline: 'From binary switches and logic gates to pipelined CPUs and cache hierarchies.',
    overview:
      'Every program you write eventually becomes tiny electrical voltages flowing through billions of transistors. This subject explains how computers represent numbers, make logical decisions, execute instructions, and keep fast memory close to the processor.',
    accentHex: '#2563EB',
    image: '/src/assets/images/subject_hardware_arch_1798049520972.jpg',
    diagramId: 'logic-pipeline',
    topics: [
      {
        id: 'number-systems-gates',
        title: 'Binary Numbers, Logic Gates & Boolean Algebra',
        level: 'Basic',
        readTime: '6 min',
        summary:
          'Computers speak only in 0s and 1s. Logic gates combine those bits to perform arithmetic and decisions using Boolean algebra rules.',
        analogy:
          'Think of a logic gate like a doorway controlled by light switches. An AND gate only unlocks the door if BOTH switches are turned on; an OR gate unlocks if at least one switch is on.',
        sections: [
          {
            heading: 'Number Representations',
            body: 'We use base-10 daily, while computers use base-2 (binary). Hexadecimal (base-16) is simply a compact shorthand because every single hex digit represents exactly 4 binary bits.',
            bullets: [
              'Unsigned binary: 1011₂ = 8 + 0 + 2 + 1 = 11₁₀.',
              'Two’s complement handles negative numbers cleanly without needing separate adder and subtractor circuits: flip all bits and add 1.',
              'IEEE 754 floating-point splits real numbers into Sign bit, Exponent (scale), and Mantissa (precision).',
            ],
            table: {
              caption: 'Core Logic Gates at a Glance',
              headers: ['Gate', 'Expression', 'Output is 1 when...'],
              rows: [
                ['AND', 'A · B', 'Both inputs are 1'],
                ['OR', 'A + B', 'At least one input is 1'],
                ['NOT', 'Ā', 'Input is 0'],
                ['XOR', 'A ⊕ B', 'Inputs are different'],
                ['NAND', '(A · B)′', 'NOT both 1 (universal gate)'],
                ['NOR', '(A + B)′', 'Both inputs are 0 (universal gate)'],
              ],
            },
          },
          {
            heading: 'Simplifying Circuits with Boolean Laws & K-Maps',
            body: 'Fewer gates mean cheaper, faster, cooler chips. De Morgan’s laws and Karnaugh Maps (K-Maps) let engineers visually group adjacent 1s in powers of two (1, 2, 4, 8) to eliminate redundant terms.',
            bullets: [
              'De Morgan’s Laws: (A · B)′ = Ā + B′ and (A + B)′ = Ā · B′.',
              'NAND and NOR are universal gates: any digital circuit on Earth can be built using only NAND gates.',
              'Half Adder computes Sum (A ⊕ B) and Carry (A · B); Full Adder also adds a Carry-In bit so adders chain together.',
            ],
          },
        ],
        keyPoints: [
          'Two’s complement eliminates the awkward “negative zero” and lets addition hardware handle subtraction.',
          'NAND and NOR can implement every possible Boolean function.',
          'Hexadecimal makes reading 32-bit and 64-bit memory addresses effortless for humans.',
        ],
        quiz: {
          id: 'coa-q1',
          question: 'Which two gates are considered “universal gates” because either one alone can build any logic circuit?',
          options: ['AND and OR', 'XOR and XNOR', 'NAND and NOR', 'NOT and Buffer'],
          correctIndex: 2,
          explanation: 'NAND and NOR can each independently create NOT, AND, and OR—making them functionally complete.',
        },
      },
      {
        id: 'combinational-sequential',
        title: 'Combinational vs Sequential Circuits & Flip-Flops',
        level: 'Intermediate',
        readTime: '7 min',
        summary:
          'Combinational circuits react only to current inputs, while sequential circuits include memory elements (flip-flops) driven by a clock signal.',
        analogy:
          'A pocket light switch is combinational—the bulb matches the switch right now. An elevator controller is sequential—it must remember which floor you came from and which buttons were pressed.',
        sections: [
          {
            heading: 'Key Combinational Building Blocks',
            body: 'These circuits have zero memory; changing an input immediately propagates to the output after a tiny gate delay.',
            bullets: [
              'Multiplexer (MUX): Data selector that chooses 1 of 2ⁿ input lines using n select lines.',
              'Decoder: Converts an n-bit binary code into 2ⁿ distinct output lines (used heavily in memory address decoding).',
              'ALU (Arithmetic Logic Unit): Combines adders, shifters, and logic gates using a MUX to choose the operation.',
            ],
          },
          {
            heading: 'Flip-Flops, Registers & Clock Signals',
            body: 'A latch stays transparent while enabled; a flip-flop updates only on a clock edge (rising or falling), keeping the entire CPU synchronized.',
            bullets: [
              'SR, JK, D, and T Flip-Flops store exactly 1 bit of state.',
              'D Flip-Flop is the workhorse of registers and CPU pipelines (output Q captures input D on the clock edge).',
              'Registers group flip-flops (e.g. 64 D flip-flops make one 64-bit register).',
            ],
          },
        ],
        keyPoints: [
          'Combinational output = f(current inputs). Sequential output = f(current inputs, stored state).',
          'Edge-triggered flip-flops prevent race conditions inside synchronous CPUs.',
          'Setup time and hold time dictate the maximum safe clock frequency.',
        ],
        quiz: {
          id: 'coa-q2',
          question: 'What is the fundamental difference between a combinational circuit and a sequential circuit?',
          options: [
            'Sequential circuits use fewer transistors',
            'Sequential circuits have memory and depend on previous state',
            'Combinational circuits require a clock signal',
            'Combinational circuits only work with hexadecimal values',
          ],
          correctIndex: 1,
          explanation: 'Sequential circuits store past information using latches or flip-flops, whereas combinational circuits depend solely on present inputs.',
        },
      },
      {
        id: 'cpu-pipeline-cache',
        title: 'CPU Pipelining, Hazards & Cache Memory',
        level: 'Advanced',
        readTime: '9 min',
        summary:
          'Modern CPUs run billions of instructions per second by overlapping instruction stages in an assembly line and storing hot data in tiny, blazing-fast caches.',
        analogy:
          'Doing laundry one load at a time (wash, dry, fold, then start the next wash) takes forever. Pipelining starts washing load #2 while load #1 is drying. Caches keep your favorite shirts on a hook next to the bed instead of in a warehouse downtown.',
        sections: [
          {
            heading: 'The Classic 5-Stage RISC Pipeline',
            body: 'Instead of waiting for one instruction to finish completely before starting the next, the CPU splits work into five balanced stages.',
            bullets: [
              'IF (Instruction Fetch): Read instruction from memory at the Program Counter (PC).',
              'ID (Instruction Decode): Understand opcode and fetch operands from registers.',
              'EX (Execute): Perform math or calculate memory address inside the ALU.',
              'MEM (Memory Access): Read or write RAM (only needed by load/store instructions).',
              'WB (Write Back): Save the final result into the destination register.',
            ],
          },
          {
            heading: 'Pipeline Hazards & How CPUs Solve Them',
            body: 'Sometimes overlapping instructions bump into each other—these conflicts are called hazards.',
            bullets: [
              'Structural Hazard: Two stages need the same hardware unit → solved with separate instruction & data caches (Harvard layout).',
              'Data Hazard: Instruction B needs a result Instruction A hasn’t written back yet → solved with forwarding/bypassing or stalling.',
              'Control Hazard: A branch (if/else) changes where we fetch next → solved with branch prediction and speculative execution.',
            ],
          },
          {
            heading: 'Memory Hierarchy & Cache Mapping',
            body: 'Exploiting temporal locality (reusing recent data) and spatial locality (reading nearby bytes), caches deliver RAM-sized capacity at near-register speed.',
            table: {
              caption: 'Typical Latency Comparison',
              headers: ['Level', 'Typical Size', 'Approx. Latency', 'Technology'],
              rows: [
                ['Registers', '~1 KB', '< 1 ns', 'Flip-Flops'],
                ['L1 / L2 Cache', '32 KB – 1 MB', '1 – 4 ns', 'SRAM'],
                ['L3 Cache', '8 – 64 MB', '10 – 20 ns', 'SRAM'],
                ['Main RAM', '8 – 64 GB', '60 – 100 ns', 'DRAM'],
                ['NVMe SSD', '512 GB – 4 TB', '20,000 – 100,000 ns', 'Flash'],
              ],
            },
          },
        ],
        keyPoints: [
          'Pipelining improves throughput (instructions per second), not the latency of a single instruction.',
          'Cache mapping trades lookup speed for conflict misses: Direct-Mapped → Set-Associative → Fully Associative.',
          'Average Memory Access Time: AMAT = Hit Time + Miss Rate × Miss Penalty.',
        ],
        quiz: {
          id: 'coa-q3',
          question: 'Which technique lets a subsequent instruction immediately use a result from the ALU before it reaches the Write-Back stage?',
          options: ['Page swapping', 'Data forwarding (bypassing)', 'Direct mapping', 'Clock gating'],
          correctIndex: 1,
          explanation: 'Forwarding routes the freshly computed ALU output straight into the next instruction’s input, avoiding unnecessary pipeline stalls.',
        },
      },
    ],
  },
  {
    id: 'operating-systems',
    order: '02',
    title: 'Operating Systems',
    shortTitle: 'Operating Systems',
    track: 'systems',
    tagline: 'How the OS shares CPU time, protects memory, prevents deadlocks, and manages files.',
    overview:
      'An Operating System is the quiet orchestra conductor between your apps and raw hardware. It creates the illusion that every running program has its own dedicated CPU, private infinite memory, and clean named files.',
    accentHex: '#0D9488',
    diagramId: 'os-lifecycle',
    topics: [
      {
        id: 'processes-threads-scheduling',
        title: 'Processes, Threads & CPU Scheduling',
        level: 'Basic',
        readTime: '7 min',
        summary:
          'A process is a running program with its own isolated memory; threads are lightweight workers inside a process sharing that memory.',
        analogy:
          'A process is a restaurant kitchen with its own walls and pantry. Threads are multiple chefs working inside that same kitchen, sharing the stove and fridge to serve orders faster.',
        sections: [
          {
            heading: 'Process Lifecycle & PCB',
            body: 'Each process moves between five classic states: New, Ready, Running, Waiting (Blocked), and Terminated. The OS tracks everything inside a Process Control Block (PCB)—registers, Program Counter, open files, and memory limits.',
            bullets: [
              'Context switching saves one process’s PCB and loads another’s—fast, yet adds tiny overhead.',
              'Threads share Code, Data, and Heap segments, but each thread gets its own Stack and Registers.',
              'User-level threads switch quickly without kernel traps; kernel-level threads run truly in parallel on multiple CPU cores.',
            ],
          },
          {
            heading: 'CPU Scheduling Algorithms',
            body: 'When dozens of processes want the CPU, the scheduler picks who goes next to balance responsiveness and throughput.',
            table: {
              caption: 'Common Scheduling Algorithms',
              headers: ['Algorithm', 'Preemptive?', 'Core Idea', 'Trade-Off'],
              rows: [
                ['FCFS', 'No', 'First come, first served', 'Convoy effect for short jobs'],
                ['SJF / SRTF', 'Optional', 'Shortest job runs first', 'Optimal wait time; can starve long jobs'],
                ['Round Robin', 'Yes', 'Fixed time quantum per job', 'Fair & responsive; overhead if quantum too tiny'],
                ['Priority / MLFQ', 'Yes', 'Adjust priority based on behavior', 'Great balance for real desktop OSes'],
              ],
            },
          },
        ],
        keyPoints: [
          'Threads are cheaper to create and switch than processes because they share address space.',
          'Starvation is prevented using aging (gradually boosting priority of waiting processes).',
          'Turnaround Time = Completion Time − Arrival Time; Waiting Time = Turnaround − Burst Time.',
        ],
        quiz: {
          id: 'os-q1',
          question: 'Which memory region is unique (private) to every single thread inside the same process?',
          options: ['Heap', 'Global variables (Data)', 'Program Code (Text)', 'Call Stack'],
          correctIndex: 3,
          explanation: 'Every thread needs its own call stack to track its active function calls and local variables safely.',
        },
      },
      {
        id: 'synchronization-deadlocks',
        title: 'Concurrency, Semaphores & Deadlocks',
        level: 'Intermediate',
        readTime: '8 min',
        summary:
          'When multiple threads modify shared data simultaneously, race conditions strike. Mutexes, semaphores, and deadlock handling keep concurrent software safe.',
        analogy:
          'Two friends writing on the same bank checkbook simultaneously can overwrite each other’s balance. A mutex is a single talking stick—only the holder can edit the balance at a time.',
        sections: [
          {
            heading: 'Mutual Exclusion Tools',
            body: 'A critical section is any piece of code accessing shared state. A good synchronization solution satisfies Mutual Exclusion, Progress, and Bounded Waiting.',
            bullets: [
              'Mutex (Lock): Binary ownership—only the thread that locked it may unlock it.',
              'Counting Semaphore: Integer counter (wait/P decrements, signal/V increments) used to limit access to N identical resources.',
              'Condition Variable / Monitor: Lets threads sleep peacefully until a specific state becomes true rather than spinning.',
            ],
          },
          {
            heading: 'The 4 Coffman Conditions for Deadlock',
            body: 'A deadlock happens when two or more processes wait forever for resources held by each other. All four conditions must hold simultaneously:',
            bullets: [
              '1. Mutual Exclusion: At least one resource cannot be shared.',
              '2. Hold and Wait: Holding one resource while waiting for another.',
              '3. No Preemption: Resources cannot be forcibly taken away.',
              '4. Circular Wait: A closed cycle of processes waiting on each other.',
            ],
          },
        ],
        keyPoints: [
          'Breaking ANY one of the four Coffman conditions guarantees deadlock cannot occur.',
          'Lock ordering (always acquire locks in alphabetical/ID order) eliminates Circular Wait cleanly.',
          'Banker’s Algorithm checks whether granting a resource keeps the system in a safe state (deadlock avoidance).',
        ],
        quiz: {
          id: 'os-q2',
          question: 'If every thread always acquires locks in ascending numerical ID order, which Coffman condition is broken?',
          options: ['Mutual Exclusion', 'Hold and Wait', 'No Preemption', 'Circular Wait'],
          correctIndex: 3,
          explanation: 'Enforcing a strict global ordering makes it mathematically impossible to form a waiting cycle.',
        },
      },
      {
        id: 'virtual-memory-paging',
        title: 'Virtual Memory, Paging & Page Replacement',
        level: 'Advanced',
        readTime: '9 min',
        summary:
          'Virtual memory gives every process its own clean private address space and lets programs larger than physical RAM run smoothly using demand paging.',
        analogy:
          'Imagine reading a 1,000-page encyclopedia on a tiny desk that only holds 10 pages at once. You keep the 10 active pages on the desk (RAM) and pull other pages from the bookshelf (SSD) only when you need them.',
        sections: [
          {
            heading: 'How Address Translation Works',
            body: 'The CPU generates Virtual Addresses divided into a Page Number and an Offset. The Memory Management Unit (MMU) translates Page Number → Physical Frame Number via the Page Table.',
            bullets: [
              'TLB (Translation Lookaside Buffer): A super-fast hardware cache holding recent page-table lookups so translation takes ~1 cycle.',
              'Page Fault: Triggered when a requested page isn’t in RAM; the OS fetches it from disk and updates the Page Table.',
              'Thrashing: When active processes need more frames than RAM has, the OS spends almost all time swapping pages instead of running code.',
            ],
          },
          {
            heading: 'Page Replacement Policies',
            body: 'When RAM is full and a new page arrives, the OS must evict a victim page:',
            table: {
              caption: 'Page Replacement Comparison',
              headers: ['Policy', 'How it picks victim', 'Real-world note'],
              rows: [
                ['FIFO', 'Oldest loaded page', 'Simple, suffers from Belady’s Anomaly'],
                ['Optimal (Belady)', 'Page used farthest in future', 'Theoretical benchmark only'],
                ['LRU', 'Least recently used page', 'Great locality; expensive exact tracking'],
                ['Clock (Second Chance)', 'Circular scan with reference bit', 'Widely used practical approximation of LRU'],
              ],
            },
          },
        ],
        keyPoints: [
          'Paging completely eliminates external fragmentation (only tiny internal fragmentation in the last page).',
          'Working-set model prevents thrashing by ensuring each process keeps its actively used pages resident.',
          'Copy-on-Write (COW) lets fork() share parent memory pages until either process actually writes.',
        ],
        quiz: {
          id: 'os-q3',
          question: 'Which page replacement algorithm can counterintuitively suffer MORE page faults when given MORE memory frames (Belady’s Anomaly)?',
          options: ['LRU', 'FIFO', 'Optimal', 'Working Set'],
          correctIndex: 1,
          explanation: 'FIFO lacks the stack property, so adding extra frames can sometimes increase page faults for certain reference strings.',
        },
      },
    ],
  },
  {
    id: 'dbms-sql',
    order: '03',
    title: 'DBMS & SQL',
    shortTitle: 'DBMS & SQL',
    track: 'systems',
    tagline: 'Relational modeling, normalization, SQL mastery, B+ tree indexing, and ACID transactions.',
    overview:
      'Applications forget everything when they restart unless data lives in a reliable database. Learn how relational databases organize tables cleanly, answer complex SQL queries rapidly using indexes, and keep concurrent updates consistent.',
    accentHex: '#0284C7',
    diagramId: 'dbms-acid',
    topics: [
      {
        id: 'relational-normalization',
        title: 'Relational Model, Keys & Normalization (1NF–BCNF)',
        level: 'Basic',
        readTime: '7 min',
        summary:
          'Normalization removes duplicate data and protects against update, insert, and delete anomalies by splitting information into well-focused tables.',
        analogy:
          'Storing a customer’s home address on every single order line means changing their address requires updating 50 rows—and missing one creates contradiction. Storing it once in a Customers table keeps truth in one place.',
        sections: [
          {
            heading: 'Keys That Connect Tables',
            body: 'Keys uniquely identify rows and enforce relationships between entities.',
            bullets: [
              'Primary Key: Unique, non-null identifier for each row (e.g. user_id).',
              'Foreign Key: References a Primary Key in another table to guarantee referential integrity.',
              'Candidate Key: Any minimal column set that could serve as a Primary Key.',
            ],
          },
          {
            heading: 'Step-by-Step Normal Forms',
            table: {
              caption: 'Normalization Ladder',
              headers: ['Form', 'Rule to Satisfy', 'Problem It Fixes'],
              rows: [
                ['1NF', 'Atomic (single) values per cell; no repeating groups', 'Comma-separated lists in one column'],
                ['2NF', '1NF + no partial dependency on part of a composite key', 'Duplicate group info across composite rows'],
                ['3NF', '2NF + no transitive dependency (A → B → C)', 'Non-key attributes depending on other non-key attributes'],
                ['BCNF', 'For every dependency X → Y, X is a superkey', 'Subtle overlap anomalies in 3NF tables'],
              ],
            },
          },
        ],
        keyPoints: [
          'Good database design balances normalization (clean writes) with selective denormalization (fast reads).',
          'ER Diagrams map real-world entities, attributes, and cardinalities (1:1, 1:N, M:N) before writing SQL.',
          'M:N relationships always require a junction/bridge table holding both Foreign Keys.',
        ],
        quiz: {
          id: 'dbms-q1',
          question: 'A table is in 2NF and a non-key column depends on another non-key column (City depends on ZipCode). Which normal form is violated?',
          options: ['1NF', '2NF', '3NF', 'Foreign Key Constraint'],
          correctIndex: 2,
          explanation: 'A transitive dependency (Key → ZipCode → City) violates Third Normal Form (3NF).',
        },
      },
      {
        id: 'sql-joins-window',
        title: 'SQL Queries, Joins, Aggregations & Window Functions',
        level: 'Intermediate',
        readTime: '8 min',
        summary:
          'SQL is a declarative language: you describe WHAT data you want, and the database optimizer figures out HOW to fetch it efficiently.',
        analogy:
          'Writing SQL is like ordering at a restaurant: you ask for “hot ramen with extra egg” (declarative) instead of walking into the kitchen to explain how to boil noodles step by step (imperative).',
        sections: [
          {
            heading: 'Logical Execution Order vs Writing Order',
            body: 'Understanding the real order helps avoid bugs like referencing a SELECT alias inside WHERE.',
            bullets: [
              '1. FROM & JOIN → identify and combine source tables.',
              '2. WHERE → filter individual rows early.',
              '3. GROUP BY → fold rows into summary buckets.',
              '4. HAVING → filter those summary buckets.',
              '5. SELECT → compute columns and window functions.',
              '6. ORDER BY & LIMIT → sort and trim final output.',
            ],
          },
        ],
        codeExamples: [
          {
            language: 'sql',
            label: 'SQL (Joins & Window)',
            explanation: 'Find the top 2 highest-paid employees inside each department without collapsing rows.',
            code: `WITH ranked_staff AS (
  SELECT
    d.dept_name,
    e.full_name,
    e.salary,
    DENSE_RANK() OVER (
      PARTITION BY e.dept_id
      ORDER BY e.salary DESC
    ) AS salary_rank
  FROM employees e
  INNER JOIN departments d ON e.dept_id = d.id
  WHERE e.active = TRUE
)
SELECT dept_name, full_name, salary, salary_rank
FROM ranked_staff
WHERE salary_rank <= 2
ORDER BY dept_name, salary_rank;`,
          },
        ],
        keyPoints: [
          'Use WHERE before grouping and HAVING after grouping.',
          'Unlike GROUP BY, window functions (ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD) keep every individual row intact.',
          'LEFT JOIN preserves all rows from the left table, filling unmatched right columns with NULL.',
        ],
        quiz: {
          id: 'dbms-q2',
          question: 'Which clause filters aggregated groups AFTER GROUP BY has run?',
          options: ['WHERE', 'HAVING', 'DISTINCT', 'ORDER BY'],
          correctIndex: 1,
          explanation: 'WHERE filters rows before aggregation; HAVING filters summary groups created by GROUP BY.',
        },
      },
      {
        id: 'acid-indexing-isolation',
        title: 'ACID Transactions, Concurrency & B+ Tree Indexes',
        level: 'Advanced',
        readTime: '9 min',
        summary:
          'Indexes make lookups jump from full table scans to O(log n), while ACID guarantees keep money transfers safe even during power failures or simultaneous users.',
        analogy:
          'Searching a textbook without an index means flipping through all 800 pages. A B+ Tree index works like the book’s back index, guiding you in 3 quick hops straight to the right page.',
        sections: [
          {
            heading: 'The ACID Guarantees',
            bullets: [
              'Atomicity: All operations succeed together, or all roll back (via Undo Log).',
              'Consistency: Every committed transaction moves the database from one valid state to another.',
              'Isolation: Concurrent transactions behave as if they ran without interfering.',
              'Durability: Once committed, data survives crashes (via Write-Ahead Logging / Redo Log).',
            ],
          },
          {
            heading: 'Why Databases Prefer B+ Trees',
            body: 'Disk reads fetch whole blocks (e.g. 8–16 KB). B+ Trees store only routing keys in internal nodes (high fan-out = very short height of 3–4 levels!) and link all leaf nodes horizontally for super-fast range queries (`BETWEEN`, `>=`).',
            table: {
              caption: 'SQL Isolation Levels vs Anomalies Prevented',
              headers: ['Isolation Level', 'Dirty Read', 'Non-Repeatable Read', 'Phantom Read'],
              rows: [
                ['Read Uncommitted', 'Possible', 'Possible', 'Possible'],
                ['Read Committed', 'Prevented', 'Possible', 'Possible'],
                ['Repeatable Read', 'Prevented', 'Prevented', 'Possible (standard SQL)'],
                ['Serializable', 'Prevented', 'Prevented', 'Prevented'],
              ],
            },
          },
        ],
        keyPoints: [
          'Write-Ahead Logging (WAL) writes intent to a sequential disk log before modifying data pages.',
          'MVCC (Multi-Version Concurrency Control) lets readers never block writers and writers never block readers.',
          'Composite index order matters: an index on (last_name, first_name) accelerates searches on last_name alone, not first_name alone.',
        ],
        quiz: {
          id: 'dbms-q3',
          question: 'Why are leaf nodes linked together as a doubly linked list in a B+ Tree?',
          options: [
            'To store duplicate passwords securely',
            'To make range scans (e.g. BETWEEN 100 AND 500) extremely fast',
            'To eliminate the need for Write-Ahead Logging',
            'To turn the database into a graph database',
          ],
          correctIndex: 1,
          explanation: 'Once a range start is located at a leaf, linked leaves let the DB read consecutive rows linearly without retraversing the tree.',
        },
      },
    ],
  },
  {
    id: 'computer-networks',
    order: '04',
    title: 'Computer Networks',
    shortTitle: 'Computer Networks',
    track: 'systems',
    tagline: 'OSI & TCP/IP layers, IP subnetting, reliable transport, DNS, HTTP/3, and routing.',
    overview:
      'When you open a website, your request travels across Wi-Fi, fiber optics, routers, switches, and DNS servers in milliseconds. This subject unpacks every layer that makes the global Internet fast, resilient, and addressable.',
    accentHex: '#4F46E5',
    image: '/src/assets/images/subject_networks_cloud_1798049521784.jpg',
    diagramId: 'tcp-handshake',
    topics: [
      {
        id: 'osi-tcp-ip-models',
        title: 'OSI 7-Layer & TCP/IP Models + IP Addressing',
        level: 'Basic',
        readTime: '7 min',
        summary:
          'Layering breaks the hard problem of global communication into neat independent jobs—from raw bits on a cable up to web pages in your browser.',
        analogy:
          'Sending a parcel mirrors networking layers: you write the letter (Application), wrap it safely (Transport), put the street address on the box (Network/IP), hand it to the local courier van (Data Link/MAC), and it drives down asphalt roads (Physical).',
        sections: [
          {
            heading: 'Comparing OSI and TCP/IP',
            table: {
              caption: 'OSI Layers Mapped to Real Protocols',
              headers: ['OSI Layer', 'TCP/IP Equivalent', 'PDU Name', 'Examples'],
              rows: [
                ['7–5. App / Pres / Session', 'Application', 'Message', 'HTTP, DNS, SMTP, SSH'],
                ['4. Transport', 'Transport', 'Segment / Datagram', 'TCP, UDP'],
                ['3. Network', 'Internet', 'Packet', 'IPv4, IPv6, ICMP'],
                ['2. Data Link', 'Link', 'Frame', 'Ethernet, Wi-Fi, MAC, ARP'],
                ['1. Physical', 'Link', 'Bit', 'Fiber, Copper, Radio waves'],
              ],
            },
          },
          {
            heading: 'Subnetting & CIDR Made Simple',
            body: 'An IPv4 address has 32 bits. CIDR notation like `192.168.1.0/24` says the first 24 bits identify the Network, leaving 32 − 24 = 8 bits for hosts: 2⁸ − 2 = 254 usable device addresses (subtracting network ID and broadcast address).',
          },
        ],
        keyPoints: [
          'MAC addresses identify devices on the local LAN; IP addresses route packets across the global Internet.',
          'ARP translates a known local IP address into its MAC address.',
          'IPv6 uses 128-bit addresses (~3.4 × 10³⁸), ending IPv4 address exhaustion.',
        ],
        quiz: {
          id: 'net-q1',
          question: 'How many usable host IP addresses exist inside a /26 IPv4 subnet?',
          options: ['30', '62', '126', '254'],
          correctIndex: 1,
          explanation: 'A /26 subnet leaves 32 − 26 = 6 host bits. 2⁶ = 64 total addresses, minus 2 reserved (network & broadcast) = 62 usable hosts.',
        },
      },
      {
        id: 'tcp-vs-udp-handshake',
        title: 'TCP vs UDP, 3-Way Handshake & Congestion Control',
        level: 'Intermediate',
        readTime: '8 min',
        summary:
          'TCP delivers ordered, lossless byte streams; UDP delivers minimal-overhead datagrams for real-time speed like gaming and video calls.',
        analogy:
          'TCP is registered certified mail with numbered boxes and return receipts. UDP is shouting scores across a stadium—fast and lightweight, and a missed word doesn’t stop the live broadcast.',
        sections: [
          {
            heading: 'The TCP 3-Way Handshake',
            bullets: [
              '1. SYN: Client says “Hi, let’s talk! My starting sequence number is X.”',
              '2. SYN-ACK: Server replies “Heard X! Here’s mine: Y.”',
              '3. ACK: Client confirms “Heard Y! Connection established.”',
            ],
          },
          {
            heading: 'Flow Control vs Congestion Control',
            bullets: [
              'Flow Control (Sliding Window): Protects a slow receiver from being flooded by a fast sender.',
              'Congestion Control (Slow Start, AIMD): Protects the intermediate network routers from collapsing under traffic.',
              'Slow Start doubles congestion window (cwnd) each RTT until hitting ssthresh, then increases linearly (+1 MSS per RTT) and halves on loss.',
            ],
          },
        ],
        keyPoints: [
          'Use TCP for web pages, file downloads, databases, and email. Use UDP for VoIP, DNS lookups, streaming, and multiplayer games.',
          'TCP closes cleanly with a 4-way handshake (FIN/ACK both ways) and uses TIME_WAIT to absorb stray delayed packets.',
          'QUIC (used by HTTP/3) runs on top of UDP to combine encryption, zero-round-trip setup, and independent stream multiplexing.',
        ],
        quiz: {
          id: 'net-q2',
          question: 'Which TCP mechanism prevents a fast sender from overflowing a slow receiver’s memory buffer?',
          options: ['DNS Caching', 'Flow Control (Advertised Window)', 'ARP', 'NAT'],
          correctIndex: 1,
          explanation: 'The receiver advertises its remaining buffer space (rwnd) inside every ACK so the sender paces itself safely.',
        },
      },
      {
        id: 'dns-http-routing',
        title: 'DNS, HTTP/HTTPS, TLS 1.3 & Routing Algorithms',
        level: 'Advanced',
        readTime: '8 min',
        summary:
          'Learn the complete journey of typing a URL—from DNS resolution and TLS encryption to how Internet routers pick the shortest global path.',
        analogy:
          'DNS is the Internet’s phonebook, turning memorable names into IP numbers. Routers use GPS-like maps (OSPF and BGP) so packets automatically detour around broken cables.',
        sections: [
          {
            heading: 'From URL to Rendered Page',
            bullets: [
              '1. Browser checks cache, then queries Recursive DNS → Root → TLD (.com) → Authoritative server.',
              '2. TCP (or QUIC) handshake opens the connection.',
              '3. TLS 1.3 verifies the server’s certificate and negotiates symmetric session keys in 1 round trip.',
              '4. HTTP request fetches HTML, CSS, JS, and images; responses use status codes (200 OK, 301 Redirect, 404 Not Found, 500 Server Error).',
            ],
          },
          {
            heading: 'Routing Algorithms',
            bullets: [
              'Distance Vector (RIP): Routers share distance tables with direct neighbors (Bellman-Ford).',
              'Link State (OSPF): Every router maps the full topology and runs Dijkstra’s shortest path.',
              'Path Vector (BGP): Glue of the global Internet connecting Autonomous Systems (ISPs, cloud providers) using policy rules.',
            ],
          },
        ],
        keyPoints: [
          'HTTP/1.1 suffered head-of-line blocking; HTTP/2 multiplexed streams over one TCP socket; HTTP/3 solved TCP-level blocking using QUIC/UDP.',
          'CDNs cache static assets physically close to learners to cut latency dramatically.',
          'TLS combines asymmetric crypto (secure key exchange) with symmetric crypto (fast bulk encryption).',
        ],
        quiz: {
          id: 'net-q3',
          question: 'Which routing protocol connects massive Autonomous Systems (like ISPs and cloud networks) across the public Internet?',
          options: ['ARP', 'RIP', 'BGP', 'DHCP'],
          correctIndex: 2,
          explanation: 'Border Gateway Protocol (BGP) routes traffic between independent Autonomous Systems using path-vector policies.',
        },
      },
    ],
  },
];
