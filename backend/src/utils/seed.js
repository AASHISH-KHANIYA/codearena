/**
 * seed.js — run with: npm run seed
 * Idempotent: upserts by `slug`. Safe to run repeatedly.
 */
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Problem from '../models/Problem.js';

const PROBLEMS = [
  /* ═══════════════════════════════════════════════
     DSA — EASY
  ═══════════════════════════════════════════════ */
  {
    slug: 'two-sum', category: 'dsa', difficulty: 'easy',
    title: 'Two Sum',
    description: 'Given an array of integers `nums` and an integer `target`, return the indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nReturn `[smallerIndex, largerIndex]`.',
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]' },
    ],
    constraints: ['2 ≤ nums.length ≤ 10⁴', '-10⁹ ≤ nums[i] ≤ 10⁹', 'Only one valid answer exists'],
    functionName: 'twoSum',
    starter: {
      javascript: 'function twoSum(nums, target) {\n  // your code here\n}',
      python: 'def twoSum(nums, target):\n    pass',
      cpp: '#include <vector>\n#include <unordered_map>\nusing namespace std;\nvector<int> twoSum(vector<int>& nums, int target) {\n    // your code here\n    return {};\n}',
      java: 'import java.util.*;\npublic int[] twoSum(int[] nums, int target) {\n    // your code here\n    return new int[]{};\n}',
    },
    testCases: [
      { input: [[2,7,11,15], 9], output: [0,1] },
      { input: [[3,2,4], 6],     output: [1,2] },
      { input: [[3,3], 6],       output: [0,1] },
      { input: [[1,5,3,2], 4],   output: [2,3] },
      { input: [[-1,-2,-3,-4,-5], -8], output: [2,4] },
    ],
  },
  {
    slug: 'reverse-string', category: 'dsa', difficulty: 'easy',
    title: 'Reverse a String',
    description: 'Given a string `s`, return its reverse.\n\nDo not use any built-in reverse methods — implement it manually.',
    examples: [
      { input: 's = "hello"', output: '"olleh"' },
      { input: 's = "CodeArena"', output: '"anеrАedoC"' },
    ],
    constraints: ['0 ≤ s.length ≤ 10⁵'],
    functionName: 'reverseString',
    starter: {
      javascript: 'function reverseString(s) {\n  // your code here\n}',
      python: 'def reverseString(s):\n    pass',
      cpp: '#include <string>\nusing namespace std;\nstring reverseString(string s) {\n    // your code here\n    return "";\n}',
      java: 'public String reverseString(String s) {\n    // your code here\n    return "";\n}',
    },
    testCases: [
      { input: ['hello'],    output: 'olleh' },
      { input: ['code'],     output: 'edoc'  },
      { input: ['a'],        output: 'a'     },
      { input: [''],         output: ''      },
      { input: ['abcdef'],   output: 'fedcba'},
      { input: ['racecar'],  output: 'racecar'},
    ],
  },
  {
    slug: 'valid-palindrome', category: 'dsa', difficulty: 'easy',
    title: 'Valid Palindrome',
    description: 'A phrase is a palindrome if, after converting all uppercase letters to lowercase and removing all non-alphanumeric characters, it reads the same forward and backward.\n\nGiven a string `s`, return `true` if it is a palindrome, or `false` otherwise.',
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: 'true' },
      { input: 's = "race a car"', output: 'false' },
    ],
    constraints: ['1 ≤ s.length ≤ 2 × 10⁵'],
    functionName: 'isPalindrome',
    starter: {
      javascript: 'function isPalindrome(s) {\n  // your code here\n}',
      python: 'def isPalindrome(s):\n    pass',
      cpp: '#include <string>\nusing namespace std;\nbool isPalindrome(string s) {\n    // your code here\n    return false;\n}',
      java: 'public boolean isPalindrome(String s) {\n    // your code here\n    return false;\n}',
    },
    testCases: [
      { input: ['A man, a plan, a canal: Panama'], output: true },
      { input: ['race a car'],   output: false },
      { input: [' '],            output: true  },
      { input: ['Was it a car or a cat I saw?'], output: true },
      { input: ['hello'],        output: false },
    ],
  },
  {
    slug: 'contains-duplicate', category: 'dsa', difficulty: 'easy',
    title: 'Contains Duplicate',
    description: 'Given an integer array `nums`, return `true` if any value appears at least twice in the array, and return `false` if every element is distinct.',
    examples: [
      { input: 'nums = [1, 2, 3, 1]', output: 'true' },
      { input: 'nums = [1, 2, 3, 4]', output: 'false' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁵', '-10⁹ ≤ nums[i] ≤ 10⁹'],
    functionName: 'containsDuplicate',
    starter: {
      javascript: 'function containsDuplicate(nums) {\n  // your code here\n}',
      python: 'def containsDuplicate(nums):\n    pass',
      cpp: '#include <vector>\nusing namespace std;\nbool containsDuplicate(vector<int>& nums) {\n    // your code here\n    return false;\n}',
      java: 'public boolean containsDuplicate(int[] nums) {\n    // your code here\n    return false;\n}',
    },
    testCases: [
      { input: [[1,2,3,1]],   output: true  },
      { input: [[1,2,3,4]],   output: false },
      { input: [[1,1,1,3,3,4,3,2,4,2]], output: true },
      { input: [[1]],          output: false },
    ],
  },
  {
    slug: 'fizzbuzz', category: 'dsa', difficulty: 'easy',
    title: 'FizzBuzz',
    description: 'Given an integer `n`, return an array of strings where:\n- `"Fizz"` replaces multiples of 3\n- `"Buzz"` replaces multiples of 5\n- `"FizzBuzz"` replaces multiples of both 3 and 5\n- The number as a string for all other cases',
    examples: [
      { input: 'n = 5', output: '["1","2","Fizz","4","Buzz"]' },
    ],
    constraints: ['1 ≤ n ≤ 10⁴'],
    functionName: 'fizzBuzz',
    starter: {
      javascript: 'function fizzBuzz(n) {\n  // return array of strings 1..n\n}',
      python: 'def fizzBuzz(n):\n    pass',
      cpp: '#include <vector>\n#include <string>\nusing namespace std;\nvector<string> fizzBuzz(int n) {\n    // your code here\n    return {};\n}',
      java: 'import java.util.*;\npublic List<String> fizzBuzz(int n) {\n    // your code here\n    return new ArrayList<>();\n}',
    },
    testCases: [
      { input: [3],  output: ['1','2','Fizz'] },
      { input: [5],  output: ['1','2','Fizz','4','Buzz'] },
      { input: [15], output: ['1','2','Fizz','4','Buzz','Fizz','7','8','Fizz','Buzz','11','Fizz','13','14','FizzBuzz'] },
    ],
  },

  /* ═══════════════════════════════════════════════
     DSA — MEDIUM
  ═══════════════════════════════════════════════ */
  {
    slug: 'longest-substring', category: 'dsa', difficulty: 'medium',
    title: 'Longest Substring Without Repeating Characters',
    description: 'Given a string `s`, find the length of the longest substring without repeating characters.\n\nA substring is a contiguous non-empty sequence of characters within a string.',
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with length 3.' },
      { input: 's = "bbbbb"',   output: '1', explanation: 'The answer is "b", with length 1.' },
    ],
    constraints: ['0 ≤ s.length ≤ 5 × 10⁴'],
    functionName: 'lengthOfLongestSubstring',
    starter: {
      javascript: 'function lengthOfLongestSubstring(s) {\n  // Sliding window approach recommended\n}',
      python: 'def lengthOfLongestSubstring(s):\n    pass',
      cpp: '#include <string>\n#include <unordered_map>\nusing namespace std;\nint lengthOfLongestSubstring(string s) {\n    // your code here\n    return 0;\n}',
      java: 'import java.util.*;\npublic int lengthOfLongestSubstring(String s) {\n    // your code here\n    return 0;\n}',
    },
    testCases: [
      { input: ['abcabcbb'], output: 3 },
      { input: ['bbbbb'],    output: 1 },
      { input: ['pwwkew'],   output: 3 },
      { input: [''],         output: 0 },
      { input: ['au'],       output: 2 },
      { input: ['dvdf'],     output: 3 },
    ],
  },
  {
    slug: 'product-except-self', category: 'dsa', difficulty: 'medium',
    title: 'Product of Array Except Self',
    description: 'Given an integer array `nums`, return an array `answer` such that `answer[i]` is equal to the product of all the elements of `nums` except `nums[i]`.\n\nThe product of any prefix or suffix of `nums` is guaranteed to fit in a 32-bit integer.\n\n**Constraint:** Do not use the division operation. Solve in O(n) time.',
    examples: [
      { input: 'nums = [1,2,3,4]', output: '[24,12,8,6]' },
      { input: 'nums = [-1,1,0,-3,3]', output: '[0,0,9,0,0]' },
    ],
    constraints: ['2 ≤ nums.length ≤ 10⁵', '-30 ≤ nums[i] ≤ 30'],
    functionName: 'productExceptSelf',
    starter: {
      javascript: 'function productExceptSelf(nums) {\n  // prefix/suffix product approach\n}',
      python: 'def productExceptSelf(nums):\n    pass',
      cpp: '#include <vector>\nusing namespace std;\nvector<int> productExceptSelf(vector<int>& nums) {\n    // your code here\n    return {};\n}',
      java: 'public int[] productExceptSelf(int[] nums) {\n    // your code here\n    return new int[]{};\n}',
    },
    testCases: [
      { input: [[1,2,3,4]],       output: [24,12,8,6] },
      { input: [[-1,1,0,-3,3]],   output: [0,0,9,0,0] },
      { input: [[2,3]],            output: [3,2] },
      { input: [[1,1,1,1]],        output: [1,1,1,1] },
    ],
  },
  {
    slug: 'valid-parentheses', category: 'dsa', difficulty: 'medium',
    title: 'Valid Parentheses',
    description: 'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid.\n\nAn input string is valid if:\n- Open brackets must be closed by the same type of brackets.\n- Open brackets must be closed in the correct order.\n- Every close bracket has a corresponding open bracket of the same type.',
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
    ],
    constraints: ['1 ≤ s.length ≤ 10⁴', 's consists of parentheses only'],
    functionName: 'isValid',
    starter: {
      javascript: 'function isValid(s) {\n  // use a stack\n}',
      python: 'def isValid(s):\n    pass',
      cpp: '#include <string>\n#include <stack>\nusing namespace std;\nbool isValid(string s) {\n    // your code here\n    return false;\n}',
      java: 'import java.util.*;\npublic boolean isValid(String s) {\n    // your code here\n    return false;\n}',
    },
    testCases: [
      { input: ['()'],      output: true  },
      { input: ['()[]{}'], output: true  },
      { input: ['(]'],      output: false },
      { input: ['([)]'],    output: false },
      { input: ['{[]}'],    output: true  },
      { input: [''],        output: true  },
    ],
  },
  {
    slug: 'max-subarray', category: 'dsa', difficulty: 'medium',
    title: 'Maximum Subarray (Kadane\'s)',
    description: 'Given an integer array `nums`, find the subarray with the largest sum, and return its sum.\n\nA subarray is a contiguous non-empty sequence of elements within an array.',
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'Subarray [4,-1,2,1] has the largest sum = 6.' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁵', '-10⁴ ≤ nums[i] ≤ 10⁴'],
    functionName: 'maxSubArray',
    starter: {
      javascript: 'function maxSubArray(nums) {\n  // Kadane\'s algorithm\n}',
      python: 'def maxSubArray(nums):\n    pass',
      cpp: '#include <vector>\nusing namespace std;\nint maxSubArray(vector<int>& nums) {\n    // your code here\n    return 0;\n}',
      java: 'public int maxSubArray(int[] nums) {\n    // your code here\n    return 0;\n}',
    },
    testCases: [
      { input: [[-2,1,-3,4,-1,2,1,-5,4]], output: 6 },
      { input: [[1]],                       output: 1 },
      { input: [[5,4,-1,7,8]],             output: 23 },
      { input: [[-1,-2,-3,-4]],            output: -1 },
      { input: [[0,-1,0]],                 output: 0 },
    ],
  },

  /* ═══════════════════════════════════════════════
     DSA — HARD
  ═══════════════════════════════════════════════ */
  {
    slug: 'coin-change', category: 'dsa', difficulty: 'hard',
    title: 'Coin Change (DP)',
    description: 'You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money.\n\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return `-1`.\n\nYou may assume that you have an infinite number of each kind of coin.',
    examples: [
      { input: 'coins = [1,2,5], amount = 11', output: '3', explanation: '11 = 5 + 5 + 1' },
      { input: 'coins = [2], amount = 3', output: '-1' },
    ],
    constraints: ['1 ≤ coins.length ≤ 12', '1 ≤ coins[i] ≤ 2³¹ - 1', '0 ≤ amount ≤ 10⁴'],
    functionName: 'coinChange',
    starter: {
      javascript: 'function coinChange(coins, amount) {\n  // bottom-up DP\n}',
      python: 'def coinChange(coins, amount):\n    pass',
      cpp: '#include <vector>\nusing namespace std;\nint coinChange(vector<int>& coins, int amount) {\n    // your code here\n    return -1;\n}',
      java: 'public int coinChange(int[] coins, int amount) {\n    // your code here\n    return -1;\n}',
    },
    testCases: [
      { input: [[1,2,5], 11], output: 3  },
      { input: [[2], 3],      output: -1 },
      { input: [[1], 0],      output: 0  },
      { input: [[1,2,5], 100],output: 20 },
      { input: [[186,419,83,408], 6249], output: 20 },
    ],
  },
  {
    slug: 'trapping-rain', category: 'dsa', difficulty: 'hard',
    title: 'Trapping Rain Water',
    description: 'Given `n` non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.\n\nFor each bar, water it can hold = min(maxLeft, maxRight) - height[i].',
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' },
      { input: 'height = [4,2,0,3,2,5]', output: '9' },
    ],
    constraints: ['n == height.length', '1 ≤ n ≤ 2 × 10⁴', '0 ≤ height[i] ≤ 10⁵'],
    functionName: 'trap',
    starter: {
      javascript: 'function trap(height) {\n  // two-pointer or prefix-suffix max\n}',
      python: 'def trap(height):\n    pass',
      cpp: '#include <vector>\nusing namespace std;\nint trap(vector<int>& height) {\n    // your code here\n    return 0;\n}',
      java: 'public int trap(int[] height) {\n    // your code here\n    return 0;\n}',
    },
    testCases: [
      { input: [[0,1,0,2,1,0,1,3,2,1,2,1]], output: 6 },
      { input: [[4,2,0,3,2,5]],             output: 9 },
      { input: [[1,0,1]],                    output: 1 },
      { input: [[3,0,2,0,4]],               output: 7 },
      { input: [[0,0,0]],                   output: 0 },
    ],
  },
  {
    slug: 'lru-cache-get', category: 'dsa', difficulty: 'hard',
    title: 'LRU Cache Operations',
    description: 'Simulate an LRU (Least Recently Used) cache.\n\nGiven a `capacity`, a list of `set(key, value)` and `get(key)` operations as `ops` array (each op is `["get", key]` or `["set", key, val]`), return the results of all `get` operations in order.\n\nA `get` on missing key returns -1. On `set`, if capacity is exceeded, evict the LRU item.',
    examples: [
      { input: 'capacity=2, ops=[["set",1,1],["set",2,2],["get",1],["set",3,3],["get",2],["get",3]]', output: '[1,-1,3]' },
    ],
    constraints: ['1 ≤ capacity ≤ 3000', '0 ≤ key, value ≤ 10⁴'],
    functionName: 'lruOps',
    starter: {
      javascript: 'function lruOps(capacity, ops) {\n  // implement LRU cache, return results of get ops\n}',
      python: 'def lruOps(capacity, ops):\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [2, [["set",1,1],["set",2,2],["get",1],["set",3,3],["get",2],["get",3]]], output: [1,-1,3] },
      { input: [1, [["set",1,1],["get",1],["set",2,2],["get",1],["get",2]]], output: [1,-1,2] },
      { input: [2, [["get",1]]], output: [-1] },
    ],
  },

  /* ═══════════════════════════════════════════════
     ML — EASY
  ═══════════════════════════════════════════════ */
  {
    slug: 'mean-array', category: 'ml', difficulty: 'easy',
    title: 'Mean of Array',
    description: 'Compute the arithmetic mean (average) of an array of numbers.\n\nReturn the exact mean as a floating point number.',
    examples: [{ input: 'arr = [1,2,3,4,5]', output: '3.0' }],
    constraints: ['1 ≤ arr.length ≤ 10⁵', '-10⁶ ≤ arr[i] ≤ 10⁶'],
    functionName: 'mean',
    starter: {
      javascript: 'function mean(arr) {\n  // your code here\n}',
      python: 'def mean(arr):\n    pass',
      cpp: '#include <vector>\nusing namespace std;\ndouble mean(vector<double>& arr) {\n    // your code here\n    return 0.0;\n}',
      java: 'public double mean(double[] arr) {\n    // your code here\n    return 0.0;\n}',
    },
    testCases: [
      { input: [[1,2,3,4,5]], output: 3,    tolerance: 1e-6 },
      { input: [[10,20]],      output: 15,   tolerance: 1e-6 },
      { input: [[5]],          output: 5,    tolerance: 1e-6 },
      { input: [[-2,-4,0,2,4]], output: 0,   tolerance: 1e-6 },
    ],
  },
  {
    slug: 'normalize-array', category: 'ml', difficulty: 'easy',
    title: 'Min-Max Normalization',
    description: 'Given an array `arr`, normalize it to the range [0, 1] using min-max normalization:\n\n`normalized[i] = (arr[i] - min) / (max - min)`\n\nIf all elements are the same, return an array of zeros.',
    examples: [{ input: 'arr = [1, 2, 3, 4, 5]', output: '[0, 0.25, 0.5, 0.75, 1]' }],
    constraints: ['1 ≤ arr.length ≤ 10⁴'],
    functionName: 'normalize',
    starter: {
      javascript: 'function normalize(arr) {\n  // min-max normalization\n}',
      python: 'def normalize(arr):\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[1,2,3,4,5]], output: [0,0.25,0.5,0.75,1], tolerance: 1e-6 },
      { input: [[0,10]],       output: [0,1],                 tolerance: 1e-6 },
      { input: [[5,5,5]],      output: [0,0,0],               tolerance: 1e-6 },
      { input: [[-2,0,2]],     output: [0,0.5,1],             tolerance: 1e-6 },
    ],
  },
  {
    slug: 'argmax', category: 'ml', difficulty: 'easy',
    title: 'Argmax Index',
    description: 'Given an array of numbers, return the index of the maximum value.\n\nIf multiple values share the maximum, return the smallest (first) index.',
    examples: [{ input: 'arr = [3,1,4,1,5,9,2,6]', output: '5', explanation: 'arr[5] = 9 is the maximum.' }],
    constraints: ['1 ≤ arr.length ≤ 10⁵'],
    functionName: 'argmax',
    starter: {
      javascript: 'function argmax(arr) {\n  // your code here\n}',
      python: 'def argmax(arr):\n    pass',
      cpp: '#include <vector>\nusing namespace std;\nint argmax(vector<double>& arr) {\n    // your code here\n    return 0;\n}',
      java: 'public int argmax(double[] arr) {\n    // your code here\n    return 0;\n}',
    },
    testCases: [
      { input: [[3,1,4,1,5,9,2,6]], output: 5 },
      { input: [[-1,-5,-2]],        output: 0 },
      { input: [[5,5,5]],           output: 0 },
      { input: [[7]],               output: 0 },
      { input: [[1,3,2,3,1]],       output: 1 },
    ],
  },

  /* ═══════════════════════════════════════════════
     ML — MEDIUM
  ═══════════════════════════════════════════════ */
  {
    slug: 'euclidean-distance', category: 'ml', difficulty: 'medium',
    title: 'Euclidean Distance',
    description: 'Given two vectors `a` and `b` of the same length, compute the Euclidean distance:\n\n`d(a, b) = sqrt(sum((a[i] - b[i])^2))`\n\nReturn the result rounded to 4 decimal places.',
    examples: [{ input: 'a = [0,0], b = [3,4]', output: '5.0' }],
    constraints: ['1 ≤ a.length ≤ 10⁴', 'a.length === b.length'],
    functionName: 'euclideanDistance',
    starter: {
      javascript: 'function euclideanDistance(a, b) {\n  // your code here\n}',
      python: 'def euclideanDistance(a, b):\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[0,0],[3,4]],     output: 5,      tolerance: 1e-3 },
      { input: [[1,1],[1,1]],     output: 0,      tolerance: 1e-3 },
      { input: [[0,0,0],[1,1,1]], output: 1.7321, tolerance: 1e-3 },
      { input: [[-1,2],[3,-2]],   output: 5.6569, tolerance: 1e-3 },
    ],
  },
  {
    slug: 'softmax', category: 'ml', difficulty: 'medium',
    title: 'Softmax Function',
    description: 'Implement the softmax function over an array of logits:\n\n`softmax(x)[i] = exp(x[i]) / sum(exp(x[j]))`\n\nFor numerical stability, subtract the maximum value before computing exp. Return values rounded to 4 decimal places.',
    examples: [{ input: 'logits = [1.0, 2.0, 3.0]', output: '[0.0900, 0.2447, 0.6652]' }],
    constraints: ['1 ≤ logits.length ≤ 10³'],
    functionName: 'softmax',
    starter: {
      javascript: 'function softmax(logits) {\n  // subtract max for stability\n}',
      python: 'def softmax(logits):\n    import math\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[1.0, 2.0, 3.0]], output: [0.0900, 0.2447, 0.6652], tolerance: 1e-3 },
      { input: [[1.0, 1.0, 1.0]], output: [0.3333, 0.3333, 0.3333], tolerance: 1e-3 },
      { input: [[0.0]],           output: [1.0],                     tolerance: 1e-3 },
    ],
  },
  {
    slug: 'k-nearest', category: 'ml', difficulty: 'hard',
    title: 'K-Nearest Neighbors Classification',
    description: 'Given a training dataset `points` (array of `[x, y, label]`), a test point `[qx, qy]`, and integer `k`, implement k-NN classification.\n\nReturn the most common label among the `k` closest points by Euclidean distance. On tie in labels, return the smallest label alphabetically.',
    examples: [{ input: 'points=[[0,0,"A"],[1,0,"A"],[5,5,"B"]], q=[1,1], k=2', output: '"A"' }],
    constraints: ['1 ≤ k ≤ points.length ≤ 500'],
    functionName: 'knn',
    starter: {
      javascript: 'function knn(points, q, k) {\n  // compute distances, sort, majority vote\n}',
      python: 'def knn(points, q, k):\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[[0,0,"A"],[1,0,"A"],[5,5,"B"]], [1,1], 2], output: "A" },
      { input: [[[0,0,"B"],[10,10,"A"],[11,11,"A"]], [9,9], 2], output: "A" },
      { input: [[[0,0,"X"]], [99,99], 1], output: "X" },
    ],
  },

  /* ═══════════════════════════════════════════════
     AI — EASY
  ═══════════════════════════════════════════════ */
  {
    slug: 'manhattan', category: 'ai', difficulty: 'easy',
    title: 'Manhattan Distance',
    description: 'Given two 2D points `a = [x1, y1]` and `b = [x2, y2]`, return the Manhattan distance:\n\n`|x1 − x2| + |y1 − y2|`\n\nThis heuristic is widely used in grid-based pathfinding (A*, BFS).',
    examples: [
      { input: 'a=[0,0], b=[3,4]', output: '7' },
      { input: 'a=[1,1], b=[4,5]', output: '7' },
    ],
    constraints: ['Coordinates in [-10⁵, 10⁵]'],
    functionName: 'manhattan',
    starter: {
      javascript: 'function manhattan(a, b) {\n  // |x1-x2| + |y1-y2|\n}',
      python: 'def manhattan(a, b):\n    pass',
      cpp: '#include <vector>\n#include <cmath>\nusing namespace std;\nint manhattan(vector<int> a, vector<int> b) {\n    return abs(a[0]-b[0]) + abs(a[1]-b[1]);\n}',
      java: 'public int manhattan(int[] a, int[] b) {\n    return Math.abs(a[0]-b[0]) + Math.abs(a[1]-b[1]);\n}',
    },
    testCases: [
      { input: [[0,0],[3,4]],    output: 7  },
      { input: [[1,1],[1,1]],    output: 0  },
      { input: [[-2,5],[3,-1]], output: 11 },
      { input: [[0,0],[0,0]],   output: 0  },
    ],
  },
  {
    slug: 'count-islands', category: 'ai', difficulty: 'medium',
    title: 'Number of Islands',
    description: 'Given a 2D grid of `"1"` (land) and `"0"` (water), return the number of islands.\n\nAn island is surrounded by water and formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are surrounded by water.\n\nUse DFS or BFS to flood-fill each island.',
    examples: [
      { input: 'grid = [["1","1","0"],["1","0","0"],["0","0","1"]]', output: '2' },
    ],
    constraints: ['1 ≤ rows, cols ≤ 300', 'grid[i][j] is "0" or "1"'],
    functionName: 'numIslands',
    starter: {
      javascript: 'function numIslands(grid) {\n  // DFS/BFS flood fill\n}',
      python: 'def numIslands(grid):\n    pass',
      cpp: '#include <vector>\n#include <string>\nusing namespace std;\nint numIslands(vector<vector<string>>& grid) {\n    return 0;\n}',
      java: 'public int numIslands(char[][] grid) {\n    return 0;\n}',
    },
    testCases: [
      { input: [[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]], output: 3 },
      { input: [[["1","1","1"],["0","1","0"],["1","1","1"]]], output: 1 },
      { input: [[["0"]]], output: 0 },
      { input: [[["1"]]], output: 1 },
    ],
  },
  {
    slug: 'bfs-shortest', category: 'ai', difficulty: 'medium',
    title: 'Shortest Path Length (BFS)',
    description: 'Given an undirected graph as an adjacency list `graph` where `graph[i]` is a list of neighbors of node `i`, and start/end node indices, return the length of the shortest path between them.\n\nReturn `-1` if no path exists. The path from a node to itself is 0.',
    examples: [{ input: 'graph=[[1,2],[0,3],[0,3],[1,2]], s=0, e=3', output: '2' }],
    constraints: ['1 ≤ n ≤ 10³', 'No self-loops'],
    functionName: 'shortestPath',
    starter: {
      javascript: 'function shortestPath(graph, start, end) {\n  // BFS from start\n}',
      python: 'def shortestPath(graph, start, end):\n    from collections import deque\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[[1,2],[0,3],[0,3],[1,2]], 0, 3], output: 2  },
      { input: [[[1],[0]], 0, 1],                  output: 1  },
      { input: [[[1],[0],[]], 0, 2],               output: -1 },
      { input: [[[]], 0, 0],                        output: 0  },
      { input: [[[1,2],[0,2],[0,1,3],[2]], 0, 3],  output: 2  },
    ],
  },
  {
    slug: 'minimax', category: 'ai', difficulty: 'hard',
    title: 'Minimax Game Tree',
    description: 'Implement the minimax algorithm for a game tree.\n\nGiven a game tree as a nested array structure where leaf values are numbers, and interior nodes alternate between max (even depth) and min (odd depth) players, return the optimal value at the root.\n\nThe tree is represented as: a number for leaves, or `[left, right]` for internal nodes.',
    examples: [{ input: 'tree = [[3,5],[2,9]]', output: '3', explanation: 'Max chooses max(min(3,5), min(2,9)) = max(3,2) = 3' }],
    constraints: ['Tree depth ≤ 10', 'Each node has at most 2 children'],
    functionName: 'minimax',
    starter: {
      javascript: 'function minimax(tree) {\n  function solve(node, isMax) {\n    if (!Array.isArray(node)) return node;\n    // your code here\n  }\n  return solve(tree, true);\n}',
      python: 'def minimax(tree):\n    def solve(node, is_max):\n        if not isinstance(node, list):\n            return node\n        # your code here\n    return solve(tree, True)',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[[3,5],[2,9]]], output: 3 },
      { input: [[[[[1,2],[3,4]],[[5,6],[7,8]]],[[[9,10],[11,12]],[[13,14],[15,16]]]]], output: 10 },
      { input: [[5]], output: 5 },
      { input: [[[1,2]]], output: 1 },
    ],
  },

  /* ═══════════════════════════════════════════════
     BACKEND — EASY
  ═══════════════════════════════════════════════ */
  {
    slug: 'parse-query', category: 'backend', difficulty: 'easy',
    title: 'Parse Query String',
    description: 'Given a URL query string like `"a=1&b=hello"`, parse it into an object `{ a: "1", b: "hello" }`.\n\nAn empty string should return `{}`. Keys without values (e.g., `"key="`) should map to an empty string.\n\nNo URL decoding is required.',
    examples: [
      { input: '"a=1&b=2"', output: '{a:"1",b:"2"}' },
      { input: '""', output: '{}' },
    ],
    constraints: ['0 ≤ qs.length ≤ 10³'],
    functionName: 'parseQuery',
    starter: {
      javascript: 'function parseQuery(qs) {\n  // your code here\n}',
      python: 'def parseQuery(qs):\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: ['a=1&b=2'],          output: { a:'1', b:'2' } },
      { input: ['x=hello&y=world'],  output: { x:'hello', y:'world' } },
      { input: [''],                 output: {} },
      { input: ['key=value'],        output: { key:'value' } },
      { input: ['a=1&a=2'],          output: { a:'2' } },
    ],
  },
  {
    slug: 'deep-merge', category: 'backend', difficulty: 'medium',
    title: 'Deep Object Merge',
    description: 'Given two plain objects `target` and `source`, return a new object that is a deep merge of both.\n\nFor each key in `source`: if both values are plain objects, recursively merge. Otherwise `source` value wins. The original objects should not be mutated.',
    examples: [{ input: 'target={a:{x:1}}, source={a:{y:2},b:3}', output: '{a:{x:1,y:2},b:3}' }],
    constraints: ['Objects are JSON-serializable', 'No circular references', 'Max depth 5'],
    functionName: 'deepMerge',
    starter: {
      javascript: 'function deepMerge(target, source) {\n  // recursively merge\n}',
      python: 'def deepMerge(target, source):\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [{a:{x:1}}, {a:{y:2},b:3}],  output: {a:{x:1,y:2},b:3} },
      { input: [{a:1}, {a:2,b:3}],           output: {a:2,b:3} },
      { input: [{}, {}],                     output: {} },
      { input: [{a:{b:{c:1}}}, {a:{b:{d:2}}}], output: {a:{b:{c:1,d:2}}} },
    ],
  },
  {
    slug: 'rate-limit', category: 'backend', difficulty: 'medium',
    title: 'Rate Limit Check',
    description: 'You\'re implementing a sliding window rate limiter.\n\nGiven sorted timestamps (in ms), a `windowMs` window size, and a `maxReq` limit, return a boolean array where `out[i]` is `true` if request `i` is allowed under the rate limit.\n\nA request is allowed if fewer than `maxReq` requests occurred in the window `(ts[i] - windowMs, ts[i]]`.',
    examples: [{ input: 'ts=[1,2,3,4], window=2, max=2', output: '[true,true,false,true]' }],
    constraints: ['1 ≤ ts.length ≤ 10⁴', 'ts is sorted ascending'],
    functionName: 'rateLimit',
    starter: {
      javascript: 'function rateLimit(timestamps, windowMs, maxReq) {\n  // sliding window\n}',
      python: 'def rateLimit(timestamps, windowMs, maxReq):\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[1,2,3,4], 2, 2],   output: [true,true,false,true] },
      { input: [[1,2,3], 10, 5],    output: [true,true,true] },
      { input: [[1,1,1], 1, 1],     output: [true,false,false] },
      { input: [[100], 50, 1],      output: [true] },
    ],
  },
  {
    slug: 'lru-ttl', category: 'backend', difficulty: 'hard',
    title: 'Cache with TTL',
    description: 'Implement a simple key-value cache that supports TTL (time-to-live).\n\nGiven operations array (each op is `["set", key, value, ttlMs]`, `["get", key]`, or `["delete", key]`) and a `now` timestamp for each op, simulate the cache and return results of all `get` operations.\n\n`get` returns the value if key exists and not expired (set time + ttl > now), else `null`.',
    examples: [{ input: 'ops=[["set","a",1,100],["get","a"]], nows=[0,50]', output: '[1]' }],
    constraints: ['1 ≤ ops.length ≤ 10³'],
    functionName: 'cacheOps',
    starter: {
      javascript: 'function cacheOps(ops, nows) {\n  const cache = {};\n  const results = [];\n  // your code here\n  return results;\n}',
      python: 'def cacheOps(ops, nows):\n    cache = {}\n    results = []\n    return results',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[["set","a",1,100],["get","a"]], [0,50]], output: [1] },
      { input: [[["set","a",1,100],["get","a"]], [0,150]], output: [null] },
      { input: [[["set","a",1,100],["delete","a"],["get","a"]], [0,1,2]], output: [null] },
      { input: [[["set","a",1,50],["set","a",2,100],["get","a"]], [0,60,80]], output: [2] },
    ],
  },

  /* ═══════════════════════════════════════════════
     FRONTEND — EASY
  ═══════════════════════════════════════════════ */
  {
    slug: 'capitalize-words', category: 'frontend', difficulty: 'easy',
    title: 'Capitalize Words',
    description: 'Given a sentence string, return it with the first letter of each word capitalized and the rest lowercase.\n\nWords are separated by a single space.',
    examples: [
      { input: '"hello world"', output: '"Hello World"' },
      { input: '"FOO bar BAZ"', output: '"Foo Bar Baz"' },
    ],
    constraints: ['0 ≤ s.length ≤ 10⁴', 'Single-spaced words'],
    functionName: 'capitalizeWords',
    starter: {
      javascript: 'function capitalizeWords(s) {\n  // your code here\n}',
      python: 'def capitalizeWords(s):\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: ['hello world'], output: 'Hello World' },
      { input: ['FOO bar BAZ'], output: 'Foo Bar Baz' },
      { input: ['a'],            output: 'A' },
      { input: [''],             output: '' },
      { input: ['the quick brown fox'], output: 'The Quick Brown Fox' },
    ],
  },
  {
    slug: 'flatten-array', category: 'frontend', difficulty: 'easy',
    title: 'Flatten Nested Array',
    description: 'Given a nested array, return a fully flattened array (all nesting levels removed).\n\nDo not use `Array.prototype.flat()` — implement it manually using recursion.',
    examples: [
      { input: 'arr = [1,[2,[3,[4]]],5]', output: '[1,2,3,4,5]' },
    ],
    constraints: ['Max depth 10', 'Elements are numbers'],
    functionName: 'flattenArray',
    starter: {
      javascript: 'function flattenArray(arr) {\n  // recursive flatten\n}',
      python: 'def flattenArray(arr):\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[1,[2,[3,[4]]],5]],   output: [1,2,3,4,5] },
      { input: [[1,2,3]],             output: [1,2,3] },
      { input: [[[[[1]]]]],           output: [1] },
      { input: [[1,[2,3],[4,[5,6]]]], output: [1,2,3,4,5,6] },
    ],
  },
  {
    slug: 'debounce-counter', category: 'frontend', difficulty: 'medium',
    title: 'Debounce Call Counter',
    description: 'Given an array of sorted event timestamps (in ms) and a debounce `delay`, return how many function calls would actually fire if the function were debounced.\n\nDebounce: each call resets a timer; the function fires only when no new call arrives within `delay` ms. The LAST timestamp always fires.',
    examples: [
      { input: 'ts=[1,2,3], delay=5', output: '1', explanation: 'All within 5ms of each other, so only 1 fires.' },
      { input: 'ts=[1,10,20], delay=5', output: '3' },
    ],
    constraints: ['1 ≤ ts.length ≤ 10⁴', 'Sorted ascending'],
    functionName: 'debounceCount',
    starter: {
      javascript: 'function debounceCount(timestamps, delay) {\n  // your code here\n}',
      python: 'def debounceCount(timestamps, delay):\n    pass',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[1,2,3], 5],          output: 1 },
      { input: [[1,10,20], 5],         output: 3 },
      { input: [[1,2,8,9,100], 5],     output: 3 },
      { input: [[5], 5],               output: 1 },
      { input: [[1,6,11,16], 5],       output: 4 },
    ],
  },
  {
    slug: 'event-emitter', category: 'frontend', difficulty: 'hard',
    title: 'Event Emitter Simulation',
    description: 'Simulate a simple event emitter. Given operations array (each op is `["on", event, handlerId]`, `["off", event, handlerId]`, or `["emit", event]`), return a list of handler IDs that fired in order for each `emit` call.\n\nMultiple handlers can be registered to the same event. Handlers fire in registration order.',
    examples: [{ input: 'ops=[["on","click","h1"],["on","click","h2"],["emit","click"],["off","click","h1"],["emit","click"]]', output: '[["h1","h2"],["h2"]]' }],
    constraints: ['1 ≤ ops.length ≤ 10³'],
    functionName: 'eventEmitter',
    starter: {
      javascript: 'function eventEmitter(ops) {\n  const listeners = {};\n  const results = [];\n  // your code here\n  return results;\n}',
      python: 'def eventEmitter(ops):\n    listeners = {}\n    results = []\n    return results',
      cpp: '',
      java: '',
    },
    testCases: [
      { input: [[["on","click","h1"],["on","click","h2"],["emit","click"],["off","click","h1"],["emit","click"]]], output: [["h1","h2"],["h2"]] },
      { input: [[["emit","click"]]], output: [[]] },
      { input: [[["on","a","h1"],["emit","a"],["off","a","h1"],["emit","a"]]], output: [["h1"],[]] },
    ],
  },
];

async function run() {
  await connectDB();
  let inserted = 0, updated = 0;
  for (const p of PROBLEMS) {
    const r = await Problem.findOneAndUpdate(
      { slug: p.slug },
      p,
      { upsert: true, new: false },
    );
    r ? updated++ : inserted++;
  }
  console.log(`✓ Seed complete. inserted=${inserted}, updated=${updated}, total=${PROBLEMS.length}`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((e) => {
  console.error('✗ Seed failed:', e);
  process.exit(1);
});
