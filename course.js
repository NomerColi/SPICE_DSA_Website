// The CS2400 course: its topics in teaching order, and the learner's progress.
// Used by the course pages (index.html) and by every lab page (lab-shell.js), so the order and names live in one place.
// Progress stays in this browser's localStorage (never sent anywhere, no cookies): which labs were opened,
// which games were started, and which topics the learner marked done.

const COURSE = [
  {
    id: "arrays", icon: "[ ]", title: "Arrays",
    blurb: "An array keeps items side by side in memory, so any index is one step away. Growing it or inserting in the middle means shifting or copying everything after.",
    ideas: [
      "<code>a[i]</code> is found by arithmetic (start + i × item size), so reading or writing any index costs the same.",
      "The size is fixed when the array is made. A list that grows (like <code>ArrayList</code>) copies everything into a bigger array when it runs out of room, usually doubling it.",
      "A 2D array is an array of arrays: <code>cube[face][index]</code> picks a row, then a cell in that row.",
      "Two pointers that start at both ends and move inward can replace a nested loop: O(n) instead of O(n<sup>2</sup>).",
    ],
    ops: [["Read or write a[i]", "O(1)"], ["Search an unsorted array", "O(n)"], ["Add at the end (ArrayList)", "O(1) on average"], ["Insert or delete in the middle", "O(n): shift the rest"]],
    java: `int[] a = new int[10];   // fixed size, every cell starts at 0
int size = 0;

// Insert value at index i: shift everything from i one step right first.
for (int k = size; k > i; k--)
    a[k] = a[k - 1];
a[i] = value;
size++;`,
    pitfalls: [
      "The last index is <code>a.length - 1</code>; one more throws ArrayIndexOutOfBoundsException.",
      "Shift from the end backwards when inserting, or you copy one value over all the others.",
      "<code>length</code> is the capacity, not how many cells you have filled.",
    ],
    games: [
      { scene: "Halloween", name: "The Haunted Cube", about: "Ghosts scramble a Rubik's cube stored as int[6][9]. Read faces, follow a turn through the array, and unscramble it as a group." },
      { scene: "ContainerWithMostWater", name: "Container With Most Water", about: "Two pointers walk in from both ends of a row of walls to find the biggest container in one pass." },
    ],
  },
  {
    id: "linked-lists", icon: "→", title: "Linked lists",
    blurb: "Each node holds a value and a reference to the next node. Inserting or deleting only rewires references, but finding the i-th node means walking from the head.",
    ideas: [
      "The list is just a reference to its first node, the head. The last node's next is <code>null</code>.",
      "Nothing is shifted: to insert, point the new node at the rest of the list, then point the previous node at the new one.",
      "There is no <code>a[i]</code>: reaching position i takes i steps.",
      "Reversing a list flips every next reference with three variables: previous, current and next.",
    ],
    ops: [["Insert or delete at the head", "O(1)"], ["Insert after a node you hold", "O(1)"], ["Get or find by index", "O(n)"], ["Delete a node", "O(n) to find the node before it"]],
    java: `class Node {
    int value;
    Node next;
    Node(int value) { this.value = value; }
}

// Insert after prev: link the new node to the rest first, then to prev.
Node node = new Node(42);
node.next = prev.next;
prev.next = node;`,
    pitfalls: [
      "Setting <code>prev.next</code> first loses the rest of the list.",
      "Inserting or deleting at index 0 changes the head; handle it on its own (or use a dummy head node).",
      "Check for <code>null</code> before following <code>next</code>.",
    ],
    games: [{ scene: "PointerPlayground", name: "Pointer Playground", about: "Grab nodes and redirect next pointers to insert, delete and reverse a list while the Java code updates live." }],
  },
  {
    id: "stacks", icon: "≡", title: "Stacks",
    blurb: "Last in, first out: you only ever touch the top. Stacks match brackets, undo actions, run method calls, and turn infix expressions like 1 + 2 * 3 into postfix.",
    ideas: [
      "push puts an item on top, pop takes the top off, peek looks at it without removing it.",
      "An array or a linked list can hold a stack; either way every operation touches only the top.",
      "Infix to postfix: numbers go straight to the output; an operator waits on a helper stack until a lower-or-equal precedence operator arrives.",
      "Postfix needs no brackets: <code>1 2 3 * +</code> is evaluated left to right with one stack.",
    ],
    ops: [["push, pop, peek", "O(1)"], ["isEmpty", "O(1)"], ["Find an item inside", "O(n): not what a stack is for"]],
    java: `Deque<Character> stack = new ArrayDeque<>();
for (char c : text.toCharArray()) {
    if (c == '(' || c == '[' || c == '{') stack.push(c);
    else if (c == ')' || c == ']' || c == '}') {
        if (stack.isEmpty()) return false;          // closer with no opener
        char open = stack.pop();
        if ("([{".indexOf(open) != ")]}".indexOf(c)) return false;
    }
}
return stack.isEmpty();                              // every opener was closed`,
    pitfalls: [
      "pop or peek on an empty stack throws; check <code>isEmpty()</code> first.",
      "Pop the helper stack's remaining operators to the output at the end of the conversion.",
    ],
    games: [{ scene: "BracketTower", name: "Bracket Tower", about: "Push and pop token blocks to build 1 + 2 * 3, convert it to postfix with a helper stack, then replay every operation." }],
  },
  {
    id: "recursion", icon: "↻", title: "Recursion and backtracking",
    blurb: "A recursive method solves a smaller copy of its own problem until it reaches a base case. Backtracking tries a choice, recurses, and undoes the choice when it leads nowhere.",
    ideas: [
      "Every recursive method needs a base case that stops, and a recursive case that moves toward it.",
      "Each call waits on the call stack until the calls it made return; the deepest chain is the stack depth.",
      "Tower of Hanoi: move n − 1 disks aside, move the biggest, move the n − 1 back on top: 2<sup>n</sup> − 1 moves.",
      "Backtracking = choose, explore, un-choose. Stop a path as soon as it breaks a rule (pruning).",
    ],
    ops: [["Tower of Hanoi, n disks", "O(2ⁿ) moves"], ["Naive fibonacci(n)", "O(2ⁿ) calls, depth n"], ["Sudoku / word search backtracking", "Exponential in the worst case; pruning makes it practical"]],
    java: `static void hanoi(int n, char from, char to, char via) {
    if (n == 0) return;                // base case: nothing to move
    hanoi(n - 1, from, via, to);       // clear the way
    System.out.println("Move disk " + n + " from " + from + " to " + to);
    hanoi(n - 1, via, to, from);       // put the rest back on top
}`,
    pitfalls: [
      "A missing or unreachable base case ends in StackOverflowError.",
      "Undo the choice after the recursive call returns, or the next try starts from a dirty state.",
      "Recomputing the same subproblem (like fibonacci) explodes; remember answers you have already found.",
    ],
    games: [
      { scene: "FractalForge", name: "Fractal Forge", about: "Solve Tower of Hanoi with the recursive calls shown, walk a branching hallway like a recursion tree, then trace fibonacci's call stack." },
      { scene: "SudokuSolver", name: "Sudoku Solver", about: "Place digits until a dead end, then backtrack to the latest decision, with the recursion frames on a call stack panel." },
      { scene: "WordSearch", name: "Word Search", about: "Follow neighbours letter by letter through a grid and backtrack out of dead ends to find the daily word." },
    ],
  },
  {
    id: "sorting", icon: "↕", title: "Sorting and searching",
    blurb: "Eight sorting algorithms in one visual language, from local swaps to divide and conquer, then linear and binary search, and how the data's order changes which one wins.",
    ideas: [
      "Simple sorts grow a sorted region one item at a time: O(n<sup>2</sup>) comparisons.",
      "Merge sort and quick sort split the problem in half: about log n levels of O(n) work.",
      "Insertion sort is fast on nearly sorted data; quick sort is slow on already sorted data with a bad pivot.",
      "Binary search halves the range every step, but only works on sorted data.",
    ],
    ops: [["Bubble, selection, insertion sort", "O(n²); insertion is O(n) if nearly sorted"], ["Merge sort", "O(n log n), O(n) extra space"], ["Quick sort", "O(n log n) average, O(n²) worst"], ["Heap sort", "O(n log n), in place"], ["Linear search", "O(n)"], ["Binary search (sorted)", "O(log n)"]],
    java: `static int binarySearch(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;   // avoids int overflow of (lo + hi)
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;                          // not found
}`,
    pitfalls: [
      "Binary search on unsorted data gives wrong answers without any error.",
      "<code>while (lo &lt; hi)</code> instead of <code>&lt;=</code> skips the last candidate.",
      "There is no single best sort: size, how sorted the data is, memory and stability all matter.",
    ],
    lab: { file: "sort-search", name: "SortSearch lab", about: "Animate eight sorts and two searches step by step, compare them side by side, and read the Java signatures." },
    games: [],
  },
  {
    id: "trees", icon: "⋔", title: "Trees",
    blurb: "A tree is nodes joined by parent–child links with no cycles. Binary search trees keep smaller keys on the left and larger on the right, so a search drops half the tree each step when it is balanced.",
    ideas: [
      "Root, parent, child, leaf, height: the height is the longest root-to-leaf path.",
      "Depth-first orders: preorder (node, left, right), inorder (left, node, right), postorder (left, right, node).",
      "Level order visits the tree row by row using a queue.",
      "Inorder on a binary search tree visits the keys in sorted order.",
    ],
    ops: [["BST search, insert, delete", "O(h): O(log n) balanced, O(n) if it degenerates to a line"], ["Any traversal", "O(n)"], ["Find min or max in a BST", "O(h): go all the way left or right"]],
    java: `static void inorder(TreeNode node) {
    if (node == null) return;          // empty subtree
    inorder(node.left);
    System.out.print(node.key + " ");  // visit between the subtrees
    inorder(node.right);
}`,
    pitfalls: [
      "Inserting keys in sorted order makes a BST a linked list: every operation becomes O(n).",
      "Deleting a node with two children: replace it with its inorder successor (smallest key on the right).",
      "Level order needs a queue; recursion gives depth-first order instead.",
    ],
    lab: { file: "trees", name: "Treeverse lab", about: "Predict and animate preorder, inorder, postorder and level order on binary and n-ary trees, then explore subsets as a decision tree." },
    games: [],
  },
  {
    id: "heaps", icon: "△", title: "Heaps and priority queues",
    blurb: "A priority queue serves the most important item first, not the oldest. A binary heap stores it as a complete tree inside an array, with the best item always at the root.",
    ideas: [
      "Heap property: every parent is at least as good as its children (smaller in a min-heap).",
      "Complete tree: filled row by row from the left, so it fits in an array with no gaps.",
      "For index i: parent (i − 1) / 2, children 2i + 1 and 2i + 2.",
      "Add at the end and sift up; remove the root, move the last item to the root and sift down.",
    ],
    ops: [["Peek at the best item", "O(1)"], ["Add", "O(log n): sift up"], ["Remove the best item", "O(log n): sift down"], ["Build a heap from n items", "O(n)"]],
    java: `PriorityQueue<Integer> pq = new PriorityQueue<>();   // min-heap
pq.add(5); pq.add(1); pq.add(3);
pq.peek();   // 1, still in the heap
pq.poll();   // 1, removed; the next poll gives 3

// A max-heap: reverse the order.
PriorityQueue<Integer> max = new PriorityQueue<>(Comparator.reverseOrder());`,
    pitfalls: [
      "A heap is not sorted: only the root is guaranteed to be the best.",
      "Java's PriorityQueue is a min-heap unless you give it a comparator.",
      "Iterating over a PriorityQueue does not give priority order; poll does.",
    ],
    lab: { file: "heaps", name: "Heapverse lab", about: "Insert and remove on a live heap, count the swaps, run a priority queue service desk, and work through Project 2." },
    games: [],
  },
  {
    id: "hashing", icon: "#", title: "Hash tables",
    blurb: "A hash function turns a key into an array index, so a dictionary can find a key without searching. Two keys that land on the same index collide and need a rule for who goes where.",
    ideas: [
      "Direct access: if keys were small numbers, <code>table[key]</code> would be instant but huge. Hashing shrinks the space: <code>index = hash(key) % capacity</code>.",
      "Separate chaining keeps a list in each bucket; open addressing (like linear probing) tries the next slot.",
      "Load factor = items / buckets. Past about 0.75 the table grows and every key is re-hashed.",
      "Equal keys must give equal hash codes; a good hash spreads different keys evenly.",
    ],
    ops: [["put, get, remove", "O(1) on average"], ["Worst case (everything collides)", "O(n)"], ["Resize and rehash", "O(n), rarely, so O(1) amortized"]],
    java: `Map<String, Integer> ages = new HashMap<>();
ages.put("Ada", 36);
ages.put("Alan", 41);
ages.get("Ada");          // 36, found by hashing, not by searching
ages.containsKey("Bob");  // false

// Where a key would go in a table with 8 buckets:
int bucket = Math.abs("Ada".hashCode() % 8);`,
    pitfalls: [
      "Override <code>equals</code> and <code>hashCode</code> together, or equal objects land in different buckets.",
      "A hash table has no order; don't rely on the order you iterate in.",
      "Changing a key's fields after putting it in makes it unfindable.",
    ],
    lab: { file: "hashing", name: "Hashverse lab", about: "From unordered search to direct access to hashing: map keys to buckets, watch collisions, and build a dictionary." },
    games: [{ scene: "Pyraminx", name: "Pyraminx", about: "Store a Pyraminx in a hand-written hash table (key % 6 buckets), then use hashing to solve it." }],
  },
  {
    id: "graphs", icon: "◈", title: "Graphs",
    blurb: "A graph is vertices joined by edges, with no root and possibly cycles. Breadth-first search explores with a queue, depth-first search with a stack, and grids are graphs in disguise.",
    ideas: [
      "Edges can be directed or undirected, weighted or not. A tree is a connected graph with no cycles.",
      "Adjacency matrix: a V × V grid of edges. Adjacency list: each vertex keeps a list of its neighbours.",
      "BFS visits vertices in rings of distance, so it finds the fewest-edge path. DFS goes as deep as it can first.",
      "A grid is a graph: each cell is a vertex, joined to its up, down, left and right neighbours.",
    ],
    ops: [["BFS or DFS", "O(V + E) with lists, O(V²) with a matrix"], ["Is there an edge u–v?", "O(1) matrix, O(degree) list"], ["Space", "O(V²) matrix, O(V + E) list"]],
    java: `List<List<Integer>> adj = ...;            // adjacency list
boolean[] seen = new boolean[n];
Deque<Integer> queue = new ArrayDeque<>();
queue.add(start);
seen[start] = true;                       // mark when added, not when removed
while (!queue.isEmpty()) {
    int v = queue.poll();
    for (int w : adj.get(v))
        if (!seen[w]) { seen[w] = true; queue.add(w); }
}`,
    pitfalls: [
      "Without a visited set, a cycle makes the search run forever.",
      "Mark a vertex visited when you add it to the queue, or it is added many times.",
      "Swap the queue for a stack and BFS becomes DFS.",
    ],
    lab: { file: "graphs", name: "GraphLab", about: "Build graphs, trace BFS and DFS side by side on matrices and adjacency lists, and apply them to LeetCode grid problems." },
    games: [{ scene: "GraphCube", name: "The Graph Cube", about: "The Haunted Cube again, but stored as a graph of 54 facelets and 108 edges: a turn becomes a walk over the graph." }],
  },
];

