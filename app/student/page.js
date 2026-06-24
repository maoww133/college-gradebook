// app/student/page.js
"use client";

import { useState, useEffect } from 'react';

export default function StudentDashboard() {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterToday, setFilterToday] = useState(true);

  useEffect(() => {
    async function loadTimetable() {
      try {
        const res = await fetch('/api/timetable');
        const data = await res.json();
        if (data.lessons) {
          setLessons(data.lessons);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadTimetable();
  }, []);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  const formatTime = (timeObj) => {
    // SQL Server TIME comes back as a JSON object or string with HH:MM:SS
    if (typeof timeObj === 'string') {
      return timeObj.substring(0, 5);
    }
    if (timeObj && timeObj.toISOString) {
      return timeObj.toISOString().substring(11, 16);
    }
    // Fallback: check if it has hours/minutes
    return '00:00';
  };

  const isToday = (dateStr) => {
    const today = new Date();
    const target = new Date(dateStr);
    return today.getFullYear() === target.getFullYear() &&
           today.getMonth() === target.getMonth() &&
           today.getDate() === target.getDate();
  };

  const filteredLessons = filterToday 
    ? lessons.filter(l => isToday(l.Date))
    : lessons;

  return (
    <div>
      <div className="app-header">
        <div>
          <h1>Моё Расписание</h1>
          <p className="text-secondary">Следите за расписанием ваших учебных занятий</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button 
          onClick={() => setFilterToday(true)} 
          className={`btn ${filterToday ? 'btn-primary' : 'btn-secondary'}`}
        >
          Сегодня
        </button>
        <button 
          onClick={() => setFilterToday(false)} 
          className={`btn ${!filterToday ? 'btn-primary' : 'btn-secondary'}`}
        >
          Все занятия
        </button>
      </div>

      {loading ? (
        <p className="text-secondary">Загрузка расписания...</p>
      ) : filteredLessons.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
          <p className="text-secondary" style={{ fontSize: '1.1rem' }}>
            {filterToday ? 'Сегодня нет занятий 🎉' : 'Расписание занятий пусто.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {filteredLessons.map(lesson => {
            const todayClass = isToday(lesson.Date);
            return (
              <div 
                key={lesson.Id} 
                className="glass-card" 
                style={{ 
                  borderLeft: todayClass ? '4px solid var(--primary)' : '1px solid var(--border-color)',
                  position: 'relative'
                }}
              >
                {todayClass && (
                  <span style={{ 
                    position: 'absolute', 
                    top: '16px', 
                    right: '16px', 
                    background: 'var(--primary-glow)', 
                    color: 'var(--primary-hover)',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: 600
                  }}>
                    Сегодня
                  </span>
                )}
                <span className="text-secondary" style={{ fontSize: '0.8rem', textTransform: 'capitalize' }}>
                  {formatDate(lesson.Date)}
                </span>
                <h3 style={{ margin: '8px 0', fontSize: '1.2rem', fontWeight: 600 }}>
                  {lesson.SubjectName}
                </h3>
                <div style={{ display: 'flex', gap: '16px', marginTop: '12px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <span>⏰ {formatTime(lesson.StartTime)} - {formatTime(lesson.EndTime)}</span>
                  <span>👥 {lesson.GroupName}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
