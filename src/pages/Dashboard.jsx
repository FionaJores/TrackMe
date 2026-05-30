import React, { useState, useMemo } from 'react';
import { Activity, CheckCircle, Clock, AlertTriangle, Ban, CalendarClock, TrendingUp } from 'lucide-react';
import { useTopics } from '../context/TopicContext';
import { STATUS_COLORS } from '../data/initialData';

export default function Dashboard({ onTopicClick }) {
  const { topics, getStats, teamMembers, calculateHealth } = useTopics();
  const stats = getStats();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Build daily progress map from timeline events
  const dailyData = useMemo(() => {
    const map = {};
    topics.forEach(t => {
      (t.timeline || []).forEach(event => {
        const date = new Date(event.date).toISOString().split('T')[0];
        if (!map[date]) map[date] = { count: 0, topics: {} };
        map[date].count++;
        if (!map[date].topics[t.id]) map[date].topics[t.id] = { title: t.title, events: [] };
        map[date].topics[t.id].events.push(event.event);
      });
      // Count todos completed (approximate from current state - mark today)
      (t.todos || []).forEach(td => {
        if (td.completed) {
          const date = t.lastUpdated ? t.lastUpdated.split('T')[0] : t.createdDate;
          if (date) {
            if (!map[date]) map[date] = { count: 0, topics: {} };
            map[date].count++;
            if (!map[date].topics[t.id]) map[date].topics[t.id] = { title: t.title, events: [] };
          }
        }
      });
    });
    return map;
  }, [topics]);

  // Generate calendar grid for the selected year (52 weeks x 7 days, like LeetCode/GitHub)
  const yearGrid = useMemo(() => {
    const year = selectedYear;
    const startDate = new Date(year, 0, 1);
    const startDay = startDate.getDay(); // 0=Sun
    const days = [];
    // Start from the first Sunday on or before Jan 1
    const gridStart = new Date(startDate);
    gridStart.setDate(gridStart.getDate() - startDay);

    for (let i = 0; i < 53 * 7; i++) {
      const d = new Date(gridStart);
      d.setDate(d.getDate() + i);
      if (d.getFullYear() > year && d.getMonth() > 0) break;
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        count: dailyData[dateStr]?.count || 0,
        inYear: d.getFullYear() === year,
      });
    }
    return days;
  }, [selectedYear, dailyData]);

  // Get intensity level for heatmap
  const getLevel = (count) => {
    if (count === 0) return 0;
    if (count <= 2) return 1;
    if (count <= 5) return 2;
    if (count <= 10) return 3;
    return 4;
  };

  // Data for selected date
  const dayDetail = dailyData[selectedDate];
  const today = new Date().toISOString().split('T')[0];
  const todayData = dailyData[today];

  // Available years
  const years = useMemo(() => {
    const ySet = new Set();
    ySet.add(new Date().getFullYear());
    topics.forEach(t => {
      if (t.createdDate) ySet.add(new Date(t.createdDate).getFullYear());
      (t.timeline || []).forEach(e => { if (e.date) ySet.add(new Date(e.date).getFullYear()); });
    });
    return Array.from(ySet).sort((a, b) => b - a);
  }, [topics]);

  // Months for labels
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div>
      <div className="page-header">
        <div><h1>Dashboard</h1><p>Daily Progress Overview</p></div>
      </div>

      {/* Stats Row */}
      <div className="stats-grid">
        <StatCard icon={Activity} color="var(--accent-blue)" bg="rgba(79,140,255,0.12)" value={stats.total} label="Total Topics" />
        <StatCard icon={Clock} color="#6b7394" bg="rgba(107,115,148,0.12)" value={stats.inProgress} label="In Progress" />
        <StatCard icon={CheckCircle} color="var(--accent-green)" bg="rgba(52,211,153,0.12)" value={stats.completed} label="Completed" />
        <StatCard icon={Ban} color="var(--accent-red)" bg="rgba(248,113,113,0.12)" value={stats.blocked} label="Blocked" />
        <StatCard icon={CalendarClock} color="var(--accent-yellow)" bg="rgba(251,191,36,0.12)" value={stats.dueThisWeek} label="Due This Week" />
        <StatCard icon={TrendingUp} color="var(--accent-green)" bg="rgba(52,211,153,0.12)" value={`${stats.avgHealth}%`} label="Avg Health" />
      </div>

      {/* LeetCode-style Heatmap */}
      <div className="chart-card" style={{ marginTop: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Daily Progress</h3>
          <div className="year-tabs" style={{ display: 'flex', gap: 6 }}>
            {years.map(y => (
              <button key={y} onClick={() => setSelectedYear(y)}
                className={`btn btn-sm ${y === selectedYear ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: 11, padding: '4px 10px' }}>{y}</button>
            ))}
          </div>
        </div>

        {/* Month labels */}
        <div style={{ display: 'flex', paddingLeft: 30, marginBottom: 4 }}>
          {months.map((m, i) => (
            <span key={m} style={{ flex: 1, fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>{m}</span>
          ))}
        </div>

        {/* Heatmap Grid */}
        <div style={{ display: 'flex', gap: 2 }}>
          {/* Day labels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingTop: 0, marginRight: 4 }}>
            {['','M','','W','','F',''].map((d, i) => (
              <span key={i} style={{ height: 12, fontSize: 9, color: 'var(--text-muted)', lineHeight: '12px', width: 20, textAlign: 'right' }}>{d}</span>
            ))}
          </div>
          {/* Weeks */}
          <div style={{ display: 'flex', gap: 2, flex: 1, overflowX: 'auto' }}>
            {Array.from({ length: Math.ceil(yearGrid.length / 7) }, (_, weekIdx) => (
              <div key={weekIdx} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {yearGrid.slice(weekIdx * 7, weekIdx * 7 + 7).map(day => (
                  <div
                    key={day.date}
                    className={`heatmap-cell level-${day.inYear ? getLevel(day.count) : 'empty'} ${day.date === selectedDate ? 'selected' : ''}`}
                    title={`${day.date}: ${day.count} activities`}
                    onClick={() => setSelectedDate(day.date)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 10, justifyContent: 'flex-end' }}>
          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Less</span>
          {[0,1,2,3,4].map(l => <div key={l} className={`heatmap-cell level-${l}`} style={{ cursor: 'default' }} />)}
          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>More</span>
        </div>
      </div>

      {/* Day Detail Panel */}
      <div className="chart-card" style={{ marginTop: 16 }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: 14 }}>
          {selectedDate === today ? "Today's Progress" : `Progress on ${selectedDate}`}
          {dayDetail && <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--text-muted)' }}>({dayDetail.count} activities)</span>}
        </h3>
        {!dayDetail || Object.keys(dayDetail.topics).length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No activity on this day.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {Object.entries(dayDetail.topics).map(([topicId, info]) => (
              <div key={topicId} className="day-topic-card" onClick={() => {
                const t = topics.find(t => t.id === topicId);
                if (t && onTopicClick) onTopicClick(t);
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: 'var(--accent-blue)', fontFamily: 'monospace' }}>{topicId}</span>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{info.title}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                  {info.events.map((ev, i) => (
                    <span key={i} style={{ fontSize: 11, padding: '2px 8px', background: 'var(--bg-tertiary)', borderRadius: 6, color: 'var(--text-muted)' }}>{ev}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Today's Topic Overview */}
      <div className="chart-card" style={{ marginTop: 16 }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: 14 }}>Current Work Status</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {topics.filter(t => t.status === 'In Progress' || t.status === 'Review Stage').map(t => {
            const todos = t.todos || [];
            const done = todos.filter(td => td.completed).length;
            const total = todos.length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return (
              <div key={t.id} className="day-topic-card" onClick={() => onTopicClick && onTopicClick(t)}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, color: 'var(--accent-blue)', fontFamily: 'monospace' }}>{t.id}</span>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{t.title}</span>
                  </div>
                  <span style={{ fontSize: 12, color: pct === 100 ? 'var(--accent-green)' : 'var(--text-muted)' }}>{done}/{total} ({pct}%)</span>
                </div>
                <div className="progress-bar" style={{ height: 4, marginTop: 6 }}>
                  <div className="progress-fill" style={{ width: `${pct}%`, background: pct === 100 ? 'var(--accent-green)' : 'var(--accent-blue)' }} />
                </div>
              </div>
            );
          })}
          {topics.filter(t => t.status === 'In Progress' || t.status === 'Review Stage').length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No active topics.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, color, bg, value, label }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg }}><Icon size={20} color={color} /></div>
      <div className="stat-info"><h3>{value}</h3><p>{label}</p></div>
    </div>
  );
}
