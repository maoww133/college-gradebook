// components/TeacherSidebar.js
"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import NotificationBell from './NotificationBell';

export default function TeacherSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch('/api/auth');
        const data = await res.json();
        if (data.user) {
          setUserName(data.user.fullName);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadUser();

    // Setup initial theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
      router.push('/');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  return (
    <aside className="sidebar">
      <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 700, color: 'var(--text-primary)' }}>
            Gradebook
          </h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Панель преподавателя
          </span>
        </div>
        <NotificationBell />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Link href="/teacher" className={`btn ${pathname === '/teacher' ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'flex-start', padding: '12px 16px' }}>
          Расписание
        </Link>
        <Link href="/teacher/gradebook" className={`btn ${pathname.startsWith('/teacher/gradebook') ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'flex-start', padding: '12px 16px' }}>
          Журнал оценок
        </Link>
        <Link href="/teacher/syllabus" className={`btn ${pathname.startsWith('/teacher/syllabus') ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'flex-start', padding: '12px 16px' }}>
          Программа предмета
        </Link>
        <Link href="/teacher/submissions" className={`btn ${pathname.startsWith('/teacher/submissions') ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'flex-start', padding: '12px 16px' }}>
          Проверка работ
        </Link>
        <Link href="/teacher/analytics" className={`btn ${pathname.startsWith('/teacher/analytics') ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'flex-start', padding: '12px 16px' }}>
          Аналитика
        </Link>
      </div>

      <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Theme Switcher Button */}
        <button 
          onClick={toggleTheme} 
          className="btn btn-secondary" 
          style={{ width: '100%', justifyContent: 'center', fontSize: '0.85rem' }}
        >
          {theme === 'dark' ? '☀️ Светлая тема' : '🌙 Темная тема'}
        </button>

        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Преподаватель</p>
          <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {userName || 'Загрузка...'}
          </p>
        </div>
        
        <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
          Выйти
        </button>
      </div>
    </aside>
  );
}
