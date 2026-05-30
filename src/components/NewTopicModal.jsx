import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useTopics } from '../context/TopicContext';

export default function NewTopicModal({ onClose, onCreated }) {
  const { addTopic } = useTopics();
  const [title, setTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newTopic = addTopic({ title: title.trim() });
    onClose();
    if (onCreated) onCreated(newTopic);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h2>New Topic</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Topic Name *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Enter topic name..."
                autoFocus
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 18 }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create & Open</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
