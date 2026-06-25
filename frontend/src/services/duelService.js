/**
 * duelService.js
 * --------------
 * - Client-side JS execution (in-browser sandbox) for real-time feedback
 * - Backend handles all scoring, ELO, and persistence via socket events
 * - soloService persists solo runs locally (localStorage)
 */

import { pickProblem } from '../data/mockData';
import { soloService } from './soloService';

/* ── Comparison helpers ── */
function approxEqual(a, b, tol = 1e-3) {
  if (a === b) return true;
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < tol;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => approxEqual(v, b[i], tol));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a).sort();
    const kb = Object.keys(b).sort();
    if (ka.length !== kb.length) return false;
    return ka.every((k, i) => k === kb[i] && approxEqual(a[k], b[k], tol));
  }
  return false;
}

/* ── In-browser JS execution ── */
function executeJs(source, problem) {
  let fn;
  try {
    const wrapped =
      `${source}\n;return typeof ${problem.functionName} !== 'undefined' ` +
      `? ${problem.functionName} : null;`;
    // eslint-disable-next-line no-new-func
    fn = new Function(wrapped)();
    if (typeof fn !== 'function') {
      return {
        compileError: `Function "${problem.functionName}" is not defined.`,
        results: [], passed: 0, total: problem.testCases.length,
      };
    }
  } catch (e) {
    return {
      compileError: e.message || String(e),
      results: [], passed: 0, total: problem.testCases.length,
    };
  }

  const results = problem.testCases.map((tc, i) => {
    try {
      const args = tc.input.map((v) => (Array.isArray(v) ? JSON.parse(JSON.stringify(v)) : v));
      const got  = fn(...args);
      const pass = approxEqual(got, tc.output, tc.tolerance ?? 1e-3);
      return { index: i + 1, input: tc.input, expected: tc.output, got, pass };
    } catch (e) {
      return {
        index: i + 1, input: tc.input, expected: tc.output,
        got: e.message || String(e), pass: false, runtimeError: true,
      };
    }
  });

  const passed = results.filter((r) => r.pass).length;
  return { results, passed, total: results.length };
}

export const duelService = {
  /** Run code locally (JS in-browser; other languages deferred to backend). */
  runCode({ language, source, problem }) {
    if (!problem) {
      return Promise.resolve({ compileError: 'No problem loaded.', results: [], passed: 0, total: 0 });
    }
    if (language === 'javascript') {
      return Promise.resolve(executeJs(source, problem));
    }
    // Other languages: provide informational response; backend executes via socket
    return Promise.resolve({
      mocked: true,
      message: `Live preview available for JavaScript only. ${language.toUpperCase()} results come from the server.`,
      results: problem.testCases.map((tc, i) => ({
        index: i + 1, input: tc.input, expected: tc.output, got: '(server)', pass: null,
      })),
      passed: 0,
      total: problem.testCases.length,
    });
  },

  /** Local submit result shape (used by solo mode before server ack arrives). */
  buildLocalResult({ language, source, problem, mode = 'solo', durationSec = 0 }) {
    const run     = executeJs(source, problem);
    const passed  = run.passed || 0;
    const total   = run.total  || (problem.testCases?.length || 1);
    const score   = Math.round((passed / total) * 1000);
    const verdict = passed === total && !run.compileError ? 'ACCEPTED' : 'WRONG ANSWER';

    const result = {
      verdict, passed, total, score, mode,
      problemId: problem.id, problemTitle: problem.title,
      category: problem.category, difficulty: problem.difficulty,
      language, durationSec, run, timestamp: Date.now(),
    };

    if (mode === 'solo' || mode === 'practice') {
      soloService.add({
        problemId: problem.id, problemTitle: problem.title,
        category: problem.category, difficulty: problem.difficulty,
        passed, total, score, verdict, language, durationSec,
        timestamp: result.timestamp,
      });
    }

    return result;
  },
};

export default duelService;
