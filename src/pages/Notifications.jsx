import React from 'react';
import { AlertTriangle, Clock, XCircle, Shield } from 'lucide-react';
import { useTopics } from '../context/TopicContext';

export default function Notifications() {
  const { topics, teamMembers } = useTopics();
  const notifications = [];

  const today = new Date();
  const nextWeek = new Date(today); nextWeek.setDate(today.getDate() + 7);

  topics.forEach(topic => {
    // Overdue topics
    if (topic.dueDate && new Date(topic.dueDate) < today && topic.status !== 'Completed') {
      notifications.push({ type: 'overdue', icon: Clock, color: 'var(--accent-red)',
        title: `${topic.id} is overdue`, detail: `"${topic.title}" was due ${topic.dueDate}`, topicId: topic.id });
    }

    // Due this week
    if (topic.dueDate && new Date(topic.dueDate) >= today && new Date(topic.dueDate) <= nextWeek && topic.status !== 'Completed') {
      notifications.push({ type: 'due-soon', icon: Clock, color: 'var(--accent-orange)',
        title: `${topic.id} due this week`, detail: `"${topic.title}" due ${topic.dueDate}`, topicId: topic.id });
    }

    // Pending reviews
    const pendingReviews = (topic.todos || []).filter(td => td.isReview && !td.completed);
    if (pendingReviews.length > 0) {
      notifications.push({ type: 'review', icon: AlertTriangle, color: 'var(--accent-yellow)',
        title: `${topic.id} has ${pendingReviews.length} pending review(s)`, detail: pendingReviews.map(r => r.text).join(', '), topicId: topic.id });
    }

    // Failed tests
    const failedTests = (topic.testCases || []).filter(tc => tc.status === 'Failed');
    if (failedTests.length > 0) {
      notifications.push({ type: 'test-fail', icon: XCircle, color: 'var(--accent-red)',
        title: `${topic.id} has ${failedTests.length} failed test(s)`, detail: failedTests.map(tc => tc.name).join(', '), topicId: topic.id });
    }

    // Security review not done
    const secReview = (topic.todos || []).find(td => td.isReview && td.text === 'Security Review');
    if (secReview && !secReview.completed && topic.status === 'Review Stage') {
      notifications.push({ type: 'security', icon: Shield, color: 'var(--accent-purple)',
        title: `${topic.id} pending security review`, detail: 'Security review not completed', topicId: topic.id });
    }

    // Blocked topics
    if (topic.status === 'Blocked') {
      notifications.push({ type: 'blocked', icon: AlertTriangle, color: 'var(--accent-red)',
        title: `${topic.id} is blocked`, detail: `"${topic.title}"`, topicId: topic.id });
    }
  });

  // Sort: overdue first, then by type
  const priority = { overdue: 0, blocked: 1, 'test-fail': 2, security: 3, review: 4, 'due-soon': 5 };
  notifications.sort((a, b) => (priority[a.type] || 10) - (priority[b.type] || 10));

  return (
    <div>
      <div className="page-header">
        <div><h1>Notifications</h1><p>{notifications.length} active alerts</p></div>
      </div>

      <div className="notification-list">
        {notifications.length === 0 && (
          <div style={{ textAlign: 'center', padding: 50, color: 'var(--text-muted)' }}>
            <CheckIcon />
            <p style={{ marginTop: 12 }}>All clear! No pending notifications.</p>
          </div>
        )}
        {notifications.map((notif, idx) => {
          const Icon = notif.icon;
          return (
            <div key={idx} className="notification-item">
              <div className="notification-icon" style={{ color: notif.color, background: `${notif.color}15` }}>
                <Icon size={18} />
              </div>
              <div className="notification-content">
                <div className="notification-title">{notif.title}</div>
                <div className="notification-detail">{notif.detail}</div>
              </div>
              <span className={`notification-type type-${notif.type}`}>{notif.type.replace('-', ' ')}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
