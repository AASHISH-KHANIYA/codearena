/**
 * mockData.js
 * Contains only static configuration data (rank tiers, categories, difficulties).
 * All runtime data (users, matches, leaderboard, etc.) comes from the API.
 */

/* ── Rank tiers (config only, no fake users) ── */
export const RANKS = [
  { name: 'Bronze',   color: 'var(--rank-bronze)',   min: 0,    max: 999,   icon: '🥉' },
  { name: 'Silver',   color: 'var(--rank-silver)',   min: 1000, max: 1299,  icon: '🥈' },
  { name: 'Gold',     color: 'var(--rank-gold)',     min: 1300, max: 1599,  icon: '🥇' },
  { name: 'Platinum', color: 'var(--rank-platinum)', min: 1600, max: 1899,  icon: '◆' },
  { name: 'Diamond',  color: 'var(--rank-diamond)',  min: 1900, max: 2199,  icon: '◈' },
  { name: 'Master',   color: 'var(--rank-master)',   min: 2200, max: 2499,  icon: '✦' },
  { name: 'Legend',   color: 'var(--rank-legend)',   min: 2500, max: 9999,  icon: '✪' },
];

export const PLAYSTYLES = [
  { id: 'speedster',    label: 'Speedster',     blurb: 'Lightning-fast first solves' },
  { id: 'optimizer',    label: 'Optimizer',     blurb: 'Pursues optimal complexity' },
  { id: 'strategist',   label: 'Strategist',    blurb: 'Plans before typing' },
  { id: 'clutchmaster', label: 'Clutch Master', blurb: 'Wins under final-second pressure' },
];

export const CATEGORIES = [
  { id: 'dsa',      label: 'DSA',              short: 'DSA', desc: 'Algorithms & data structures', accent: '#f5d061' },
  { id: 'ml',       label: 'Machine Learning', short: 'ML',  desc: 'Models, math, data',           accent: '#8ab8ff' },
  { id: 'ai',       label: 'AI',               short: 'AI',  desc: 'Search, logic, agents',        accent: '#c084fc' },
  { id: 'backend',  label: 'Backend',          short: 'BE',  desc: 'APIs, systems, services',      accent: '#3fb27f' },
  { id: 'frontend', label: 'Frontend',         short: 'FE',  desc: 'UI, state, DOM',               accent: '#ff7a59' },
];

export const DIFFICULTIES = {
  easy:   { label: 'Easy',   color: 'var(--success)' },
  medium: { label: 'Medium', color: 'var(--warning)' },
  hard:   { label: 'Hard',   color: 'var(--danger)'  },
  expert: { label: 'Expert', color: '#c084fc'        },
};

const RANK_DIFFICULTY = {
  Bronze: 'easy',   Silver: 'easy',
  Gold:   'medium', Platinum: 'medium',
  Diamond: 'hard',
  Master: 'expert', Legend: 'expert',
};

export function difficultyForRank(rank) {
  return RANK_DIFFICULTY[rank] || 'easy';
}

