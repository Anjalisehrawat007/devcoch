import express from 'express';
import Question from '../models/Question.js';
import Session from '../models/Session.js';
import { protect } from '../middleware/auth.js';
import { generateQuestion } from '../utils/claude.js';

const router = express.Router();

// Get questions (with filters)
router.get('/', protect, async (req, res) => {
  try {
    const { difficulty, topic, company, type } = req.query;
    const query = {};
    if (difficulty) query.difficulty = difficulty;
    if (topic) query.topic = topic;
    if (company) query.company = company;
    if (type) query.type = type;

    const questions = await Question.find(query).limit(50);
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Generate AI question
router.post('/generate', protect, async (req, res) => {
  try {
    const { topic, difficulty } = req.body;
    const existing = await Question.find({}).select('_id');
    const existingIds = existing.map(q => q._id.toString());

    /*const questionData = await generateQuestion(topic || 'Arrays', difficulty || 'Medium', existingIds);
    const question = await Question.create(questionData);
    res.json(question);*/
    const query = {};

if (topic) query.topic = topic;
if (difficulty) query.difficulty = difficulty;

const questions = await Question.find(query);

const randomQuestion =
  questions[Math.floor(Math.random() * questions.length)];

res.json(randomQuestion);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Seed questions (dev only)
router.post('/seed', async (req, res) => {
  try {
    const count = await Question.countDocuments();
    if (count > 0) return res.json({ message: 'Already seeded', count });

    const questions = [
      {
        title: 'Two Sum',
        description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nExample:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]\nExplanation: nums[0] + nums[1] == 9',
        difficulty: 'Easy',
        topic: 'Arrays',
        company: ['Google', 'Amazon', 'Meta'],
        type: 'DSA',
        optimalSolution: 'Use a hash map to store complement values. O(n) time, O(n) space.',
        hints: ['Think about what complement you need for each number', 'Can you use extra space to speed things up?'],
        followUps: ['What if the array is sorted?', 'What if there are multiple valid answers?'],
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)'
      },
      {
        title: 'Longest Substring Without Repeating Characters',
        description: 'Given a string s, find the length of the longest substring without repeating characters.\n\nExample:\nInput: s = "abcabcbb"\nOutput: 3\nExplanation: The answer is "abc", with length 3.',
        difficulty: 'Medium',
        topic: 'Strings',
        company: ['Amazon', 'Microsoft', 'Google'],
        type: 'DSA',
        optimalSolution: 'Sliding window with a hash set. Move right pointer forward, shrink left when duplicate found.',
        hints: ['Try a sliding window approach', 'How can you track which characters are in the current window?'],
        followUps: ['What if we want the actual substring, not just the length?', 'Handle Unicode characters?'],
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(min(n, m)) where m is charset size'
      },
      {
        title: 'Binary Tree Level Order Traversal',
        description: 'Given the root of a binary tree, return the level order traversal of its nodes values (i.e., from left to right, level by level).\n\nExample:\nInput: root = [3,9,20,null,null,15,7]\nOutput: [[3],[9,20],[15,7]]',
        difficulty: 'Medium',
        topic: 'Trees',
        company: ['Meta', 'Google', 'Amazon'],
        type: 'DSA',
        optimalSolution: 'BFS using a queue. Process nodes level by level, tracking level size.',
        hints: ['Think about BFS vs DFS', 'How do you know when one level ends and the next begins?'],
        followUps: ['What about right-to-left traversal?', 'Zigzag level order?'],
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)'
      },
      {
        title: 'Design a URL Shortener',
        description: 'Design a URL shortening service like bit.ly. The system should:\n1. Generate a short URL for a given long URL\n2. Redirect users to the original URL when they visit the short URL\n3. Handle millions of requests per day\n4. Optionally: support custom aliases, expiration',
        difficulty: 'Medium',
        topic: 'System Design',
        company: ['Google', 'Amazon', 'Uber'],
        type: 'System Design',
        optimalSolution: 'Base62 encoding for short codes, distributed KV store (Redis + DB), CDN for redirects, consistent hashing for scale.',
        hints: ['Start with requirements: read-heavy or write-heavy?', 'How do you generate unique short codes?', 'Think about scale: 100M URLs, 10B redirects/day'],
        followUps: ['How do you handle custom aliases?', 'Analytics — how would you track click counts?', 'Global distribution?'],
        timeComplexity: 'O(1) for read/write',
        spaceComplexity: 'O(n) for storage'
      },
      {
        title: 'Merge K Sorted Lists',
        description: 'You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.\n\nExample:\nInput: lists = [[1,4,5],[1,3,4],[2,6]]\nOutput: [1,1,2,3,4,4,5,6]',
        difficulty: 'Hard',
        topic: 'Linked Lists',
        company: ['Google', 'Meta', 'Amazon'],
        type: 'DSA',
        optimalSolution: 'Use a min-heap (priority queue) of size k. Pop min, push next from same list. O(n log k).',
        hints: ['What if you only had 2 lists?', 'How can you efficiently find the minimum among k lists?', 'Think about heap data structure'],
        followUps: ['What is the time complexity vs merge sort approach?', 'How would you do this with external storage?'],
        timeComplexity: 'O(n log k)',
        spaceComplexity: 'O(k)'
      },
      {
        title: 'Climbing Stairs',
        description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?\n\nExample:\nInput: n = 3\nOutput: 3\nExplanation: 1+1+1, 1+2, 2+1',
        difficulty: 'Easy',
        topic: 'Dynamic Programming',
        company: ['Amazon', 'Google'],
        type: 'DSA',
        optimalSolution: 'Classic DP / Fibonacci. dp[i] = dp[i-1] + dp[i-2]. Can optimize to O(1) space.',
        hints: ['Try small examples first: n=1, n=2', 'Notice any pattern?', 'This is related to a famous sequence'],
        followUps: ['What if you could climb 1, 2, or 3 steps?', 'What if some steps are broken (forbidden)?'],
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1) optimized'
      },
      {
        title: 'LRU Cache',
        description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.\n\nImplement the LRUCache class:\n- LRUCache(int capacity) initializes the cache with positive size capacity\n- int get(int key) returns the value if key exists, else -1\n- void put(int key, int value) updates value if key exists, otherwise insert the key-value pair. Evict LRU key if at capacity.\n\nBoth operations must run in O(1) average time complexity.',
        difficulty: 'Medium',
        topic: 'Design',
        company: ['Amazon', 'Google', 'Microsoft', 'Meta'],
        type: 'DSA',
        optimalSolution: 'Doubly linked list + HashMap. List maintains order (MRU at head, LRU at tail). HashMap gives O(1) access.',
        hints: ['You need O(1) access AND O(1) ordering', 'What data structure gives O(1) access?', 'What if you combined two data structures?'],
        followUps: ['What about LFU cache?', 'Thread-safe version?'],
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(capacity)'
      },
      {
        title: 'Number of Islands',
        description: 'Given an m x n 2D binary grid where 1 represents land and 0 represents water, return the number of islands.\n\nExample:\nInput:\n11110\n11010\n11000\n00000\nOutput: 1',
        difficulty: 'Medium',
        topic: 'Graphs',
        company: ['Amazon', 'Google', 'Bloomberg'],
        type: 'DSA',
        optimalSolution: 'DFS/BFS from each unvisited land cell. Mark visited cells to avoid recounting. O(m*n) time.',
        hints: ['What defines an island?', 'How do you avoid counting the same island twice?', 'Think DFS from each 1'],
        followUps: ['What if the grid wraps around (toroidal)?', 'Max area of island?', 'Perimeter of island?'],
        timeComplexity: 'O(m*n)',
        spaceComplexity: 'O(m*n) for recursion stack'
      }
    ];

    await Question.insertMany(questions);
    res.json({ message: 'Seeded successfully', count: questions.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
