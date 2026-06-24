// app/teacher/syllabus/page.js
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function TeacherSyllabus() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [syllabusList, setSyllabusList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [type, setType] = useState('LAB');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [isTeamWork, setIsTeamWork] = useState(false);
  const [file, setFile] = useState(null);
  
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Fetch subjects
  useEffect(() => {
    async function loadSubjects() {
      try {
        const res = await fetch('/api/teacher/gradebook/metadata');
        const data = await res.json();
        if (data.subjects) {
          setSubjects(data.subjects);
          if (data.subjects.length > 0) {
            setSelectedSubject(data.subjects[0].Id.toString());
          }
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadSubjects();
  }, []);

  // Fetch syllabus for selected subject
  const fetchSyllabus = async () => {
    if (!selectedSubject) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/teacher/syllabus?subjectId=${selectedSubject}`);
      const data = await res.json();
      if (data.syllabus) {
        setSyllabusList(data.syllabus);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSyllabus();
  }, [selectedSubject]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAddSyllabusItem = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    if (!title) {
      setError('Введите название темы.');
      return;
    }

    setSubmitting(true);

    try {
      let fileUrl = '';
      
      // If a file is selected (e.g. TZ document), upload it
      if (file) {
        setUploading(true);
        const formData = new FormData();
        formData.append('file', file); // API uploads solutions to public/uploads/labs, which is fine for TZ too
        
        const uploadRes = await fetch('/api/submissions/upload', {
          method: 'POST',
          body: formData
        });
        const uploadData = await uploadRes.json();
        
        if (!uploadRes.ok) {
          throw new Error(uploadData.error || 'Ошибка загрузки файла ТЗ');
        }
        
        fileUrl = uploadData.fileUrl;
        setUploading(false);
      }

      const res = await fetch('/api/teacher/syllabus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: selectedSubject,
          type,
          title,
          description,
          deadline,
          fileUrl,
          isTeamWork
        })
      });

      if (!res.ok) {
        const resData = await res.json();
        throw new Error(resData.error || 'Ошибка сохранения темы');
      }

      setMessage('Тема успешно добавлена в программу предмета!');
      setTitle('');
      setDescription('');
      setDeadline('');
      setIsTeamWork(false);
      setFile(null);
      
      // Refresh list
      fetchSyllabus();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!confirm('Вы действительно хотите удалить этот элемент из программы?')) return;
    
    try {
      const res = await fetch(`/api/teacher/syllabus?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchSyllabus();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="app-header">
        <div>
          <h1>Программа обучения (Колледж Бизнеса и Права)</h1>
          <p className="text-secondary">Управление темами лекций, заданиями лабораторных и сроками сдачи</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '30px', alignItems: 'start' }}>
        
        {/* Left Column: Syllabus List */}
        <div>
          {/* Subject Selector */}
          <div className="glass-card" style={{ marginBottom: '24px', padding: '16px 24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '300px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Выберите Дисциплину</label>
              <select 
                value={selectedSubject} 
                onChange={(e) => setSelectedSubject(e.target.value)}
                style={{ padding: '8px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
              >
                {subjects.map(s => <option key={s.Id} value={s.Id}>{s.Name}</option>)}
              </select>
            </div>
          </div>

          {/* Syllabus Items */}
          {loading ? (
            <p className="text-secondary">Загрузка программы предмета...</p>
          ) : syllabusList.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
              <p className="text-secondary">В программе предмета пока нет тем.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {syllabusList.map(item => (
                <div key={item.Id} className="glass-card" style={{ position: 'relative' }}>
                  <button 
                    onClick={() => handleDeleteItem(item.Id)}
                    style={{ position: 'absolute', top: '20px', right: '20px', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.85rem' }}
                  >
                    🗑 Удалить
                  </button>

                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      background: item.Type === 'LAB' ? 'var(--primary-glow)' : 'rgba(255,255,255,0.05)',
                      color: item.Type === 'LAB' ? 'var(--primary-hover)' : 'var(--text-secondary)',
                      padding: '2px 8px', 
                      borderRadius: '12px',
                      fontWeight: 600,
                      textTransform: 'uppercase'
                    }}>
                      {item.Type === 'LAB' ? 'Лабораторная' : item.Type === 'TEST' ? 'Тест' : item.Type === 'PRACTICE' ? 'Практика' : 'Теория'}
                    </span>
                    {item.IsTeamWork === true && (
                      <span style={{ fontSize: '0.7rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                        Командная работа
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{item.Title}</h3>
                  {item.Description && <p className="text-secondary" style={{ fontSize: '0.9rem', marginBottom: '12px' }}>{item.Description}</p>}

                  <div style={{ display: 'flex', gap: '20px', fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                    {item.Deadline && <span>📅 Срок: {new Date(item.Deadline).toLocaleDateString('ru-RU')}</span>}
                    {item.FileUrl && (
                      <a href={item.FileUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-hover)', fontWeight: 500 }}>
                        📁 Прикрепленное ТЗ
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Add Syllabus Form */}
        <div className="glass-card">
          <h2>Добавить тему/работу</h2>
          
          {message && (
            <div style={{ padding: '12px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', color: 'var(--success)', fontSize: '0.875rem', marginBottom: '16px' }}>
              {message}
            </div>
          )}
          {error && (
            <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleAddSyllabusItem} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Название темы / работы</label>
              <input 
                type="text" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="Например: Лабораторная работа 4..." 
                required 
                style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Тип занятия</label>
              <select 
                value={type} 
                onChange={(e) => setType(e.target.value)}
                style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
              >
                <option value="LAB">Лабораторная работа</option>
                <option value="THEORY">Теория / Лекция</option>
                <option value="PRACTICE">Практическое занятие</option>
                <option value="TEST">Контрольная / Тест</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Описание / Техническое задание</label>
              <textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Детали задания, ссылки на литературу..." 
                rows={4}
                style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Крайний срок сдачи (Дедлайн)</label>
              <input 
                type="date" 
                value={deadline} 
                onChange={(e) => setDeadline(e.target.value)} 
                style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Файл ТЗ / Материалы (необязательно)</label>
              <input 
                type="file" 
                onChange={handleFileChange} 
                style={{ fontSize: '0.85rem' }} 
              />
            </div>

            {type === 'LAB' && (
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer', margin: '8px 0' }}>
                <input 
                  type="checkbox" 
                  checked={isTeamWork} 
                  onChange={(e) => setIsTeamWork(e.target.checked)} 
                  style={{ accentColor: 'var(--primary)' }}
                />
                Командная лабораторная работа
              </label>
            )}

            <button 
              type="submit" 
              disabled={submitting} 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '12px', marginTop: '10px' }}
            >
              {uploading ? 'Загрузка файла ТЗ...' : submitting ? 'Добавление...' : 'Добавить в программу'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
