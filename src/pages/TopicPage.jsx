import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { useTopics } from '../context/TopicContext';
import { STATUSES, PRIORITIES, TEST_STATUSES, STATUS_COLORS } from '../data/initialData';

export default function TopicPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { allTopics, updateTopic, teamMembers, calculateHealth, calculateProgress } = useTopics();

  const topic = allTopics.find(t => t.id === id);
  const [moduleInput, setModuleInput] = useState('');
  const [newTodo, setNewTodo] = useState('');
  const [newTodoUrl, setNewTodoUrl] = useState('');
  const [newTest, setNewTest] = useState({ name: '', expected: '', url: '' });
  const [newMaterial, setNewMaterial] = useState({ message: '' });
  const [expandedModules, setExpandedModules] = useState({});

  if (!topic) {
    return (
      <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
        <p>Topic not found.</p>
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/topics')}>Back to Topics</button>
      </div>
    );
  }

  const save = (updates) => updateTopic(topic.id, updates);

  // Modules
  const addModule = () => {
    const name = moduleInput.trim();
    if (!name) return;
    const modules = topic.modules || [];
    if (modules.some(m => (typeof m === 'string' ? m : m.name) === name)) return;
    save({ modules: [...modules, { name, baseUrl: '', devUrl: '' }] });
    setModuleInput('');
    setExpandedModules(prev => ({ ...prev, [name]: true }));
  };
  const removeModule = (name) => save({ modules: (topic.modules || []).filter(m => (typeof m === 'string' ? m : m.name) !== name) });
  const updateModule = (name, field, value) => {
    const modules = (topic.modules || []).map(m => {
      const mod = typeof m === 'string' ? { name: m, baseUrl: '', devUrl: '' } : m;
      return mod.name === name ? { ...mod, [field]: value } : mod;
    });
    save({ modules });
  };
  const toggleModuleExpand = (name) => setExpandedModules(prev => ({ ...prev, [name]: !prev[name] }));

  // Todos (includes reviews as isReview items)
  const addTodo = () => {
    if (!newTodo.trim()) return;
    const todos = [...(topic.todos || []), { id: `todo-${Date.now()}`, text: newTodo, url: newTodoUrl, completed: false }];
    save({ todos });
    setNewTodo(''); setNewTodoUrl('');
  };

  const toggleTodo = (todoId) => {
    const todos = (topic.todos || []).map(td =>
      String(td.id) === String(todoId) ? { ...td, completed: !td.completed } : td
    );
    save({ todos });
  };

  const deleteTodo = (todoId) => save({ todos: (topic.todos || []).filter(td => String(td.id) !== String(todoId)) });

  // Co-workers
  const toggleAssignee = (memberId) => {
    const assignees = topic.assignees || [];
    const updated = assignees.includes(memberId) ? assignees.filter(a => a !== memberId) : [...assignees, memberId];
    save({ assignees: updated });
  };

  // Test Cases
  const addTestCase = () => {
    if (!newTest.name.trim()) return;
    const testCases = [...(topic.testCases || []), {
      id: `TC-${(topic.testCases || []).length + 1}`, name: newTest.name, expected: newTest.expected, url: newTest.url, status: 'Not Started'
    }];
    save({ testCases });
    setNewTest({ name: '', expected: '', url: '' });
  };
  const updateTestStatus = (tcId, status) => {
    const testCases = (topic.testCases || []).map(tc => tc.id === tcId ? { ...tc, status } : tc);
    save({ testCases });
  };
  const deleteTestCase = (tcId) => save({ testCases: (topic.testCases || []).filter(tc => tc.id !== tcId) });

  // Materials
  const addMaterial = () => {
    if (!newMaterial.message.trim()) return;
    save({ materials: [...(topic.materials || []), { id: Date.now(), message: newMaterial.message }] });
    setNewMaterial({ message: '' });
  };
  const removeMaterial = (matId) => save({ materials: (topic.materials || []).filter(m => m.id !== matId) });

  const health = calculateHealth(topic);
  const progress = calculateProgress(topic);
  const allTodos = topic.todos || [];
  const userTodos = allTodos.filter(t => !t.isReview);
  const reviewTodos = allTodos.filter(t => t.isReview);
  const completedCount = allTodos.filter(t => t.completed).length;

  return (
    <div className="topic-page">
      <div className="topic-page-header">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}><ArrowLeft size={14} /> Back</button>
        <div className="topic-page-title">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="topic-id-badge">{topic.id}</span>
            <span className={`badge badge-${topic.priority.toLowerCase()}`}>{topic.priority}</span>
            <span className="badge-status" style={{ background: `${STATUS_COLORS[topic.status]}20`, color: STATUS_COLORS[topic.status], padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>
              {topic.status}
            </span>
            <span className={`health-score ${health >= 80 ? 'health-good' : health >= 50 ? 'health-warning' : 'health-critical'}`}>♥ {health}</span>
          </div>
          <h1>{topic.title}</h1>
        </div>
        <div className="topic-page-meta">
          <select value={topic.status} onChange={e => save({ status: e.target.value })}
            style={{ padding: '6px 10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12 }}>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={topic.priority} onChange={e => save({ priority: e.target.value })}
            style={{ padding: '6px 10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12 }}>
            {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <div className="topic-page-grid">
        {/* Left Column */}
        <div className="topic-page-main">

          {/* Todos Section (user todos + review todos combined) */}
          <section className="topic-section">
            <h3>Todos <span className="section-count">{completedCount}/{allTodos.length} done</span></h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <input type="text" placeholder="What needs to be done?" value={newTodo}
                onChange={e => setNewTodo(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addTodo()}
                style={{ flex: 1, minWidth: 160, padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none' }} />
              <input type="url" placeholder="Paste URL (optional)" value={newTodoUrl}
                onChange={e => setNewTodoUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addTodo()}
                style={{ flex: 1, minWidth: 160, padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none' }} />
              <button className="btn btn-primary btn-sm" onClick={addTodo}><Plus size={12} /> Add</button>
            </div>
            {allTodos.length > 0 && (
              <div className="progress-bar" style={{ height: 5, marginBottom: 12 }}>
                <div className="progress-fill" style={{ width: `${(completedCount / allTodos.length * 100)}%`, background: 'var(--accent-green)' }} />
              </div>
            )}
            <div className="todo-list">
              {/* User-added todos first */}
              {userTodos.map(todo => (
                <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                  <input type="checkbox" checked={!!todo.completed} onChange={() => toggleTodo(todo.id)} />
                  <span className="todo-text" style={{ flex: 1 }}>{todo.text}</span>
                  {todo.url && (
                    <a href={todo.url} target="_blank" rel="noopener noreferrer" className="todo-url-link">
                      <ExternalLink size={11} />
                    </a>
                  )}
                  <button className="review-cycle-btn" onClick={() => deleteTodo(todo.id)}><Trash2 size={12} /></button>
                </div>
              ))}
              {/* Review todos (default) */}
              {reviewTodos.map(todo => (
                <div key={todo.id} className={`todo-item is-review ${todo.completed ? 'completed' : ''}`}>
                  <input type="checkbox" checked={!!todo.completed} onChange={() => toggleTodo(todo.id)} />
                  <span className="todo-text" style={{ flex: 1 }}>
                    <span className="review-badge">Review</span>
                    {todo.text}
                  </span>
                  {todo.url && (
                    <a href={todo.url} target="_blank" rel="noopener noreferrer" className="todo-url-link">
                      <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              ))}
              {allTodos.length === 0 && <p className="empty-text">No todos yet. Add one above.</p>}
            </div>
          </section>

          {/* Modules Section */}
          <section className="topic-section">
            <h3>Modules</h3>
            <div className="add-form">
              <input type="text" placeholder="Type module name, press Enter..." value={moduleInput}
                onChange={e => setModuleInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addModule(); } }} />
              <button className="btn btn-primary btn-sm" onClick={addModule}><Plus size={12} /> Add</button>
            </div>
            <div className="module-cards">
              {(topic.modules || []).map(mod => {
                const module = typeof mod === 'string' ? { name: mod, baseUrl: '', devUrl: '' } : mod;
                const isExpanded = expandedModules[module.name] !== false;
                return (
                  <div key={module.name} className="module-card">
                    <div className="module-card-header" onClick={() => toggleModuleExpand(module.name)}>
                      {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <span className="module-name">{module.name}</span>
                      <button className="review-cycle-btn" style={{ marginLeft: 'auto' }} onClick={e => { e.stopPropagation(); removeModule(module.name); }}><Trash2 size={12} /></button>
                    </div>
                    {isExpanded && (
                      <div className="module-card-body">
                        <div className="module-field"><label>Base URL</label><input type="text" value={module.baseUrl || ''} placeholder="https://base..." onChange={e => updateModule(module.name, 'baseUrl', e.target.value)} /></div>
                        <div className="module-field"><label>Dev URL</label><input type="text" value={module.devUrl || ''} placeholder="https://dev..." onChange={e => updateModule(module.name, 'devUrl', e.target.value)} /></div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                          {module.baseUrl && <a href={module.baseUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={10} /> Base</a>}
                          {module.devUrl && <a href={module.devUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={10} /> Dev</a>}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {(topic.modules || []).length === 0 && <p className="empty-text">No modules added yet</p>}
            </div>
          </section>

          {/* Materials */}
          <section className="topic-section">
            <h3>Materials</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input type="text" placeholder="Type a message or note..." value={newMaterial.message}
                onChange={e => setNewMaterial({ message: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && addMaterial()}
                style={{ flex: 1, padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none' }} />
              <button className="btn btn-primary btn-sm" onClick={addMaterial}><Plus size={12} /> Add</button>
            </div>
            <div className="todo-list">
              {(topic.materials || []).map(mat => (
                <div key={mat.id} className="todo-item">
                  <span style={{ flex: 1, fontSize: 13 }}>{mat.message || mat.name || ''}</span>
                  <button className="review-cycle-btn" onClick={() => removeMaterial(mat.id)}><Trash2 size={12} /></button>
                </div>
              ))}
              {(topic.materials || []).length === 0 && <p className="empty-text">No materials yet.</p>}
            </div>
          </section>

          {/* Test Cases */}
          <section className="topic-section">
            <h3>Test Cases</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <input type="text" placeholder="Test case name" value={newTest.name} onChange={e => setNewTest({ ...newTest, name: e.target.value })}
                style={{ flex: 1, minWidth: 140, padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12, outline: 'none' }} />
              <input type="text" placeholder="Expected result" value={newTest.expected} onChange={e => setNewTest({ ...newTest, expected: e.target.value })}
                style={{ flex: 1, minWidth: 140, padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12, outline: 'none' }} />
              <input type="url" placeholder="Test case URL" value={newTest.url} onChange={e => setNewTest({ ...newTest, url: e.target.value })}
                style={{ flex: 1, minWidth: 140, padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12, outline: 'none' }} />
              <button className="btn btn-primary btn-sm" onClick={addTestCase}><Plus size={12} /> Add</button>
            </div>
            <div className="todo-list">
              {(topic.testCases || []).map(tc => (
                <div key={tc.id} className="todo-item">
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 42 }}>{tc.id}</span>
                  <span style={{ flex: 1, fontSize: 13 }}>{tc.name}</span>
                  {tc.url && <a href={tc.url} target="_blank" rel="noopener noreferrer" className="todo-url-link"><ExternalLink size={11} /></a>}
                  <select value={tc.status} onChange={e => updateTestStatus(tc.id, e.target.value)}
                    style={{ padding: '3px 6px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 6, color: tc.status === 'Passed' ? 'var(--accent-green)' : tc.status === 'Failed' ? 'var(--accent-red)' : 'var(--text-primary)', fontSize: 11 }}>
                    {TEST_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button className="review-cycle-btn" onClick={() => deleteTestCase(tc.id)}><Trash2 size={12} /></button>
                </div>
              ))}
              {(topic.testCases || []).length === 0 && <p className="empty-text">No test cases.</p>}
            </div>
          </section>
        </div>

        {/* Right Sidebar */}
        <div className="topic-page-sidebar">
          {/* Co-workers */}
          <section className="topic-section">
            <h3>Co-workers</h3>
            {teamMembers.length === 0 && <p className="empty-text">Add team members first from the Team page.</p>}
            <div className="coworker-list">
              {teamMembers.map(m => (
                <div key={m.id} className={`coworker-item ${(topic.assignees || []).includes(m.id) ? 'active' : ''}`}
                  onClick={() => toggleAssignee(m.id)}>
                  <div className="avatar" style={{ width: 28, height: 28, fontSize: 10 }}>{m.avatar || m.name[0]}</div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 500 }}>{m.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{m.role}</div>
                  </div>
                  {(topic.assignees || []).includes(m.id) && <span className="check-mark">✓</span>}
                </div>
              ))}
            </div>
          </section>

          {/* Description */}
          <section className="topic-section">
            <h3>Description</h3>
            <textarea value={topic.description || ''} onChange={e => save({ description: e.target.value })}
              placeholder="Add a description..."
              style={{ width: '100%', minHeight: 80, padding: '10px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none', resize: 'vertical' }} />
          </section>

          {/* Branches */}
          <section className="topic-section">
            <h3>Branches</h3>
            <div className="sidebar-details">
              <div className="sidebar-detail"><label>Base</label><input type="text" value={topic.branches?.base || ''} placeholder="main" onChange={e => save({ branches: { ...topic.branches, base: e.target.value } })} /></div>
              <div className="sidebar-detail"><label>Dev</label><input type="text" value={topic.branches?.dev || ''} placeholder="develop" onChange={e => save({ branches: { ...topic.branches, dev: e.target.value } })} /></div>
              <div className="sidebar-detail"><label>Feature</label><input type="text" value={topic.branches?.feature || ''} placeholder="feature/..." onChange={e => save({ branches: { ...topic.branches, feature: e.target.value } })} /></div>
              <div className="sidebar-detail"><label>Build URL</label><input type="url" value={topic.branches?.prUrl || ''} placeholder="https://..." onChange={e => save({ branches: { ...topic.branches, prUrl: e.target.value } })} /></div>
            </div>
          </section>

          {/* Timeline */}
          <section className="topic-section">
            <h3>Timeline</h3>
            <div className="timeline compact">
              {(topic.timeline || []).slice(0, 5).map((item, idx) => (
                <div key={idx} className="timeline-item">
                  <div className="time">{new Date(item.date).toLocaleDateString()}</div>
                  <div className="event">{item.event}</div>
                </div>
              ))}
              {(topic.timeline || []).length === 0 && <p className="empty-text">No events yet.</p>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
