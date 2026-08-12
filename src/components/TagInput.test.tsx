import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TagInput } from './TagInput';

describe('TagInput', () => {
  it("should 전달받은 태그가 모두 칩으로 보인다 when tags=['React','TypeScript']로 렌더할 때", () => {
    render(<TagInput tags={['React', 'TypeScript']} onChange={vi.fn()} />);

    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
  });

  it("should 'React' 칩이 새로 나타나고 입력창이 비워진다 when 입력창에 'React'를 치고 Enter를 누를 때", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<TagInput tags={[]} onChange={handleChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'React{Enter}');

    expect(handleChange).toHaveBeenCalledWith(['React']);
    expect(input).toHaveValue('');
  });

  it("should 기존 칩이 남은 채 새 칩이 뒤에 붙어 2개가 된다 when 'React'가 있는 상태에서 'TypeScript'를 치고 Enter를 누를 때", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<TagInput tags={['React']} onChange={handleChange} />);

    await user.type(screen.getByRole('textbox'), 'TypeScript{Enter}');

    expect(handleChange).toHaveBeenCalledWith(['React', 'TypeScript']);
  });

  it("should 앞뒤 공백이 없는 'React' 칩이 나타난다 when '  React  '를 치고 Enter를 누를 때", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<TagInput tags={[]} onChange={handleChange} />);

    await user.type(screen.getByRole('textbox'), '  React  {Enter}');

    expect(handleChange).toHaveBeenCalledWith(['React']);
  });

  it('should 칩이 늘지 않고 onChange도 호출되지 않는다 when 공백만 치고 Enter를 누를 때', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<TagInput tags={[]} onChange={handleChange} />);

    await user.type(screen.getByRole('textbox'), '   {Enter}');

    expect(handleChange).not.toHaveBeenCalled();
  });

  it("should 칩이 늘지 않고 기존 'React' 표기가 그대로 남는다 when 'React'가 있는 상태에서 'react'를 치고 Enter를 누를 때", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<TagInput tags={['React']} onChange={handleChange} />);

    await user.type(screen.getByRole('textbox'), 'react{Enter}');

    expect(handleChange).not.toHaveBeenCalled();
    expect(screen.getByText('React')).toBeInTheDocument();
  });

  it('should 입력창은 비워진다 when 중복 태그를 입력하고 Enter를 누를 때', async () => {
    const user = userEvent.setup();
    render(<TagInput tags={['React']} onChange={vi.fn()} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'react{Enter}');

    expect(input).toHaveValue('');
  });

  // IME 조합 확정 Enter(isComposing)는 user-event로 재현되지 않아 이 두 건만 fireEvent로 플래그를 직접 넣는다
  it('should 칩이 추가되지 않는다 when 한글 IME 조합 중(isComposing) Enter를 누를 때', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<TagInput tags={[]} onChange={handleChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, '리액트');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });

    expect(handleChange).not.toHaveBeenCalled();
  });

  it('should 칩이 추가된다 when 조합 확정 후 Enter를 한 번 더 누를 때', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<TagInput tags={[]} onChange={handleChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, '리액트');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', isComposing: false });

    expect(handleChange).toHaveBeenCalledWith(['리액트']);
  });

  it("should 칩마다 삭제 버튼이 하나씩 있다 when tags=['React','TypeScript','Vite']로 렌더할 때", () => {
    render(<TagInput tags={['React', 'TypeScript', 'Vite']} onChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'React 태그 삭제' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'TypeScript 태그 삭제' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vite 태그 삭제' })).toBeInTheDocument();
  });

  it("should ['React','Vite']로 onChange가 호출된다 when 가운데 'TypeScript' 칩의 삭제 버튼을 누를 때", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<TagInput tags={['React', 'TypeScript', 'Vite']} onChange={handleChange} />);

    await user.click(screen.getByRole('button', { name: 'TypeScript 태그 삭제' }));

    expect(handleChange).toHaveBeenCalledWith(['React', 'Vite']);
  });

  it('should 빈 배열로 onChange가 호출된다 when 마지막 남은 칩을 삭제할 때', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<TagInput tags={['React']} onChange={handleChange} />);

    await user.click(screen.getByRole('button', { name: 'React 태그 삭제' }));

    expect(handleChange).toHaveBeenCalledWith([]);
  });

  it("should ['React']로 onChange가 호출된다 when 'React'를 삭제한 뒤 다시 'React'를 입력하고 Enter를 누를 때", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    // 제어 컴포넌트라 삭제 결과는 부모가 다시 내려줘야 반영된다 — rerender로 그 왕복을 재현한다
    const { rerender } = render(<TagInput tags={['React']} onChange={handleChange} />);

    await user.click(screen.getByRole('button', { name: 'React 태그 삭제' }));
    rerender(<TagInput tags={[]} onChange={handleChange} />);
    await user.type(screen.getByRole('textbox'), 'React{Enter}');

    expect(handleChange).toHaveBeenLastCalledWith(['React']);
  });
});
