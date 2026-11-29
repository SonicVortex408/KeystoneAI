// Short skill checks. Passing (all answers right first try) records "skill check"
// evidence of strength 2. Questions test understanding, not trivia.

export type Question = { q: string; options: string[]; answer: number; why: string };
export type Check = { skillId: string; questions: Question[] };

export const CHECKS: Check[] = [
  {
    skillId: "javascript",
    questions: [
      { q: "What does `[1, 2, 3].map(async (x) => x * 2)` return?", options: ["[2, 4, 6]", "An array of three Promises", "A Promise of [2, 4, 6]", "undefined"], answer: 1, why: "An async callback always returns a Promise, so map collects three of them. Wrap with Promise.all to get values." },
      { q: "Inside a loop `for (var i = 0; i < 3; i++) setTimeout(() => log(i))`, what is logged?", options: ["0 1 2", "3 3 3", "0 0 0", "undefined ×3"], answer: 1, why: "`var` is function-scoped: all three closures share one `i`, which is 3 when they run. `let` would log 0 1 2." },
      { q: "Which comparison is true?", options: ["[] === []", "NaN === NaN", "null == undefined", "'2' === 2"], answer: 2, why: "Loose equality treats null and undefined as equal to each other and nothing else." },
    ],
  },
  {
    skillId: "react",
    questions: [
      { q: "Why does React need a `key` on list items?", options: ["For CSS styling", "To match items between renders so state stays with the right element", "To make items focusable", "It's required by JSX syntax"], answer: 1, why: "Keys let reconciliation track identity when the list reorders." },
      { q: "`setCount(count + 1)` twice in one handler increments by…", options: ["2", "1", "0", "It throws"], answer: 1, why: "Both calls read the same `count` from that render. Use the updater form `setCount(c => c + 1)`." },
      { q: "An effect with an empty dependency array runs…", options: ["On every render", "Only after the first render (and cleanup on unmount)", "Never", "Before the first render"], answer: 1, why: "No dependencies means nothing can change to re-trigger it." },
    ],
  },
  {
    skillId: "sql",
    questions: [
      { q: "Which clause filters groups after aggregation?", options: ["WHERE", "HAVING", "ORDER BY", "LIMIT"], answer: 1, why: "WHERE filters rows before grouping; HAVING filters the grouped result." },
      { q: "A LEFT JOIN from customers to orders returns…", options: ["Only customers with orders", "Every customer, with NULLs where there are no orders", "Every order", "The Cartesian product"], answer: 1, why: "Every row from the left table is kept." },
      { q: "An index on `orders(customer_id)` mainly speeds up…", options: ["Inserts", "Lookups and joins on customer_id", "Every query", "Deletes of other columns"], answer: 1, why: "Indexes help reads that filter or join on the indexed column; they slightly slow writes." },
    ],
  },
  {
    skillId: "python",
    questions: [
      { q: "What's wrong with `def add(x, items=[])`?", options: ["Nothing", "The default list is shared across calls", "Lists can't be defaults", "It's a syntax error"], answer: 1, why: "Defaults are evaluated once. Use `items=None` and create the list inside." },
      { q: "`{x: x*x for x in range(3)}` produces…", options: ["[0, 1, 4]", "{0: 0, 1: 1, 2: 4}", "{0, 1, 4}", "An error"], answer: 1, why: "That's a dict comprehension." },
      { q: "Which is the idiomatic way to read a file so it always closes?", options: ["f = open(p); f.read()", "with open(p) as f: f.read()", "open(p).read(); del f", "os.read(p)"], answer: 1, why: "The context manager closes the file even if an exception is raised." },
    ],
  },
  {
    skillId: "dsa-core",
    questions: [
      { q: "Checking whether any two numbers in an array sum to k is best done in…", options: ["O(n²) with two loops", "O(n) with a hash set", "O(log n)", "O(n³)"], answer: 1, why: "For each x, check whether k − x has been seen." },
      { q: "Average lookup time in a hash map is…", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: 0, why: "Amortised constant time, assuming a decent hash function." },
      { q: "A sliding window is the natural fit for…", options: ["Longest substring without repeating characters", "Shortest path in a graph", "Sorting", "Matrix multiplication"], answer: 0, why: "Expand the right edge, shrink the left when the constraint breaks." },
    ],
  },
  {
    skillId: "ml-fundamentals",
    questions: [
      { q: "Training accuracy 99%, validation 70%. Most likely…", options: ["Underfitting", "Overfitting", "Data is perfect", "Learning rate too low"], answer: 1, why: "A large train/validation gap means the model memorised the training set." },
      { q: "You scale features using the mean of the whole dataset before splitting. That's…", options: ["Fine", "Data leakage", "Required", "Regularisation"], answer: 1, why: "Test-set statistics leaked into training. Fit the scaler on the training split only." },
      { q: "On a dataset that's 95% one class, the most honest single metric is usually…", options: ["Accuracy", "F1 or PR-AUC", "Training loss", "R²"], answer: 1, why: "Predicting the majority class gives 95% accuracy and no insight." },
    ],
  },
  {
    skillId: "rest-apis",
    questions: [
      { q: "A client sends valid JSON with a missing required field. Respond with…", options: ["200", "400 or 422", "404", "500"], answer: 1, why: "It's the client's error: the request was understood but invalid." },
      { q: "Which method should be idempotent?", options: ["POST", "PUT", "Both", "Neither"], answer: 1, why: "PUT replaces a resource, so repeating it gives the same result." },
      { q: "The user is logged in but not allowed to see this resource:", options: ["401", "403", "404", "409"], answer: 1, why: "401 means not authenticated; 403 means authenticated but forbidden." },
    ],
  },
  {
    skillId: "statistics",
    questions: [
      { q: "A p-value of 0.03 means…", options: ["3% chance the null is true", "Data this extreme would occur 3% of the time if the null were true", "97% chance the effect is real", "The effect is large"], answer: 1, why: "It's a statement about the data under the null, not about the hypothesis." },
      { q: "Which is most affected by outliers?", options: ["Median", "Mean", "Mode", "Interquartile range"], answer: 1, why: "The mean uses every value's magnitude." },
      { q: "Ice-cream sales and drownings are correlated. This shows…", options: ["Ice cream causes drowning", "A likely confounder (summer heat)", "Nothing at all", "Reverse causation"], answer: 1, why: "Correlation alone doesn't establish causation; a shared cause is likely." },
    ],
  },
  {
    skillId: "git",
    questions: [
      { q: "You committed to main by mistake but haven't pushed. Safest fix?", options: ["Delete the repo", "Create a branch at HEAD, then reset main to origin/main", "git push --force", "Edit .git by hand"], answer: 1, why: "The branch keeps your work; main goes back to match the remote." },
      { q: "`git rebase` rewrites…", options: ["Nothing", "Commit history (new commit IDs)", "Only the working tree", "Remote branches automatically"], answer: 1, why: "Rebased commits are new commits — avoid rebasing shared history." },
      { q: "A merge conflict happens when…", options: ["Two branches change the same lines differently", "A file is renamed", "You pull with no changes", "Tests fail"], answer: 0, why: "Git can't choose between the two edits, so it asks you." },
    ],
  },
  {
    skillId: "typescript",
    questions: [
      { q: "What does `unknown` force you to do before using a value?", options: ["Nothing", "Narrow it (typeof, instanceof, a guard)", "Cast to any", "Mark it readonly"], answer: 1, why: "unknown is the type-safe counterpart of any." },
      { q: "`Partial<User>` gives…", options: ["User with every field optional", "Only User's required fields", "A deep copy", "User | null"], answer: 0, why: "A mapped type that adds `?` to each property." },
      { q: "A discriminated union lets you…", options: ["Merge types", "Narrow by checking a shared literal field like `kind`", "Avoid generics", "Disable strict mode"], answer: 1, why: "Switching on the tag narrows each branch." },
    ],
  },
];

export const CHECK_BY_SKILL: Record<string, Check> = Object.fromEntries(CHECKS.map((c) => [c.skillId, c]));
