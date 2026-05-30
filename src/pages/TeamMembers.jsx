import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTopics } from '../context/TopicContext';
import { ROLES } from '../data/initialData';

export default function TeamMembers() {
  const { topics, teamMembers, addTeamMember, removeTeamMember } = useTopics();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', role: 'Developer', email: '' });
  const [selectedMember, setSelectedMember] = useState(null);

  const handleAdd = () => {
    if (!form.name.trim()) return;
    addTeamMember({ name: form.name, role: form.role, email: form.email });
    setForm({ name: '', role: 'Developer', email: '' });
    setShowForm(false);
  };

  const getMemberStats = (member) => {
    const assigned = topics.filter(t => (t.assignees || []).includes(member.id));
    const completed = assigned.filter(t => t.status === 'Completed').length;
    const inProgress = assigned.filter(t => t.status === 'In Progress').length;
    const pendingReviews = assigned.reduce((acc, t) =>
      acc + (t.todos || []).filter(td => td.isReview && !td.completed).length, 0);
    const pendingTodos = assigned.reduce((acc, t) =>
      acc + (t.todos || []).filter(td => !td.completed).length, 0);
    return { assigned: assigned.length, completed, inProgress, pendingReviews, pendingTodos };
  };

  const getMemberTopics = (member) => {
    return topics.filter(t => (t.assignees || []).includes(member.id));
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Team Members</h1><p>{teamMembers.length} members</p></div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}><Plus size={14} /> Add Member</button>
      </div>

      {showForm && (
        <div className="add-member-form" style={{ display: 'flex', gap: 10, marginBottom: 20, padding: 16, background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
          <input type="text" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            style={{ flex: 1, padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none' }} />
          <input type="email" placeholder="Email (optional)" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
            style={{ flex: 1, padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none' }} />
          <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
            style={{ padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13 }}>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <button className="btn btn-primary btn-sm" onClick={handleAdd}>Add</button>
        </div>
      )}

      <div className="team-grid">
        {teamMembers.map(member => {
          const stats = getMemberStats(member);
          return (
            <div key={member.id} className="team-card" onClick={() => setSelectedMember(selectedMember?.id === member.id ? null : member)}
              style={{ cursor: 'pointer', border: selectedMember?.id === member.id ? '2px solid var(--accent-blue)' : undefined }}>
              <div className="team-card-header">
                <div className="avatar" style={{ width: 38, height: 38, fontSize: 16 }}>{member.avatar}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{member.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{member.role}</div>
                </div>
                <button className="review-cycle-btn" style={{ marginLeft: 'auto' }}
                  onClick={e => { e.stopPropagation(); removeTeamMember(member.id); }} title="Remove"><Trash2 size={13} /></button>
              </div>
              {member.email && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>{member.email}</div>}
              <div className="team-stats">
                <div className="team-stat"><span className="value">{stats.assigned}</span><span className="label">Assigned</span></div>
                <div className="team-stat"><span className="value" style={{ color: 'var(--accent-green)' }}>{stats.completed}</span><span className="label">Done</span></div>
                <div className="team-stat"><span className="value" style={{ color: 'var(--accent-blue)' }}>{stats.inProgress}</span><span className="label">Active</span></div>
                <div className="team-stat"><span className="value" style={{ color: 'var(--accent-orange)' }}>{stats.pendingReviews}</span><span className="label">Reviews</span></div>
                <div className="team-stat"><span className="value" style={{ color: 'var(--accent-red)' }}>{stats.pendingTodos}</span><span className="label">Todos</span></div>
              </div>
            </div>
          );
        })}
        {teamMembers.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 50, color: 'var(--text-muted)' }}>
            No team members. Add someone to get started.
          </div>
        )}
      </div>

      {/* Involved Topics Panel */}
      {selectedMember && (
        <div style={{ marginTop: 24, padding: 20, background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 15 }}>Topics involving {selectedMember.name}</h3>
            <button className="review-cycle-btn" onClick={() => setSelectedMember(null)}><X size={14} /></button>
          </div>
          {getMemberTopics(selectedMember).length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Not involved in any topics yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {getMemberTopics(selectedMember).map(t => (
                <div key={t.id} onClick={() => navigate(`/topic/${t.id}`)}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--bg-tertiary)', borderRadius: 8, cursor: 'pointer', transition: 'background .15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{t.id}</span>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{t.title}</span>
                  <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 8, background: 'var(--bg-card)', color: 'var(--text-muted)' }}>{t.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
