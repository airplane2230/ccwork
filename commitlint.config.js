export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        // 본문(body)의 비어있지 않은 줄이 최소 2줄 이상인지 검사
        'body-min-lines': ({ body }) => {
          const lines = (body ?? '').split('\n').filter((line) => line.trim().length > 0);
          return [lines.length >= 2, '본문(body)은 최소 2줄 이상 작성해야 합니다'];
        },
      },
    },
  ],
  rules: {
    'subject-empty': [2, 'never'], // 제목 필수
    'body-empty': [2, 'never'], // 본문 필수
    'body-leading-blank': [2, 'always'], // 제목과 본문 사이 빈 줄 강제
    'body-min-lines': [2, 'always'], // 본문 최소 2줄
  },
};
