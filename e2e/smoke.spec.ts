import { expect, test } from '@playwright/test';

// 설치 검증용 스모크 테스트 — db.json을 변경하지 않는 읽기 전용 확인만 한다.
test('앱이 로드되면 헤더와 새 노트 버튼이 보인다', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /Notes/ })).toBeVisible();
  await expect(page.getByRole('button', { name: '+ 새 노트' })).toBeVisible();
});
