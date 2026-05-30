import React, { useState } from 'react';
import { Trash2, Edit, Archive } from 'lucide-react';
import { useTopics } from '../context/TopicContext';
import { STATUSES, PRIORITIES, STATUS_COLORS, PRIORITY_COLORS } from '../data/initialData';

export default function Topics({ searchQuery, onTopicClick }) {
  const { topics, deleteTopic, archiveTopic, getTeamMember, teamMembers, calculateHealth, calculateProgress } = useTopics();
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [memberFilter, setMemberFilter] = useState('All');

  const filtered = topics.filter(topic => {
    const q = (searchQuery || '').toLowerCase();
    const matchSearch = !q ||
      topic.title.toLowerCase().includes(q) ||
      topic.id.toLowerCase().includes(q) ||
      (topic.modules || []).some(m => (typeof m === 'string' ? m : m.name).toLowerCase().includes(q)) ||
      (topic.assignees || []).some(a => { const m = getTeamMember(a); return m && m.name.toLowerCase().includes(q); }) ||
      (topic.branches?.feature || '').toLowerCase().includes(q) ||
      (topic.branches?.dev || '').toLowerCase().includes(q);
    const matchStatus = statusFilter === 'All' || topic.status === statusFilter;
    const matchPriority = priorityFilter === 'All' || topic.priority === priorityFilter;
    const matchMember = memberFilter === 'All' || (topic.assignees || []).includes(memberFilter);
    return matchSearch && matchStatus && matchPriority && matchMember;
  });

  return (
    <div>
      <div className="page-header">
        <div><h1>All Topics</h1><p>{filtered.length} of {topics.length} topics</p></div>
      </div>

      <div className="filters-bar">
        <span className={`filter-chip ${statusFilter === 'All' ? 'active' : ''}`} onClick={() => setStatusFilter('All')}>All</span>
        {STATUSES.map(s => (
          <span key={s} className={`filter-chip ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>{s}</span>
        ))}
        <span className="filter-separator" />
        {PRIORITIES.map(p => (
          <span key={p} className={`filter-chip ${priorityFilter === p ? 'active' : ''}`} onClick={() => setPriorityFilter(p)}>{p}</span>
        ))}
        {teamMembers.length > 0 && (
          <>
            <span className="filter-separator" />
            <select value={memberFilter} onChange={e => setMemberFilter(e.target.value)}
              style={{ padding: '5px 10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 16, color: 'var(--text-primary)', fontSize: 12 }}>
              <option value="All">All Members</option>
              {teamMembers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </>
        )}
      </div>

      <div className="topics-grid">
        {filtered.map(topic => {
          const health = calculateHealth(topic);
          const progress = calculateProgress(topic);
          const pendingReviews = (topic.todos || []).filter(td => td.isReview && !td.completed).length;
          const pendingTodos = (topic.todos || []).filter(t => !t.completed).length;
          const statusClass = `s-${topic.status.toLowerCase().replace(/\s+/g, '-')}`;

          return (
            <div key={topic.id} className={`topic-card ${statusClass}`} onClick={() => onTopicClick(topic)}>
              <div className="card-actions">
                <button onClick={e => { e.stopPropagation(); onTopicClick(topic); }} title="Edit"><Edit size={11} /></button>
                <button onClick={e => { e.stopPropagation(); archiveTopic(topic.id); }} title="Archive"><Archive size={11} /></button>
                <button onClick={e => { e.stopPropagation(); deleteTopic(topic.id); }} title="Delete"><Trash2 size={11} /></button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>{topic.id}</span>
                <span className={`health-score ${health >= 80 ? 'health-good' : health >= 50 ? 'health-warning' : 'health-critical'}`}>♥ {health}</span>
              </div>

              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, lineHeight: 1.3 }}>{topic.title}</div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                <span className={`badge badge-${topic.priority.toLowerCase()}`}>{topic.priority}</span>
                <span className="badge-status" style={{ background: `${STATUS_COLORS[topic.status]}20`, color: STATUS_COLORS[topic.status], padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 600 }}>
                  {topic.status}
                </span>
              </div>

              <div className="progress-bar" style={{ marginBottom: 8 }}>
                <div className="progress-fill" style={{ width: `${progress}%`, background: STATUS_COLORS[topic.status] }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                <span>{progress}% complete</span>
                <span>{pendingReviews} reviews • {pendingTodos} todos</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 3, flex: 1, flexWrap: 'wrap' }}>
                  {(topic.modules || []).slice(0, 3).map(m => {
                    const name = typeof m === 'string' ? m : m.name;
                    return (
                    <span key={name} style={{ fontSize: 10, background: 'var(--bg-tertiary)', padding: '2px 6px', borderRadius: 4, color: 'var(--text-muted)' }}>{name}</span>
                    );
                  })}
                </div>
                <div className="team-avatars">
                  {(topic.assignees || []).slice(0, 3).map(a => {
                    const m = getTeamMember(a);
                    return m ? <div key={a} className="avatar" title={m.name}>{m.avatar}</div> : null;
                  })}
                </div>
              </div>

              {topic.lastUpdated && (
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>
                  Updated {new Date(topic.lastUpdated).toLocaleDateString()}
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            No topics found. Create one with the + New Topic button.
          </div>
        )}
      </div>
    </div>
  );
}
