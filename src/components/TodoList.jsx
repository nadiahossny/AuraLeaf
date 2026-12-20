import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Check, Pencil, ChevronRight, ChevronDown } from 'lucide-react';
import {
  loadTasks,
  saveTasks,
  loadFocusState,
  saveFocusState,
  resolveFocusTarget,
} from '../utils/todoFocus';

const createSubtaskId = () =>
  `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export default function TodoList({ onClose }) {
  const [tasks, setTasks] = useState(() => loadTasks());
  const [focusState, setFocusState] = useState(() => loadFocusState());
  const [expandedTaskIds, setExpandedTaskIds] = useState(() => new Set());
  const [subtaskInputs, setSubtaskInputs] = useState({});
  const [inputValue, setInputValue] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const editingTaskIdRef = React.useRef(null);
  const editButtonRefs = React.useRef({});
  const returnFocusTaskIdRef = React.useRef(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveFocusState(focusState);
  }, [focusState]);

  useEffect(() => {
    if (editingTaskId !== null || returnFocusTaskIdRef.current === null) return;
    const taskId = returnFocusTaskIdRef.current;
    returnFocusTaskIdRef.current = null;
    editButtonRefs.current[taskId]?.focus();
  }, [editingTaskId]);

  const resolvedFocus = useMemo(
    () => resolveFocusTarget(tasks, focusState),
    [tasks, focusState]
  );

  const addTask = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    setTasks([
      ...tasks,
      { id: Date.now(), text: inputValue.trim(), completed: false, subtasks: [] },
    ]);
    setInputValue('');
  };

  const toggleTask = (id) => {
    setTasks((currentTasks) =>
      currentTasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id) => {
    setTasks((currentTasks) => currentTasks.filter((t) => t.id !== id));
    setExpandedTaskIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setFocusState((prev) =>
      prev.activeTaskId === id ? { activeTaskId: null, activeSubtaskId: null } : prev
    );
  };

  const startEditingTask = (task) => {
    editingTaskIdRef.current = task.id;
    setEditingTaskId(task.id);
    setEditingValue(task.text);
  };

  const saveTaskEdit = (id) => {
    if (editingTaskIdRef.current !== id) return;
    editingTaskIdRef.current = null;
    const text = editingValue.trim();
    if (text) {
      setTasks((currentTasks) =>
        currentTasks.map((task) => (task.id === id ? { ...task, text } : task))
      );
    }
    setEditingTaskId(null);
    setEditingValue('');
  };

  const cancelTaskEdit = (id) => {
    if (editingTaskIdRef.current !== id) return;
    editingTaskIdRef.current = null;
    setEditingTaskId(null);
    setEditingValue('');
  };

  const toggleExpanded = (taskId) => {
    setExpandedTaskIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const handleTaskCardClick = (task) => {
    if (editingTaskId === task.id) return;
    toggleExpanded(task.id);
    if (!task.completed && focusState.activeTaskId !== task.id) {
      setFocusState({ activeTaskId: task.id, activeSubtaskId: null });
    }
  };

  const addSubtask = (taskId) => {
    const title = (subtaskInputs[taskId] || '').trim();
    if (!title) return;
    const newSubtask = {
      id: createSubtaskId(),
      title,
      completed: false,
    };
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? { ...task, subtasks: [...(task.subtasks || []), newSubtask] }
          : task
      )
    );
    setSubtaskInputs((prev) => ({ ...prev, [taskId]: '' }));
  };

  const toggleSubtask = (taskId, subtaskId) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          subtasks: (task.subtasks || []).map((st) =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
          ),
        };
      })
    );
  };

  const deleteSubtask = (taskId, subtaskId) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          subtasks: (task.subtasks || []).filter((st) => st.id !== subtaskId),
        };
      })
    );
    setFocusState((prev) =>
      prev.activeSubtaskId === subtaskId
        ? { activeTaskId: prev.activeTaskId, activeSubtaskId: null }
        : prev
    );
  };

  const focusSubtask = (taskId, subtask) => {
    if (subtask.completed) return;
    setFocusState({ activeTaskId: taskId, activeSubtaskId: subtask.id });
  };

  return (
    <div className="todo-widget sidebar-content-inner">
      <div className="todo-header" style={{ display: 'none' }}>
        <span className="todo-title">To Do List</span>
      </div>

      <div className="todo-body">
        <form className="todo-form" onSubmit={addTask}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add a new task..."
            aria-label="Add a new task"
          />
          <button type="submit" aria-label="Add task">
            <Plus size={18} strokeWidth={2.25} />
          </button>
        </form>

        <div className="todo-list">
          {tasks.length === 0 ? (
            <div className="todo-empty">No tasks yet.</div>
          ) : (
            tasks.map((task) => {
              const subtasks = task.subtasks || [];
              const hasSubtasks = subtasks.length > 0;
              const completedSubtasks = subtasks.filter((st) => st.completed).length;
              const isExpanded = expandedTaskIds.has(task.id);
              const isTaskFocused =
                resolvedFocus?.taskId === task.id && resolvedFocus?.subtaskId === null;

              return (
                <div
                  key={task.id}
                  className={`todo-card ${isExpanded ? 'expanded' : ''}`}
                >
                  <div
                    className={`todo-item ${task.completed ? 'completed' : ''} ${
                      isTaskFocused ? 'active-focus' : ''
                    }`}
                    onClick={() => handleTaskCardClick(task)}
                  >
                    <button
                      type="button"
                      className="todo-check"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTask(task.id);
                      }}
                      aria-label={`${
                        task.completed ? 'Mark task incomplete' : 'Mark task complete'
                      }: ${task.text}`}
                      aria-pressed={task.completed}
                    >
                      {task.completed && <Check size={14} />}
                    </button>

                    {editingTaskId === task.id ? (
                      <input
                        className="todo-edit-input"
                        type="text"
                        value={editingValue}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(event) => setEditingValue(event.target.value)}
                        onBlur={() => saveTaskEdit(task.id)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault();
                            returnFocusTaskIdRef.current = task.id;
                            saveTaskEdit(task.id);
                          } else if (event.key === 'Escape') {
                            event.preventDefault();
                            returnFocusTaskIdRef.current = task.id;
                            cancelTaskEdit(task.id);
                          }
                        }}
                        aria-label={`Edit task: ${task.text}`}
                        autoFocus
                      />
                    ) : (
                      <span className="todo-text">{task.text}</span>
                    )}

                    {hasSubtasks && editingTaskId !== task.id && (
                      <div className="todo-subtask-meta">
                        <span
                          className="todo-subtask-count"
                          aria-label={`${completedSubtasks} of ${subtasks.length} subtasks completed`}
                        >
                          {completedSubtasks}/{subtasks.length}
                        </span>
                        <button
                          type="button"
                          className="todo-chevron"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpanded(task.id);
                          }}
                          aria-label={`${isExpanded ? 'Collapse' : 'Expand'} subtasks for ${task.text}`}
                          aria-expanded={isExpanded}
                        >
                          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </button>
                      </div>
                    )}

                    <div className="todo-actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="todo-edit"
                        onClick={() => startEditingTask(task)}
                        aria-label={`Edit task: ${task.text}`}
                        ref={(element) => {
                          if (element) editButtonRefs.current[task.id] = element;
                          else delete editButtonRefs.current[task.id];
                        }}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="todo-delete"
                        onClick={() => deleteTask(task.id)}
                        aria-label={`Delete task: ${task.text}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="subtask-list" role="list" aria-label={`Subtasks for ${task.text}`}>
                      {subtasks.map((subtask) => {
                        const isSubtaskFocused =
                          resolvedFocus?.taskId === task.id &&
                          resolvedFocus?.subtaskId === subtask.id;

                        return (
                          <div
                            key={subtask.id}
                            role="listitem"
                            className={`subtask-item ${subtask.completed ? 'completed' : ''} ${
                              isSubtaskFocused ? 'active-focus' : ''
                            }`}
                            onClick={() => focusSubtask(task.id, subtask)}
                          >
                            <button
                              type="button"
                              className="subtask-check"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSubtask(task.id, subtask.id);
                              }}
                              aria-label={`${
                                subtask.completed
                                  ? 'Mark subtask incomplete'
                                  : 'Mark subtask complete'
                              }: ${subtask.title}`}
                              aria-pressed={subtask.completed}
                            >
                              {subtask.completed && <Check size={11} strokeWidth={2.6} />}
                            </button>
                            <span className="subtask-title">{subtask.title}</span>
                            <button
                              type="button"
                              className="subtask-delete"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSubtask(task.id, subtask.id);
                              }}
                              aria-label={`Delete subtask: ${subtask.title}`}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        );
                      })}

                      <div className="subtask-add-row">
                        <input
                          type="text"
                          className="subtask-add-input"
                          value={subtaskInputs[task.id] || ''}
                          onChange={(e) =>
                            setSubtaskInputs((prev) => ({
                              ...prev,
                              [task.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addSubtask(task.id);
                            } else if (e.key === 'Escape') {
                              e.preventDefault();
                              setSubtaskInputs((prev) => ({ ...prev, [task.id]: '' }));
                            }
                          }}
                          placeholder="+ Add subtask..."
                          aria-label={`Add subtask for ${task.text}`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