// What the play page (play.html) shows beside each game: the problem the game is about and the words it uses.
// Keyed by the game's scene name. "Full" is the whole game, starting in the hub.
const GAME_GUIDES = {
  Full: {
    name: "The whole SPICE world",
    problem: [
      "This is the full game, as it runs in a VR headset. You start in the hub, a courtyard of portals. Walk up to a portal and press its Play button to enter that activity.",
      "Every activity also has its own page in the course, next to the topic it teaches. Play it from there if you want the explanation beside the game.",
    ],
    terms: [
      ["Hub", "The starting area. Each portal leads to one activity."],
      ["Back to hub", "In the menu (Tab or M) of any activity. It takes you back to the portals."],
    ],
  },
  Halloween: {
    problem: [
      "A kind ghost's Rubik's cube is haunted. Ghosts dive into its stickers and scramble it, and your group solves it again.",
      "Then you find out how a program keeps the cube: as one 2D array, <code>int[6][9]</code>. Each row is a face and each cell is one sticker. A cell holds a number that stands for its colour. Turning a face only moves numbers from cell to cell.",
      "It is a group game. You type your group number and answer a short test before and after.",
    ],
    terms: [
      ["Array", "A fixed number of cells side by side. You reach any cell by its index in one step."],
      ["Index", "The position of a cell, counting from 0."],
      ["2D array", "An array of arrays. <code>cube[face][index]</code> picks a face, then a sticker on it."],
      ["Facelet", "One coloured sticker. A face has 9, the cube has 54."],
      ["Face order", "0 U (up), 1 R (right), 2 F (front), 3 D (down), 4 L (left), 5 B (back)."],
    ],
  },
  ContainerWithMostWater: {
    problem: [
      "You get a row of vertical lines with different heights. Any two lines and the floor make a container. The water it holds is the distance between the two lines times the shorter line. Which pair holds the most?",
      "The easy answer tries every pair with two nested loops: that is O(n²). The game then shows a faster way. Put one pointer at each end, and each step move the pointer at the shorter line inward. It finds the same answer in one pass: O(n).",
      "Why move the shorter one? The water level is set by the shorter line. Moving the taller one in can only make the container narrower, never taller.",
    ],
    terms: [
      ["Area", "width × the shorter height, where width = j − i."],
      ["Brute force", "Trying every possibility. Simple and correct, but slow."],
      ["Two pointers", "Two indexes that move through the same array, here from both ends toward each other."],
      ["O(n) vs O(n²)", "One pass over the array, versus a pass for every element."],
    ],
  },
  PointerPlayground: {
    problem: [
      "A linked list is a chain of nodes. Each node holds a value and a reference to the next node. Here the nodes float in front of you and the references are beams you can see.",
      "Grab nodes and redirect their next pointers to insert, delete, reverse and merge lists, while the Java code changes with every move. You also compare putting an item at the front of a list with putting it at the front of an array.",
      "Finish with three timed challenges: insert at an index, delete an index, and reverse the whole list.",
    ],
    terms: [
      ["Node", "One element of the list: a value plus <code>next</code>."],
      ["next", "The reference to the following node. The last node's next is <code>null</code>."],
      ["Head", "The first node. The list is just a reference to it."],
      ["Cycle", "When following next brings you back to a node you already passed, so the list never ends."],
    ],
  },
  BracketTower: {
    problem: [
      "A stack is a pile: you add on top and take from the top. Here the stack is a tower of blocks.",
      "First push token blocks to build the expression <code>1 + 2 * 3</code>. Then turn it into postfix (<code>1 2 3 * +</code>), the form a computer can evaluate left to right without brackets, using a helper stack for the operators. Last, replay every push and pop with a wheel and see each step as Java.",
    ],
    terms: [
      ["Stack", "Last in, first out (LIFO): the last block added is the first one out."],
      ["push / pop", "Add to the top / take from the top."],
      ["Infix", "Operators between numbers, like <code>1 + 2</code>. What people write."],
      ["Postfix", "Operators after their numbers, like <code>1 2 +</code>. No brackets needed."],
    ],
  },
  FractalForge: {
    problem: [
      "A recursive method solves a problem by calling itself on a smaller version of the same problem, until it reaches a case it can answer directly.",
      "Solve the Tower of Hanoi: move 3 disks to another peg, one at a time, never putting a bigger disk on a smaller one. The recursive calls appear on a call stack as you go. Then walk a hallway that branches like a recursion tree, and work out how deep the call stack gets for Fibonacci.",
    ],
    terms: [
      ["Recursion", "A method that calls itself."],
      ["Base case", "The small case answered directly, which stops the calls."],
      ["Call stack", "The list of method calls still waiting to finish. The newest is on top."],
      ["Tower of Hanoi", "With n disks it takes 2ⁿ − 1 moves: 7 for 3 disks."],
    ],
  },
  SudokuSolver: {
    problem: [
      "Each row, column and 3×3 box of a Sudoku must hold the digits 1 to 9 once each.",
      "The solver picks an empty cell and you place a digit that is still allowed. When a cell has no allowed digit left, it is a dead end: you backtrack to the latest choice and try its next digit. Each choice is one recursive call, shown on the call stack panel.",
    ],
    terms: [
      ["Backtracking", "Try a choice, keep going, and undo it if it leads to a dead end."],
      ["Constraint", "A rule a choice must follow, here no repeat in a row, column or box."],
      ["Dead end", "A point where no choice is allowed, so an earlier choice was wrong."],
      ["Stack frame", "One call on the call stack, here one cell and the digit being tried."],
    ],
  },
  WordSearch: {
    problem: [
      "Find the daily word in a grid of letters. Start at a cell with the first letter, then step to a neighbour (up, down, left or right) with the next letter.",
      "A cell can only be used once. When no unused neighbour has the next letter, backtrack: go back to the latest cell that still has another choice. This is depth-first search with backtracking.",
    ],
    terms: [
      ["Grid", "A 2D array of letters, <code>board[i][j]</code>."],
      ["Neighbour", "A cell directly up, down, left or right."],
      ["Visited", "Cells already in the current path, which can't be reused."],
      ["Depth-first search", "Go as far as possible along one path before trying another."],
    ],
  },
  Pyraminx: {
    problem: [
      "A Pyraminx is a triangular puzzle with 4 faces of 6 stickers each (24 in all, leaving out the tips). Ghosts scramble it, and you solve it. Touch the kind ghost for a hint.",
      "Then you build how the puzzle is stored: a hash table you write yourself. Each sticker's number is the key, its colour is the value, and <code>key % 6</code> picks one of 6 buckets. Last, you see how hashing solves the puzzle: every position is packed into one number and stored, so a hint is a single lookup.",
    ],
    terms: [
      ["Hash table", "Stores key and value pairs, and finds a key without searching everything."],
      ["Hash function", "Turns a key into a bucket number, here <code>key % 6</code>."],
      ["Bucket", "One slot of the table. It can hold several pairs."],
      ["Collision", "Two keys that land in the same bucket."],
    ],
  },
  GraphCube: {
    problem: [
      "The Haunted Cube again, solved alone this time. But the cube is now stored as a graph instead of an array.",
      "Each of the 54 stickers is a node. An edge joins two stickers that touch, so there are 108 edges. A turn of a face becomes a walk over the graph: colours pass along the stickers around the turning face.",
    ],
    terms: [
      ["Graph", "A set of nodes and the edges that join them."],
      ["Node (vertex)", "One item, here one sticker."],
      ["Edge", "A link between two nodes, here two stickers that touch."],
      ["Neighbour", "A node joined to another by an edge. Every sticker has 4."],
    ],
  },
};

// The controls in every game, in the browser.
const GAME_CONTROLS = [
  ["Click the game", "Locks the mouse so it turns your view. Esc frees it."],
  ["W A S D", "Walk."],
  ["Left click", "Press a button, or hold to grab and drag."],
  ["Space", "Jump."],
  ["Tab or M", "Open the menu: pause, restart, sound and mouse speed."],
  ["[ and ]", "Mouse look slower and faster."],
];

const PROGRESS_KEY = "spice-course-progress";

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; } catch (e) { return {}; }
}

// what is "lab", "game" or "done".
function markProgress(topicId, what, value = true) {
  const progress = loadProgress();
  progress[topicId] = { ...progress[topicId], [what]: value };
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); } catch (e) { /* storage blocked: progress just isn't kept */ }
  return progress;
}

const doneCount = (progress) => COURSE.filter((t) => progress[t.id] && progress[t.id].done).length;
