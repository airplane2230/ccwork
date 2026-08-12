import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TagChip } from './TagChip';

describe('TagChip', () => {
  it("should 전달받은 라벨 텍스트가 화면에 보인다 when label='React'로 렌더할 때", () => {
    render(<TagChip label="React" />);
    expect(screen.getByText('React')).toBeInTheDocument();
  });

  it("should 'React 태그 삭제' 라벨을 가진 버튼이 보인다 when onRemove를 전달할 때", () => {
    render(<TagChip label="React" onRemove={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'React 태그 삭제' })).toBeInTheDocument();
  });

  it('should onRemove가 한 번 호출된다 when 삭제 버튼을 클릭할 때', async () => {
    const user = userEvent.setup();
    const handleRemove = vi.fn();
    render(<TagChip label="React" onRemove={handleRemove} />);

    await user.click(screen.getByRole('button', { name: 'React 태그 삭제' }));

    expect(handleRemove).toHaveBeenCalledTimes(1);
  });

  // jsdom에는 Tailwind 스타일시트가 없어 opacity가 계산된 스타일로 나타나지 않는다.
  // 정본(docs/design-system/patterns/chip.md §2)이 지정한 클래스가 붙었는지로 대신 검증한다.
  it('should 삭제 버튼이 평상시 숨김(opacity-0)·hover 노출(group-hover:opacity-100)·포커스 노출(focus-visible:opacity-100) 클래스를 모두 갖는다 when onRemove를 전달할 때', () => {
    render(<TagChip label="React" onRemove={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'React 태그 삭제' })).toHaveClass(
      'opacity-0',
      'group-hover:opacity-100',
      'focus-visible:opacity-100',
    );
  });

  it('should 삭제 버튼이 포커스를 받는다 when Tab으로 이동할 때', async () => {
    const user = userEvent.setup();
    render(<TagChip label="React" onRemove={vi.fn()} />);

    await user.tab();

    expect(screen.getByRole('button', { name: 'React 태그 삭제' })).toHaveFocus();
  });

  it('should onRemove가 호출된다 when 삭제 버튼에 포커스한 채 Enter를 누를 때', async () => {
    const user = userEvent.setup();
    const handleRemove = vi.fn();
    render(<TagChip label="React" onRemove={handleRemove} />);

    await user.tab();
    await user.keyboard('{Enter}');

    expect(handleRemove).toHaveBeenCalledTimes(1);
  });

  // AC-3이 Enter/Space를 동등하게 명시하므로 둘 다 건다. 네이티브 <button>이 아닌 마크업으로
  // 바뀌면 Enter만 통과하고 이 테스트가 깨지는 것이 이 건의 존재 이유다.
  it('should onRemove가 호출된다 when 삭제 버튼에 포커스한 채 Space를 누를 때', async () => {
    const user = userEvent.setup();
    const handleRemove = vi.fn();
    render(<TagChip label="React" onRemove={handleRemove} />);

    await user.tab();
    await user.keyboard('[Space]');

    expect(handleRemove).toHaveBeenCalledTimes(1);
  });

  it('should 삭제 버튼이 렌더되지 않는다 when onRemove를 전달하지 않을 때', () => {
    render(<TagChip label="React" />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
