// components/NotificationListener.js
"use client";

import { useState, useEffect } from 'react';

export default function NotificationListener() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    let eventSource;

    function connectSSE() {
      // Connect to the stream
      eventSource = new EventSource('/api/notifications/subscribe');

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.connected) {
            console.log('Notification SSE Connected');
            return;
          }

          // Trigger a custom event for the NotificationBell to update
          window.dispatchEvent(new CustomEvent('sse-notification'));

          // Add a new toast notification
          const id = Date.now();
          setToasts(prev => [...prev, { id, message: data.Message }]);

          // Auto-remove toast after 5 seconds
          setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
          }, 5000);

        } catch (err) {
          console.error('Failed to parse notification SSE data:', err);
        }
      };

      eventSource.onerror = (err) => {
        console.error('SSE Error:', err);
        eventSource.close();
        // Retry connection after 5 seconds
        setTimeout(connectSSE, 5000);
      };
    }

    // Verify auth and connect if logged in
    async function checkAuthAndConnect() {
      try {
        const res = await fetch('/api/auth');
        const data = await res.json();
        if (data.user) {
          connectSSE();
        }
      } catch (err) {
        console.error('Auth verification for SSE failed:', err);
      }
    }

    checkAuthAndConnect();

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className="toast">
          <span style={{ fontSize: '1.2rem' }}>🔔</span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '2px' }}>Новое уведомление</span>
            <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>{t.message}</span>
          </div>
          <button 
            onClick={() => setToasts(prev => prev.filter(item => item.id !== t.id))}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-muted)' }}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
