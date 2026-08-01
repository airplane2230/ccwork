export interface Note {
  id: string;
  title: string;
  content: string;
  /** 레거시 노트(시드 이전 데이터)에는 값이 없을 수 있다 — 읽을 때 `getNoteTags()`로 방어한다. */
  tags: string[];
  createdAt: string;
  updatedAt: string;
}
