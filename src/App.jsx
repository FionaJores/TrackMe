import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import Topics from './pages/Topics';
import TopicPage from './pages/TopicPage';
import KanbanBoard from './pages/KanbanBoard';
import Reports from './pages/Reports';
import Notifications from './pages/Notifications';
import TeamMembers from './pages/TeamMembers';
import NewTopicModal from './components/NewTopicModal';
import { TopicProvider } from './context/TopicContext';

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showNewTopic, setShowNewTopic] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleTopicCreated = (topic) => {
    navigate(`/topic/${topic.id}`);
  };

  const handleTopicClick = (topic) => {
    navigate(`/topic/${topic.id}`);
  };

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className={`main-content ${sidebarOpen ? '' : 'collapsed'}`}>
        <TopBar
          onNewTopic={() => setShowNewTopic(true)}
          searchQuery={searchQuery}
          onSearch={setSearchQuery}
        />
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard onTopicClick={handleTopicClick} />} />
            <Route path="/topics" element={<Topics searchQuery={searchQuery} onTopicClick={handleTopicClick} />} />
            <Route path="/topic/:id" element={<TopicPage />} />
            <Route path="/kanban" element={<KanbanBoard onTopicClick={handleTopicClick} />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/team" element={<TeamMembers />} />
          </Routes>
        </div>
      </div>
      {showNewTopic && <NewTopicModal onClose={() => setShowNewTopic(false)} onCreated={handleTopicCreated} />}
    </div>
  );
}

export default function App() {
  return (
    <TopicProvider>
      <Router>
        <AppContent />
      </Router>
    </TopicProvider>
  );
}
