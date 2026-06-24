// components/NotificationBell.js
"use client";

import { useState, useEffect, useRef } from 'react';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (data.notifications) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Refresh every 30 seconds as fallback
    const interval = setInterval(fetchNotifications, 30000);

    // Register a custom window listener for real-time SSE notifications
    const handleSseNotification = () => {
      fetchNotifications();
    };
    window.addEventListener('sse-notification', handleSseNotification);

    // Click outside handler to close dropdown
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      clearInterval(interval);
      window.removeEventListener('sse-notification', handleSseNotification);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const unreadCount = notifications.filter(n => !n.IsRead).length;

  const markAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, IsRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const markSingleRead = async (id) => {
    try {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      setNotifications(prev => prev.map(n => n.Id === id ? { ...n, IsRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button 
        onClick={() => setShowDropdown(!showDropdown)} 
        style={{
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          position: 'relative',
          fontSize: '1.2rem',
          transition: 'var(--transition)'
        }}
        className="bell-button"
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '-2px',
            right: '-2px',
            background: 'var(--danger)',
            color: 'white',
            borderRadius: '50%',
            fontSize: '0.65rem',
            padding: '2px 6px',
            fontWeight: 700,
            boxShadow: '0 0 6px var(--danger)'
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div style={{
          position: 'absolute',
          top: '48px',
          left: '-150px',
          width: '320px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--border-radius)',
          boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
          zIndex: 1000,
          maxHeight: '400px',
          overflowY: 'auto',
          padding: '16px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
            <span style={{ fontWeight: 600 }}>Уведомления</span>
            {unreadCount > 0 && (
              <button onClick={markAllRead} style={{ fontSize: '0.75rem', color: 'var(--primary-hover)', cursor: 'pointer' }}>
                Прочитать все
              </button>
            )}
          </div>
          
          {notifications.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px 0', fontSize: '0.875rem' }}>
              Нет уведомлений
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {notifications.map(n => (
                <div 
                  key={n.Id} 
                  onClick={() => !n.IsRead && markSingleRead(n.Id)}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    background: n.IsRead ? 'transparent' : 'rgba(79, 70, 229, 0.05)',
                    border: '1px solid',
                    borderColor: n.IsRead ? 'transparent' : 'rgba(79, 70, 229, 0.1)',
                    fontSize: '0.8rem',
                    cursor: n.IsRead ? 'default' : 'pointer',
                    transition: 'var(--transition)'
                  }}
                >
                  <p style={{ color: n.IsRead ? 'var(--text-secondary)' : 'var(--text-primary)', marginBottom: '4px' }}>
                    {n.Message}
                  </p>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {new Date(n.CreatedAt).toLocaleDateString('ru-RU')} {new Date(n.CreatedAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