/* ── Problem bank (used for solo/room games via backend) ── */
export const PROBLEMS = [
  {
    id: 'two-sum', category: 'dsa', difficulty: 'easy', title: 'Two Sum',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to target.\n\nYou may assume each input has exactly one solution. Return [smallerIndex, largerIndex].`,
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]' },
      { input: 'nums = [3, 2, 4], target = 6',       output: '[1, 2]' },
    ],
    constraints: ['2 ≤ nums.length ≤ 10⁴', '-10⁹ ≤ nums[i] ≤ 10⁹'],
    functionName: 'twoSum',
    starter: {
      javascript: `function twoSum(nums, target) {\n  // your code here\n}`,
      python: `def two_sum(nums, target):\n    pass`,
      cpp: `class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // your code here\n    }\n};`,
      java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // your code here\n    }\n}`,
    },
    testCases: [
      { input: [[2, 7, 11, 15], 9], output: [0, 1] },
      { input: [[3, 2, 4], 6],      output: [1, 2] },
      { input: [[3, 3], 6],         output: [0, 1] },
    ],
  },
  {
    id: 'reverse-string', category: 'dsa', difficulty: 'easy', title: 'Reverse String',
    description: 'Given a string `s`, return its reverse.',
    examples: [{ input: 's = "hello"', output: '"olleh"' }],
    constraints: ['1 ≤ s.length ≤ 10⁵'],
    functionName: 'reverseString',
    starter: {
      javascript: `function reverseString(s) {\n  // your code here\n}`,
      python: `def reverse_string(s):\n    pass`,
      cpp: `string reverseString(string s) { return ""; }`,
      java: `class Solution { public String reverseString(String s) { return ""; } }`,
    },
    testCases: [
      { input: ['hello'], output: 'olleh' },
      { input: ['code'],  output: 'edoc' },
      { input: ['a'],     output: 'a' },
    ],
  },
  {
    id: 'longest-substring', category: 'dsa', difficulty: 'medium', title: 'Longest Substring Without Repeating Characters',
    description: 'Given a string `s`, return the length of the longest substring without repeating characters.',
    examples: [{ input: 's = "abcabcbb"', output: '3' }],
    constraints: ['0 ≤ s.length ≤ 5·10⁴'],
    functionName: 'lengthOfLongestSubstring',
    starter: {
      javascript: `function lengthOfLongestSubstring(s) {\n  // your code here\n}`,
      python: `def length_of_longest_substring(s): pass`,
      cpp: `int lengthOfLongestSubstring(string s) { return 0; }`,
      java: `class Solution { public int lengthOfLongestSubstring(String s) { return 0; } }`,
    },
    testCases: [
      { input: ['abcabcbb'], output: 3 },
      { input: ['bbbbb'],    output: 1 },
      { input: ['pwwkew'],   output: 3 },
    ],
  },
  {
    id: 'coin-change', category: 'dsa', difficulty: 'hard', title: 'Coin Change',
    description: 'Given coins of different denominations and a total `amount`, return the fewest number of coins to make up that amount. Return -1 if impossible.',
    examples: [{ input: 'coins = [1,2,5], amount = 11', output: '3' }],
    constraints: ['1 ≤ coins.length ≤ 12', '0 ≤ amount ≤ 10⁴'],
    functionName: 'coinChange',
    starter: {
      javascript: `function coinChange(coins, amount) {\n  // your code here\n}`,
      python: `def coin_change(coins, amount): pass`,
      cpp: `int coinChange(vector<int>& coins, int amount) { return 0; }`,
      java: `class Solution { public int coinChange(int[] coins, int amount) { return 0; } }`,
    },
    testCases: [
      { input: [[1, 2, 5], 11], output: 3 },
      { input: [[2], 3],        output: -1 },
    ],
  },
  {
    id: 'mean-array', category: 'ml', difficulty: 'easy', title: 'Mean of Array',
    description: 'Compute the arithmetic mean of an array of numbers.',
    examples: [{ input: 'arr = [1, 2, 3, 4, 5]', output: '3' }],
    constraints: ['1 ≤ arr.length ≤ 10⁵'],
    functionName: 'mean',
    starter: {
      javascript: `function mean(arr) {\n  // your code here\n}`,
      python: `def mean(arr): pass`,
      cpp: `double mean(vector<double>& a) { return 0; }`,
      java: `class Solution { public double mean(double[] a) { return 0; } }`,
    },
    testCases: [
      { input: [[1, 2, 3, 4, 5]], output: 3, tolerance: 1e-6 },
      { input: [[10, 20]],        output: 15, tolerance: 1e-6 },
    ],
  },
  {
    id: 'capitalize-words', category: 'frontend', difficulty: 'easy', title: 'Capitalize Words',
    description: 'Given a sentence, return it with the first letter of each word capitalized (rest lowercase).',
    examples: [{ input: '"hello world"', output: '"Hello World"' }],
    constraints: ['Input is a non-null string'],
    functionName: 'capitalizeWords',
    starter: {
      javascript: `function capitalizeWords(s) {\n  // your code here\n}`,
      python: `def capitalize_words(s): pass`,
      cpp: `string capitalizeWords(string s) { return s; }`,
      java: `class Solution { public String capitalizeWords(String s) { return s; } }`,
    },
    testCases: [
      { input: ['hello world'], output: 'Hello World' },
      { input: ['FOO bar BAZ'], output: 'Foo Bar Baz' },
    ],
  },
  {
    id: 'parse-query', category: 'backend', difficulty: 'easy', title: 'Parse Query String',
    description: 'Given a query string like `"a=1&b=2"`, return an object mapping keys to values.',
    examples: [{ input: '"a=1&b=2"', output: '{ a: "1", b: "2" }' }],
    constraints: ['Values are strings'],
    functionName: 'parseQuery',
    starter: {
      javascript: `function parseQuery(qs) {\n  // your code here\n}`,
      python: `def parse_query(qs): pass`,
      cpp: `// Implement parseQuery(string)`,
      java: `// Implement Map<String,String> parseQuery(String)`,
    },
    testCases: [
      { input: ['a=1&b=2'],  output: { a: '1', b: '2' } },
      { input: [''],         output: {} },
    ],
  },
  {
    id: 'manhattan', category: 'ai', difficulty: 'easy', title: 'Manhattan Distance',
    description: 'Given two 2D points `[x1, y1]` and `[x2, y2]`, return |x1−x2| + |y1−y2|.',
    examples: [{ input: 'a = [0,0], b = [3,4]', output: '7' }],
    constraints: ['Coordinates are integers in [-10⁵, 10⁵]'],
    functionName: 'manhattan',
    starter: {
      javascript: `function manhattan(a, b) {\n  // your code here\n}`,
      python: `def manhattan(a, b): pass`,
      cpp: `int manhattan(vector<int>& a, vector<int>& b) { return 0; }`,
      java: `class Solution { public int manhattan(int[] a, int[] b) { return 0; } }`,
    },
    testCases: [
      { input: [[0, 0], [3, 4]],   output: 7 },
      { input: [[1, 1], [1, 1]],   output: 0 },
    ],
  },
];

export function findProblems({ category, difficulty } = {}) {
  return PROBLEMS.filter((p) =>
    (!category || p.category === category) &&
    (!difficulty || p.difficulty === difficulty)
  );
}

export function pickProblem({ category, rank, difficulty } = {}) {
  const targetDiff = difficulty || (rank ? difficultyForRank(rank) : null);
  let pool = findProblems({ category, difficulty: targetDiff });
  if (pool.length === 0 && category)   pool = findProblems({ category });
  if (pool.length === 0 && targetDiff) pool = findProblems({ difficulty: targetDiff });
  if (pool.length === 0) pool = PROBLEMS;
  return pool[Math.floor(Math.random() * pool.length)];
}

/* Backward compat for Duel page */
export const mockProblem = PROBLEMS[0];
export const STARTER_CODE = {
  javascript: PROBLEMS[0].starter.javascript,
  cpp:        PROBLEMS[0].starter.cpp,
  java:       PROBLEMS[0].starter.java,
  python:     PROBLEMS[0].starter.python,
};
