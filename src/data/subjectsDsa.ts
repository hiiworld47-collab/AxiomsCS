import type { Subject } from '../types/curriculum';

export const SUBJECT_DSA: Subject = {
  id: 'data-structures-algorithms',
  order: '05',
  title: 'Data Structures & Algorithms',
  shortTitle: 'DSA (5 Languages)',
  track: 'code',
  tagline: 'Arrays, linked lists, stacks, queues, trees, graphs, sorting, and DP in C, C++, Java, Python & JS.',
  overview:
    'Data Structures organize information; Algorithms transform it efficiently. Mastering Big-O complexity alongside classic patterns gives you the tools to write fast software and ace technical interviews in your favorite programming language.',
  accentHex: '#2563EB',
  image: '/src/assets/images/subject_algorithms_dsa_1798049522043.jpg',
  diagramId: 'dsa-complexity',
  topics: [
    {
      id: 'arrays-binary-search',
      title: 'Big-O Complexity, Arrays & Binary Search',
      level: 'Basic',
      readTime: '8 min',
      summary:
        'Big-O measures how runtime grows as input size scales. Binary Search uses sorted order to throw away half the search space every single step—finding an item among 1 billion elements in just 30 comparisons.',
      analogy:
        'Looking up “Quantum” in a paper dictionary doesn’t start on page 1. You open the middle, see “M”, and instantly ignore the entire first half—repeating until you land right on the word.',
      sections: [
        {
          heading: 'Understanding Time Complexity Simply',
          body: 'Drop constants and focus on the dominant growth curve as n approaches infinity.',
          table: {
            caption: 'Common Big-O Growth Rates (Fastest to Slowest)',
            headers: ['Notation', 'Name', 'n = 1,000 steps', 'Typical Example'],
            rows: [
              ['O(1)', 'Constant', '1', 'Array index lookup, Hash map get'],
              ['O(log n)', 'Logarithmic', '~10', 'Binary Search, Balanced BST lookup'],
              ['O(n)', 'Linear', '1,000', 'Single loop scan, Two Pointers'],
              ['O(n log n)', 'Linearithmic', '~10,000', 'Merge Sort, Timsort, Heap Sort'],
              ['O(n²)', 'Quadratic', '1,000,000', 'Nested loops, Bubble / Insertion Sort'],
              ['O(2ⁿ)', 'Exponential', '~10³⁰⁰ (huge)', 'Naive recursive subsets / Fibonacci'],
            ],
          },
        },
        {
          heading: 'Binary Search Invariant',
          body: 'Maintain a search window [left, right]. Always compute mid = left + (right - left) / 2 to avoid integer overflow in C, C++, and Java. If arr[mid] < target, discard the left half; if greater, discard the right half.',
        },
      ],
      codeExamples: [
        {
          language: 'c',
          label: 'C',
          code: `#include <stdio.h>

int binarySearch(const int arr[], int n, int target) {
    int left = 0, right = n - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int main(void) {
    int nums[] = {2, 7, 11, 15, 23, 38, 45};
    int n = (int)(sizeof(nums) / sizeof(nums[0]));
    printf("Index of 23: %d\\n", binarySearch(nums, n, 23));
    return 0;
}`,
        },
        {
          language: 'cpp',
          label: 'C++',
          code: `#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int>& arr, int target) {
    int left = 0, right = static_cast<int>(arr.size()) - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int main() {
    vector<int> nums = {2, 7, 11, 15, 23, 38, 45};
    cout << "Index of 23: " << binarySearch(nums, 23) << "\\n";
    return 0;
}`,
        },
        {
          language: 'java',
          label: 'Java',
          code: `public class BinarySearchDemo {
    public static int binarySearch(int[] arr, int target) {
        int left = 0, right = arr.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] nums = {2, 7, 11, 15, 23, 38, 45};
        System.out.println("Index of 23: " + binarySearch(nums, 23));
    }
}`,
        },
        {
          language: 'python',
          label: 'Python',
          code: `def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

nums = [2, 7, 11, 15, 23, 38, 45]
print("Index of 23:", binary_search(nums, 23))`,
        },
        {
          language: 'javascript',
          label: 'JavaScript',
          code: `function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}

const nums = [2, 7, 11, 15, 23, 38, 45];
console.log("Index of 23:", binarySearch(nums, 23));`,
        },
      ],
      keyPoints: [
        'Binary Search runs in O(log n) time and O(1) extra space iteratively.',
        'Always check if the array is sorted before applying binary search—or if the answer space is monotonic.',
        'Use left + (right - left) / 2 instead of (left + right) / 2 to avoid integer overflow.',
      ],
      quiz: {
        id: 'dsa-q1',
        question: 'In a sorted array of 1,024 elements, roughly how many comparisons does Binary Search need in the worst case?',
        options: ['10 comparisons', '512 comparisons', '32 comparisons', '1,024 comparisons'],
        correctIndex: 0,
        explanation: 'log₂(1024) = 10, so Binary Search halves the range at most ~10–11 times.',
      },
    },
    {
      id: 'linked-list-stack-queue',
      title: 'Linked Lists, Stacks & Queues (Reversing a List)',
      level: 'Intermediate',
      readTime: '9 min',
      summary:
        'Linked Lists link dynamic nodes with pointers for O(1) head inserts; Stacks follow LIFO (Last-In, First-Out) and Queues follow FIFO (First-In, First-Out).',
      analogy:
        'A Linked List is a scavenger hunt where every clue points to the next hiding spot. A Stack is a pile of clean dinner plates (take from the top). A Queue is a coffee shop line (first person served first).',
      sections: [
        {
          heading: 'Three-Pointer Reversal Technique',
          body: 'To reverse a singly linked list in O(n) time and O(1) extra memory, walk forward with prev, curr, and nextTemp so you never lose the remainder of the chain while flipping curr.next = prev.',
          bullets: [
            'Array: O(1) random access, O(n) insert at front.',
            'Linked List: O(n) random access, O(1) insert/delete when you already hold the node pointer.',
            'Stack powers Undo/Redo, call stacks, and balanced parenthesis checks; Queue powers BFS and task schedulers.',
          ],
        },
      ],
      codeExamples: [
        {
          language: 'c',
          label: 'C',
          code: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int val;
    struct Node* next;
} Node;

Node* reverseList(Node* head) {
    Node* prev = NULL;
    Node* curr = head;
    while (curr != NULL) {
        Node* nextNode = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nextNode;
    }
    return prev;
}

int main(void) {
    Node c = {3, NULL}, b = {2, &c}, a = {1, &b};
    Node* head = reverseList(&a);
    for (Node* p = head; p != NULL; p = p->next) printf("%d ", p->val);
    printf("\\n");
    return 0;
}`,
        },
        {
          language: 'cpp',
          label: 'C++',
          code: `#include <iostream>
using namespace std;

struct Node {
    int val;
    Node* next;
    Node(int v, Node* n = nullptr) : val(v), next(n) {}
};

Node* reverseList(Node* head) {
    Node* prev = nullptr;
    Node* curr = head;
    while (curr) {
        Node* nextNode = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nextNode;
    }
    return prev;
}

int main() {
    Node c(3), b(2, &c), a(1, &b);
    for (Node* p = reverseList(&a); p; p = p->next) cout << p->val << " ";
    cout << "\\n";
    return 0;
}`,
        },
        {
          language: 'java',
          label: 'Java',
          code: `public class ReverseListDemo {
    static class Node {
        int val;
        Node next;
        Node(int val, Node next) { this.val = val; this.next = next; }
    }

    static Node reverseList(Node head) {
        Node prev = null, curr = head;
        while (curr != null) {
            Node nextNode = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextNode;
        }
        return prev;
    }

    public static void main(String[] args) {
        Node head = new Node(1, new Node(2, new Node(3, null)));
        for (Node p = reverseList(head); p != null; p = p.next) {
            System.out.print(p.val + " ");
        }
    }
}`,
        },
        {
          language: 'python',
          label: 'Python',
          code: `class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def reverse_list(head):
    prev, curr = None, head
    while curr:
        next_node = curr.next
        curr.next = prev
        prev = curr
        curr = next_node
    return prev

head = Node(1, Node(2, Node(3)))
cur = reverse_list(head)
out = []
while cur:
    out.append(str(cur.val))
    cur = cur.next
print(" -> ".join(out))`,
        },
        {
          language: 'javascript',
          label: 'JavaScript',
          code: `class Node {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}

function reverseList(head) {
  let prev = null, curr = head;
  while (curr) {
    const nextNode = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nextNode;
  }
  return prev;
}

const head = new Node(1, new Node(2, new Node(3)));
let p = reverseList(head);
const vals = [];
while (p) { vals.push(p.val); p = p.next; }
console.log(vals.join(" -> "));`,
        },
      ],
      keyPoints: [
        'Fast & Slow pointers (Floyd’s Tortoise & Hare) detect cycles and find the middle node in O(1) space.',
        'Always save nextNode before overwriting curr.next!',
        'Monotonic stacks solve “Next Greater Element” in O(n) time.',
      ],
      quiz: {
        id: 'dsa-q2',
        question: 'Which data structure is naturally best for checking if brackets like "{[()]}" are balanced?',
        options: ['Queue (FIFO)', 'Stack (LIFO)', 'Heap', 'Adjacency Matrix'],
        correctIndex: 1,
        explanation: 'The most recently opened bracket must close first—exactly Last-In, First-Out (Stack) behavior.',
      },
    },
    {
      id: 'trees-graphs-dp',
      title: 'Graphs (BFS), Merge Sort & Dynamic Programming',
      level: 'Advanced',
      readTime: '11 min',
      summary:
        'Dynamic Programming remembers solved subproblems so exponential recursion drops to linear time. Here we compare bottom-up DP (House Robber / Climbing Stairs / Coin Change style) across all 5 languages.',
      analogy:
        'If someone asks “what is 1+1+1+1+1?” and you count 5, then they add “+1” at the end, you don’t recount from zero—you remember 5 and answer 6 immediately. That memory trick is Dynamic Programming.',
      sections: [
        {
          heading: 'Trees, Graphs & Traversals',
          bullets: [
            'DFS (Depth-First Search) uses a Stack/recursion—great for cycles, topological sort, and exploring mazes.',
            'BFS (Breadth-First Search) uses a Queue—guarantees the shortest path in unweighted graphs.',
            'Dijkstra’s Algorithm uses a Min-Heap (Priority Queue) to find shortest paths with non-negative weights in O((V + E) log V).',
          ],
        },
        {
          heading: 'Coin Change — Minimum Coins (Classic DP)',
          body: 'Given coin denominations and a target amount, compute the fewest coins required. dp[a] = min(dp[a], dp[a - coin] + 1).',
        },
      ],
      codeExamples: [
        {
          language: 'c',
          label: 'C',
          code: `#include <stdio.h>

int coinChange(const int coins[], int numCoins, int amount) {
    int dp[1001];
    int INF = amount + 1;
    for (int i = 0; i <= amount; i++) dp[i] = INF;
    dp[0] = 0;

    for (int a = 1; a <= amount; a++) {
        for (int j = 0; j < numCoins; j++) {
            int c = coins[j];
            if (a >= c && dp[a - c] + 1 < dp[a]) {
                dp[a] = dp[a - c] + 1;
            }
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}

int main(void) {
    int coins[] = {1, 3, 4};
    printf("Min coins for 6: %d\\n", coinChange(coins, 3, 6));
    return 0;
}`,
        },
        {
          language: 'cpp',
          label: 'C++',
          code: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int coinChange(const vector<int>& coins, int amount) {
    int INF = amount + 1;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;

    for (int a = 1; a <= amount; ++a) {
        for (int c : coins) {
            if (a >= c) dp[a] = min(dp[a], dp[a - c] + 1);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}

int main() {
    cout << "Min coins for 6: " << coinChange({1, 3, 4}, 6) << "\\n";
    return 0;
}`,
        },
        {
          language: 'java',
          label: 'Java',
          code: `import java.util.Arrays;

public class CoinChangeDP {
    public static int coinChange(int[] coins, int amount) {
        int inf = amount + 1;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, inf);
        dp[0] = 0;

        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (a >= c) {
                    dp[a] = Math.min(dp[a], dp[a - c] + 1);
                }
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }

    public static void main(String[] args) {
        System.out.println("Min coins for 6: " + coinChange(new int[]{1, 3, 4}, 6));
    }
}`,
        },
        {
          language: 'python',
          label: 'Python',
          code: `def coin_change(coins, amount):
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if a >= c:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amount] > amount else dp[amount]

print("Min coins for 6:", coin_change([1, 3, 4], 6))`,
        },
        {
          language: 'javascript',
          label: 'JavaScript',
          code: `function coinChange(coins, amount) {
  const dp = Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (a >= c) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}

console.log("Min coins for 6:", coinChange([1, 3, 4], 6));`,
        },
      ],
      keyPoints: [
        'Greedy picking the largest coin fails on [1, 3, 4] for target 6 (greedy picks 4+1+1=3 coins; DP finds 3+3=2!).',
        'Every DP problem has two ingredients: optimal substructure and overlapping subproblems.',
        'Time complexity of Coin Change DP is O(amount × coins.length), space is O(amount).',
      ],
      quiz: {
        id: 'dsa-q3',
        question: 'Which traversal guarantees the shortest path (fewest edges) between two nodes in an unweighted graph?',
        options: ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'Post-order Traversal', 'QuickSort'],
        correctIndex: 1,
        explanation: 'BFS explores nodes ring-by-ring in increasing distance from the start node, so the first visit is always shortest.',
      },
    },
  ],
};
