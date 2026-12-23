import type { PlaygroundTemplate, Subject, Topic } from '../types/curriculum';
import { SUBJECTS_PART_1 } from './subjectsPart1';
import { SUBJECT_DSA } from './subjectsDsa';
import { SUBJECTS_PART_2 } from './subjectsPart2';
import { SUBJECTS_PART_3 } from './subjectsPart3';

export const SUBJECTS: Subject[] = [
  ...SUBJECTS_PART_1,
  SUBJECT_DSA,
  ...SUBJECTS_PART_2,
  ...SUBJECTS_PART_3,
];

export interface SearchHit {
  subject: Subject;
  topic: Topic;
  matchSnippet: string;
}

export function searchCurriculum(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const hits: SearchHit[] = [];
  for (const subject of SUBJECTS) {
    for (const topic of subject.topics) {
      const haystack = [
        subject.title,
        subject.tagline,
        topic.title,
        topic.level,
        topic.summary,
        topic.analogy,
        ...topic.keyPoints,
        ...topic.sections.flatMap((s) => [s.heading, s.body, ...(s.bullets ?? [])]),
      ]
        .join(' ')
        .toLowerCase();

      if (haystack.includes(q)) {
        hits.push({
          subject,
          topic,
          matchSnippet: topic.summary,
        });
      }
    }
  }
  return hits.slice(0, 18);
}

export interface FlashcardItem {
  id: string;
  subjectId: string;
  subjectTitle: string;
  level: string;
  front: string;
  back: string;
  hint: string;
}

export function getAllFlashcards(): FlashcardItem[] {
  const cards: FlashcardItem[] = [];
  for (const subject of SUBJECTS) {
    for (const topic of subject.topics) {
      cards.push({
        id: `fc-${subject.id}-${topic.id}`,
        subjectId: subject.id,
        subjectTitle: subject.shortTitle,
        level: topic.level,
        front: topic.title,
        back: `${topic.summary}\n\nAnalogy: ${topic.analogy}`,
        hint: topic.keyPoints[0] ?? 'Focus on the core real-world intuition.',
      });
    }
  }
  return cards;
}

export interface RoadmapStage {
  stage: string;
  title: string;
  subtitle: string;
  subjectIds: string[];
}

export const LEARNING_ROADMAP: RoadmapStage[] = [
  {
    stage: 'Phase 1',
    title: 'Hardware & Core CS Foundations',
    subtitle: 'Understand how bits, memory, CPUs, and operating systems power every line of code.',
    subjectIds: ['digital-logic-coa', 'operating-systems', 'dbms-sql'],
  },
  {
    stage: 'Phase 2',
    title: 'Algorithms, Networking & Formal Theory',
    subtitle: 'Build problem-solving speed, understand the Internet, and see how compilers translate code.',
    subjectIds: ['data-structures-algorithms', 'computer-networks', 'theory-of-computation', 'compiler-design'],
  },
  {
    stage: 'Phase 3',
    title: 'Modern Software, Web, Cloud & Security',
    subtitle: 'Design resilient architectures, ship full-stack products, deploy to the cloud, and secure them.',
    subjectIds: ['software-engineering', 'fullstack-web-dev', 'cloud-computing', 'cybersecurity'],
  },
  {
    stage: 'Phase 4',
    title: 'Aptitude & Interview Mastery',
    subtitle: 'Sharpen quantitative reasoning, whiteboard communication, and behavioral storytelling.',
    subjectIds: ['aptitude-interviews'],
  },
];

export const PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  {
    id: 'binary-search',
    title: 'Binary Search',
    description: 'Find a target in O(log n) time inside a sorted list.',
    python: `def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    steps = 0
    while left <= right:
        steps += 1
        mid = left + (right - left) // 2
        if arr[mid] == target:
            return mid, steps
        if arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1, steps

nums = [2, 7, 11, 15, 23, 38, 45, 56, 72, 91]
idx, steps = binary_search(nums, 45)
print(f"Found 45 at index {idx} in {steps} steps!")`,
    javascript: `function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1, steps = 0;
  while (left <= right) {
    steps++;
    const mid = left + Math.floor((right - left) / 2);
    if (arr[mid] === target) return { index: mid, steps };
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return { index: -1, steps };
}

const nums = [2, 7, 11, 15, 23, 38, 45, 56, 72, 91];
const result = binarySearch(nums, 45);
console.log(\`Found 45 at index \${result.index} in \${result.steps} steps!\`);`,
  },
  {
    id: 'coin-change',
    title: 'Coin Change (DP)',
    description: 'Dynamic programming to find minimum coins for a target amount.',
    python: `def coin_change(coins, amount):
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if a >= c:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amount] > amount else dp[amount]

for target in [6, 11, 15]:
    print(f"Amount {target} -> min coins:", coin_change([1, 3, 4], target))`,
    javascript: `function coinChange(coins, amount) {
  const dp = Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (a >= c) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}

for (const target of [6, 11, 15]) {
  console.log(\`Amount \${target} -> min coins:\`, coinChange([1, 3, 4], target));
}`,
  },
  {
    id: 'bfs-graph',
    title: 'Graph BFS Shortest Path',
    description: 'Breadth-First Search traversing a social network graph.',
    python: `from collections import deque

graph = {
    "A": ["B", "C"],
    "B": ["A", "D", "E"],
    "C": ["A", "F"],
    "D": ["B"],
    "E": ["B", "F"],
    "F": ["C", "E"],
}

def bfs_shortest(start, goal):
    q = deque([(start, [start])])
    visited = {start}
    while q:
        node, path = q.popleft()
        if node == goal:
            return path
        for nxt in graph[node]:
            if nxt not in visited:
                visited.add(nxt)
                q.append((nxt, path + [nxt]))
    return None

print("Shortest path A -> F:", " -> ".join(bfs_shortest("A", "F")))`,
    javascript: `const graph = {
  A: ["B", "C"],
  B: ["A", "D", "E"],
  C: ["A", "F"],
  D: ["B"],
  E: ["B", "F"],
  F: ["C", "E"],
};

function bfsShortest(start, goal) {
  const queue = [[start, [start]]];
  const visited = new Set([start]);
  while (queue.length > 0) {
    const [node, path] = queue.shift();
    if (node === goal) return path;
    for (const nxt of graph[node]) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push([nxt, [...path, nxt]]);
      }
    }
  }
  return null;
}

console.log("Shortest path A -> F:", bfsShortest("A", "F").join(" -> "));`,
  },
  {
    id: 'scratchpad',
    title: 'Blank Scratchpad',
    description: 'Test any idea freely.',
    python: `# Write your Python 3 code here
squares = [n * n for n in range(1, 8)]
print("Squares:", squares)
print("Sum:", sum(squares))`,
    javascript: `// Write your JavaScript code here
const squares = Array.from({ length: 7 }, (_, i) => (i + 1) ** 2);
console.log("Squares:", squares);
console.log("Sum:", squares.reduce((a, b) => a + b, 0));`,
  },
];

export function countTotalTopics(): number {
  return SUBJECTS.reduce((sum, s) => sum + s.topics.length, 0);
}
