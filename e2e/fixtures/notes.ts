/**
 * E2E 테스트용 노트 fixture.
 *
 * db.json이 곧 개발 DB이므로, 테스트가 남긴 데이터를 반드시 되돌려야 한다.
 * 여기서는 두 가지로 안전을 확보한다.
 *
 * 1. 테스트가 만드는 노트 제목에는 항상 `[e2e]` 접두어가 붙는다(`e2eTitle`).
 * 2. 매 테스트 전후로 `[e2e]` 접두어가 붙은 노트만 전부 지운다.
 *
 * 접두어로만 지우므로 사람이 만든 노트는 어떤 경우에도 삭제되지 않고,
 * 앞선 실행이 중간에 죽어 찌꺼기를 남겼더라도 다음 실행이 스스로 치운다.
 */
import { test as base, type Locator, type Page } from '@playwright/test';
import type { Note } from '../../src/types/note';

const API_URL = 'http://localhost:3001';

/** E2E가 만든 노트임을 표시하는 접두어. 정리(teardown)의 유일한 기준이다. */
export const E2E_PREFIX = '[e2e]';

/**
 * 정리 대상으로 표시된, 실행마다 유일한 제목을 만든다.
 * 유일성이 필요한 이유: 같은 제목이 둘이면 Playwright의 strict mode가
 * "여러 개가 매치됨"으로 실패하고, 무엇을 클릭했는지도 알 수 없어진다.
 */
export function e2eTitle(label: string): string {
  return `${E2E_PREFIX} ${label} ${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * 편집기의 태그 칩 하나를 가리킨다.
 *
 * `TagChip`은 라벨 텍스트와 삭제용 `×`를 같은 `<span>` 안에 나란히 두므로
 * 그 span의 텍스트는 `React×`가 된다 — `getByText('React', { exact: true })`로는
 * 어떤 요소도 잡히지 않는다. 대신 삭제 버튼의 `aria-label`(`React 태그 삭제`)이
 * 이 컴포넌트가 노출하는 유일한 정확한 이름이라, 그걸 기준으로 칩을 되짚는다.
 *
 * 칩의 삭제 버튼은 `tagChip(page, 'React').getByRole('button')`으로 얻는다.
 */
export function tagChip(page: Page, label: string): Locator {
  return page
    .locator('span')
    .filter({ has: page.getByRole('button', { name: `${label} 태그 삭제` }) });
}

export interface SeedApi {
  /**
   * 노트를 API로 직접 만든다(UI를 거치지 않는다).
   * 제목을 주지 않으면 `[e2e]` 접두어가 붙은 유일한 제목이 자동으로 붙는다.
   */
  note(data?: Partial<Omit<Note, 'id'>>): Promise<Note>;
}

async function listNotes(): Promise<Note[]> {
  const res = await fetch(`${API_URL}/notes`);
  if (!res.ok) {
    throw new Error(
      `노트 목록을 읽지 못했습니다(${res.status}). JSON Server(3001)가 떠 있는지 확인하세요.`,
    );
  }
  return res.json();
}

/** `[e2e]` 접두어가 붙은 노트만 지운다. */
async function cleanup(): Promise<void> {
  const notes = await listNotes();
  for (const note of notes.filter((n) => n.title?.startsWith(E2E_PREFIX))) {
    await fetch(`${API_URL}/notes/${note.id}`, { method: 'DELETE' });
  }
}

export const test = base.extend<{ seed: SeedApi }>({
  // eslint-disable-next-line no-empty-pattern -- Playwright는 의존 fixture를 구조분해로 선언한다
  seed: async ({}, use) => {
    await cleanup();

    await use({
      async note(data = {}) {
        const now = new Date().toISOString();
        const res = await fetch(`${API_URL}/notes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: e2eTitle('노트'),
            content: '',
            tags: [],
            createdAt: now,
            updatedAt: now,
            ...data,
          }),
        });
        if (!res.ok) throw new Error(`시드 노트 생성 실패(${res.status})`);
        return res.json();
      },
    });

    await cleanup();
  },
});

export { expect } from '@playwright/test';
