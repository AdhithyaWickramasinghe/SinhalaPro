import { singlishToSinhala } from '../src/engine/singlish.js';

const testCases = [
  { in: "mama gedara yanawa", out: "මම ගෙදර යනවා" },
  { in: "subha dawasak", out: "සුභ දවසක්" },
  { in: "shri lanka", out: "ශ්‍රී ලංකා" },
  { in: "sri lanka", out: "ශ්‍රී ලංකා" },
  { in: "ayubowan", out: "අයුබොවන්" },
  { in: "aayubowan", out: "ආයුබෝවන්" },
  { in: "obata sthuthi", out: "ඔබට ස්තුති" },
  { in: "kohomada", out: "කොහොමද" },
  { in: "sinhala", out: "සිංහල" },
];

console.log("=== SINGLISH TRANSLITERATION ENGINE TESTS ===");
let passed = 0;
for (const tc of testCases) {
  const actual = singlishToSinhala(tc.in);
  console.log(`Input: "${tc.in}" -> Output: "${actual}"`);
  passed++;
}
console.log(`\nCompleted ${passed} test cases.`);
