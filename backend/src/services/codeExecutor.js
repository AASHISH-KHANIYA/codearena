/**
 * codeExecutor.js
 * ---------------
 * Runs user Python code against problem test cases using a local Python subprocess.
 * No Judge0, no external compiler API — just Python 3 installed on the server.
 */

import { execFile } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { randomBytes } from 'crypto';

/* ───────── Scoring ───────── */

function calcScore(passed, total, difficulty) {
  if (total === 0) return 0;
  const ratio = passed / total;
  const base = { easy: 100, medium: 200, hard: 350, expert: 500 };
  return Math.round((base[difficulty] || 100) * ratio);
}

/* ───────── Output comparison ───────── */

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
  return String(a) === String(b);
}

/* ───────── Python runner wrapper ───────── */
// Appended to the user's code. Calls the function with each test case,
// prints [[RESULTS]]...[[/RESULTS]] so we can parse it back.

function pyRunnerWrapper(functionName, testCases) {
  const testsJson = JSON.stringify(testCases.map(tc => ({ input: tc.input })));
  return `
import sys as __sys, json as __json, copy as __copy, traceback as __tb

__tests = __json.loads(${JSON.stringify(testsJson)})
__out = []
for __tc in __tests:
    try:
        __args = __copy.deepcopy(__tc['input'])
        __got = ${functionName}(*__args)
        __out.append({'ok': True, 'got': __got})
    except Exception as __e:
        __out.append({'ok': False, 'error': __tb.format_exc(limit=3)})

__sys.stdout.write('[[RESULTS]]' + __json.dumps({'results': __out}) + '[[/RESULTS]]\\n')
`;
}

/* ───────── Run Python in subprocess ───────── */

function runPython(source) {
  return new Promise((resolve) => {
    const fname = join(tmpdir(), `ca_${randomBytes(6).toString('hex')}.py`);
    writeFileSync(fname, source);

    execFile(
      'python3', [fname],
      { timeout: 10000, maxBuffer: 1024 * 512 },  // 10s timeout, 512KB output
      (err, stdout, stderr) => {
        try { unlinkSync(fname); } catch {}
        resolve({ err, stdout: stdout || '', stderr: stderr || '' });
      }
    );
  });
}

/* ───────── Public API ───────── */

export async function executeAgainstProblem({ language, source, problem }) {
  if (language !== 'python') {
    return {
      compileError: 'Only Python is supported. Please select Python as your language.',
      results: [], passed: 0, total: 0, score: 0,
    };
  }

  if (!problem || !problem.testCases?.length) {
    return { compileError: 'No test cases for this problem.', results: [], passed: 0, total: 0, score: 0 };
  }

  const total = problem.testCases.length;
  const fullSource = source + '\n' + pyRunnerWrapper(problem.functionName, problem.testCases);

  const { err, stdout, stderr } = await runPython(fullSource);

  // Parse [[RESULTS]] block
  const m = stdout.match(/\[\[RESULTS\]\]([\s\S]*?)\[\[\/RESULTS\]\]/);
  if (!m) {
    // No results block → syntax/runtime error before our wrapper ran
    const errMsg = stderr.trim() || (err && err.message) || 'Code produced no output. Check for syntax errors.';
    return { compileError: errMsg, results: [], passed: 0, total, score: 0 };
  }

  let parsed;
  try { parsed = JSON.parse(m[1]); }
  catch { return { compileError: 'Failed to parse runner output.', results: [], passed: 0, total, score: 0 }; }

  if (parsed.error) {
    return { compileError: parsed.error, results: [], passed: 0, total, score: 0 };
  }

  const results = problem.testCases.map((tc, i) => {
    const r = parsed.results[i];
    if (!r) return { index: i + 1, input: tc.input, expected: tc.output, got: '(no output)', pass: false };
    if (!r.ok) return { index: i + 1, input: tc.input, expected: tc.output, got: r.error, pass: false, runtimeError: true };
    const pass = approxEqual(r.got, tc.output, tc.tolerance ?? 1e-3);
    return { index: i + 1, input: tc.input, expected: tc.output, got: r.got, pass };
  });

  const passed = results.filter(r => r.pass).length;
  const score = calcScore(passed, total, problem.difficulty);
  return { results, passed, total, score };
}
