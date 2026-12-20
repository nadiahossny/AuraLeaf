export const TODOS_STORAGE_KEY = 'auraleaf-todos';
export const FOCUS_STORAGE_KEY = 'auraleaf-focus';

export function normalizeTask(task) {
  const rawSubtasks = Array.isArray(task?.subtasks) ? task.subtasks : [];
  return {
    ...task,
    subtasks: rawSubtasks.map((subtask) => ({
      id: String(subtask.id),
      title: String(subtask.title ?? ''),
      completed: Boolean(subtask.completed),
    })),
  };
}

export function loadTasks() {
  const saved = localStorage.getItem(TODOS_STORAGE_KEY);
  if (!saved) return [];
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.map(normalizeTask) : [];
  } catch (e) {
    return [];
  }
}

export function saveTasks(tasks) {
  localStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(tasks));
  window.dispatchEvent(new Event('todos-updated'));
}

export function loadFocusState() {
  const saved = localStorage.getItem(FOCUS_STORAGE_KEY);
  if (!saved) {
    return { activeTaskId: null, activeSubtaskId: null };
  }
  try {
    const parsed = JSON.parse(saved);
    return {
      activeTaskId: parsed?.activeTaskId ?? null,
      activeSubtaskId: parsed?.activeSubtaskId ? String(parsed.activeSubtaskId) : null,
    };
  } catch (e) {
    return { activeTaskId: null, activeSubtaskId: null };
  }
}

export function saveFocusState(focusState) {
  const nextState = {
    activeTaskId: focusState?.activeTaskId ?? null,
    activeSubtaskId: focusState?.activeSubtaskId ? String(focusState.activeSubtaskId) : null,
  };
  localStorage.setItem(FOCUS_STORAGE_KEY, JSON.stringify(nextState));
  window.dispatchEvent(new Event('todos-updated'));
}

export function resolveFocusTarget(tasks, focusState) {
  if (!Array.isArray(tasks) || tasks.length === 0) return null;

  const normalized = tasks.map(normalizeTask);
  const activeTaskId = focusState?.activeTaskId ?? null;
  const activeSubtaskId = focusState?.activeSubtaskId ? String(focusState.activeSubtaskId) : null;

  // 1. If a specific subtask is selected and still exists & unchecked, focus on it.
  if (activeSubtaskId) {
    for (const task of normalized) {
      if (activeTaskId != null && task.id !== activeTaskId) continue;
      const subtask = task.subtasks.find((st) => st.id === activeSubtaskId);
      if (subtask && !subtask.completed) {
        return {
          taskId: task.id,
          subtaskId: subtask.id,
          label: subtask.title,
        };
      }
    }
  }

  // 2. Determine the active parent task (selected incomplete task, or first incomplete task).
  let parentTask = null;
  if (activeTaskId != null) {
    const matched = normalized.find((t) => t.id === activeTaskId && !t.completed);
    if (matched) parentTask = matched;
  }
  if (!parentTask) {
    parentTask = normalized.find((t) => !t.completed) || null;
  }
  if (!parentTask) return null;

  // 3. If the focused parent task has subtasks, automatically show its next unchecked subtask.
  const nextUncheckedSubtask = parentTask.subtasks.find((st) => !st.completed);
  if (nextUncheckedSubtask) {
    return {
      taskId: parentTask.id,
      subtaskId: nextUncheckedSubtask.id,
      label: nextUncheckedSubtask.title,
    };
  }

  // 4. Otherwise show the parent task itself.
  return {
    taskId: parentTask.id,
    subtaskId: null,
    label: parentTask.text,
  };
}
