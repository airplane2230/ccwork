import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NoteEditor } from './NoteEditor';

// NoteEditor는 Context를 소비하므로 mock한다. 뮤테이션에 어떤 인자가 넘어가는지가 검증 대상이라
// Provider로 감싸는 것보다 mock이 직접적이다.
const mocks = vi.hoisted(() => ({
  notes: [] as Array<Record<string, unknown>>,
  createNote: vi.fn(),
  updateNote: vi.fn(),
}));

vi.mock('../context/NotesContext', () => ({
  useNotes: () => ({
    notes: mocks.notes,
    loading: false,
    error: null,
    createNote: mocks.createNote,
    updateNote: mocks.updateNote,
    deleteNote: vi.fn(),
  }),
}));

// 태그 입력창을 찾는 쿼리. placeholder 문구는 issue-1.md의 부수 결정으로 확정된 값이다.
const TAG_INPUT_PLACEHOLDER = '태그 추가';

beforeEach(() => {
  mocks.notes = [];
  mocks.createNote.mockReset();
  mocks.updateNote.mockReset();
});

describe('NoteEditor', () => {
  it('should 선택한 노트의 태그가 칩으로 보인다 when 태그가 있는 노트를 열 때', () => {
    mocks.notes = [
      { id: '1', title: '리액트 정리', content: '내용', tags: ['React', 'TypeScript'] },
    ];

    render(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
  });

  it('should tags를 포함한 draft 객체로 createNote가 호출된다 when 새 노트에 태그를 넣고 저장할 때', async () => {
    const user = userEvent.setup();
    render(<NoteEditor selectedNoteId={null} isCreating={true} onDone={vi.fn()} />);

    await user.type(screen.getByPlaceholderText('제목'), '리액트 정리');
    await user.type(screen.getByPlaceholderText('내용을 입력하세요...'), '본문');
    await user.type(screen.getByPlaceholderText(TAG_INPUT_PLACEHOLDER), 'React{Enter}');
    await user.click(screen.getByRole('button', { name: '저장' }));

    expect(mocks.createNote).toHaveBeenCalledWith({
      title: '리액트 정리',
      content: '본문',
      tags: ['React'],
    });
  });

  it('should tags를 포함한 updates 객체로 updateNote가 호출된다 when 기존 노트에 태그를 추가하고 저장할 때', async () => {
    const user = userEvent.setup();
    mocks.notes = [{ id: '1', title: '리액트 정리', content: '본문', tags: ['React'] }];

    render(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    await user.type(screen.getByPlaceholderText(TAG_INPUT_PLACEHOLDER), 'TypeScript{Enter}');
    await user.click(screen.getByRole('button', { name: '저장' }));

    expect(mocks.updateNote).toHaveBeenCalledWith('1', {
      title: '리액트 정리',
      content: '본문',
      tags: ['React', 'TypeScript'],
    });
  });

  it('should 태그 칩이 하나도 보이지 않는다 when tags가 빈 배열인 노트를 열 때', () => {
    mocks.notes = [{ id: '1', title: '리액트 정리', content: '본문', tags: [] }];

    render(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    expect(screen.getByPlaceholderText(TAG_INPUT_PLACEHOLDER)).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('should 새로 연 노트의 태그로 교체되고 이전에 추가하던 태그는 사라진다 when 태그를 추가한 뒤 저장하지 않고 다른 노트를 선택할 때', async () => {
    const user = userEvent.setup();
    mocks.notes = [
      { id: '1', title: '노트1', content: '본문1', tags: ['React'] },
      { id: '2', title: '노트2', content: '본문2', tags: ['Vite'] },
    ];

    const { rerender } = render(
      <NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />,
    );
    await user.type(screen.getByPlaceholderText(TAG_INPUT_PLACEHOLDER), 'TypeScript{Enter}');

    rerender(<NoteEditor selectedNoteId="2" isCreating={false} onDone={vi.fn()} />);

    expect(screen.getByText('Vite')).toBeInTheDocument();
    expect(screen.queryByText('TypeScript')).not.toBeInTheDocument();
  });

  it('should 오류 없이 빈 태그 목록으로 렌더되고 새 태그를 추가할 수 있다 when tags 필드가 없는 레거시 노트를 열 때', async () => {
    const user = userEvent.setup();
    mocks.notes = [{ id: '1', title: '옛날 노트', content: '본문' }];

    render(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    await user.type(screen.getByPlaceholderText(TAG_INPUT_PLACEHOLDER), 'React{Enter}');

    expect(screen.getByText('React')).toBeInTheDocument();
  });

  it('should createNote/updateNote가 호출되지 않는다 when 제목이 비어 있고 태그만 입력한 채 저장할 때', async () => {
    const user = userEvent.setup();
    render(<NoteEditor selectedNoteId={null} isCreating={true} onDone={vi.fn()} />);

    await user.type(screen.getByPlaceholderText(TAG_INPUT_PLACEHOLDER), 'React{Enter}');
    await user.click(screen.getByRole('button', { name: '저장' }));

    expect(mocks.createNote).not.toHaveBeenCalled();
    expect(mocks.updateNote).not.toHaveBeenCalled();
  });

  it('should 태그 입력창이 비워진다 when 태그를 확정하지 않고 입력만 한 채 다른 노트를 선택할 때', async () => {
    const user = userEvent.setup();
    mocks.notes = [
      { id: '1', title: '노트1', content: '본문1', tags: ['React'] },
      { id: '2', title: '노트2', content: '본문2', tags: ['Vite'] },
    ];

    const { rerender } = render(
      <NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />,
    );
    // Enter를 누르지 않았으므로 아직 칩이 아니라 입력 중인 문자열이다
    await user.type(screen.getByPlaceholderText(TAG_INPUT_PLACEHOLDER), 'TypeScript');

    rerender(<NoteEditor selectedNoteId="2" isCreating={false} onDone={vi.fn()} />);

    expect(screen.getByPlaceholderText(TAG_INPUT_PLACEHOLDER)).toHaveValue('');
  });

  it('should 태그 입력창이 비워진다 when 태그를 확정하지 않고 입력만 한 채 새 노트 작성을 시작할 때', async () => {
    const user = userEvent.setup();
    mocks.notes = [{ id: '1', title: '노트1', content: '본문1', tags: ['React'] }];

    const { rerender } = render(
      <NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />,
    );
    await user.type(screen.getByPlaceholderText(TAG_INPUT_PLACEHOLDER), 'TypeScript');

    rerender(<NoteEditor selectedNoteId={null} isCreating={true} onDone={vi.fn()} />);

    expect(screen.getByPlaceholderText(TAG_INPUT_PLACEHOLDER)).toHaveValue('');
  });

  it('should 삭제한 태그가 빠진 tags로 updateNote가 호출된다 when 칩을 지우고 저장 버튼을 누를 때', async () => {
    const user = userEvent.setup();
    mocks.notes = [
      { id: '1', title: '리액트 정리', content: '본문', tags: ['React', 'TypeScript'] },
    ];

    render(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'TypeScript 태그 삭제' }));
    await user.click(screen.getByRole('button', { name: '저장' }));

    expect(mocks.updateNote).toHaveBeenCalledWith('1', {
      title: '리액트 정리',
      content: '본문',
      tags: ['React'],
    });
  });

  it('should 삭제했던 태그가 다시 칩으로 보인다 when 저장하지 않고 다른 노트로 갔다가 돌아올 때', async () => {
    const user = userEvent.setup();
    mocks.notes = [
      { id: '1', title: '노트1', content: '본문1', tags: ['React', 'TypeScript'] },
      { id: '2', title: '노트2', content: '본문2', tags: ['Vite'] },
    ];

    const { rerender } = render(
      <NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />,
    );
    await user.click(screen.getByRole('button', { name: 'TypeScript 태그 삭제' }));

    rerender(<NoteEditor selectedNoteId="2" isCreating={false} onDone={vi.fn()} />);
    rerender(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    expect(mocks.updateNote).not.toHaveBeenCalled();
  });
});
