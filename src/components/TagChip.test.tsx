import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TagChip } from './TagChip';

describe('TagChip', () => {
  it("should 전달받은 라벨 텍스트가 화면에 보인다 when label='React'로 렌더할 때", () => {
    render(<TagChip label="React" />);
    expect(screen.getByText('React')).toBeInTheDocument();
  });
});
