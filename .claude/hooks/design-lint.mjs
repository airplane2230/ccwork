#!/usr/bin/env node
/**
 * 디자인 시스템 위반 검사 (기계적으로 확실한 것만).
 *
 * 두 가지 방식으로 동작한다:
 *  1. Claude Code 훅 — stdin으로 훅 JSON을 받아 tool_input.file_path 하나를 검사.
 *     위반이 있으면 exit 2 + stderr → Claude에게 피드백으로 전달된다(작업을 막지는 않음).
 *  2. CLI — `node .claude/hooks/design-lint.mjs <파일...>` 로 여러 파일을 검사.
 *     위반이 있으면 exit 1.
 *
 * 규칙 전문: docs/design-system/rules/checklist.md
 * 오탐이 잦으면 훅 전체가 무시되므로, 확실한 것만 넣는다.
 * (8px 리듬 검사는 정당한 예외가 있어 의도적으로 제외했다.)
 */

import { readFileSync } from 'node:fs';

const RULES = [
  {
    name: 'tailwind-palette',
    re: /\b(?:bg|text|border|ring|from|to|via)-(?:gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g,
    message: 'Tailwind 기본 팔레트 대신 시맨틱 토큰을 쓸 것 (docs/design-system/tokens/color.md)',
  },
  {
    name: 'raw-hex',
    re: /\[#[0-9a-fA-F]{3,8}\]/g,
    message: 'raw hex 대신 @theme에 토큰을 추가하고 그 이름을 쓸 것 (tokens/color.md)',
  },
  {
    name: 'default-shadow',
    re: /\bshadow-(?:sm|md|lg|xl|2xl)\b/g,
    message: "그림자는 shadow-[0_0_40px_rgba(0,0,0,0.02)] 하나뿐 (rules/elevation.md)",
  },
];

/**
 * `<button ...>` 여는 태그를 뽑는다.
 * `[^>]*`로는 안 된다 — `onClick={(e) => ...}` 의 화살표가 `>`라 태그가 중간에 잘린다.
 * 중괄호 깊이를 세면서 depth 0인 `>`에서 멈춘다.
 */
function buttonOpenTags(src) {
  const tags = [];
  const re = /<button\b/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    let depth = 0;
    for (let i = m.index; i < src.length; i++) {
      const ch = src[i];
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
      else if (ch === '>' && depth === 0) {
        tags.push({ index: m.index, tag: src.slice(m.index, i + 1) });
        break;
      }
    }
  }
  return tags;
}

/** <button ...> 여는 태그 안에 rounded-full이 아닌 radius가 있는지 검사한다. */
function findButtonRadius(source) {
  const hits = [];
  for (const { index, tag } of buttonOpenTags(source)) {
    const bad = tag.match(/\brounded-(?:none|sm|md|lg|xl|2xl|3xl)\b/);
    if (bad) {
      hits.push({
        line: source.slice(0, index).split('\n').length,
        text: bad[0],
        message: '버튼 radius는 rounded-full (docs/design-system/patterns/button.md)',
      });
    }
  }
  return hits;
}

function lint(file) {
  let source;
  try {
    source = readFileSync(file, 'utf8');
  } catch {
    return [];
  }

  const violations = [];
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let m;
    while ((m = rule.re.exec(source)) !== null) {
      violations.push({
        line: source.slice(0, m.index).split('\n').length,
        text: m[0],
        message: rule.message,
      });
    }
  }
  violations.push(...findButtonRadius(source));
  return violations.sort((a, b) => a.line - b.line);
}

/** src/ 아래의 .tsx만 검사한다. 절대경로·상대경로, / 와 \ 를 모두 받는다. */
const isTarget = (file) => /(?:^|[\\/])src[\\/].*\.tsx$/.test(file);

function report(file, violations) {
  return violations.map((v) => `  ${file}:${v.line}  ${v.text} — ${v.message}`).join('\n');
}

// --- CLI 모드 ---
const args = process.argv.slice(2);
if (args.length > 0) {
  let total = 0;
  for (const file of args.filter(isTarget)) {
    const violations = lint(file);
    if (violations.length > 0) {
      console.log(report(file, violations));
      total += violations.length;
    }
  }
  if (total > 0) {
    console.log(`\n디자인 시스템 위반 ${total}건. 규칙: docs/design-system/rules/checklist.md`);
    process.exit(1);
  }
  console.log('디자인 시스템 위반 없음.');
  process.exit(0);
}

// --- 훅 모드 (stdin) ---
let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let file;
  try {
    file = JSON.parse(raw)?.tool_input?.file_path;
  } catch {
    process.exit(0);
  }
  if (!file || !isTarget(file)) process.exit(0);

  const violations = lint(file);
  if (violations.length === 0) process.exit(0);

  console.error(
    `디자인 시스템 위반 ${violations.length}건:\n${report(file, violations)}\n` +
      '규칙: docs/design-system/rules/checklist.md\n' +
      '단, 기존 코드의 알려진 미전환 항목이면 고치지 말 것 (docs/design-system/migration.md).',
  );
  process.exit(2);
});
