/**
 * Advanced Singlish to Sinhala Transliteration Engine
 * Compatible with standard Sinhala phonetic keyboard schemes (Subasa / Helakuru).
 */

const SPECIAL_WORDS = [
  { key: "shri", val: "ශ්‍රී" },
  { key: "Sri", val: "ශ්‍රී" },
  { key: "sri", val: "ශ්‍රී" },
  { key: "lanka", val: "ලංකා" },
  { key: "Lanka", val: "ලංකා" },
  { key: "sinhala", val: "සිංහල" },
  { key: "Sinhala", val: "සිංහල" },
  { key: "sthuthi", val: "ස්තුති" },
  { key: "stuti", val: "ස්තුති" },
];

const PRE_NASAL = [
  { key: "nJ", val: "ඥ" },
  { key: "nj", val: "ඤ" },
  { key: "nka", val: "ංකා" },
  { key: "nka", val: "ංක" },
  { key: "nk", val: "ංක" },
  { key: "nga", val: "ඟ" },
  { key: "ng", val: "ං" },
  { key: "nd", val: "ඳ" },
  { key: "mb", val: "ඹ" },
  { key: "nD", val: "ණ්ඩ" },
];

const INDEPENDENT_VOWELS = [
  { key: "aee", val: "ඈ" },
  { key: "aae", val: "ඈ" },
  { key: "aah", val: "ආ" },
  { key: "aaw", val: "ආ" },
  { key: "aa", val: "ආ" },
  { key: "ae", val: "ඇ" },
  { key: "ai", val: "ඓ" },
  { key: "au", val: "ඖ" },
  { key: "ou", val: "ඖ" },
  { key: "oo", val: "ඕ" },
  { key: "ee", val: "ඒ" },
  { key: "ii", val: "ඊ" },
  { key: "uu", val: "ඌ" },
  { key: "a", val: "අ" },
  { key: "i", val: "ඉ" },
  { key: "u", val: "උ" },
  { key: "e", val: "එ" },
  { key: "o", val: "ඔ" },
  { key: "R", val: "ඍ" },
];

const VOWEL_MODIFIERS = [
  { key: "aee", val: "ෑ" },
  { key: "aae", val: "ෑ" },
  { key: "aah", val: "ා" },
  { key: "aaw", val: "ා" },
  { key: "aa", val: "ා" },
  { key: "ae", val: "ැ" },
  { key: "ai", val: "ෛ" },
  { key: "au", val: "ෞ" },
  { key: "ou", val: "ෞ" },
  { key: "oo", val: "ෝ" },
  { key: "ee", val: "ේ" },
  { key: "ii", val: "ී" },
  { key: "uu", val: "ූ" },
  { key: "a", val: "" },   // Base consonant without hal
  { key: "i", val: "ි" },
  { key: "u", val: "ු" },
  { key: "e", val: "ෙ" },
  { key: "o", val: "ො" },
  { key: "ru", val: "ෘ" },
  { key: "raa", val: "ෲ" },
];

const CONSONANTS = [
  // Multi-char consonants
  { key: "th", val: "ත" },
  { key: "Th", val: "ඨ" },
  { key: "dh", val: "ද" },
  { key: "Dh", val: "ඪ" },
  { key: "kh", val: "ඛ" },
  { key: "gh", val: "ඝ" },
  { key: "ch", val: "ච" },
  { key: "Ch", val: "ඡ" },
  { key: "jh", val: "ඣ" },
  { key: "ph", val: "ඵ" },
  { key: "bh", val: "භ" },
  { key: "sh", val: "ශ" },
  { key: "ss", val: "ෂ" },
  { key: "shh", val: "ෂ" },
  { key: "KN", val: "ක්‍ෂ්" },
  { key: "Lu", val: "ළු" },

  // Standard Single Consonants
  { key: "k", val: "ක" },
  { key: "g", val: "ග" },
  { key: "c", val: "ච" },
  { key: "j", val: "ජ" },
  { key: "t", val: "ත" },
  { key: "T", val: "ට" },
  { key: "d", val: "ද" },
  { key: "D", val: "ඩ" },
  { key: "n", val: "න" },
  { key: "N", val: "ණ" },
  { key: "p", val: "ප" },
  { key: "P", val: "ඵ" },
  { key: "b", val: "බ" },
  { key: "B", val: "භ" },
  { key: "m", val: "ම" },
  { key: "y", val: "ය" },
  { key: "r", val: "ර" },
  { key: "l", val: "ල" },
  { key: "L", val: "ළ" },
  { key: "v", val: "ව" },
  { key: "w", val: "ව" },
  { key: "s", val: "ස" },
  { key: "S", val: "ශ" },
  { key: "h", val: "හ" },
  { key: "f", val: "ෆ" },
  { key: "F", val: "ෆ" },
  { key: "K", val: "ඛ" },
  { key: "G", val: "ඝ" },
  { key: "R", val: "ඍ" },
  { key: "x", val: "ං" },
  { key: "X", val: "ෟ" },
];

