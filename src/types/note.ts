export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// 뮤테이션이 주고받는 데이터 부분. id·타임스탬프는 서버/API 레이어가 만든다(ADR-005).
export type NoteDraft = Omit<Note, 'id' | 'createdAt' | 'updatedAt'>;
