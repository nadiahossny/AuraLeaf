import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Check, Pencil } from 'lucide-react';

export default function TodoList({ onClose }) {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('auraleaf-todos');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [inputValue, setInputValue] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const editingTaskIdRef = React.useRef(null);
  const editButtonRefs = React.useRef({});
  const returnFocusTaskIdRef = React.useRef(null);

  useEffect(() => {
    localStorage.setItem('auraleaf-todos', JSON.stringify(tasks));
    window.dispatchEvent(new Event('todos-updated'));
  }, [tasks]);

  useEffect(() => {
    if (editingTaskId !== null || returnFocusTaskIdRef.current === null) return;
    const taskId = returnFocusTaskIdRef.current;
    returnFocusTaskIdRef.current = null;
    editButtonRefs.current[taskId]?.focus();
  }, [editingTaskId]);

  const addTask = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: inputValue.trim(), completed: false }]);
    setInputValue('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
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
          <button type="submit" aria-label="Add task"><Plus size={18} strokeWidth={2.25} /></button>
        </form>

        <div className="todo-list">
          {tasks.length === 0 ? (
            <div className="todo-empty">No tasks yet.</div>
          ) : (
            tasks.map(task => (
              <div key={task.id} className={`todo-item ${task.completed ? 'completed' : ''}`}>
                <button
                  type="button"
                  className="todo-check"
                  onClick={() => toggleTask(task.id)}
                  aria-label={`${task.completed ? 'Mark task incomplete' : 'Mark task complete'}: ${task.text}`}
                  aria-pressed={task.completed}
                >
                  {task.completed && <Check size={14} />}
                </button>
                {editingTaskId === task.id ? (
                  <input
                    className="todo-edit-input"
                    type="text"
                    value={editingValue}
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
                <div className="todo-actions">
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
            ))
          )}
        </div>
      </div>
    </div>
  );
}
