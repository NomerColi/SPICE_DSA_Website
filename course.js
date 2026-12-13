// The CS2400 course: its topics in teaching order, each topic's quiz, and the games' play times.
// Used by the course pages (index.html), the play page (play.html) and every lab page (lab-shell.js),
// so the order and names live in one place.
//
// Where the text comes from:
//   - Queues, heaps, hashing, trees, graphs, and the backtracking and dynamic-programming parts of recursion:
//     the CS 2400 Midterm 2 review study guide, plus each topic's lab (Heapverse, Hashverse, Treeverse, GraphLab).
//   - Sorting and searching: the SortSearch lab (its comparison table, Java reference and stability notes).
//   - Arrays, linked lists, stacks, and Tower of Hanoi: a general summary, not yet checked against the
//     course's own material (no study guide or lab for them yet).
//
// Quizzes: 5 placeholder questions per topic, to be replaced with the course's own. Questions marked
// "study guide" are the guide's multiple-choice practice questions; the rest are written to match the text.
// A topic counts as done when its quiz is passed (QUIZ_PASS of 5).
//
// Game minutes: the Haunted Cube's 30 is its design length; the rest are estimates until timed in class.

const QUIZ_PASS = 4;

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
    quiz: [
      { q: "What does reading <code>a[500]</code> cost in an array of 1,000 ints?", options: ["O(1)", "O(log n)", "O(n)", "O(500)"], answer: 0, why: "The address is start + 500 × 4 bytes: one calculation, whatever the index." },
      { q: "An array holds 6 items in a capacity of 10. Inserting at index 2 moves how many items?", options: ["0", "2", "4", "6"], answer: 2, why: "Items at indexes 2, 3, 4 and 5 each shift one place right." },
      { q: "When inserting, why shift from the end backwards?", options: ["It is faster", "Going forwards copies one value over all the others", "Java requires it", "It keeps the array sorted"], answer: 1, why: "Copying a[i] to a[i+1] first overwrites a[i+1] before it has moved." },
      { q: "In <code>int[][] cube = new int[6][9]</code>, what is <code>cube[2]</code>?", options: ["One int", "The int[9] array for face 2", "The third column", "An error"], answer: 1, why: "A 2D array is an array of arrays: cube[2] is the whole row for face 2." },
      { q: "Two pointers start at both ends and one moves inward each step. How many steps for n items?", options: ["About n", "About n²", "About log n", "Exactly 2"], answer: 0, why: "Each step moves one pointer closer; they meet after at most n − 1 steps." },
    ],
    games: [
      { scene: "Halloween", name: "The Haunted Cube", minutes: 30, group: true, about: "Ghosts scramble a Rubik's cube stored as int[6][9]. Read faces, follow a turn through the array, and unscramble it." },
      { scene: "ContainerWithMostWater", name: "Container With Most Water", minutes: 10, about: "Two pointers walk in from both ends of a row of walls to find the biggest container in one pass." },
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
    quiz: [
      { q: "What does inserting a new node at the head of a linked list cost?", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], answer: 0, why: "Point the new node at the old head and make it the head: two assignments." },
      { q: "To insert <code>node</code> after <code>prev</code>, which line must come first?", options: ["prev.next = node;", "node.next = prev.next;", "prev = node;", "node = null;"], answer: 1, why: "Setting prev.next first loses the reference to the rest of the list." },
      { q: "What is the last node's <code>next</code>?", options: ["The head", "Itself", "null", "0"], answer: 2, why: "null marks the end of the list." },
      { q: "Why is getting the i-th item O(n) in a linked list?", options: ["Nodes are sorted", "You must walk from the head, one node at a time", "Java copies the list", "Hashing is needed"], answer: 1, why: "Nodes aren't side by side in memory, so there is no address arithmetic like a[i]." },
      { q: "Which is faster on a linked list than on an array?", options: ["Reading index 500", "Inserting at the front", "Binary search", "Finding the length when no size is kept"], answer: 1, why: "The array must shift every item; the list rewires one reference." },
    ],
    games: [{ scene: "PointerPlayground", name: "Pointer Playground", minutes: 20, about: "Grab nodes and redirect next pointers to insert, delete and reverse a list while the Java code updates live." }],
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
    quiz: [
      { q: "You push 1, 2, 3, then pop once. What is on top?", options: ["1", "2", "3", "Nothing"], answer: 1, why: "Pop removes 3, the last pushed, leaving 2 on top." },
      { q: "What is <code>1 + 2 * 3</code> in postfix?", options: ["1 2 + 3 *", "1 2 3 * +", "+ 1 * 2 3", "1 2 3 + *"], answer: 1, why: "* binds tighter, so 2 3 * is computed first, then added to 1." },
      { q: "Checking brackets, which input makes the stack non-empty at the end?", options: ["( )", "( [ ] )", "( ( )", "[ ] { }"], answer: 2, why: "One ( is never closed, so it stays on the stack." },
      { q: "What do push and pop cost?", options: ["O(1)", "O(log n)", "O(n)", "Depends on the item"], answer: 0, why: "Both only touch the top." },
      { q: "Which runs on a stack inside every Java program?", options: ["The garbage collector", "Method calls", "HashMap buckets", "for loops"], answer: 1, why: "Each call is a frame pushed on the call stack and popped when it returns." },
    ],
    games: [{ scene: "BracketTower", name: "Bracket Tower", minutes: 15, about: "Push and pop token blocks to build 1 + 2 * 3, convert it to postfix with a helper stack, then replay every operation." }],
  },
  {
    id: "queues", icon: "⇥", title: "Queues",
    blurb: "A queue is first in, first out: enqueue adds at the rear, dequeue removes from the front. With front and rear references, or a circular array, both are O(1).",
    ideas: [
      "Enqueue adds at the rear; dequeue removes from the front; peek (front) looks at the next item without removing it.",
      "Linked queue: keep front and rear references. Enqueue at the rear and dequeue at the front are both O(1).",
      "Circular array: keep front and size, and wrap an index with <code>(index + 1) % capacity</code>, so dequeue never shifts elements.",
      "Breadth-first search runs on a queue; a priority queue (see Heaps) serves by priority instead of arrival.",
    ],
    ops: [["enqueue, dequeue, peek", "O(1) with a rear pointer or circular-array indices"], ["dequeue with ArrayList remove(0)", "O(n): every item shifts"], ["isEmpty, size", "O(1)"]],
    java: `// Circular-array queue: the rear is worked out from front and size.
void enqueue(T item) {
    if (size == data.length) throw new IllegalStateException("full");
    int rear = (front + size) % data.length;
    data[rear] = item;
    size++;
}

T dequeue() {
    if (size == 0) throw new NoSuchElementException("empty");
    T item = data[front];
    data[front] = null;                     // let the old item be collected
    front = (front + 1) % data.length;      // wrap around, never shift
    size--;
    return item;
}`,
    pitfalls: [
      "<code>rear = rear + 1</code> without <code>% capacity</code> runs off the end of the array instead of wrapping.",
      "After dequeuing the only element of a linked queue, set both front and rear to <code>null</code>.",
      "Handle the edge cases: dequeue from an empty queue (underflow) and enqueue into a full circular array (overflow).",
    ],
    quiz: [
      { q: "Which queue implementation supports O(1) enqueue and dequeue? (study guide)", options: ["ArrayList with remove(0)", "Linked queue with front and rear references", "Sorted array", "Stack"], answer: 1, why: "Both ends are held, so neither operation walks or shifts anything." },
      { q: "A circular queue has capacity 5, front = 2 and size = 3. At which index goes the next item? (study guide)", options: ["1", "2", "0", "4"], answer: 2, why: "(front + size) % capacity = (2 + 3) % 5 = 0." },
      { q: "What should a linked queue do after dequeuing its only remaining element? (study guide)", options: ["Set front to null but keep rear", "Set both front and rear to null", "Move rear to the previous node", "Reset only the size"], answer: 1, why: "A rear left pointing at the removed node would get the next enqueue wrong." },
      { q: "You enqueue A, B, C, then dequeue once. What is at the front?", options: ["A", "B", "C", "Nothing"], answer: 1, why: "First in, first out: A leaves first, B is next." },
      { q: "Which search uses a queue to decide the next vertex?", options: ["Depth-first search", "Breadth-first search", "Binary search", "Linear search"], answer: 1, why: "BFS takes vertices in the order they were found, so it spreads out level by level." },
    ],
    games: [],
  },
  {
    id: "recursion", icon: "↻", title: "Recursion and backtracking",
    blurb: "A recursive method solves a smaller copy of its own problem until it reaches a base case. Backtracking chooses, explores and un-chooses; dynamic programming remembers answers instead of recomputing them.",
    ideas: [
      "Every recursive method needs a base case that stops, and a recursive case that moves toward it. Each waiting call sits on the call stack.",
      "Backtracking is choose, explore, un-choose. Subsets decide include or exclude for each item; undo the choice before trying the other branch.",
      "For n distinct values there are 2<sup>n</sup> subsets and n! permutations, so these searches grow fast.",
      "Dynamic programming: when the same subproblem repeats, store its answer. In Climbing Stairs, dp[i] = the number of ways to reach step i = dp[i − 1] + dp[i − 2].",
    ],
    ops: [["Tower of Hanoi, n disks", "2ⁿ − 1 moves"], ["All subsets / all permutations", "2ⁿ / n! results"], ["Naive fibonacci(n)", "O(2ⁿ) calls, call-stack depth n"], ["Climbing Stairs with DP", "O(n) time, O(1) space"], ["Longest Common Subsequence", "O(m × n) table"]],
    java: `// Subsets: at each index, include nums[index] or leave it out.
static void subsets(int[] nums, int index, List<Integer> current, List<List<Integer>> result) {
    if (index == nums.length) {                 // base case: every number decided
        result.add(new ArrayList<>(current));   // add a copy, not current itself
        return;
    }
    current.add(nums[index]);                   // choose: include it
    subsets(nums, index + 1, current, result);  // explore
    current.remove(current.size() - 1);         // un-choose before the other branch
    subsets(nums, index + 1, current, result);  // explore without it
}`,
    pitfalls: [
      "A missing or unreachable base case ends in StackOverflowError.",
      "Undo the choice after the recursive call returns, or the next branch starts from a dirty state.",
      "Add a copy of the current list to the results; adding the list itself leaves every result pointing at one emptied list.",
      "Recomputing the same subproblem (like fibonacci) explodes; keep answers you have already found.",
    ],
    quiz: [
      { q: "In Climbing Stairs, dp[i] is most naturally defined as: (study guide)", options: ["The cost of step i", "The number of ways to reach step i", "The previous input value", "The height of a tree"], answer: 1, why: "dp[i] = dp[i − 1] + dp[i − 2]: you arrive from one or two steps below." },
      { q: "For n distinct values, how many subsets and permutations are there? (study guide)", options: ["n and n", "2ⁿ and n!", "n² and 2n", "2n and n²"], answer: 1, why: "Each value is in or out (2ⁿ); orders: n choices, then n − 1, and so on (n!)." },
      { q: "In LCS, if text1[i − 1] equals text2[j − 1], dp[i][j] is: (study guide)", options: ["0", "dp[i − 1][j − 1] + 1", "dp[i − 1][j] + dp[i][j − 1]", "max(i, j)"], answer: 1, why: "The matching character extends the best subsequence of both shorter prefixes by one." },
      { q: "What stops a recursive method?", options: ["The call stack filling up", "Its base case", "A for loop", "The garbage collector"], answer: 1, why: "The base case answers directly without calling again." },
      { q: "How many moves does Tower of Hanoi take with 3 disks?", options: ["3", "6", "7", "8"], answer: 2, why: "2³ − 1 = 7." },
    ],
    games: [
      { scene: "FractalForge", name: "Fractal Forge", minutes: 15, about: "Solve Tower of Hanoi with the recursive calls shown, walk a branching hallway like a recursion tree, then trace fibonacci's call stack." },
      { scene: "SudokuSolver", name: "Sudoku Solver", minutes: 15, about: "Place digits until a dead end, then backtrack to the latest decision, with the recursion frames on a call stack panel." },
      { scene: "WordSearch", name: "Word Search", minutes: 10, about: "Follow neighbours letter by letter through a grid and backtrack out of dead ends to find the daily word." },
    ],
  },
  {
    id: "sorting", icon: "↕", title: "Sorting and searching",
    blurb: "Bubble, selection and insertion sort make local moves; merge, quick and heap sort organise the work to scale. Linear search needs no order; binary search is faster but only on sorted data.",
    ideas: [
      "Simple methods grow a trustworthy region one item at a time: bubble sort pushes large values to the end, selection sort places the next minimum, insertion sort inserts into a sorted prefix.",
      "Scalable methods: merge sort sorts halves and merges them in linear time; quick sort partitions around a pivot and recurses; heap sort builds a max heap and moves its root to the end.",
      "A stable sort keeps records with equal keys in their original order, which matters when sorting by several fields.",
      "Binary search discards half the range each step, but only after the array is sorted. Sorting first is an up-front cost that many later searches must justify.",
    ],
    ops: [["Bubble / insertion sort", "O(n) best, O(n²) average and worst, stable"], ["Selection sort", "O(n²) always, not stable"], ["Merge sort", "O(n log n), O(n) extra space, stable"], ["Quick sort", "O(n log n) average, O(n²) worst, not stable"], ["Heap sort", "O(n log n), O(1) extra space, not stable"], ["Linear / binary search", "O(n) / O(log n) on sorted input"]],
    java: `static void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {   // shift larger values right
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;                  // a[0..i] is now sorted
    }
}

static int binarySearch(int[] a, int target) {   // a must be sorted
    int low = 0, high = a.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) low = mid + 1; else high = mid - 1;
    }
    return -1;
}`,
    pitfalls: [
      "Binary search on unsorted data gives wrong answers without any error: check the precondition first.",
      "<code>while (low &lt; high)</code> instead of <code>&lt;=</code> skips the last candidate.",
      "There is no single best sort: input order, size, stability and memory all matter.",
    ],
    quiz: [
      { q: "Which sort runs in O(n) on an already sorted array?", options: ["Selection sort", "Insertion sort", "Heap sort", "Merge sort"], answer: 1, why: "Each new item is already in place, so the inner loop stops at once." },
      { q: "What must be true before binary search?", options: ["The array has no duplicates", "The array is sorted", "The array length is a power of 2", "The target is in the array"], answer: 1, why: "Discarding half only works if order tells you which half can't hold the target." },
      { q: "Which sort has O(n²) worst case but O(n log n) on average?", options: ["Merge sort", "Heap sort", "Quick sort", "Insertion sort"], answer: 2, why: "A bad pivot every time splits n into 1 and n − 1." },
      { q: "What does a stable sort keep?", options: ["The original array", "The relative order of equal keys", "O(1) memory", "The pivot in place"], answer: 1, why: "Records with equal keys stay in the order they came in." },
      { q: "Which sort needs O(n) extra space?", options: ["Merge sort", "Heap sort", "Insertion sort", "Selection sort"], answer: 0, why: "Merging two halves writes into a temporary array." },
    ],
    lab: { file: "sort-search", name: "SortSearch lab", about: "Animate six sorts and two searches step by step, compare them side by side, and read the Java beside each trace." },
    games: [],
  },
  {
    id: "trees", icon: "⋔", title: "Trees",
    blurb: "A binary tree has at most two children per node. A binary search tree adds an order: smaller values on the left, larger on the right, so its inorder traversal is sorted.",
    ideas: [
      "BST rule: values in the left subtree are smaller than the node, values in the right subtree are larger (with a stated duplicate policy).",
      "Preorder (root, left, right) copies a tree; inorder (left, root, right) gives a BST's sorted order; postorder (left, right, root) deletes or computes bottom-up; level-order goes row by row.",
      "Recursive DFS uses the call stack; iterative DFS uses a Stack or Deque. BFS (level-order) uses a queue.",
      "One traversal alone may not determine a tree, but preorder + inorder (or postorder + inorder) does for distinct values: the root comes from preorder, and inorder splits left from right.",
    ],
    ops: [["BST search, insert, delete", "O(log n) average, O(n) worst when the tree is skewed"], ["Any traversal", "O(n): every node visited once"], ["Find min or max in a BST", "O(h): go all the way left or right"]],
    java: `static void inorder(TreeNode node) {
    if (node == null) return;          // empty subtree
    inorder(node.left);
    System.out.print(node.key + " ");  // visit between the subtrees
    inorder(node.right);
}

static void levelOrder(TreeNode root) {
    Deque<TreeNode> queue = new ArrayDeque<>();
    if (root != null) queue.add(root);
    while (!queue.isEmpty()) {
        TreeNode node = queue.remove();
        System.out.print(node.key + " ");
        if (node.left != null) queue.add(node.left);
        if (node.right != null) queue.add(node.right);
    }
}`,
    pitfalls: [
      "Inserting keys in sorted order skews a BST into a list: every operation becomes O(n).",
      "Deleting a node with two children: replace it with its inorder successor or predecessor.",
      "Inorder is defined for binary trees, not for general trees with many children.",
    ],
    quiz: [
      { q: "Which statement is guaranteed for a BST? (study guide)", options: ["Every level is full", "The root is the minimum", "Inorder traversal is sorted when the duplicate policy is respected", "The tree is always balanced"], answer: 2, why: "Left subtree, node, right subtree visits smaller, then equal, then larger values." },
      { q: "Which traversal of a BST produces ascending values? (study guide)", options: ["Preorder", "Postorder", "Inorder", "Level-order"], answer: 2, why: "Inorder visits the left (smaller) subtree before the node." },
      { q: "In a BST, what commonly replaces a deleted node with two children? (study guide)", options: ["The tree root", "The inorder successor or predecessor", "The leftmost leaf of the whole tree", "Any random node"], answer: 1, why: "It is the next (or previous) value, so the BST order still holds." },
      { q: "Which traversal visits a node after both of its children? (study guide)", options: ["Preorder", "Inorder", "Postorder", "Level-order"], answer: 2, why: "Postorder is left, right, root." },
      { q: "Which structure drives a level-order traversal?", options: ["Stack", "Queue", "HashMap", "Recursion"], answer: 1, why: "Children wait in a queue so each row is finished before the next." },
    ],
    lab: { file: "trees", name: "Treeverse lab", about: "Predict and animate preorder, inorder, postorder and level order on binary and n-ary trees, then explore subsets as a decision tree." },
    games: [],
  },
  {
    id: "heaps", icon: "△", title: "Heaps and priority queues",
    blurb: "A binary heap is a complete binary tree stored in an array. A min-heap keeps every parent ≤ its children, so the root is always the next item a priority queue serves.",
    ideas: [
      "Heap property: in a min-heap every parent ≤ its children; in a max-heap every parent ≥ them. The root is the minimum or maximum.",
      "Complete shape: levels fill left to right, so the tree fits in an array. For zero-based index i: parent (i − 1) / 2, left child 2i + 1, right child 2i + 2.",
      "Insert at the end, then sift up. Remove the root by moving the last element to index 0, shrinking the size, then sifting down.",
      "A heap is not a BST: it only orders parent and child, not left and right subtrees. A priority queue serves by priority, not arrival.",
    ],
    ops: [["Peek at the root", "O(1)"], ["Insert, remove min/max", "O(log n): sift along the height"], ["Build from n items (bottom-up heapify)", "O(n)"], ["Heap sort", "O(n log n), in place"]],
    java: `// kth largest: keep the k largest values in a min-heap; its root is the answer.
static int kthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();   // a min-heap
    for (int x : nums) {
        heap.add(x);
        if (heap.size() > k) heap.poll();                  // drop the smallest
    }
    return heap.peek();
}`,
    pitfalls: [
      "Removing the root: move <code>heap[size - 1]</code> to index 0, not <code>heap[size]</code>, which is past the last item.",
      "A heap is not sorted and not a BST: only the root is guaranteed.",
      "Java's PriorityQueue is a min-heap unless you give it <code>Comparator.reverseOrder()</code>.",
    ],
    quiz: [
      { q: "In a zero-based min-heap, where is the parent of index 10? (study guide)", options: ["4", "5", "9", "20"], answer: 0, why: "(10 − 1) / 2 = 4 with integer division." },
      { q: "Removing the root from a heap generally needs which repair? (study guide)", options: ["Rotate left", "Sift down", "Reverse the array", "DFS"], answer: 1, why: "The last item moved to the root sinks until both children are not better." },
      { q: "A max-heap is [9, 7, 8]. After inserting 4, the array is: (study guide)", options: ["[4, 7, 8, 9]", "[9, 7, 8, 4]", "[9, 8, 7, 4]", "[7, 9, 8, 4]"], answer: 1, why: "4 goes at the end; its parent 7 is larger, so no sift-up is needed." },
      { q: "In a zero-based heap array, what is the right child of index 6? (study guide)", options: ["12", "13", "14", "15"], answer: 2, why: "2 × 6 + 2 = 14." },
      { q: "What is the time to build a heap with bottom-up heapify? (study guide)", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: 2, why: "Most nodes are near the bottom and sift only a little; the total is linear." },
    ],
    lab: { file: "heaps", name: "Heapverse lab", about: "Insert and remove on a live heap, count the swaps, run a priority queue service desk, and work through Project 2." },
    games: [],
  },
  {
    id: "hashing", icon: "#", title: "Dictionaries and hashing",
    blurb: "A dictionary maps unique keys to values. A hash table uses a hash function to pick a bucket, so lookups take O(1) on average instead of scanning everything.",
    ideas: [
      "From scanning to jumping: an unordered array is O(n); a sorted one allows O(log n) binary search; a direct-access array is O(1) but needs room for every possible key. Hashing shrinks that space to a few buckets.",
      "A collision (two keys in one bucket) is normal: the table compares keys with <code>equals</code> after finding the bucket. Chaining keeps a list per bucket.",
      "When the load factor (items / buckets) passes its threshold, the table resizes and rehashes every entry.",
      "HashMap stores key–value pairs; HashSet stores keys only. Equal objects must have equal hash codes (the equals/hashCode contract).",
    ],
    ops: [["get, put, remove", "O(1) average, O(n) worst"], ["put on an existing key", "Replaces its value"], ["Resize and rehash", "O(n), rarely: O(1) amortized"]],
    java: `Map<String, Integer> counts = new HashMap<>();
for (String word : words)
    counts.put(word, counts.getOrDefault(word, 0) + 1);   // put on an existing key replaces its value

// The bucket for a key in a table of capacity 7:
int bucket = Math.abs(key.hashCode()) % 7;`,
    pitfalls: [
      "Override <code>equals</code> and <code>hashCode</code> together: if a.equals(b), their hash codes must match.",
      "Don't change the fields used by equals/hashCode while an object is a key: it becomes unreachable in its old bucket.",
      "Unequal objects may share a hash code; that is a collision, not a bug.",
    ],
    quiz: [
      { q: "If two objects are equal according to equals, what must be true? (study guide)", options: ["Their references are identical", "Their hash codes must be equal", "Their class names differ", "Their fields cannot change"], answer: 1, why: "Otherwise equal keys land in different buckets and lookups fail." },
      { q: "Which operations does HashSet use to tell if an element is present? (study guide)", options: ["compareTo only", "equals and hashCode", "ArrayList indexing", "Tree rotations"], answer: 1, why: "hashCode finds the bucket; equals checks the keys inside it." },
      { q: "What happens when a hash table exceeds its load-factor threshold? (study guide)", options: ["It becomes a stack", "It resizes and rehashes entries", "It deletes all collisions", "It sorts every key"], answer: 1, why: "More buckets keep the chains short; each key's bucket must be recomputed." },
      { q: "Which statement about hash codes is valid? (study guide)", options: ["Unequal objects must have different hash codes", "Equal objects must have equal hash codes, but unequal objects may collide", "Every object hashes to its array index", "Hash codes replace equals"], answer: 1, why: "There are more possible objects than int values, so collisions must be allowed." },
      { q: "A HashMap has key k and put(k, newValue) is called. What happens? (study guide)", options: ["A duplicate key is added", "The existing value is replaced", "The map rejects the call", "The key is removed"], answer: 1, why: "Keys are unique; put overwrites the value and returns the old one." },
    ],
    lab: { file: "hashing", name: "Hashverse lab", about: "From unordered search to direct access to hashing: map keys to buckets, watch collisions, and build a dictionary." },
    games: [{ scene: "Pyraminx", name: "Pyraminx", minutes: 25, about: "Store a Pyraminx in a hand-written hash table (key % 6 buckets), then use hashing to solve it." }],
  },
  {
    id: "graphs", icon: "◈", title: "Graphs",
    blurb: "A graph is vertices joined by edges, which may be directed or weighted and may form cycles. BFS explores with a queue, DFS with a stack or recursion, and a visited set keeps both from looping.",
    ideas: [
      "Adjacency list: each vertex lists its neighbours, O(V + E) space, good for sparse graphs. Adjacency matrix: O(1) edge lookup but O(V²) space. In an undirected graph, edge u–v appears in both lists.",
      "BFS processes vertices by increasing distance in edges, so it finds shortest paths in unweighted graphs. Mark a vertex visited when you enqueue it.",
      "A visited set prevents infinite loops and repeated work in cyclic graphs. A grid is a graph too: cells are vertices, up/down/left/right moves are edges.",
      "Directed cycles (Course Schedule): DFS with three states (unvisited, visiting, done). An edge to a vertex still visiting is a cycle.",
    ],
    ops: [["BFS or DFS", "O(V + E) with an adjacency list"], ["Is there an edge u–v?", "O(1) matrix, O(degree) list"], ["Space", "O(V²) matrix, O(V + E) list"]],
    java: `List<List<Integer>> adj = ...;            // adjacency list
boolean[] visited = new boolean[n];
Deque<Integer> queue = new ArrayDeque<>();
queue.add(start);
visited[start] = true;                    // mark when enqueued, not when removed
while (!queue.isEmpty()) {
    int u = queue.remove();
    for (int v : adj.get(u))
        if (!visited[v]) { visited[v] = true; queue.add(v); }
}`,
    pitfalls: [
      "Marking visited only when a vertex is removed lets it be enqueued many times.",
      "A visited set alone can't find a directed cycle such as 0 → 1 → 0; track which vertices are still on the current DFS path.",
      "For an undirected graph, add the edge to both endpoints' lists.",
    ],
    quiz: [
      { q: "Using BFS on a graph, which structure controls the next vertex processed? (study guide)", options: ["Queue", "Stack", "Priority queue", "HashMap"], answer: 0, why: "BFS takes vertices first in, first out." },
      { q: "What is the main purpose of a visited set in graph traversal? (study guide)", options: ["Sort vertices", "Prevent repeated processing and cycles", "Store edge weights", "Balance the graph"], answer: 1, why: "Without it a cycle sends the search around forever." },
      { q: "For a sparse graph, which representation usually uses O(V + E) space? (study guide)", options: ["Adjacency list", "Adjacency matrix", "Full distance matrix", "Sorted edge table only"], answer: 0, why: "It stores only the edges that exist." },
      { q: "Which representation gives O(1) edge lookup but needs O(V²) space? (study guide)", options: ["Adjacency list", "Adjacency matrix", "Stack of vertices", "Queue of edges"], answer: 1, why: "A V × V grid has a cell for every possible edge." },
      { q: "In three-state DFS, what does an edge to a vertex in the visiting state mean? (study guide)", options: ["A directed cycle", "A completed component", "A valid heap", "A disconnected vertex"], answer: 0, why: "That vertex is still on the current path, so the edge closes a loop." },
    ],
    lab: { file: "graphs", name: "GraphLab", about: "Build graphs, trace BFS and DFS side by side on matrices and adjacency lists, and apply them to LeetCode grid problems." },
    games: [{ scene: "GraphCube", name: "The Graph Cube", minutes: 30, about: "The Haunted Cube again, but stored as a graph of 54 facelets and 108 edges: a turn becomes a walk over the graph." }],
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
      "A kind ghost's Rubik's cube is haunted. Ghosts dive into its stickers and scramble it, and you solve it again.",
      "Then you find out how a program keeps the cube: as one 2D array, <code>int[6][9]</code>. Each row is a face and each cell is one sticker. A cell holds a number that stands for its colour. Turning a face only moves numbers from cell to cell.",
      "You answer a short test before and after. On this site you play on your own, as your account; in class the VR version is played in groups.",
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
const ACCOUNT_KEY = "spice-account";
const AFTER_SIGN_IN_KEY = "spice-after-sign-in";

// Every page needs a signed-in account, so progress and the web games' runs always belong to a student.
// Without one this sends the visitor to the Account page, remembering where they were going.
function requireAccount() {
  try {
    const a = JSON.parse(localStorage.getItem(ACCOUNT_KEY));
    if (a && a.key) return true;
    sessionStorage.setItem(AFTER_SIGN_IN_KEY, location.pathname + location.search + location.hash);
  } catch (e) { /* storage blocked: the Account page says it can't keep a sign-in */ }
  location.replace("/index.html#/account");
  return false;
}

// Progress, kept in this browser's localStorage (no cookies) and, when signed in, in the student's
// SPICE account (account.js): { v: 2, topics: { <topicId>: { lab, quiz } }, games: { <Scene>: { played, completed } } }.
// The web games write games[<Scene>].completed themselves when an activity is finished (SpiceWeb.jslib in
// the Unity project), and the account brings in what was finished in a headset.
function loadProgress() {
  let p;
  try { p = JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; } catch (e) { p = {}; }
  if (p.v !== 2) {
    // The first version kept { <topicId>: { lab, game, done } } at the top level; only "lab" still means the same.
    const topics = {};
    for (const t of COURSE) if (p[t.id] && p[t.id].lab) topics[t.id] = { lab: true };
    p = { v: 2, topics, games: p.games || {} };
  }
  p.topics = p.topics || {};
  p.games = p.games || {};
  return p;
}

function saveProgress(p) {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch (e) { /* storage blocked: progress just isn't kept */ }
  if (typeof onProgressSaved === "function") onProgressSaved(p); // account.js, on the course pages only
  return p;
}

function markLab(topicId) {
  const p = loadProgress();
  p.topics[topicId] = { ...p.topics[topicId], lab: true };
  return saveProgress(p);
}

function markGamePlayed(scene) {
  const p = loadProgress();
  p.games[scene] = { completed: false, ...p.games[scene], played: true };
  return saveProgress(p);
}

// The best score is kept.
function markQuiz(topicId, score) {
  const p = loadProgress();
  const t = p.topics[topicId] || {};
  p.topics[topicId] = { ...t, quiz: Math.max(score, t.quiz || 0) };
  return saveProgress(p);
}

// A topic's parts: its lab (opened), each game (finished), and its quiz (passed).
function topicState(topic, p) {
  const t = p.topics[topic.id] || {};
  const games = topic.games.map((g) => ({ ...g, ...(p.games[g.scene] || {}) }));
  const quizPassed = (t.quiz || 0) >= QUIZ_PASS;
  const parts = [quizPassed, ...games.map((g) => !!g.completed)];
  if (topic.lab) parts.push(!!t.lab);
  return { lab: !!t.lab, quiz: t.quiz, quizPassed, games, done: parts.filter(Boolean).length, total: parts.length };
}

const doneCount = (p) => COURSE.filter((t) => topicState(t, p).quizPassed).length;
