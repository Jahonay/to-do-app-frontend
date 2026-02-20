import React, { useState, useEffect } from 'react';
import { Trash2, Plus, Check, Circle, Filter } from 'lucide-react';
import './App.css';

// WordPress API Configuration
// Update these values to match your WordPress installation
const WP_API_URL = 'http://localhost:10024/wp-json/wp/v2';
const WP_CUSTOM_ENDPOINT = 'http://localhost:10024/wp-json/tasks/v1';


const TodoApp = () => {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    text: '',
    description: '',
    due_date: '',
    category: 'general'
  });
  const [filter, setFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(null);

  // Check authentication on mount
  useEffect(() => {
    checkAuthentication();
  }, []);

  // Fetch tasks when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
    }
  }, [isAuthenticated]);

  const checkAuthentication = async () => {
    try {
      // Try to fetch tasks to check if user is authenticated
      const response = await fetch(`${WP_CUSTOM_ENDPOINT}/tasks`, {
        method: 'GET',
        credentials: 'include', // Important for WordPress cookies
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        setLoading(false);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      setIsAuthenticated(false);
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError(null);

    try {
      // Create Application Password authentication header
      const credentials = btoa(`${username}:${password}`);

      console.log('Attempting login...'); // Debug log
      console.log('Username:', username); // Debug log
      console.log('API Endpoint:', `${WP_CUSTOM_ENDPOINT}/tasks`); // Debug log

      const response = await fetch(`${WP_CUSTOM_ENDPOINT}/tasks`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${credentials}`,
        },
      });

      console.log('Response status:', response.status); // Debug log
      console.log('Response headers:', Object.fromEntries(response.headers.entries())); // Debug log

      if (response.ok) {
        // Store credentials for subsequent requests
        localStorage.setItem('wp_auth', credentials);
        setIsAuthenticated(true);
        setUsername('');
        setPassword('');
      } else {
        // Get more detailed error info
        const errorText = await response.text();
        console.error('Login failed:', response.status, errorText); // Debug log

        if (response.status === 401) {
          setLoginError('Invalid username or application password. Please check your credentials.');
        } else if (response.status === 403) {
          setLoginError('Access forbidden. Please check your WordPress permissions.');
        } else {
          setLoginError(`Login failed (${response.status}). Check browser console for details.`);
        }
      }
    } catch (err) {
      console.error('Login error:', err);
      setLoginError(`Connection error: ${err.message}. Check your API URL and CORS settings.`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('wp_auth');
    setIsAuthenticated(false);
    setTasks([]);
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);

      const credentials = localStorage.getItem('wp_auth');
      const headers = {
        'Content-Type': 'application/json',
      };

      if (credentials) {
        headers['Authorization'] = `Basic ${credentials}`;
      }

      // WordPress REST API call to custom endpoint
      const response = await fetch(`${WP_CUSTOM_ENDPOINT}/tasks`, {
        method: 'GET',
        credentials: 'include',
        headers: headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          setIsAuthenticated(false);
          localStorage.removeItem('wp_auth');
          throw new Error('Authentication required');
        }
        throw new Error('Failed to fetch tasks');
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError(err.message);
      // Fallback to demo data if API fails
      if (err.message !== 'Authentication required') {
        setTasks([
          {
            id: 1,
            text: 'Connect to WordPress API',
            description: 'Set up REST API endpoints and test connection',
            due_date: '2026-02-20',
            category: 'development',
            completed: false
          },
          {
            id: 2,
            text: 'Complete project documentation',
            description: 'Write comprehensive README and API docs',
            due_date: '2026-02-18',
            category: 'documentation',
            completed: true
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const addTask = async () => {
    if (newTask.text.trim() === '') return;

    const taskData = {
      text: newTask.text,
      description: newTask.description,
      due_date: newTask.due_date,
      category: newTask.category,
      completed: false,
      created_at: new Date().toISOString(),
    };

    try {
      const credentials = localStorage.getItem('wp_auth');
      const headers = {
        'Content-Type': 'application/json',
      };

      if (credentials) {
        headers['Authorization'] = `Basic ${credentials}`;
      }

      // POST to WordPress API
      const response = await fetch(`${WP_CUSTOM_ENDPOINT}/tasks`, {
        method: 'POST',
        credentials: 'include',
        headers: headers,
        body: JSON.stringify(taskData),
      });

      if (!response.ok) {
        if (response.status === 401) {
          setIsAuthenticated(false);
          localStorage.removeItem('wp_auth');
        }
        throw new Error('Failed to create task');
      }

      const createdTask = await response.json();
      setTasks([...tasks, createdTask]);
      setNewTask({ text: '', description: '', due_date: '', category: 'general' });
      setShowAddForm(false);
    } catch (err) {
      console.error('Error creating task:', err);
      // Fallback: add locally if API fails
      const localTask = { ...taskData, id: Date.now() };
      setTasks([...tasks, localTask]);
      setNewTask({ text: '', description: '', due_date: '', category: 'general' });
      setShowAddForm(false);
    }
  };

  const toggleTask = async (id) => {
    const task = tasks.find(t => t.id === id);
    const updatedTask = { ...task, completed: !task.completed };

    try {
      const credentials = localStorage.getItem('wp_auth');
      const headers = {
        'Content-Type': 'application/json',
      };

      if (credentials) {
        headers['Authorization'] = `Basic ${credentials}`;
      }

      // PUT/PATCH to WordPress API
      const response = await fetch(`${WP_CUSTOM_ENDPOINT}/tasks/${id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: headers,
        body: JSON.stringify(updatedTask),
      });

      if (!response.ok) {
        if (response.status === 401) {
          setIsAuthenticated(false);
          localStorage.removeItem('wp_auth');
        }
        throw new Error('Failed to update task');
      }

      setTasks(tasks.map(t => t.id === id ? updatedTask : t));
    } catch (err) {
      console.error('Error updating task:', err);
      // Fallback: update locally
      setTasks(tasks.map(t => t.id === id ? updatedTask : t));
    }
  };

  const deleteTask = async (id) => {
    try {
      const credentials = localStorage.getItem('wp_auth');
      const headers = {
        'Content-Type': 'application/json',
      };

      if (credentials) {
        headers['Authorization'] = `Basic ${credentials}`;
      }

      // DELETE from WordPress API
      const response = await fetch(`${WP_CUSTOM_ENDPOINT}/tasks/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          setIsAuthenticated(false);
          localStorage.removeItem('wp_auth');
        }
        throw new Error('Failed to delete task');
      }

      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      console.error('Error deleting task:', err);
      // Fallback: delete locally
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const filteredTasks = tasks
    .filter(task => {
      if (filter === 'active') return !task.completed;
      if (filter === 'completed') return task.completed;
      return true;
    })
    .filter(task => {
      if (categoryFilter === 'all') return true;
      return task.category === categoryFilter;
    })
    .sort((a, b) => {
      // Sort by due date if both have dates
      if (a.due_date && b.due_date) {
        return new Date(a.due_date) - new Date(b.due_date);
      }
      if (a.due_date) return -1;
      if (b.due_date) return 1;
      return 0;
    });

  const categories = ['all', ...new Set(tasks.map(t => t.category))];

  const getCategoryColor = (category) => {
    const colors = {
      work: '#dc2626',
      personal: '#0d9488',
      development: '#ca8a04',
      documentation: '#16a34a',
      general: '#6b7280',
    };
    return colors[category] || '#6b7280';
  };

  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const isOverdue = (dateString) => {
    if (!dateString) return false;
    return new Date(dateString) < new Date() && new Date(dateString).toDateString() !== new Date().toDateString();
  };

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    active: tasks.filter(t => !t.completed).length,
    overdue: tasks.filter(t => !t.completed && isOverdue(t.due_date)).length,
  };

  return (
    <div className="todo-app">
      {/* Animated background elements */}
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />

      <div className="todo-container">
        {/* Login Form */}
        {!isAuthenticated ? (
          <div className="login-container">
            <h1 className="todo-title">TASKS</h1>
            <div className="login-form">
              <h2 className="login-title">Sign In</h2>
              <p className="login-description">
                Enter your WordPress username and Application Password
              </p>

              {loginError && (
                <div className="error-message">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLogin}>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="form-input"
                  required
                />

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Application Password"
                  className="form-input"
                  required
                />

                <button type="submit" className="btn-hover login-btn">
                  Sign In
                </button>
              </form>

              <div className="login-help">
                <strong>Need an Application Password?</strong>
                <p>Go to WordPress → Users → Profile → Application Passwords to create one.</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="todo-header">
              <div className="header-top">
                <h1 className="todo-title">
                  TASKS
                </h1>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </div>
              <div className="todo-stats">
                <span>TOTAL: <strong className="stat-total">{stats.total}</strong></span>
                <span>ACTIVE: <strong className="stat-active">{stats.active}</strong></span>
                <span>DONE: <strong className="stat-completed">{stats.completed}</strong></span>
                {stats.overdue > 0 && (
                  <span>OVERDUE: <strong className="stat-overdue">{stats.overdue}</strong></span>
                )}
              </div>
            </div>

            {/* Filter buttons */}
            <div className="filter-container">
              {['all', 'active', 'completed'].map(f => (
                <button
                  key={f}
                  className={`filter-btn ${filter === f ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Category filter */}
            <div className="category-filter-container">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`category-btn ${categoryFilter === cat ? 'active' : ''}`}
                  onClick={() => setCategoryFilter(cat)}
                  style={{
                    '--category-color': getCategoryColor(cat)
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Add task button/form */}
            {!showAddForm ? (
              <button
                onClick={() => setShowAddForm(true)}
                className="btn-hover add-task-btn"
              >
                <Plus size={24} />
                Add New Task
              </button>
            ) : (
              <div className="add-task-form">
                <h3 className="form-title">
                  New Task
                </h3>

                {/* Task title */}
                <input
                  type="text"
                  value={newTask.text}
                  onChange={(e) => setNewTask({ ...newTask, text: e.target.value })}
                  placeholder="Task title *"
                  className="form-input"
                />

                {/* Description */}
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Description (optional)"
                  rows="3"
                  className="form-textarea"
                />

                <div className="form-row">
                  {/* Due date */}
                  <div className="form-field">
                    <label className="form-label">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={newTask.due_date}
                      onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                      className="form-input-date"
                    />
                  </div>

                  {/* Category */}
                  <div className="form-field">
                    <label className="form-label">
                      Category
                    </label>
                    <select
                      value={newTask.category}
                      onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                      className="form-select"
                    >
                      <option value="general">General</option>
                      <option value="work">Work</option>
                      <option value="personal">Personal</option>
                      <option value="development">Development</option>
                      <option value="documentation">Documentation</option>
                    </select>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="form-actions">
                  <button
                    onClick={addTask}
                    disabled={!newTask.text.trim()}
                    className={`btn-hover form-submit ${!newTask.text.trim() ? 'disabled' : ''}`}
                  >
                    <Plus size={18} />
                    Add Task
                  </button>

                  <button
                    onClick={() => {
                      setShowAddForm(false);
                      setNewTask({ text: '', description: '', due_date: '', category: 'general' });
                    }}
                    className="form-cancel"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="error-message">
                ⚠️ API Error: {error} (Using demo mode)
              </div>
            )}

            {/* Loading state */}
            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner" />
                Loading tasks...
              </div>
            ) : (
              /* Task list */
              <div className="task-list">
                {filteredTasks.length === 0 ? (
                  <div className="empty-state">
                    {filter === 'completed' && 'No completed tasks yet'}
                    {filter === 'active' && 'No active tasks'}
                    {filter === 'all' && 'No tasks yet. Add one above!'}
                  </div>
                ) : (
                  filteredTasks.map((task, index) => (
                    <div
                      key={task.id}
                      className={`task-item ${task.completed ? 'completed' : ''} ${isOverdue(task.due_date) && !task.completed ? 'overdue' : ''}`}
                    >
                      <div className="task-content">
                        <button
                          onClick={() => toggleTask(task.id)}
                          className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                        >
                          {task.completed ? <Check size={16} /> : <Circle size={14} />}
                        </button>

                        <div className="task-details">
                          <div className="task-header">
                            <span className={`task-text ${task.completed ? 'completed' : ''}`}>
                              {task.text}
                            </span>

                            {/* Category badge */}
                            <span
                              className="task-badge category-badge"
                              style={{
                                '--badge-color': getCategoryColor(task.category)
                              }}
                            >
                              {task.category}
                            </span>

                            {/* Due date badge */}
                            {task.due_date && (
                              <span
                                className={`task-badge date-badge ${isOverdue(task.due_date) && !task.completed ? 'overdue' : ''}`}
                              >
                                {isOverdue(task.due_date) && !task.completed ? '⚠️ ' : '📅 '}
                                {formatDate(task.due_date)}
                              </span>
                            )}
                          </div>

                          {/* Description */}
                          {task.description && (
                            <p className={`task-description ${task.completed ? 'completed' : ''}`}>
                              {task.description}
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => deleteTask(task.id)}
                          className="task-delete-btn"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Footer info */}
            <div className="footer-info">
              <strong className="footer-title">
                WordPress Integration Notes:
              </strong>
              Update the API URLs at the top of this component to match your WordPress installation.
              You'll need to create a custom REST API endpoint in WordPress for the tasks.
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TodoApp;