import React, { useState } from 'react';
import { useTopics } from '../context/TopicContext';
import { STATUS_COLORS } from '../data/initialData';

const COLUMNS = ['Yet To Start', 'In Progress', 'Review Stage', 'Completed'];

export default function KanbanBoard({ onTopicClick }) {
  const { topics, updateTopic, getTeamMember } = useTopics();
  const [draggedId, setDraggedId] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const handleDragStart = (e, id) => { setDraggedId(id); e.dataTransfer.effectAllowed = 'move'; };
  const handleDragOver = (e, status) => { e.preventDefault(); setDragOver(status); };
  const handleDragLeave = () => setDragOver(null);
  const handleDrop = (status) => {
    if (draggedId) {
      const topic = topics.find(t => t.id === draggedId);
      if (topic && topic.status !== status) {
        updateTopic(draggedId, { status });
      }
    }
    setDraggedId(null);
    setDragOver(null);
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Kanban Board</h1><p>Drag topics between columns to update status</p></div>
      </div>

      <div className="kanban-board">
        {COLUMNS.map(status => {
          const colTopics = topics.filter(t => t.status === status);
          return (
            <div key={status}
              className={`kanban-column ${dragOver === status ? 'drag-over' : ''}`}
              onDragOver={e => handleDragOver(e, status)}
              onDragLeave={handleDragLeave}
              onDrop={() => handleDrop(status)}>
              <div className="kanban-column-header">
                <h3>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: STATUS_COLORS[status], display: 'inline-block' }} />
                  {status}
                </h3>
                <span className="count">{colTopics.length}</span>
              </div>
              <div className="kanban-cards">
                {colTopics.map(topic => (
                  <div key={topic.id}
                    className={`kanban-card ${draggedId === topic.id ? 'dragging' : ''}`}
                    draggable
                    onDragStart={e => handleDragStart(e, topic.id)}
                    onClick={() => onTopicClick(topic)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{topic.id}</span>
                      <span className={`badge badge-${topic.priority.toLowerCase()}`} style={{ fontSize: 9 }}>{topic.priority}</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, lineHeight: 1.3 }}>{topic.title}</div>
                    <div className="progress-bar" style={{ marginBottom: 6 }}>
                      <div className="progress-fill" style={{ width: `${topic.progress || 0}%`, background: STATUS_COLORS[status] }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: 3 }}>
                        {(topic.modules || []).slice(0, 2).map(m => {
                          const name = typeof m === 'string' ? m : m.name;
                          return <span key={name} style={{ fontSize: 9, background: 'var(--bg-tertiary)', padding: '1px 5px', borderRadius: 3, color: 'var(--text-muted)' }}>{name}</span>;
                        })}
                      </div>
                      <div className="team-avatars">
                        {(topic.assignees || []).slice(0, 2).map(a => {
                          const m = getTeamMember(a);
                          return m ? <div key={a} className="avatar" style={{ width: 20, height: 20, fontSize: 8 }}>{m.avatar}</div> : null;
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
