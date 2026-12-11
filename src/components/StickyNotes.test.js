import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import StickyNotes from './StickyNotes';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

describe('StickyNotes multi-line sizing and scrolling', () => {
  test('renders with comfortable minimum height and clamps height with auto-scroll on long multi-line input', () => {
    render(<StickyNotes />);

    const textarea = screen.getByPlaceholderText('Type your note here...');
    expect(parseInt(textarea.style.height, 10)).toBeGreaterThanOrEqual(104);
    expect(textarea.style.overflowY).toBe('hidden');

    Object.defineProperty(textarea, 'scrollHeight', {
      configurable: true,
      get: () => 340,
    });
    Object.defineProperty(textarea, 'clientHeight', {
      configurable: true,
      get: () => 240,
    });

    const multiLineText = Array.from({ length: 14 }, (_, idx) => `Line ${idx + 1}`).join('\n');
    fireEvent.change(textarea, {
      target: {
        value: multiLineText,
        selectionEnd: multiLineText.length,
      },
    });

    expect(textarea.style.height).toBe('240px');
    expect(textarea.style.overflowY).toBe('auto');
    expect(textarea.scrollTop).toBe(340);
  });
});
