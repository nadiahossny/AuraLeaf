import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import TodoList from './TodoList';

const initialTask = { id: 1, text: 'Write report', completed: false };

beforeEach(() => {
  localStorage.setItem('auraleaf-todos', JSON.stringify([initialTask]));
});

afterEach(() => {
  localStorage.clear();
});

describe('TodoList inline editing', () => {
  test('saves edited task text on Enter', () => {
    render(<TodoList />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit task: Write report' }));
    const input = screen.getByRole('textbox', { name: 'Edit task: Write report' });
    fireEvent.change(input, { target: { value: 'Review report' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(screen.getByText('Review report')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit task: Review report' })).toHaveFocus();
    expect(JSON.parse(localStorage.getItem('auraleaf-todos'))[0].text).toBe('Review report');
  });

  test('saves edited task text on blur', () => {
    render(<TodoList />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit task: Write report' }));
    const input = screen.getByRole('textbox', { name: 'Edit task: Write report' });
    fireEvent.change(input, { target: { value: 'Send report' } });
    fireEvent.blur(input);

    expect(screen.getByText('Send report')).toBeInTheDocument();
  });

  test('cancels the edit on Escape', () => {
    render(<TodoList />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit task: Write report' }));
    const input = screen.getByRole('textbox', { name: 'Edit task: Write report' });
    fireEvent.change(input, { target: { value: 'Discard this change' } });
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(screen.getByText('Write report')).toBeInTheDocument();
    expect(screen.queryByText('Discard this change')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit task: Write report' })).toHaveFocus();
    expect(JSON.parse(localStorage.getItem('auraleaf-todos'))[0].text).toBe('Write report');
  });
});
