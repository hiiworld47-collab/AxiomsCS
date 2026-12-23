import { SUBJECTS } from '../data/curriculum';
import type { Subject, Topic } from '../types/curriculum';

const SYNONYM_MAP: Record<string, string[]> = {
  db: ['dbms', 'database', 'sql', 'acid', 'index', 'normalization'],
  dbms: ['database', 'sql', 'joins', 'b+ tree', 'transaction'],
  sql: ['dbms', 'database', 'joins', 'window', 'query'],
  os: ['operating systems', 'process', 'thread', 'deadlock', 'paging', 'virtual memory'],
  dsa: ['data structures', 'algorithms', 'binary search', 'linked list', 'dp', 'graph', 'bfs'],
  algo: ['algorithms', 'dsa', 'big-o', 'complexity', 'dynamic programming', 'sort'],
  bigo: ['big-o', 'complexity', 'time', 'space', 'logarithmic'],
  net: ['networks', 'tcp', 'udp', 'http', 'dns', 'osi', 'ip', 'subnet'],
  web: ['html', 'css', 'react', 'rest', 'api', 'cors', 'cookies', 'jwt'],
  sec: ['cybersecurity', 'security', 'xss', 'sql injection', 'csrf', 'encryption', 'hashing'],
  auth: ['cookies', 'jwt', 'security', 'password', 'zero trust'],
  cloud: ['docker', 'kubernetes', 'iaas', 'paas', 'saas', 'serverless', 'scaling'],
  k8s: ['kubernetes', 'docker', 'container', 'pod'],
  toc: ['theory of computation', 'dfa', 'nfa', 'turing', 'cfg', 'p vs np'],
  regex: ['regular', 'dfa', 'nfa', 'finite automata', 'lexer'],
  cpu: ['architecture', 'pipeline', 'cache', 'flip-flop', 'gate', 'binary'],
  coa: ['computer architecture', 'digital logic', 'pipeline', 'cache', 'alu'],
  prep: ['interview', 'aptitude', 'star', 'probability', 'system design'],
  js: ['javascript', 'react', 'web', 'node', 'async'],
  py: ['python', 'dsa', 'algorithm'],
};

function normalize(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9\s+#]/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildBigrams(str: string): Set<string> {
  const s = str.replace(/\s+/g, '');
  const out = new Set<string>();
  for (let i = 0; i < s.length - 1; i++) {
    out.add(s.slice(i, i + 2));
  }
  return out;
}

function diceSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return b.includes(a) ? 0.6 : 0;
  const setA = buildBigrams(a);
  const setB = buildBigrams(b);
  let overlap = 0;
  setA.forEach((gram) => {
    if (setB.has(gram)) overlap++;
  });
  return (2 * overlap) / (setA.size + setB.size);
}

function isSubsequence(needle: string, haystack: string): boolean {
  if (needle.length < 2 || needle.length > 18) return false;
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j++) {
    if (haystack[j] === needle[i]) i++;
  }
  return i === needle.length;
}

export interface SmartSearchMatch {
  subject: Subject;
  topic: Topic;
  score: number;
  matchPercent: number;
  matchReason: string;
  snippet: string;
}

export function smartSearchCurriculum(rawQuery: string, limit = 16): SmartSearchMatch[] {
  const cleaned = normalize(rawQuery);
  if (!cleaned) return [];

  const tokens = cleaned.split(' ').filter(Boolean);
  const expandedTerms = new Set<string>(tokens);
  for (const tok of tokens) {
    const syns = SYNONYM_MAP[tok];
    if (syns) syns.forEach((s) => expandedTerms.add(s));
  }

  const matches: SmartSearchMatch[] = [];

  for (const subject of SUBJECTS) {
    const subjText = normalize(`${subject.title} ${subject.shortTitle} ${subject.tagline} ${subject.overview}`);

    for (const topic of subject.topics) {
      const titleNorm = normalize(topic.title);
      const summaryNorm = normalize(topic.summary);
      const analogyNorm = normalize(topic.analogy);
      const bodyNorm = normalize(
        [
          ...topic.keyPoints,
          ...topic.sections.flatMap((s) => [s.heading, s.body ?? '', ...(s.bullets ?? [])]),
          ...(topic.codeExamples?.map((c) => c.label) ?? []),
        ].join(' ')
      );

      let score = 0;
      let reason = 'Concept match';

      // Exact phrase boosts
      if (titleNorm.includes(cleaned)) {
        score += 100;
        reason = 'Exact title match';
      } else if (subjText.includes(cleaned)) {
        score += 55;
        reason = 'Subject match';
      } else if (summaryNorm.includes(cleaned)) {
        score += 48;
        reason = 'Summary match';
      } else if (bodyNorm.includes(cleaned)) {
        score += 36;
        reason = 'Inside lesson notes';
      }

      // Token + Synonym + Fuzzy scoring
      const titleWords = titleNorm.split(' ');
      let matchedTokens = 0;

      for (const tok of tokens) {
        if (titleNorm.includes(tok)) {
          score += 30;
          matchedTokens++;
          if (reason === 'Concept match') reason = 'Title keyword match';
          continue;
        }
        if (subjText.includes(tok) || summaryNorm.includes(tok) || bodyNorm.includes(tok)) {
          score += 16;
          matchedTokens++;
          continue;
        }

        // Check synonym match
        const syns = SYNONYM_MAP[tok] ?? [];
        const synHit = syns.some(
          (syn) => titleNorm.includes(syn) || subjText.includes(syn) || bodyNorm.includes(syn)
        );
        if (synHit) {
          score += 20;
          matchedTokens++;
          reason = `Related to “${tok}”`;
          continue;
        }

        // Fuzzy typo-tolerant similarity against title words
        let bestFuzzy = 0;
        for (const w of titleWords) {
          bestFuzzy = Math.max(bestFuzzy, diceSimilarity(tok, w));
        }
        if (bestFuzzy >= 0.52) {
          score += Math.round(bestFuzzy * 26);
          matchedTokens++;
          reason = 'Fuzzy match';
          continue;
        }

        if (tok.length >= 4 && isSubsequence(tok, titleNorm.replace(/\s+/g, ''))) {
          score += 12;
          matchedTokens++;
          reason = 'Close spelling match';
        }
      }

      // Subtle bonus for expanded synonym terms appearing in analogy or body
      expandedTerms.forEach((term) => {
        if (!tokens.includes(term) && (titleNorm.includes(term) || analogyNorm.includes(term))) {
          score += 8;
        }
      });

      if (score >= 12 || (tokens.length > 0 && matchedTokens > 0)) {
        const matchPercent = Math.min(99, Math.max(42, Math.round((score / (tokens.length * 45 + 60)) * 100 + 28)));
        matches.push({
          subject,
          topic,
          score,
          matchPercent,
          matchReason: reason,
          snippet: topic.summary,
        });
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function smartMatchSubject(subject: Subject, rawQuery: string): boolean {
  const cleaned = normalize(rawQuery);
  if (!cleaned) return true;
  const results = smartSearchCurriculum(cleaned, 40);
  return results.some((m) => m.subject.id === subject.id);
}
