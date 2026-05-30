import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { REVIEW_TYPES } from '../data/initialData';
import sheetsService from '../services/googleSheets';

const TopicContext = createContext();

export function TopicProvider({ children }) {
  const [topics, setTopics] = useState(() => {
    try {
      const saved = localStorage.getItem('ett-topics');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      // Migrate old data: merge separate reviews array into todos
      return parsed.map(t => {
        if (t.reviews && Array.isArray(t.reviews) && t.reviews.length > 0) {
          const reviewTodos = t.reviews.map(r => ({
            id: r.id ? String(r.id) : `review-migrated-${Math.random().toString(36).slice(2, 8)}`,
            text: r.text || r.name || '',
            completed: !!r.completed,
            url: r.url || '',
            isReview: true,
          }));
          const existingTodos = (t.todos || []).filter(td => !td.isReview);
          return { ...t, todos: [...existingTodos, ...reviewTodos], reviews: undefined };
        }
        // Ensure all todos have string IDs and completed is boolean
        if (t.todos) {
          t.todos = t.todos.map(td => ({
            ...td,
            id: String(td.id),
            completed: !!td.completed,
          }));
        } else {
          t.todos = [];
        }
        return t;
      });
    } catch (e) {
      console.error('Failed to load topics from localStorage:', e);
      localStorage.removeItem('ett-topics');
      return [];
    }
  });

  const [teamMembers, setTeamMembers] = useState(() => {
    const saved = localStorage.getItem('ett-team');
    return saved ? JSON.parse(saved) : [];
  });

  const [theme, setTheme] = useState(() => localStorage.getItem('ett-theme') || 'dark');
  const [sheetConnected, setSheetConnected] = useState(sheetsService.isConnected());

  useEffect(() => {
    localStorage.setItem('ett-topics', JSON.stringify(topics));
  }, [topics]);

  useEffect(() => {
    localStorage.setItem('ett-team', JSON.stringify(teamMembers));
  }, [teamMembers]);

  useEffect(() => {
    localStorage.setItem('ett-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // Auto-connect to Google Sheets on first load
  useEffect(() => {
    if (sheetsService.isConnected()) {
      (async () => {
        try {
          const sheetTopics = await sheetsService.getTopics();
          const sheetTeam = await sheetsService.getTeam();
          if (sheetTopics && sheetTopics.length > 0) setTopics(sheetTopics);
          if (sheetTeam && sheetTeam.length > 0) setTeamMembers(sheetTeam);
          setSheetConnected(true);
        } catch (e) {
          console.error('Auto-sync with Google Sheets failed:', e);
        }
      })();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Sheet connection
  const connectSheet = useCallback(async (url) => {
    sheetsService.setBaseUrl(url);
    setSheetConnected(true);
    const sheetTopics = await sheetsService.getTopics();
    const sheetTeam = await sheetsService.getTeam();
    if (sheetTopics && sheetTopics.length > 0) setTopics(sheetTopics);
    else if (topics.length > 0) await sheetsService.syncAll(topics, teamMembers);
    if (sheetTeam && sheetTeam.length > 0) setTeamMembers(sheetTeam);
  }, [topics, teamMembers]);

  const disconnectSheet = useCallback(() => {
    localStorage.removeItem('sheet-api-url');
    sheetsService.setBaseUrl('');
    setSheetConnected(false);
  }, []);

  // Generate next topic ID
  const nextTopicId = () => {
    const nums = topics.map(t => parseInt(t.id.replace('TOP-', '')) || 0);
    const next = (Math.max(0, ...nums)) + 1;
    return `TOP-${String(next).padStart(3, '0')}`;
  };

  // TOPIC CRUD
  const addTopic = (topicData) => {
    const defaultTodos = REVIEW_TYPES.map((type, i) => ({
      id: `review-${Date.now()}-${i}`,
      text: type,
      completed: false,
      url: '',
      isReview: true,
    }));
    const newTopic = {
      id: nextTopicId(),
      title: topicData.title || '',
      description: topicData.description || '',
      status: topicData.status || 'Yet To Start',
      priority: topicData.priority || 'Medium',
      sprint: topicData.sprint || '',
      modules: topicData.modules || [],
      assignees: topicData.assignees || [],
      startDate: topicData.startDate || '',
      dueDate: topicData.dueDate || '',
      actualCompletionDate: '',
      createdDate: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString(),
      progress: 0,
      healthScore: 100,
      archived: false,
      todos: defaultTodos,
      branches: { base: '', dev: '', feature: '', prUrl: '', repoUrl: '' },
      testCases: [],
      timeline: [{ date: new Date().toISOString(), event: 'Topic created', user: '' }],
      materials: [],
      dependencies: [],
    };
    const updated = [...topics, newTopic];
    setTopics(updated);
    if (sheetsService.isConnected()) sheetsService.saveTopic(newTopic);
    return newTopic;
  };

  const updateTopic = (id, updates) => {
    const updated = topics.map(t => t.id === id ? {
      ...t, ...updates, lastUpdated: new Date().toISOString()
    } : t);
    setTopics(updated);
    if (sheetsService.isConnected()) {
      const topic = updated.find(t => t.id === id);
      if (topic) sheetsService.updateTopic(id, topic);
    }
  };

  const deleteTopic = (id) => {
    setTopics(prev => prev.filter(t => t.id !== id));
    if (sheetsService.isConnected()) sheetsService.deleteTopic(id);
  };

  const archiveTopic = (id) => {
    updateTopic(id, { archived: true });
  };

  // Calculate health score
  const calculateHealth = (topic) => {
    const todos = topic.todos || [];
    const tests = topic.testCases || [];
    let score = 0;
    let parts = 0;

    if (todos.length > 0) {
      const completed = todos.filter(t => t.completed).length;
      score += (completed / todos.length) * 50;
      parts += 50;
    }

    if (tests.length > 0) {
      const passed = tests.filter(t => t.status === 'Passed').length;
      score += (passed / tests.length) * 50;
      parts += 50;
    }

    if (parts === 0) return 100;
    return Math.min(100, Math.round((score / parts) * 100));
  };

  // Calculate progress
  const calculateProgress = (topic) => {
    const todos = topic.todos || [];
    if (todos.length === 0) return 0;
    const completed = todos.filter(t => t.completed).length;
    return Math.round((completed / todos.length) * 100);
  };

  // TEAM CRUD
  const addTeamMember = (member) => {
    const initials = member.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const newMember = { ...member, id: `tm-${Date.now()}`, avatar: initials };
    setTeamMembers(prev => [...prev, newMember]);
    if (sheetsService.isConnected()) sheetsService.saveTeamMember(newMember);
    return newMember;
  };

  const updateTeamMember = (id, updates) => {
    setTeamMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const removeTeamMember = (id) => {
    setTeamMembers(prev => prev.filter(m => m.id !== id));
    if (sheetsService.isConnected()) sheetsService.deleteTeamMember(id);
  };

  const getTeamMember = (id) => teamMembers.find(m => m.id === id);

  // Stats
  const getStats = () => {
    const active = topics.filter(t => !t.archived);
    const total = active.length;
    const today = new Date().toISOString().split('T')[0];
    const weekFromNow = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];

    return {
      total,
      yetToStart: active.filter(t => t.status === 'Yet To Start').length,
      inProgress: active.filter(t => t.status === 'In Progress').length,
      review: active.filter(t => t.status === 'Review Stage').length,
      completed: active.filter(t => t.status === 'Completed').length,
      blocked: active.filter(t => t.status === 'Blocked').length,
      onHold: active.filter(t => t.status === 'On Hold').length,
      dueThisWeek: active.filter(t => t.dueDate && t.dueDate >= today && t.dueDate <= weekFromNow && t.status !== 'Completed').length,
      avgHealth: total > 0 ? Math.round(active.reduce((a, t) => a + calculateHealth(t), 0) / total) : 0,
    };
  };

  return (
    <TopicContext.Provider value={{
      topics: topics.filter(t => !t.archived),
      allTopics: topics,
      archivedTopics: topics.filter(t => t.archived),
      teamMembers,
      theme, toggleTheme,
      sheetConnected, connectSheet, disconnectSheet,
      addTopic, updateTopic, deleteTopic, archiveTopic,
      addTeamMember, updateTeamMember, removeTeamMember, getTeamMember,
      getStats, calculateHealth, calculateProgress,
    }}>
      {children}
    </TopicContext.Provider>
  );
}

export function useTopics() {
  const ctx = useContext(TopicContext);
  if (!ctx) throw new Error('useTopics must be used within TopicProvider');
  return ctx;
}
