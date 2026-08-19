import { e2eTitle, expect, tagChip, test } from './fixtures/notes';

/**
 * docs/features/tag/prd.md §2 사용자 스토리 기반.
 *
 * 다루지 않는 것:
 * - 정규화·대소문자 중복 판정(US-1) — src/lib/tags.test.ts가 덮는다
 * - Enter 확정 시 onChange 호출(US-1) — src/components/TagInput.test.tsx가 덮는다
 * - 한글 IME 조합 Enter — Playwright가 조합 이벤트를 만들지 못한다
 * - US-4~US-7(필터·검색) — TagBar/NoteSearch/useNoteFilters 미구현
 */

// US-1(태그 추가) + US-3(태그 저장/유지)
test('새 노트에 태그를 붙여 저장하면 새로고침 후에도 남아 있다', async ({ page }) => {
  const title = e2eTitle('태그 저장');

  await page.goto('/');
  await page.getByRole('button', { name: '+ 새 노트' }).click();
  await page.getByPlaceholder('제목').fill(title);
  await page.getByPlaceholder('태그 추가').fill('React');
  await page.getByPlaceholder('태그 추가').press('Enter');

  await expect(tagChip(page, 'React')).toBeVisible();

  await page.getByRole('button', { name: '저장' }).click();

  // 낙관적 갱신이라 화면의 값은 서버 값을 증명하지 않는다.
  // 새로고침으로 db.json까지 갔는지 확인하는 것이 이 테스트의 목적이다.
  await page.reload();
  await page.getByRole('heading', { name: title }).click();
  await expect(tagChip(page, 'React')).toBeVisible();
});

// US-2(태그 삭제) + US-3
test('저장된 태그 중 하나를 지우고 저장하면 그 태그만 사라진다', async ({ page, seed }) => {
  // 준비는 API로 한다 — 태그 추가 UI가 깨져도 이 테스트는 삭제만 검증해야 한다
  const note = await seed.note({ title: e2eTitle('태그 삭제'), tags: ['React', 'TypeScript'] });

  await page.goto('/');
  await page.getByRole('heading', { name: note.title }).click();
  await tagChip(page, 'React').getByRole('button').click();
  await page.getByRole('button', { name: '저장' }).click();

  await page.reload();
  await page.getByRole('heading', { name: note.title }).click();
  await expect(tagChip(page, 'React')).toBeHidden();
  await expect(tagChip(page, 'TypeScript')).toBeVisible();
});

// US-2 — 칩의 ×는 평상시 opacity-0이고 hover에서만 드러난다(ADR-002).
// CSS 규칙이라 jsdom에서는 검증 자체가 불가능한, E2E만 볼 수 있는 동작이다.
test('태그 칩의 삭제 버튼은 평소 감춰져 있다가 hover하면 드러난다', async ({ page, seed }) => {
  const note = await seed.note({ title: e2eTitle('칩 hover'), tags: ['React'] });

  await page.goto('/');
  await page.getByRole('heading', { name: note.title }).click();

  const chip = tagChip(page, 'React');
  await expect(chip.getByRole('button')).toHaveCSS('opacity', '0');

  await chip.hover();
  await expect(chip.getByRole('button')).toHaveCSS('opacity', '1');
});

// US-3 — tags 필드가 아예 없는 레거시 노트(ADR-001)
test('tags 필드가 없는 레거시 노트를 열어도 태그를 추가하고 저장할 수 있다', async ({
  page,
  seed,
}) => {
  // tags: undefined는 JSON.stringify에서 통째로 빠져 db.json에 키 자체가 없는 노트가 된다
  const note = await seed.note({ title: e2eTitle('레거시'), tags: undefined });

  await page.goto('/');
  await page.getByRole('heading', { name: note.title }).click();
  await page.getByPlaceholder('태그 추가').fill('레거시태그');
  await page.getByPlaceholder('태그 추가').press('Enter');
  await page.getByRole('button', { name: '저장' }).click();

  await page.reload();
  await page.getByRole('heading', { name: note.title }).click();
  await expect(tagChip(page, '레거시태그')).toBeVisible();
});

// ADR-002 Consequences — 태그는 폼 필드와 같은 생애주기를 가진다
test('태그를 지우고 취소하면 변경이 버려진다', async ({ page, seed }) => {
  const note = await seed.note({ title: e2eTitle('취소'), tags: ['React'] });

  await page.goto('/');
  await page.getByRole('heading', { name: note.title }).click();
  await tagChip(page, 'React').getByRole('button').click();
  await expect(tagChip(page, 'React')).toBeHidden();

  await page.getByRole('button', { name: '취소' }).click();

  await page.reload();
  await page.getByRole('heading', { name: note.title }).click();
  await expect(tagChip(page, 'React')).toBeVisible();
});
