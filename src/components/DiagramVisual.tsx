import type { DiagramId } from '../types/curriculum';

const DIAGRAM_CONFIG: Record<
  DiagramId,
  { title: string; steps: string[]; note: string }
> = {
  'logic-pipeline': {
    title: '5-Stage RISC CPU Pipeline',
    steps: ['IF Fetch', 'ID Decode', 'EX Execute', 'MEM Access', 'WB Write'],
    note: 'Five instructions overlap simultaneously like an assembly line.',
  },
  'os-lifecycle': {
    title: 'Process State Lifecycle',
    steps: ['New', 'Ready', 'Running', 'Waiting', 'Terminated'],
    note: 'The OS scheduler moves processes fairly across CPU cores.',
  },
  'dbms-acid': {
    title: 'SQL Logical Execution Order',
    steps: ['FROM / JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT / LIMIT'],
    note: 'Filtering early shrinks work before grouping and sorting.',
  },
  'tcp-handshake': {
    title: 'TCP 3-Way Handshake',
    steps: ['Client: SYN', 'Server: SYN-ACK', 'Client: ACK', 'Data Stream'],
    note: 'Both sides synchronize sequence numbers before sending bytes.',
  },
  'dsa-complexity': {
    title: 'Algorithm Growth Ladder',
    steps: ['O(1) Instant', 'O(log n) Binary', 'O(n) Linear', 'O(n log n) Sort', 'O(n²) Nested'],
    note: 'Choosing the right structure cuts work by orders of magnitude.',
  },
  'toc-hierarchy': {
    title: 'Chomsky Language Hierarchy',
    steps: ['Regular (DFA)', 'CFG (PDA)', 'CSG (LBA)', 'Turing Machine'],
    note: 'Each layer adds extra memory power to recognize richer patterns.',
  },
  'compiler-phases': {
    title: 'Compiler Translation Pipeline',
    steps: ['Lexer Tokens', 'Parser AST', 'Type Check', 'IR Optimize', 'Machine Code'],
    note: 'Clean stages separate syntax, semantics, and target CPU codegen.',
  },
  'sdlc-cycle': {
    title: 'Iterative Delivery & Testing',
    steps: ['Plan', 'Design', 'Build', 'Automated Tests', 'Deploy & Learn'],
    note: 'Short feedback cycles keep architectures flexible and safe.',
  },
  'web-request': {
    title: 'Modern Web Request Lifecycle',
    steps: ['DNS Lookup', 'TLS 1.3', 'API Route', 'Database', 'Render Paint'],
    note: 'Caching and CDN edge nodes shorten round trips dramatically.',
  },
  'cloud-layers': {
    title: 'Cloud Abstraction Stack',
    steps: ['Bare Metal', 'IaaS (VMs)', 'Containers', 'PaaS Serverless', 'SaaS'],
    note: 'Move higher up the stack to ship faster with less ops overhead.',
  },
  'cia-triad': {
    title: 'Layered Security Model',
    steps: ['Identity / IAM', 'Zero Trust', 'Encryption', 'Validation', 'Monitoring'],
    note: 'Defense in depth ensures no single bug compromises the system.',
  },
  'interview-funnel': {
    title: '5-Step Problem Solving Loop',
    steps: ['Clarify', 'Brute Force', 'Optimize', 'Clean Code', 'Dry Run'],
    note: 'Communicate trade-offs calmly at every stage.',
  },
};

export function DiagramVisual({ diagramId }: { diagramId: DiagramId }) {
  const cfg = DIAGRAM_CONFIG[diagramId];

  return (
    <div className="glass-surface rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          {cfg.title}
        </h4>
        <span className="text-xs text-slate-500 dark:text-slate-400">{cfg.note}</span>
      </div>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-2">
        {cfg.steps.map((step, i) => (
          <div key={step} className="flex flex-1 items-center gap-2">
            <div className="flex w-full items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 px-3 py-3 text-center text-xs font-medium text-slate-800 shadow-xs dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200">
              <span className="font-mono tabular-nums text-[11px] text-blue-600 dark:text-blue-400">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="ml-2 truncate">{step}</span>
            </div>
            {i < cfg.steps.length - 1 && (
              <svg
                className="hidden h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500 sm:block"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 8h9m0 0-3-3m3 3-3 3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
