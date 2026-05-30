import React, { useState } from 'react';
import { X, Plus, RefreshCw, ExternalLink, Trash2 } from 'lucide-react';
import { useTopics } from '../context/TopicContext';
import { STATUSES, PRIORITIES, REVIEW_STATUSES, TODO_STATUSES, TEST_STATUSES, STATUS_COLORS, PRIORITY_COLORS } from '../data/initialData';

const TABS = ['Overview', 'Todos', 'Reviews', 'Modules', 'Branch', 'Test Cases', 'Timeline', 'Materials'];

export default function TopicDetailModal({ topic, onClose, onUpdate }) {
  const { updateTopic, teamMembers, getTeamMember, calculateHealth, calculateProgress } = useTopics();
  const [activeTab, setActiveTab] = useState('Overview');
  const [newTodo, setNewTodo] = useState('');
  const [newTodoAssignee, setNewTodoAssignee] = useState('');
  const [newTodoDue, setNewTodoDue] = useState('');
  const [moduleInput, setModuleInput] = useState('');
  const [newMaterial, setNewMaterial] = useState({ title: '', url: '', type: 'doc' });
  const [newTest, setNewTest] = useState({ name: '', description: '', expected: '' });

  const t = topic; // shorthand

  const save = (updates) => {
    updateTopic(t.id, updates);
    onUpdate({ ...t, ...updates });
  };

  // Todos
  const addTodo = () => {
    if (!newTodo.trim()) return;
    const todos = [...(t.todos || []), {
      id: Date.now(), text: newTodo, description: '', assignee: newTodoAssignee, status: 'Pending', dueDate: newTodoDue, materials: []
    }];
    save({ todos });
    setNewTodo(''); setNewTodoAssignee(''); setNewTodoDue('');
  };

  const updateTodoStatus = (id, status) => {
    const todos = t.todos.map(td => td.id === id ? { ...td, status } : td);
    const progress = calculateProgress({ ...t, todos });
    save({ todos, progress });
  };

  const deleteTodo = (id) => {
    const todos = t.todos.filter(td => td.id !== id);
    save({ todos });
  };

  // Reviews
  const cycleReview = (idx) => {
    const reviews = [...t.reviews];
    const ci = REVIEW_STATUSES.indexOf(reviews[idx].status);
    reviews[idx] = { ...reviews[idx], status: REVIEW_STATUSES[(ci + 1) % REVIEW_STATUSES.length] };
    save({ reviews });
  };

  const setReviewer = (idx, reviewer) => {
    const reviews = [...t.reviews];
    reviews[idx] = { ...reviews[idx], reviewer };
    save({ reviews });
  };

  // Modules
  const addModule = () => {
    const mod = moduleInput.trim();
    if (mod && !(t.modules || []).includes(mod)) save({ modules: [...(t.modules || []), mod] });
    setModuleInput('');
  };

  // Test Cases
  const addTestCase = () => {
    if (!newTest.name.trim()) return;
    const testCases = [...(t.testCases || []), {
      id: `TC-${(t.testCases || []).length + 1}`, name: newTest.name, description: newTest.description,
      expected: newTest.expected, actual: '', status: 'Not Started', testedBy: '', testDate: '', defectLink: ''
    }];
    save({ testCases });
    setNewTest({ name: '', description: '', expected: '' });
  };

  const updateTestStatus = (id, status) => {
    const testCases = t.testCases.map(tc => tc.id === id ? { ...tc, status } : tc);
    save({ testCases });
  };

  // Materials
  const addMaterial = () => {
    if (!newMaterial.title.trim()) return;
    const materials = [...(t.materials || []), { ...newMaterial, id: Date.now() }];
    save({ materials });
    setNewMaterial({ title: '', url: '', type: 'doc' });
  };

  const getReviewDotColor = (status) => {
    switch (status) {
      case 'Approved': return 'var(--accent-green)';
      case 'In Progress': return 'var(--accent-blue)';
      case 'Rejected': return 'var(--accent-red)';
      case 'Changes Requested': return 'var(--accent-orange)';
      default: return 'var(--text-muted)';
    }
  };

  const healthScore = calculateHealth(t);
  const progress = calculateProgress(t);
  const pendingReviews = (t.reviews || []).filter(r => r.status !== 'Approved').length;
  const pendingTodos = (t.todos || []).filter(td => td.status !== 'Completed').length;

  const renderTab = () => {
    switch (activeTab) {
      case 'Overview':
        return (
          <div>
            <div className="detail-section">
              <h4>Description</h4>
              <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-secondary)' }}>{t.description || 'No description'}</p>
            </div>
            <div className="detail-grid">
              <div className="detail-item"><label>Status</label><p style={{ color: STATUS_COLORS[t.status] }}>{t.status}</p></div>
              <div className="detail-item"><label>Priority</label><p style={{ color: PRIORITY_COLORS[t.priority] }}>{t.priority}</p></div>
              <div className="detail-item"><label>Sprint</label><p>{t.sprint || '—'}</p></div>
              <div className="detail-item"><label>Health Score</label><p className={healthScore >= 80 ? 'health-good' : healthScore >= 50 ? 'health-warning' : 'health-critical'}>{healthScore}/100</p></div>
              <div className="detail-item"><label>Created</label><p>{t.createdDate || '—'}</p></div>
              <div className="detail-item"><label>Start Date</label><p>{t.startDate || '—'}</p></div>
              <div className="detail-item"><label>Due Date</label><p>{t.dueDate || '—'}</p></div>
              <div className="detail-item"><label>Progress</label><p>{progress}%</p></div>
            </div>
            <div className="detail-section" style={{ marginTop: 14 }}>
              <h4>Quick Stats</h4>
              <div className="detail-grid-3">
                <div className="detail-item"><label>Pending Todos</label><p>{pendingTodos}</p></div>
                <div className="detail-item"><label>Pending Reviews</label><p>{pendingReviews}</p></div>
                <div className="detail-item"><label>Test Cases</label><p>{(t.testCases || []).length}</p></div>
              </div>
            </div>
            {(t.dependencies || []).length > 0 && (
              <div className="detail-section" style={{ marginTop: 14 }}>
                <h4>Dependencies</h4>
                <div className="modules-grid">
                  {t.dependencies.map(d => <span key={d} className="module-chip active">{d}</span>)}
                </div>
              </div>
            )}
            <div className="detail-section" style={{ marginTop: 14 }}>
              <h4>Assignees</h4>
              <div className="modules-grid">
                {(t.assignees || []).map(a => {
                  const m = getTeamMember(a);
                  return m ? <span key={a} className="module-chip">{m.name} ({m.role})</span> : null;
                })}
                {(!t.assignees || t.assignees.length === 0) && <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>No assignees</p>}
              </div>
            </div>
          </div>
        );

      case 'Todos':
        return (
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              <input type="text" placeholder="Todo title..." value={newTodo} onChange={e => setNewTodo(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addTodo()}
                style={{ flex: 1, minWidth: 150, padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none' }} />
              <select value={newTodoAssignee} onChange={e => setNewTodoAssignee(e.target.value)}
                style={{ padding: '8px 10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12 }}>
                <option value="">Assignee</option>
                {teamMembers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <input type="date" value={newTodoDue} onChange={e => setNewTodoDue(e.target.value)}
                style={{ padding: '8px 10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12 }} />
              <button className="btn btn-primary btn-sm" onClick={addTodo}><Plus size={12} /> Add</button>
            </div>
            <div className="todo-list">
              {(t.todos || []).map(todo => (
                <div key={todo.id} className={`todo-item ${todo.status === 'Completed' ? 'completed' : ''}`}>
                  <select value={todo.status} onChange={e => updateTodoStatus(todo.id, e.target.value)}
                    style={{ padding: '3px 6px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 6, color: 'var(--text-primary)', fontSize: 11, width: 90 }}>
                    {TODO_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className="todo-text" style={{ flex: 1 }}>{todo.text}</span>
                  <span className="todo-meta">
                    {getTeamMember(todo.assignee)?.name || ''}
                    {todo.dueDate && ` • ${todo.dueDate}`}
                  </span>
                  <button className="review-cycle-btn" onClick={() => deleteTodo(todo.id)}><Trash2 size={12} /></button>
                </div>
              ))}
              {(!t.todos || t.todos.length === 0) && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No todos yet.</p>}
            </div>
          </div>
        );

      case 'Reviews':
        return (
          <div>
            <div style={{ marginBottom: 12, fontSize: 12, color: 'var(--text-secondary)' }}>
              Review Completion: {(t.reviews || []).filter(r => r.status === 'Approved').length}/{(t.reviews || []).length} approved
              <div className="progress-bar" style={{ height: 6, marginTop: 6 }}>
                <div className="progress-fill" style={{
                  width: `${(t.reviews || []).length > 0 ? ((t.reviews || []).filter(r => r.status === 'Approved').length / (t.reviews || []).length * 100) : 0}%`,
                  background: 'var(--accent-green)'
                }} />
              </div>
            </div>
            <div className="review-list">
              {(t.reviews || []).map((review, idx) => (
                <div key={idx} className="review-item">
                  <div>
                    <div className="review-type">{review.type}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {review.reviewer ? `Reviewer: ${review.reviewer}` : (
                        <input type="text" placeholder="Set reviewer..." value={review.reviewer || ''}
                          onChange={e => setReviewer(idx, e.target.value)} onClick={e => e.stopPropagation()}
                          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: 11, outline: 'none', width: 120 }} />
                      )}
                    </div>
                  </div>
                  <div className="review-status">
                    <span className="dot" style={{ background: getReviewDotColor(review.status) }} />
                    <span style={{ fontSize: 12 }}>{review.status}</span>
                    <button className="review-cycle-btn" onClick={() => cycleReview(idx)} title="Cycle status">
                      <RefreshCw size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'Modules':
        return (
          <div>
            <div className="add-form">
              <input type="text" placeholder="Type module name..." value={moduleInput}
                onChange={e => setModuleInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addModule(); } }} />
              <button className="btn btn-primary btn-sm" onClick={addModule}><Plus size={12} /> Add</button>
            </div>
            <div className="modules-grid" style={{ marginTop: 10 }}>
              {(t.modules || []).map(mod => (
                <div key={mod} className="module-chip active"
                  onClick={() => save({ modules: t.modules.filter(m => m !== mod) })} style={{ cursor: 'pointer' }}>
                  {mod} ×
                </div>
              ))}
              {(!t.modules || t.modules.length === 0) && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No modules.</p>}
            </div>
          </div>
        );

      case 'Branch':
        return (
          <div className="branch-info">
            {['base', 'dev', 'feature'].map(key => (
              <div key={key} className="branch-item">
                <span style={{ color: 'var(--text-secondary)', fontSize: 12, textTransform: 'capitalize', minWidth: 80 }}>{key === 'dev' ? 'Development' : key === 'base' ? 'Base' : 'Feature'} Branch</span>
                <input type="text" value={t.branches?.[key] || ''} placeholder={`e.g. ${key === 'base' ? 'main' : key === 'dev' ? 'develop/feature' : 'feature/xyz'}`}
                  onChange={e => save({ branches: { ...t.branches, [key]: e.target.value } })}
                  style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--accent-blue)', fontSize: 12, outline: 'none', textAlign: 'right' }} />
              </div>
            ))}
            <div className="branch-item">
              <span style={{ color: 'var(--text-secondary)', fontSize: 12, minWidth: 80 }}>PR Link</span>
              <input type="url" value={t.branches?.prUrl || ''} placeholder="https://..."
                onChange={e => save({ branches: { ...t.branches, prUrl: e.target.value } })}
                style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--accent-blue)', fontSize: 12, outline: 'none', textAlign: 'right' }} />
            </div>
            <div className="branch-item">
              <span style={{ color: 'var(--text-secondary)', fontSize: 12, minWidth: 80 }}>Repo Link</span>
              <input type="url" value={t.branches?.repoUrl || ''} placeholder="https://..."
                onChange={e => save({ branches: { ...t.branches, repoUrl: e.target.value } })}
                style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--accent-blue)', fontSize: 12, outline: 'none', textAlign: 'right' }} />
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              {t.branches?.prUrl && <a href={t.branches.prUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={11} /> PR</a>}
              {t.branches?.repoUrl && <a href={t.branches.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={11} /> Repo</a>}
            </div>
          </div>
        );

      case 'Test Cases':
        const tests = t.testCases || [];
        const passed = tests.filter(tc => tc.status === 'Passed').length;
        const failed = tests.filter(tc => tc.status === 'Failed').length;
        const blocked = tests.filter(tc => tc.status === 'Blocked').length;
        const coverage = tests.length > 0 ? Math.round((passed / tests.length) * 100) : 0;
        return (
          <div>
            <div className="test-summary">
              <div className="test-stat"><div className="value">{tests.length}</div><div className="label">Total</div></div>
              <div className="test-stat"><div className="value" style={{ color: 'var(--accent-green)' }}>{passed}</div><div className="label">Passed</div></div>
              <div className="test-stat"><div className="value" style={{ color: 'var(--accent-red)' }}>{failed}</div><div className="label">Failed</div></div>
              <div className="test-stat"><div className="value" style={{ color: 'var(--accent-blue)' }}>{coverage}%</div><div className="label">Coverage</div></div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              <input type="text" placeholder="Test case name" value={newTest.name} onChange={e => setNewTest({ ...newTest, name: e.target.value })}
                style={{ flex: 1, minWidth: 140, padding: '7px 10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12, outline: 'none' }} />
              <input type="text" placeholder="Expected result" value={newTest.expected} onChange={e => setNewTest({ ...newTest, expected: e.target.value })}
                style={{ flex: 1, minWidth: 140, padding: '7px 10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12, outline: 'none' }} />
              <button className="btn btn-primary btn-sm" onClick={addTestCase}><Plus size={12} /> Add</button>
            </div>
            <div className="todo-list">
              {tests.map(tc => (
                <div key={tc.id} className="todo-item">
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 40 }}>{tc.id}</span>
                  <span style={{ flex: 1, fontSize: 13 }}>{tc.name}</span>
                  <select value={tc.status} onChange={e => updateTestStatus(tc.id, e.target.value)}
                    style={{ padding: '3px 6px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 6, color: tc.status === 'Passed' ? 'var(--accent-green)' : tc.status === 'Failed' ? 'var(--accent-red)' : 'var(--text-primary)', fontSize: 11 }}>
                    {TEST_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              ))}
              {tests.length === 0 && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No test cases.</p>}
            </div>
          </div>
        );

      case 'Timeline':
        return (
          <div className="timeline">
            {(t.timeline || []).map((item, idx) => (
              <div key={idx} className="timeline-item">
                <div className="time">{new Date(item.date).toLocaleDateString()} {item.user && `— ${item.user}`}</div>
                <div className="event">{item.event}</div>
              </div>
            ))}
            {(!t.timeline || t.timeline.length === 0) && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No events.</p>}
          </div>
        );

      case 'Materials':
        return (
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              <input type="text" placeholder="Document name" value={newMaterial.title} onChange={e => setNewMaterial({ ...newMaterial, title: e.target.value })}
                style={{ flex: 1, minWidth: 120, padding: '7px 10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12, outline: 'none' }} />
              <input type="url" placeholder="URL" value={newMaterial.url} onChange={e => setNewMaterial({ ...newMaterial, url: e.target.value })}
                style={{ flex: 1, minWidth: 120, padding: '7px 10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12, outline: 'none' }} />
              <select value={newMaterial.type} onChange={e => setNewMaterial({ ...newMaterial, type: e.target.value })}
                style={{ padding: '7px 10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12 }}>
                <option value="doc">Document</option>
                <option value="design">Design</option>
                <option value="api">API Doc</option>
                <option value="wiki">Wiki</option>
                <option value="file">File</option>
              </select>
              <button className="btn btn-primary btn-sm" onClick={addMaterial}><Plus size={12} /> Add</button>
            </div>
            <div className="materials-grid">
              {(t.materials || []).map((mat, idx) => (
                <a key={idx} href={mat.url || '#'} target="_blank" rel="noopener noreferrer" className="material-card">
                  <div style={{ fontSize: 18, marginBottom: 6 }}>
                    {mat.type === 'doc' ? '📄' : mat.type === 'design' ? '🎨' : mat.type === 'api' ? '🔌' : mat.type === 'wiki' ? '📚' : '📎'}
                  </div>
                  <h5>{mat.title}</h5>
                  <p>{mat.type.toUpperCase()}</p>
                </a>
              ))}
              {(!t.materials || t.materials.length === 0) && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No materials.</p>}
            </div>
          </div>
        );

      default: return null;
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>{t.id}</span>
              <span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span>
              <span className="badge-status" style={{ background: `${STATUS_COLORS[t.status]}20`, color: STATUS_COLORS[t.status], padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 600 }}>
                {t.status}
              </span>
            </div>
            <h2 style={{ marginTop: 4 }}>{t.title}</h2>
          </div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-tabs">
          {TABS.map(tab => (
            <button key={tab} className={`modal-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
              {tab}
            </button>
          ))}
        </div>
        <div className="modal-body">{renderTab()}</div>
      </div>
    </div>
  );
}
