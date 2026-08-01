#!/usr/bin/env node
/**
 * 스타일 작업 직전 design-system 스킬 호출을 상기시킨다 (PreToolUse).
 *
 * 훅은 스킬이 실제로 호출됐는지 알 수 없다. 그래서 이 훅은 차단하지 않고,
 * 스타일이 걸린 편집이 일어나기 직전에 additionalContext로 지시를 주입한다.
 * 위반 검출은 저장 후 design-lint.mjs(PostToolUse)가 맡는다.
 *
 * 대상: src/**\/*.tsx 중 className을 건드리는 편집, 그리고 src/index.css의 @theme.
 */

import { readFileSync } from 'node:fs';

const REMINDER =
  '이 편집은 스타일(className / @theme)을 건드린다. ' +
  '아직 이번 세션에서 design-system 스킬을 호출하지 않았다면, 계속하기 전에 Skill 도구로 ' +
  '`design-system`을 호출하고 그 라우팅에 따라 docs/design-system/rules/checklist.md부터 확인할 것. ' +
  '이미 호출했다면 이 알림은 무시한다. ' +
  '기억이나 추측으로 색·여백·radius·그림자 값을 정하지 말 것.';

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0);
  }

  const file = input?.tool_input?.file_path;
  if (!file) process.exit(0);

  const isComponent = /(?:^|[\\/])src[\\/].*\.tsx$/.test(file);
  const isTheme = /(?:^|[\\/])src[\\/]index\.css$/.test(file);
  if (!isComponent && !isTheme) process.exit(0);

  // 이번 편집이 실제로 스타일을 건드리는지 본다.
  // Write는 content, Edit는 new_string. 없으면(예: 신규 파일 아닌 Edit) 파일 내용으로 판단한다.
  const incoming = input.tool_input.content ?? input.tool_input.new_string ?? '';
  let haystack = incoming;
  if (!haystack) {
    try {
      haystack = readFileSync(file, 'utf8');
    } catch {
      process.exit(0);
    }
  }

  const touchesStyle = isTheme ? /@theme|--color-|--text-|--spacing-/.test(haystack) : /className/.test(haystack);
  if (!touchesStyle) process.exit(0);

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        additionalContext: REMINDER,
      },
      suppressOutput: true,
    }),
  );
  process.exit(0);
});
