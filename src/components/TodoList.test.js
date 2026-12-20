import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import TodoList from './TodoList';
import Timer from './Timer';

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

describe('TodoList collapsible subtasks', () => {
  test('defaults legacy tasks to empty subtasks and keeps tasks collapsed by default', () => {
    render(<TodoList />);

    expect(screen.queryByPlaceholderText('+ Add subtask...')).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('auraleaf-todos'))[0].subtasks).toEqual([]);
  });

  test('expands on click, adds subtasks with Enter, clears with Escape, and updates progress count', () => {
    render(<TodoList />);

    fireEvent.click(screen.getByText('Write report'));

    const subInput = screen.getByPlaceholderText('+ Add subtask...');
    fireEvent.change(subInput, { target: { value: 'Draft outline' } });
    fireEvent.keyDown(subInput, { key: 'Enter' });

    fireEvent.change(subInput, { target: { value: 'Add metrics' } });
    fireEvent.keyDown(subInput, { key: 'Enter' });

    fireEvent.change(subInput, { target: { value: 'Temp text' } });
    fireEvent.keyDown(subInput, { key: 'Escape' });
    expect(subInput).toHaveValue('');

    expect(screen.getByText('Draft outline')).toBeInTheDocument();
    expect(screen.getByText('Add metrics')).toBeInTheDocument();
    expect(screen.getByText('0/2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mark subtask complete: Draft outline' }));
    expect(screen.getByText('1/2')).toBeInTheDocument();

    // Completing all subtasks leaves parent task manual
    fireEvent.click(screen.getByRole('button', { name: 'Mark subtask complete: Add metrics' }));
    expect(screen.getByText('2/2')).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem('auraleaf-todos'));
    expect(saved[0].completed).toBe(false);

    // Delete a subtask
    fireEvent.click(screen.getByRole('button', { name: 'Delete subtask: Draft outline' }));
    expect(screen.queryByText('Draft outline')).not.toBeInTheDocument();
    expect(screen.getByText('1/1')).toBeInTheDocument();
  });

  test('syncs focused subtask and auto-selects next unchecked subtask in Timer', () => {
    localStorage.setItem(
      'auraleaf-todos',
      JSON.stringify([
        {
          id: 1,
          text: 'Write report',
          completed: false,
          subtasks: [
            { id: 's1', title: 'Draft outline', completed: false },
            { id: 's2', title: 'Proofread intro', completed: false },
          ],
        },
      ])
    );

    render(
      <>
        <Timer resetKey={0} />
        <TodoList />
      </>
    );

    // Parent task is auto-focused -> shows next unchecked subtask
    expect(screen.getByText('Draft outline')).toBeInTheDocument();

    // Expand and click the second subtask to focus on it
    fireEvent.click(screen.getByRole('button', { name: 'Expand subtasks for Write report' }));
    fireEvent.click(screen.getByText('Proofread intro'));

    const focusValues = document.querySelectorAll('.current-focus-value');
    expect(focusValues[0]).toHaveTextContent('Proofread intro');

    // Checking off the focused subtask falls back to the next unchecked subtask
    fireEvent.click(screen.getByRole('button', { name: 'Mark subtask complete: Proofread intro' }));
    expect(document.querySelector('.current-focus-value')).toHaveTextContent('Draft outline');
  });
});
