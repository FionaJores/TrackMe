import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ListTodo, Columns3, FileBarChart, Bell, Users, ChevronLeft, ChevronRight } from 'lucide-react';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/topics', icon: ListTodo, label: 'All Topics' },
  { path: '/kanban', icon: Columns3, label: 'Kanban Board' },
  { path: '/reports', icon: FileBarChart, label: 'Reports' },
  { path: '/notifications', icon: Bell, label: 'Notifications' },
  { path: '/team', icon: Users, label: 'Team Members' },
];

export default function Sidebar({ open, onToggle }) {
  return (
    <aside className={`sidebar ${open ? '' : 'collapsed'}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">ET</div>
        {open && <span>TopicTracker</span>}
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <item.icon />
            {open && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>
      <button className="nav-item" onClick={onToggle} style={{ marginTop: 'auto' }}>
        {open ? <ChevronLeft /> : <ChevronRight />}
        {open && <span>Collapse</span>}
      </button>
    </aside>
  );
}
