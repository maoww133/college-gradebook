// app/teacher/submissions/page.js
"use client";

import { useState, useEffect } from 'react';

export default function TeacherSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSub, setSelectedSub] = useState(null); // Selected submission for grading modal
  const [gradeVal, setGradeVal] = useState('');
  const [commentVal, setCommentVal] = useState('');
  const [filterPending, setFilterPending] = useState(true);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/teacher/submissions');
      const data = await res.json();
      if (data.submissions) {
        setSubmissions(data.submissions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const handleGradeClick = (sub) => {
    setSelectedSub(sub);
    setGradeVal(sub.Grade || '');
    setCommentVal(sub.Comment || '');
  };

  const handleGradingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSub) return;

    try {
      const res = await fetch('/api/teacher/submissions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: selectedSub.Id,
          grade: gradeVal,
          comment: commentVal
        })
      });

      if (res.ok) {
        setSelectedSub(null);
        fetchSubmissions();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredSubs = filterPending
    ? submissions.filter(s => s.Grade === null)
    : submissions;

  return (
    <div>
      <div className="app-header">
        <div>
          <h1>Проверка лабораторных работ</h1>
          <p className="text-secondary">Оценивайте присланные решения студентов и оставляйте отзывы</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button 
          onClick={() => setFilterPending(true)} 
          className={`btn ${filterPending ? 'btn-primary' : 'btn-secondary'}`}
        >
          Ожидают проверки ({submissions.filter(s => s.Grade === null).length})
        </button>
        <button 
          onClick={() => setFilterPending(false)} 
          className={`btn ${!filterPending ? 'btn-primary' : 'btn-secondary'}`}
        >
          Все работы ({submissions.length})
        </button>
      </div>

      {loading ? (
        <p className="text-secondary">Загрузка присланных работ...</p>
      ) : filteredSubs.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
          <p className="text-secondary" style={{ fontSize: '1.1rem' }}>
            {filterPending ? 'Отлично! Все работы проверены 🎉' : 'Нет присланных лабораторных работ.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredSubs.map(sub => (
            <div key={sub.Id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px' }}>
              <div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.75rem', background: 'var(--primary-glow)', color: 'var(--primary-hover)', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                    {sub.GroupName}
                  </span>
                  <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', padding: '2px 8px', borderRadius: '12px' }}>
                    {sub.SubjectName}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.1rem', margin: '4px 0' }}>{sub.LabTitle}</h3>
                
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginTop: '4px' }}>
                  Сдал(а): <strong>{sub.StudentName}</strong> 
                  {sub.Teammates && (
                    <span style={{ color: 'var(--success)', fontSize: '0.8rem', marginLeft: '6px' }}>
                      (командная работа)
                    </span>
                  )}
                </p>

                <div style={{ display: 'flex', gap: '20px', marginTop: '12px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>📅 Сдано: {new Date(sub.SubmittedAt).toLocaleDateString('ru-RU')} {new Date(sub.SubmittedAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span>
                  <a 
                    href={sub.FileUrl} 
                    download 
                    target="_blank" 
                    rel="noreferrer"
                    style={{ color: 'var(--primary-hover)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 500 }}
                  >
                    📂 Скачать файл ({sub.FileName})
                  </a>
                </div>

                {sub.Comment && (
                  <div style={{ marginTop: '12px', padding: '8px 12px', background: 'rgba(255,255,255,0.01)', borderRadius: '6px', fontSize: '0.85rem', borderLeft: '2px solid var(--border-color)', fontStyle: 'italic' }}>
                    Комментарий: &quot;{sub.Comment}&quot;
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                {sub.Grade !== null ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span className={`grade-badge grade-${sub.Grade}`} style={{ width: '40px', height: '40px', fontSize: '1.1rem' }}>
                      {sub.Grade}
                    </span>
                    <button 
                      onClick={() => handleGradeClick(sub)}
                      style={{ fontSize: '0.75rem', color: 'var(--primary-hover)', cursor: 'pointer', marginTop: '6px' }}
                    >
                      Изменить
                    </button>
                  </div>
                ) : (
                  <button onClick={() => handleGradeClick(sub)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                    Оценить
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Grading submission */}
      {selectedSub && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="glass-card" style={{ width: '450px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--primary-hover)' }}>Проверка работы</span>
              <h2 style={{ fontSize: '1.2rem', margin: '4px 0' }}>{selectedSub.LabTitle}</h2>
              <p className="text-secondary" style={{ fontSize: '0.85rem' }}>Студент: {selectedSub.StudentName}</p>
            </div>

            <form onSubmit={handleGradingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Оценка за работу (0-10)</label>
                <select 
                  value={gradeVal} 
                  onChange={(e) => setGradeVal(e.target.value)}
                  required
                  style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
                >
                  <option value="">Выберите оценку</option>
                  <option value="10">10 (Отлично)</option>
                  <option value="9">9 (Отлично)</option>
                  <option value="8">8 (Хорошо)</option>
                  <option value="7">7 (Хорошо)</option>
                  <option value="6">6 (Удовлетворительно)</option>
                  <option value="5">5 (Удовлетворительно)</option>
                  <option value="4">4 (Удовлетворительно)</option>
                  <option value="3">3 (Удовлетворительно)</option>
                  <option value="2">2 (Непроходной балл)</option>
                  <option value="1">1 (Непроходной балл)</option>
                  <option value="0">0 (Непроходной балл)</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Комментарий / Рецензия</label>
                <textarea 
                  value={commentVal} 
                  onChange={(e) => setCommentVal(e.target.value)}
                  placeholder="Напишите замечания, недочеты или похвалу..."
                  rows={4}
                  style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Сохранить оценку</button>
                <button type="button" onClick={() => setSelectedSub(null)} className="btn btn-secondary" style={{ flex: 1 }}>Отмена</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
