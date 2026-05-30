import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Download, FileText } from 'lucide-react';
import { useTopics } from '../context/TopicContext';

export default function Reports() {
  const { topics, teamMembers, getTeamMember, calculateHealth } = useTopics();
  const [reportType, setReportType] = useState('team');

  const teamReport = teamMembers.map(m => {
    const assigned = topics.filter(t => (t.assignees || []).includes(m.id));
    const completed = assigned.filter(t => t.status === 'Completed').length;
    const pendingReviews = assigned.reduce((acc, t) =>
      acc + (t.todos || []).filter(td => td.isReview && !td.completed).length, 0);
    const pendingTodos = assigned.reduce((acc, t) =>
      acc + (t.todos || []).filter(td => !td.completed).length, 0);
    return { ...m, assigned: assigned.length, completed, pendingReviews, pendingTodos };
  });

  const topicReport = topics.map(t => {
    const totalReviews = (t.todos || []).filter(td => td.isReview).length;
    const approvedReviews = (t.todos || []).filter(td => td.isReview && td.status === 'Completed').length;
    const totalTests = (t.testCases || []).length;
    const passedTests = (t.testCases || []).filter(tc => tc.status === 'Passed').length;
    return {
      id: t.id, title: t.title, status: t.status, priority: t.priority,
      progress: t.progress || 0, health: calculateHealth(t),
      reviewCompletion: totalReviews ? Math.round((approvedReviews / totalReviews) * 100) : 0,
      testCompletion: totalTests ? Math.round((passedTests / totalTests) * 100) : 0,
    };
  });

  const exportCSV = () => {
    let csv = '';
    if (reportType === 'team') {
      csv = 'Name,Role,Assigned,Completed,Pending Reviews,Pending Todos\n';
      teamReport.forEach(m => { csv += `"${m.name}","${m.role}",${m.assigned},${m.completed},${m.pendingReviews},${m.pendingTodos}\n`; });
    } else {
      csv = 'ID,Title,Status,Priority,Progress,Health,Review%,Test%\n';
      topicReport.forEach(t => { csv += `"${t.id}","${t.title}","${t.status}","${t.priority}",${t.progress},${t.health},${t.reviewCompletion},${t.testCompletion}\n`; });
    }
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${reportType}-report.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const teamChartData = teamReport.map(m => ({
    name: m.name.split(' ')[0], assigned: m.assigned, completed: m.completed, pendingReviews: m.pendingReviews
  }));

  return (
    <div>
      <div className="page-header">
        <div><h1>Reports</h1><p>Analytics and export</p></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`btn ${reportType === 'team' ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setReportType('team')}>Team Report</button>
          <button className={`btn ${reportType === 'topic' ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setReportType('topic')}>Topic Report</button>
          <button className="btn btn-secondary btn-sm" onClick={exportCSV}><Download size={12} /> Export CSV</button>
        </div>
      </div>

      {reportType === 'team' && (
        <>
          <div className="chart-card" style={{ marginBottom: 20 }}>
            <h3>Team Workload</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={teamChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="assigned" fill="var(--accent-blue)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="completed" fill="var(--accent-green)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="pendingReviews" fill="var(--accent-orange)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="report-table">
            <table>
              <thead><tr><th>Name</th><th>Role</th><th>Assigned</th><th>Completed</th><th>Pending Reviews</th><th>Pending Todos</th></tr></thead>
              <tbody>
                {teamReport.map(m => (
                  <tr key={m.id}><td>{m.name}</td><td>{m.role}</td><td>{m.assigned}</td><td>{m.completed}</td><td>{m.pendingReviews}</td><td>{m.pendingTodos}</td></tr>
                ))}
                {teamReport.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No team members.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {reportType === 'topic' && (
        <div className="report-table">
          <table>
            <thead><tr><th>ID</th><th>Title</th><th>Status</th><th>Priority</th><th>Progress</th><th>Health</th><th>Review %</th><th>Test %</th></tr></thead>
            <tbody>
              {topicReport.map(t => (
                <tr key={t.id}><td>{t.id}</td><td>{t.title}</td><td>{t.status}</td><td>{t.priority}</td><td>{t.progress}%</td><td>{t.health}</td><td>{t.reviewCompletion}%</td><td>{t.testCompletion}%</td></tr>
              ))}
              {topicReport.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No topics.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