export function singlishToSinhala(text) {
  if (!text) return "";

  let result = "";
  let i = 0;
  const len = text.length;

  while (i < len) {
    const char = text[i];

    // Non-letter characters (spaces, numbers, punctuation)
    if (!/[a-zA-Z]/.test(char)) {
      result += char;
      i++;
      continue;
    }

    // 1. Check Special Words
    let matchedSpecialWord = false;
    for (const sw of SPECIAL_WORDS) {
      if (text.substr(i, sw.key.length) === sw.key) {
        result += sw.val;
        i += sw.key.length;
        matchedSpecialWord = true;
        break;
      }
    }
    if (matchedSpecialWord) continue;

    // 2. Check Pre-nasal & Special Combinations
    let matchedPreNasal = false;
    for (const pn of PRE_NASAL) {
      if (text.substr(i, pn.key.length) === pn.key) {
        result += pn.val;
        i += pn.key.length;
        matchedPreNasal = true;
        break;
      }
    }
    if (matchedPreNasal) continue;

    // 3. Independent Vowels (if starting a word or after space/punctuation)
    const prevChar = i > 0 ? text[i - 1] : " ";
    const isWordStart = !/[a-zA-Z]/.test(prevChar);

    if (isWordStart) {
      let matchedVowel = false;
      for (const v of INDEPENDENT_VOWELS) {
        if (text.substr(i, v.key.length) === v.key) {
          result += v.val;
          i += v.key.length;
          matchedVowel = true;
          break;
        }
      }
      if (matchedVowel) continue;
    }

    // 4. Consonant Matching
    let matchedConsonant = null;
    for (const c of CONSONANTS) {
      if (text.substr(i, c.key.length) === c.key) {
        matchedConsonant = c;
        break;
      }
    }

    if (matchedConsonant) {
      i += matchedConsonant.key.length;

      // Rakaransaya check (e.g. kr -> ක්‍ර, pr -> ප්‍ර, tr -> ත්‍ර, gr -> ග්‍ර, br -> බ්‍ර)
      let isRakaransaya = false;
      if (i < len && (text[i] === 'r' || text[i] === 'R') && matchedConsonant.key !== 'r' && matchedConsonant.key !== 'R') {
        const nextChar = i + 1 < len ? text[i + 1] : '';
        if (nextChar !== 'u') { // avoid 'ru' konflik
          result += matchedConsonant.val + "්‍ර";
          i++; // consume 'r'
          isRakaransaya = true;
        }
      }

      // Check Vowel Modifier (pili)
      let matchedModifier = null;
      for (const vm of VOWEL_MODIFIERS) {
        if (text.substr(i, vm.key.length) === vm.key) {
          matchedModifier = vm;
          break;
        }
      }

      if (matchedModifier) {
        if (!isRakaransaya) {
          result += matchedConsonant.val;
        }
        result += matchedModifier.val;
        i += matchedModifier.key.length;
      } else {
        // No vowel modifier: append Hal Kireema (්)
        if (!isRakaransaya) {
          result += matchedConsonant.val + "්";
        }
      }
    } else {
      // Fallback independent vowel lookup
      let matchedVowel = false;
      for (const v of INDEPENDENT_VOWELS) {
        if (text.substr(i, v.key.length) === v.key) {
          result += v.val;
          i += v.key.length;
          matchedVowel = true;
          break;
        }
      }
      if (!matchedVowel) {
        result += char;
        i++;
      }
    }
  }

  return result;
}
