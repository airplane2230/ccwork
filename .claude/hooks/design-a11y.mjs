#!/usr/bin/env node
/**
 * 접근성 하한선 검사 — "조용함은 단계이지 소멸이 아니다".
 *
 * design-lint.mjs(색·그림자·radius)와 별개다. 여기는 대비·포커스·타겟·모션만 본다.
 * 동작 방식은 design-lint.mjs와 동일: 훅 모드(stdin, exit 2) + CLI 모드(파일 인자, exit 1).
 *
 * 정적 분석으로는 실제 대비나 렌더된 타겟 크기를 알 수 없다. 그래서 "위반"이 아니라
 * **위험 신호**만 잡고, 메시지에 근거 문서를 함께 준다.
 * 규칙 전문: docs/design-system/rules/accessibility.md
 */

import { readFileSync } from 'node:fs';

const DOC = 'docs/design-system/rules/accessibility.md';

/**
 * 텍스트 색에 알파를 붙였는지. 알파는 대비를 조용히 무너뜨린다.
 * 규칙상 텍스트 알파는 예외 없이 금지이므로 임계값을 두지 않는다 —
 * 실측 예: muted-foreground/70 = 2.92:1, /50 = 2.48:1 (둘 다 4.5:1 미달).
 */
function findTextAlpha(src) {
  const hits = [];
  // text-<토큰>/NN, placeholder:text-<토큰>/NN — 임의값([#...])은 design-lint가 따로 잡는다.
  const re = /(?:[a-z-]+:)*text-[a-z][a-z0-9-]*\/(\d{1,3})\b/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    if (Number(m[1]) >= 100) continue; // /100 은 알파 없음과 동일
    hits.push({
      line: src.slice(0, m.index).split('\n').length,
      text: m[0],
      message: `텍스트 알파는 대비 하한선(4.5:1)을 무너뜨린다 — 위계는 on-surface / on-surface-variant 두 단계로 (${DOC})`,
    });
  }
  return hits;
}

/** 포커스 표시를 지우고 대체를 안 준 경우. */
function findFocusRemoval(src) {
  const hits = [];
  const re = /\boutline-(?:none|hidden)\b/g;
  const hasReplacement = /focus-visible:/.test(src);
  if (hasReplacement) return hits;
  let m;
  while ((m = re.exec(src)) !== null) {
    hits.push({
      line: src.slice(0, m.index).split('\n').length,
      text: m[0],
      message: `포커스 표시를 지웠는데 대체가 없다 — focus-visible:outline-2 outline-offset-2 outline-primary 추가 (${DOC})`,
    });
  }
  return hits;
}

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

/** 패딩·크기 클래스가 전혀 없는 버튼 = 타겟이 글자 크기 그대로. */
function findTinyTarget(src) {
  const hits = [];
  for (const m of buttonOpenTags(src)) {
    const tag = m.tag;
    if (!/className=/.test(tag)) continue;
    const hasBox = /\b(?:p|px|py|pt|pb|pl|pr|size|h|w|min-h|min-w)-/.test(tag);
    if (!hasBox) {
      hits.push({
        line: src.slice(0, m.index).split('\n').length,
        text: '<button> 패딩·크기 클래스 없음',
        message: `터치 타겟 24x24px 미달 위험 — 시각 크기는 두고 패딩으로 히트 영역 확보 (${DOC})`,
      });
    }
  }
  return hits;
}

/** 키프레임 애니메이션에 motion-reduce 미대응. */
function findMotion(src) {
  const hits = [];
  const re = /(?<!motion-reduce:)\banimate-(?!none\b)[a-z0-9-]+/g;
  if (/motion-reduce:/.test(src)) return hits;
  let m;
  while ((m = re.exec(src)) !== null) {
    hits.push({
      line: src.slice(0, m.index).split('\n').length,
      text: m[0],
      message: `motion-reduce:animate-none 을 짝지을 것 — prefers-reduced-motion 미대응 (${DOC})`,
    });
  }
  return hits;
}

function lint(file) {
  let src;
  try {
    src = readFileSync(file, 'utf8');
  } catch {
    return [];
  }
  return [
    ...findTextAlpha(src),
    ...findFocusRemoval(src),
    ...findTinyTarget(src),
    ...findMotion(src),
  ].sort((a, b) => a.line - b.line);
}

/** src/ 아래의 .tsx만 검사한다. 절대경로·상대경로, / 와 \ 를 모두 받는다. */
const isTarget = (file) => /(?:^|[\\/])src[\\/].*\.tsx$/.test(file);

const report = (file, v) => v.map((x) => `  ${file}:${x.line}  ${x.text} — ${x.message}`).join('\n');

// --- CLI 모드 ---
const args = process.argv.slice(2);
if (args.length > 0) {
  let total = 0;
  for (const file of args.filter(isTarget)) {
    const v = lint(file);
    if (v.length > 0) {
      console.log(report(file, v));
      total += v.length;
    }
  }
  if (total > 0) {
    console.log(`\n접근성 위험 ${total}건. 규칙: ${DOC}`);
    process.exit(1);
  }
  console.log('접근성 위험 없음.');
  process.exit(0);
}

// --- 훅 모드 (stdin) ---
let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let file;
  try {
    file = JSON.parse(raw)?.tool_input?.file_path;
  } catch {
    process.exit(0);
  }
  if (!file || !isTarget(file)) process.exit(0);

  const v = lint(file);
  if (v.length === 0) process.exit(0);

  console.error(
    `접근성 위험 ${v.length}건 — "조용함은 단계이지 소멸이 아니다":\n${report(file, v)}\n` +
      '단, 기존 코드의 알려진 미해결 항목이면 고치지 말 것 (docs/design-system/migration.md).',
  );
  process.exit(2);
});
