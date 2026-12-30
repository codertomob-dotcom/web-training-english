/**
 * VocabAI Studio — Multi-Format File Upload Parser
 * Supports:
 *  - .csv / .tsv (Quizlet, Anki, Excel exports with RFC-4180 quotes, smart column mapping & slash expansion)
 *  - .json (Array of objects, wrapped decks, or key-value maps)
 *  - .txt / .md (Markdown tables, "word - meaning" / bullet lists with slash & multi-term expansion, OR raw English articles for AI extraction)
 *  - .docx (Native zero-dependency ZIP + DecompressionStream XML extractor for Microsoft Word files)
 *  - .pdf (PDF.js if online + pure-JS PDF text stream fallback)
 */
(function () {
  'use strict';

  const VI_CHAR_RE = /[À-ỹà-ỹĐđ]/;
  const POS_TAG_RE = /^(?:n|v|adj|adv|prep|conj|pron|det|interj|phr|phrasal\s+verb|idiom|noun|verb|adjective|adverb|n\/v|v\/n|adj\/adv)\.?$/i;
  const HEADING_PREFIX_RE = /^(?:unit|lesson|chapter|part|module|section|bài|chương|phần|mục)\s+[0-9ivxlcdm]+\b/i;
  const COLLOCATION_HEAD_RE = /^(?:do|go|play|make|take|have|get|by|in|on|at|for|with)$/i;

  function normalizePosTag(raw) {
    const t = String(raw || '').toLowerCase().replace(/\.$/, '').trim();
    const map = {
      n: 'noun',
      v: 'verb',
      adj: 'adj',
      adv: 'adv',
      prep: 'prep',
      conj: 'conj',
      pron: 'pron',
      det: 'det',
      interj: 'interj',
      phr: 'phrase',
      'phrasal verb': 'phrasal verb',
      idiom: 'idiom',
      noun: 'noun',
      verb: 'verb',
      adjective: 'adj',
      adverb: 'adv',
      'n/v': 'noun/verb',
      'v/n': 'verb/noun',
      'adj/adv': 'adj/adv'
    };
    return map[t] || t;
  }

  /**
   * Split string by a single-char separator (or regex delimiter) ONLY at top-level bracket depth 0.
   * Keeps content inside (), [], {} intact (e.g. "catch (a train / the underground)").
   */
  function splitTopLevelChar(str, sepChar) {
    const parts = [];
    let current = '';
    let depth = 0;

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);

      if (ch === sepChar && depth === 0) {
        parts.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    parts.push(current.trim());
    return parts.filter(Boolean);
  }

  /**
   * Split by spaced dash delimiter (e.g. " - ", " – ", " — ") ONLY at top-level bracket depth 0.
   * Never splits hyphenated words like "carry-on" or "hard-working".
   */
  function splitTopLevelSpacedDash(str) {
    const parts = [];
    let current = '';
    let depth = 0;

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);

      if (depth === 0 && /\s/.test(ch)) {
        const rest = str.slice(i);
        const m = rest.match(/^\s+[-–—]\s+/);
        if (m) {
          parts.push(current.trim());
          current = '';
          i += m[0].length - 1;
          continue;
        }
      }
      current += ch;
    }
    parts.push(current.trim());
    return parts.filter(Boolean);
  }

  /**
   * Find first top-level vocab line delimiter (\t, :, =, or spaced dash).
   */
  function splitVocabLine(line) {
    let depth = 0;
    let firstColon = -1;
    let firstTab = -1;
    let firstEq = -1;
    let firstSpacedDash = null;

    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);

      if (depth !== 0) continue;

      if (ch === '\t' && firstTab === -1) firstTab = i;
      else if (ch === ':' && firstColon === -1) firstColon = i;
      else if (ch === '=' && firstEq === -1 && i > 0 && line[i - 1] !== '=') firstEq = i;
      else if (/\s/.test(ch) && firstSpacedDash === null) {
        const m = line.slice(i).match(/^\s+[-–—]\s+/);
        if (m) firstSpacedDash = { idx: i, len: m[0].length };
      }
    }

    if (firstTab !== -1) {
      return { left: line.slice(0, firstTab).trim(), right: line.slice(firstTab + 1).trim(), sep: '\t' };
    }
    if (firstColon !== -1) {
      return { left: line.slice(0, firstColon).trim(), right: line.slice(firstColon + 1).trim(), sep: ':' };
    }
    if (firstSpacedDash !== null) {
      return {
        left: line.slice(0, firstSpacedDash.idx).trim(),
        right: line.slice(firstSpacedDash.idx + firstSpacedDash.len).trim(),
        sep: '-'
      };
    }
    if (firstEq !== -1) {
      return { left: line.slice(0, firstEq).trim(), right: line.slice(firstEq + 1).trim(), sep: '=' };
    }
    return null;
  }

  /**
   * Extract paired IPA transcription (e.g. "/rɪˈzɪliənt/") before splitting slashes.
   */
  function extractIpaToken(text) {
    const m = text.match(/(?:^|\s)(\/[^\s/][^/]*[^\s/]\/)(?=\s|$|\()/);
    if (!m) return { cleaned: text.trim(), ipa: '' };
    const cleaned = (text.slice(0, m.index) + text.slice(m.index + m[0].length)).replace(/\s{2,}/g, ' ').trim();
    return { cleaned, ipa: m[1].trim() };
  }

  /**
   * Extract whitelisted grammatical POS tags from trailing parentheses on `word`
   * and/or leading parentheses on `meaning`. Leaves context notes like
   * "rich (grass)", "aisle (seat)", "DOB (Date of Birth)", "title (Mr, Mrs, Ms, Dr)" intact.
   */
  function extractPosFromTermAndMeaning(rawWord, rawMeaning, existingPos) {
    let word = String(rawWord || '').trim();
    let meaning = String(rawMeaning || '').trim();
    let pos = existingPos ? normalizePosTag(existingPos) : '';

    // Trailing POS on word: "achievement (n)" or "challenge (n/v)"
    const wordPosMatch = word.match(/\s*\(([^()]+)\)\s*$/);
    if (wordPosMatch && POS_TAG_RE.test(wordPosMatch[1].trim())) {
      if (!pos) pos = normalizePosTag(wordPosMatch[1]);
      word = word.slice(0, wordPosMatch.index).trim();
    }

    // Leading POS on meaning: "(v) thi đấu, cạnh tranh"
    const meanPosMatch = meaning.match(/^\(([^()]+)\)\s*(.+)$/);
    if (meanPosMatch && POS_TAG_RE.test(meanPosMatch[1].trim())) {
      if (!pos) pos = normalizePosTag(meanPosMatch[1]);
      meaning = meanPosMatch[2].trim();
    }

    return { word, meaning, pos };
  }

  /**
   * Split slash-separated word entries into individual word + meaning cards:
   *  - Equal counts: pair 1-to-1 ("headache / backache: đau đầu / đau lưng")
   *  - Single meaning: share meaning ("Luckily / Fortunately: may mắn thay")
   *  - More meanings than words: pair 0..n-2 and join remainder on last word
   *  - Fewer meanings (>1) than words: pair available and share last meaning
   */
  function expandSlashItem(item) {
    const { cleaned: leftNoIpa, ipa: extractedIpa } = extractIpaToken(item.word || '');
    const ipa = item.ipa || extractedIpa || '';
    const leftParts = splitTopLevelChar(leftNoIpa, '/');

    if (leftParts.length < 2) {
      const norm = extractPosFromTermAndMeaning(leftNoIpa, item.meaning || '', item.pos || '');
      if (!norm.word) return [];
      return [{ ...item, word: norm.word, meaning: norm.meaning, pos: norm.pos, ipa }];
    }

    const rawRight = String(item.meaning || '').trim();
    const rightParts = rawRight ? splitTopLevelChar(rawRight, '/') : [];

    // Handle trailing shared context note on last left part like "window / aisle (seat)" -> keep as written
    const results = [];
    for (let i = 0; i < leftParts.length; i++) {
      let w = leftParts[i];
      let m = '';

      if (rightParts.length === 0) {
        m = '';
      } else if (rightParts.length === 1) {
        m = rightParts[0];
      } else if (rightParts.length === leftParts.length) {
        m = rightParts[i];
      } else if (rightParts.length > leftParts.length) {
        m = i < leftParts.length - 1 ? rightParts[i] : rightParts.slice(i).join(' / ');
      } else {
        m = i < rightParts.length ? rightParts[i] : rightParts[rightParts.length - 1];
      }

      const norm = extractPosFromTermAndMeaning(w, m, item.pos || '');
      if (!norm.word) continue;
      results.push({
        word: norm.word,
        meaning: norm.meaning,
        ipa: leftParts.length === 1 ? ipa : '',
        pos: norm.pos,
        level: item.level || '',
        example: item.example || '',
        mnemonic: item.mnemonic || ''
      });
    }
    return results;
  }

  /**
   * Expand pure-English collocation/category lines (e.g. "- do: exercise, gardening..."
   * or "- Sportspeople (-er): footballer, runner...") into individual items.
   */
  function tryExpandEnglishList(left, right) {
    if (!right || VI_CHAR_RE.test(right) || right.includes('/')) return null;
    const rawItems = splitTopLevelChar(right, ',');
    if (rawItems.length < 2) return null;

    const validEng = rawItems.every(it => /^[A-Za-z][A-Za-z\s'-]{0,30}$/.test(it));
    if (!validEng) return null;

    const cleanLeft = left.replace(/\s*\([^()]*\)\s*$/, '').trim();
    const isCollocationHead = COLLOCATION_HEAD_RE.test(cleanLeft);

    return rawItems.map(tok => ({
      word: isCollocationHead ? `${cleanLeft.toLowerCase()} ${tok}` : tok,
      meaning: '',
      ipa: '',
      pos: isCollocationHead && /^(?:do|go|play|make|take|have|get)$/i.test(cleanLeft) ? 'phrase' : '',
      level: '',
      example: '',
      mnemonic: ''
    }));
  }

  /**
   * Expand a parsed structured vocabulary line (left, right, sep) into 1 or more entries.
   */
  function expandVocabLine(left, right, sep) {
    // Rule A: Pure-English collocation / category list
    if (sep === ':') {
      const listExpanded = tryExpandEnglishList(left, right);
      if (listExpanded) return listExpanded;
    }

    const { cleaned: leftNoIpa, ipa } = extractIpaToken(left);

    // Rule C: Wordbuilding parallel spaced-dash pairs (e.g. "solve (v) - a solution (n): giải quyết – giải pháp")
    if (sep !== '-') {
      const leftSlashParts = splitTopLevelChar(leftNoIpa, '/');
      if (leftSlashParts.length === 1) {
        const dashLeft = splitTopLevelSpacedDash(leftNoIpa);
        const dashRight = splitTopLevelSpacedDash(right);
        if (dashLeft.length >= 2 && dashLeft.length === dashRight.length) {
          return dashLeft.map((lw, i) => {
            const norm = extractPosFromTermAndMeaning(lw, dashRight[i], '');
            return {
              word: norm.word,
              meaning: norm.meaning,
              ipa: '',
              pos: norm.pos,
              level: '',
              example: '',
              mnemonic: ''
            };
          }).filter(it => it.word);
        }
      }
    }

    // Rule B: Slash-separated words & meanings (and single pairs)
    return expandSlashItem({
      word: leftNoIpa,
      ipa,
      pos: '',
      meaning: right,
      level: '',
      example: '',
      mnemonic: ''
    });
  }

  /**
   * Deduplicate items case-insensitively while merging any missing meaning/pos/ipa from duplicates.
   */
  function deduplicateItems(items) {
    const out = [];
    const seen = new Map();

    for (const it of items) {
      const word = String(it.word || '').trim();
      if (!word) continue;
      const key = word.toLowerCase();
      if (seen.has(key)) {
        const existing = seen.get(key);
        if (!existing.meaning && it.meaning) existing.meaning = it.meaning;
        if (!existing.pos && it.pos) existing.pos = it.pos;
        if (!existing.ipa && it.ipa) existing.ipa = it.ipa;
        if (!existing.example && it.example) existing.example = it.example;
        if (!existing.mnemonic && it.mnemonic) existing.mnemonic = it.mnemonic;
        if (!existing.level && it.level) existing.level = it.level;
        continue;
      }
      const clean = {
        word,
        ipa: it.ipa || '',
        pos: it.pos || '',
        level: it.level || '',
        meaning: it.meaning || '',
        example: it.example || '',
        mnemonic: it.mnemonic || ''
      };
      seen.set(key, clean);
      out.push(clean);
    }
    return out;
  }

  function detectDelimiter(headerLine) {
    const counts = {
      '\t': (headerLine.match(/\t/g) || []).length,
      ',': (headerLine.match(/,/g) || []).length,
      ';': (headerLine.match(/;/g) || []).length
    };
    if (counts['\t'] > 0 && counts['\t'] >= counts[',']) return '\t';
    if (counts[';'] > counts[',']) return ';';
    return ',';
  }

  function parseDelimitedRows(text, delimiter) {
    const rows = [];
    let currentRow = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentField += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentField += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === delimiter) {
          currentRow.push(currentField.trim());
          currentField = '';
        } else if (ch === '\r' && next === '\n') {
          currentRow.push(currentField.trim());
          if (currentRow.some(cell => cell.length > 0)) rows.push(currentRow);
          currentRow = [];
          currentField = '';
          i++;
        } else if (ch === '\n' || ch === '\r') {
          currentRow.push(currentField.trim());
          if (currentRow.some(cell => cell.length > 0)) rows.push(currentRow);
          currentRow = [];
          currentField = '';
        } else {
          currentField += ch;
        }
      }
    }
    currentRow.push(currentField.trim());
    if (currentRow.some(cell => cell.length > 0)) rows.push(currentRow);
    return rows;
  }

  const HEADER_ALIASES = {
    word: ['word', 'term', 'vocabulary', 'vocab', 'english', 'front', 'tu', 'từ', 'từ vựng', 'thuật ngữ'],
    meaning: ['meaning', 'definition', 'translation', 'vietnamese', 'back', 'nghia', 'nghĩa', 'dịch', 'giải nghĩa'],
    ipa: ['ipa', 'phonetic', 'pronunciation', 'phien am', 'phiên âm'],
    pos: ['pos', 'type', 'part of speech', 'word class', 'tu loai', 'từ loại'],
    level: ['level', 'cefr', 'difficulty', 'cap do', 'cấp độ'],
    example: ['example', 'sentence', 'context', 'sample', 'vi du', 'ví dụ', 'câu ví dụ'],
    mnemonic: ['mnemonic', 'memory', 'note', 'hint', 'tip', 'meo nho', 'mẹo nhớ', 'ghi chú']
  };

  function mapHeaderIndex(headerCells) {
    const mapping = {};
    let matchedCount = 0;

    headerCells.forEach((rawCell, idx) => {
      const norm = rawCell.toLowerCase().replace(/[_-]/g, ' ').trim();
      for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
        if (mapping[field] === undefined && aliases.includes(norm)) {
          mapping[field] = idx;
          matchedCount++;
          break;
        }
      }
    });

    return matchedCount >= 1 && mapping.word !== undefined ? mapping : null;
  }

  function parseCSVOrTSV(text, fileName) {
    const cleanText = text.replace(/^\uFEFF/, '').trim();
    if (!cleanText) return { mode: 'structured', items: [], fileName };

    const firstLine = cleanText.split(/\r?\n/)[0] || '';
    const delimiter = detectDelimiter(firstLine);
    const rows = parseDelimitedRows(cleanText, delimiter);
    if (rows.length === 0) return { mode: 'structured', items: [], fileName };

    const headerMap = mapHeaderIndex(rows[0]);
    const dataRows = headerMap ? rows.slice(1) : rows;

    const rawItems = dataRows.map(cols => {
      if (headerMap) {
        return {
          word: cols[headerMap.word] || '',
          meaning: headerMap.meaning !== undefined ? (cols[headerMap.meaning] || '') : '',
          ipa: headerMap.ipa !== undefined ? (cols[headerMap.ipa] || '') : '',
          pos: headerMap.pos !== undefined ? (cols[headerMap.pos] || '') : '',
          level: headerMap.level !== undefined ? (cols[headerMap.level] || '') : '',
          example: headerMap.example !== undefined ? (cols[headerMap.example] || '') : '',
          mnemonic: headerMap.mnemonic !== undefined ? (cols[headerMap.mnemonic] || '') : ''
        };
      }
      // Headerless CSV/TSV (e.g. Quizlet / Anki export: word, meaning, [example])
      return {
        word: cols[0] || '',
        meaning: cols[1] || '',
        example: cols[2] || '',
        ipa: '',
        pos: '',
        level: '',
        mnemonic: ''
      };
    }).filter(it => it.word && it.word.length <= 120);

    const expanded = [];
    for (const it of rawItems) {
      expanded.push(...expandSlashItem(it));
    }

    return { mode: 'structured', items: deduplicateItems(expanded), fileName };
  }

  function parseJSONContent(text, fileName) {
    const cleanText = text.replace(/^\uFEFF/, '').trim();
    const parsed = JSON.parse(cleanText);

    let rawList = [];
    if (Array.isArray(parsed)) {
      rawList = parsed;
    } else if (parsed && typeof parsed === 'object') {
      if (Array.isArray(parsed.words)) rawList = parsed.words;
      else if (Array.isArray(parsed.items)) rawList = parsed.items;
      else if (Array.isArray(parsed.cards)) rawList = parsed.cards;
      else {
        rawList = Object.entries(parsed).map(([k, v]) =>
          typeof v === 'string' ? { word: k, meaning: v } : { word: k, ...v }
        );
      }
    }

    const items = rawList.map(entry => {
      if (typeof entry === 'string') return { word: entry.trim(), meaning: '' };
      return {
        word: String(entry.word || entry.term || entry.front || '').trim(),
        meaning: String(entry.meaning || entry.definition || entry.translation || entry.back || '').trim(),
        ipa: String(entry.ipa || entry.phonetic || '').trim(),
        pos: String(entry.pos || entry.type || '').trim(),
        level: String(entry.level || entry.cefr || '').trim(),
        example: String(entry.example || entry.sentence || '').trim(),
        mnemonic: String(entry.mnemonic || entry.note || '').trim()
      };
    }).filter(it => it.word);

    return { mode: 'structured', items: deduplicateItems(items), fileName };
  }

  function isDividerOrHeading(line, docUsesBullets) {
    if (/^[=\-*_~#]{3,}$/.test(line)) return true;
    if (/^#{1,6}\s+/.test(line)) return true;
    if (HEADING_PREFIX_RE.test(line)) return true;
    if (docUsesBullets && /^\d+[.)]\s+/.test(line)) return true;
    return false;
  }

  function parseSmartTextOrMarkdown(text, fileName) {
    const cleanText = text.replace(/^\uFEFF/, '').trim();
    if (!cleanText) return { mode: 'structured', items: [], fileName };

    const lines = cleanText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    // 1. Check Markdown Table: | word | meaning | ...
    const tableLines = lines.filter(l => l.startsWith('|') && l.endsWith('|'));
    if (tableLines.length >= 2) {
      const nonDivider = tableLines.filter(l => !/^\|[\s\-:|]+\|$/.test(l));
      const rows = nonDivider.map(l => l.slice(1, -1).split('|').map(c => c.trim()));
      if (rows.length >= 2) {
        const headerMap = mapHeaderIndex(rows[0]);
        const body = headerMap ? rows.slice(1) : rows;
        const expanded = [];
        for (const cols of body) {
          const item = {
            word: headerMap ? (cols[headerMap.word] || '') : (cols[0] || ''),
            meaning: headerMap && headerMap.meaning !== undefined ? (cols[headerMap.meaning] || '') : (cols[1] || ''),
            ipa: headerMap && headerMap.ipa !== undefined ? (cols[headerMap.ipa] || '') : '',
            pos: headerMap && headerMap.pos !== undefined ? (cols[headerMap.pos] || '') : '',
            example: headerMap && headerMap.example !== undefined ? (cols[headerMap.example] || '') : (cols[2] || '')
          };
          if (item.word) expanded.push(...expandSlashItem(item));
        }
        const items = deduplicateItems(expanded);
        if (items.length > 0) return { mode: 'structured', items, fileName };
      }
    }

    // 2. Smart structured vocabulary list (supports bullets, slash pairs, collocation lists, wordbuilding pairs)
    const bulletCount = lines.filter(l => /^[-*•+]\s+/.test(l)).length;
    const docUsesBullets = bulletCount >= 4;

    const candidateLines = [];
    const expandedItems = [];
    let matchedSourceLines = 0;

    for (const line of lines) {
      if (isDividerOrHeading(line, docUsesBullets)) continue;
      if (line.length > 260) {
        candidateLines.push(line);
        continue;
      }

      const stripped = line.replace(/^(?:\d+[.)]\s*|[-*•+]\s*)/, '').trim();
      if (!stripped) continue;

      candidateLines.push(stripped);
      const split = splitVocabLine(stripped);
      if (!split || !split.left || !split.right) continue;

      const { left, right, sep } = split;
      if (!/^[A-Za-z]/.test(left)) continue;
      if (VI_CHAR_RE.test(left)) continue;
      if (left.length > 120) continue;
      if (/^[A-Za-z\s]+[.!?]$/.test(left)) continue;

      const expanded = expandVocabLine(left, right, sep);
      if (expanded.length > 0) {
        matchedSourceLines++;
        expandedItems.push(...expanded);
      }
    }

    const dedupedItems = deduplicateItems(expandedItems);
    if (
      matchedSourceLines >= 3 ||
      (dedupedItems.length >= 2 && candidateLines.length > 0 && matchedSourceLines >= candidateLines.length * 0.3)
    ) {
      return { mode: 'structured', items: dedupedItems, fileName };
    }

    // 3. Check simple one-word-per-line list (e.g., list of English words without definitions)
    const singleWordLines = lines.filter(l => /^[A-Za-z][A-Za-z-]{1,28}$/.test(l));
    if (lines.length >= 2 && singleWordLines.length >= lines.length * 0.75) {
      return {
        mode: 'structured',
        items: deduplicateItems(
          singleWordLines.map(w => ({ word: w, meaning: '', ipa: '', pos: '', level: '', example: '', mnemonic: '' }))
        ),
        fileName
      };
    }

    // 4. Otherwise: Unstructured English passage / article / document -> AI Extraction Mode!
    return {
      mode: 'raw_text',
      rawText: cleanText,
      items: [],
      fileName
    };
  }

  async function decodeDocxEntry(entryData, compressionMethod) {
    let xmlText = '';
    if (compressionMethod === 0) {
      xmlText = new TextDecoder('utf-8').decode(entryData);
    } else if (compressionMethod === 8 && typeof DecompressionStream !== 'undefined') {
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(entryData);
      writer.close();
      const decompressedBuf = await new Response(ds.readable).arrayBuffer();
      xmlText = new TextDecoder('utf-8').decode(decompressedBuf);
    } else {
      throw new Error('Trình duyệt không hỗ trợ giải nén định dạng DOCX này.');
    }

    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
    const paragraphs = Array.from(xmlDoc.getElementsByTagName('w:p'));
    if (paragraphs.length > 0) {
      return paragraphs.map(p =>
        Array.from(p.getElementsByTagName('w:t')).map(t => t.textContent || '').join('')
      ).filter(Boolean).join('\n');
    }
    return xmlText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /**
   * Native zero-dependency .docx reader using ZIP Central Directory + DecompressionStream('deflate-raw')
   * Supports DOCX archives written with Data Descriptor flag (compressedSize === 0 in Local File Header)
   */
  async function extractTextFromDocx(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);
    const decoder = new TextDecoder('utf-8');

    // Primary path: locate End of Central Directory (0x06054b50) and walk Central Directory (0x02014b50)
    const minEocdPos = Math.max(0, bytes.length - 65557);
    let eocdPos = -1;
    for (let pos = bytes.length - 22; pos >= minEocdPos; pos--) {
      if (view.getUint32(pos, true) === 0x06054b50) {
        const commentLen = view.getUint16(pos + 20, true);
        if (pos + 22 + commentLen <= bytes.length) {
          eocdPos = pos;
          break;
        }
      }
    }

    if (eocdPos !== -1) {
      const cdSize = view.getUint32(eocdPos + 12, true);
      const cdOffset = view.getUint32(eocdPos + 16, true);
      const cdEnd = Math.min(bytes.length, cdOffset + cdSize);
      let pos = cdOffset;

      while (pos + 46 <= cdEnd) {
        if (view.getUint32(pos, true) !== 0x02014b50) break;
        const compressionMethod = view.getUint16(pos + 10, true);
        const compressedSize = view.getUint32(pos + 20, true);
        const nameLen = view.getUint16(pos + 28, true);
        const extraLen = view.getUint16(pos + 30, true);
        const commentLen = view.getUint16(pos + 32, true);
        const localHeaderOffset = view.getUint32(pos + 42, true);

        const nameStart = pos + 46;
        const nameEnd = nameStart + nameLen;
        if (nameEnd > bytes.length) break;
        const entryName = decoder.decode(bytes.subarray(nameStart, nameEnd));

        if (entryName === 'word/document.xml' && compressedSize > 0 && localHeaderOffset + 30 <= bytes.length) {
          if (view.getUint32(localHeaderOffset, true) === 0x04034b50) {
            const localNameLen = view.getUint16(localHeaderOffset + 26, true);
            const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
            const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
            const dataEnd = dataStart + compressedSize;
            if (dataEnd <= bytes.length) {
              return decodeDocxEntry(bytes.subarray(dataStart, dataEnd), compressionMethod);
            }
          }
        }

        pos = nameEnd + extraLen + commentLen;
      }
    }

    // Fallback path: scan Local File Headers (0x04034b50)
    let offset = 0;
    while (offset + 30 < bytes.length) {
      const sig = view.getUint32(offset, true);
      if (sig !== 0x04034b50) {
        offset++;
        continue;
      }
      const compressionMethod = view.getUint16(offset + 8, true);
      const compressedSize = view.getUint32(offset + 18, true);
      const fileNameLength = view.getUint16(offset + 26, true);
      const extraFieldLength = view.getUint16(offset + 28, true);

      const nameBytes = bytes.subarray(offset + 30, offset + 30 + fileNameLength);
      const entryName = decoder.decode(nameBytes);
      const dataStart = offset + 30 + fileNameLength + extraFieldLength;
      const dataEnd = dataStart + compressedSize;

      if (entryName === 'word/document.xml' && compressedSize > 0 && dataEnd <= bytes.length) {
        return decodeDocxEntry(bytes.subarray(dataStart, dataEnd), compressionMethod);
      }

      offset = compressedSize > 0 ? dataEnd : offset + 30 + fileNameLength + extraFieldLength;
    }
    throw new Error('Không tìm thấy nội dung văn bản trong tệp DOCX.');
  }

  /**
   * Pure-JS fallback + optional PDF.js reader for .pdf uploads
   */
  async function extractTextFromPdf(arrayBuffer) {
    if (window.pdfjsLib) {
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const pages = [];
      const maxPages = Math.min(pdf.numPages, 15);
      for (let p = 1; p <= maxPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        pages.push(content.items.map(it => it.str).join(' '));
      }
      return pages.join('\n\n').trim();
    }

    const rawLatin = new TextDecoder('latin1').decode(new Uint8Array(arrayBuffer));
    const chunks = [];
    const tjMatches = rawLatin.match(/\(([^()\\]{3,200})\)\s*Tj/g) || [];
    for (const m of tjMatches) {
      const inner = m.replace(/^\(/, '').replace(/\)\s*Tj$/, '');
      if (/[A-Za-z]{3,}/.test(inner)) chunks.push(inner);
    }
    if (chunks.length >= 3) {
      return chunks.join(' ');
    }
    throw new Error('Không thể đọc trực tiếp tệp PDF đã nén hoặc dạng ảnh quét khi ngoại tuyến. Bạn hãy tải lên tệp .txt, .csv, .json, .md hoặc .docx nhé!');
  }

  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Không thể đọc tệp văn bản.'));
      reader.readAsText(file, 'utf-8');
    });
  }

  function readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Không thể đọc dữ liệu nhị phân của tệp.'));
      reader.readAsArrayBuffer(file);
    });
  }

  async function parseUploadedFile(file) {
    if (!file) throw new Error('Chưa chọn tệp nào.');
    const fileName = file.name || 'uploaded-file';
    const ext = (fileName.split('.').pop() || '').toLowerCase();

    if (ext === 'csv' || ext === 'tsv') {
      const text = await readFileAsText(file);
      return parseCSVOrTSV(text, fileName);
    }

    if (ext === 'json') {
      const text = await readFileAsText(file);
      return parseJSONContent(text, fileName);
    }

    if (ext === 'docx') {
      const buf = await readFileAsArrayBuffer(file);
      const docText = await extractTextFromDocx(buf);
      return parseSmartTextOrMarkdown(docText, fileName);
    }

    if (ext === 'pdf') {
      const buf = await readFileAsArrayBuffer(file);
      const pdfText = await extractTextFromPdf(buf);
      return parseSmartTextOrMarkdown(pdfText, fileName);
    }

    const text = await readFileAsText(file);
    return parseSmartTextOrMarkdown(text, fileName);
  }

  window.VocabFileParser = {
    parseUploadedFile,
    parseCSVOrTSV,
    parseJSONContent,
    parseSmartTextOrMarkdown,
    expandSlashItem
  };
})();
