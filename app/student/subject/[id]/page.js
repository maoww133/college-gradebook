// app/student/subject/[id]/page.js
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function StudentSubjectDetails({ params }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('syllabus'); // 'syllabus' or 'attendance'
  const subjectId = params.id;

  useEffect(() => {
    async function loadSubject() {
      try {
        const res = await fetch(`/api/student/subject/${subjectId}`);
        const d = await res.json();
        setData(d);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadSubject();
  }, [subjectId]);

  if (loading) {
    return <p className="text-secondary">Загрузка данных по предмету...</p>;
  }

  if (!data || data.error) {
    return <p className="text-secondary">Ошибка: {data?.error || 'Данные не найдены'}</p>;
  }

  const { subject, lessons, grades, syllabus } = data;

  const formatTime = (timeObj) => {
    if (typeof timeObj === 'string') {
      if (timeObj.includes('T')) {
        return timeObj.split('T')[1].substring(0, 5);
      }
      return timeObj.substring(0, 5);
    }
    return '00:00';
  };

  // Calculations
  const numericGrades = grades.filter(g => g.Grade).map(g => g.Grade);
  const syllabusGrades = syllabus.filter(s => s.SubGrade !== null).map(s => s.SubGrade);
  const allNumeric = [...numericGrades, ...syllabusGrades];
  
  const avg = allNumeric.length > 0 
    ? (allNumeric.reduce((sum, g) => sum + g, 0) / allNumeric.length).toFixed(2)
    : '—';

  const totalLessons = lessons.length;
  const absents = grades.filter(g => g.AbsenceType === 'ABSENT').length;
  const attendanceRate = totalLessons > 0
    ? `${(((totalLessons - absents) / totalLessons) * 100).toFixed(0)}%`
    : '100%';

  const labs = syllabus.filter(s => s.Type === 'LAB');
  const completedLabsCount = labs.filter(l => l.SubGrade !== null && l.SubGrade >= 3).length;

  return (
    <div>
      <div className="app-header">
        <div>
          <span style={{ fontSize: '0.85rem', color: 'var(--primary-hover)' }}>🎒 Учебные предметы</span>
          <h1>{subject.Name}</h1>
        </div>
        <Link href="/student/gradebook" className="btn btn-secondary">
          ⬅ Назад к оценкам
        </Link>
      </div>

      {/* Subject Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontSize: '2.25rem', fontWeight: 700, color: 'var(--primary-hover)' }}>{avg}</span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Средний балл по предмету</span>
        </div>
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontSize: '2.25rem', fontWeight: 700, color: 'var(--success)' }}>{attendanceRate}</span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Посещаемость лекций</span>
        </div>
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontSize: '2.25rem', fontWeight: 700, color: 'var(--warning)' }}>{completedLabsCount} / {labs.length}</span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Сдано лабораторных</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', marginBottom: '24px', paddingBottom: '8px' }}>
        <button 
          onClick={() => setActiveTab('syllabus')} 
          style={{
            padding: '8px 16px',
            fontSize: '1rem',
            fontWeight: 500,
            cursor: 'pointer',
            borderBottom: activeTab === 'syllabus' ? '2px solid var(--primary)' : 'none',
            color: activeTab === 'syllabus' ? 'var(--text-primary)' : 'var(--text-muted)',
            transition: 'var(--transition)'
          }}
        >
          🧪 Программа & Лабораторные
        </button>
        <button 
          onClick={() => setActiveTab('attendance')} 
          style={{
            padding: '8px 16px',
            fontSize: '1rem',
            fontWeight: 500,
            cursor: 'pointer',
            borderBottom: activeTab === 'attendance' ? '2px solid var(--primary)' : 'none',
            color: activeTab === 'attendance' ? 'var(--text-primary)' : 'var(--text-muted)',
            transition: 'var(--transition)'
          }}
        >
          📅 Посещаемость & Оценки за уроки
        </button>
      </div>

      {activeTab === 'syllabus' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {syllabus.length === 0 ? (
            <p className="text-secondary">Программа обучения для данного предмета пока не составлена.</p>
          ) : (
            syllabus.map(item => (
              <div key={item.Id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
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
                      <span style={{ marginLeft: '8px', fontSize: '0.7rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                        Командная
                      </span>
                    )}
                    <h3 style={{ marginTop: '8px', fontSize: '1.15rem' }}>{item.Title}</h3>
                  </div>

                  <div>
                    {item.Type === 'LAB' ? (
                      item.SubGrade !== null ? (
                        <span className={`grade-badge grade-${item.SubGrade}`} style={{ width: '40px', height: '40px' }}>{item.SubGrade}</span>
                      ) : item.SubmittedAt ? (
                        <span style={{ fontSize: '0.85rem', color: 'var(--warning)', background: 'rgba(245, 158, 11, 0.1)', padding: '6px 12px', borderRadius: '8px' }}>На проверке</span>
                      ) : (
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', background: 'rgba(255, 255, 255, 0.03)', padding: '6px 12px', borderRadius: '8px' }}>Не сдана</span>
                      )
                    ) : null}
                  </div>
                </div>

                {item.Description && (
                  <p className="text-secondary" style={{ fontSize: '0.9rem', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                    {item.Description}
                  </p>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', borderTop: '1px solid var(--border-color)', paddingTop: '12px', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', gap: '20px', color: 'var(--text-muted)' }}>
                    {item.Deadline && <span>📅 Дедлайн: {new Date(item.Deadline).toLocaleDateString('ru-RU')}</span>}
                    {item.SubFileName && <span>📁 Файл решения: {item.SubFileName}</span>}
                  </div>
                  {item.Type === 'LAB' && (
                    <Link href={`/student/lab/${item.Id}`} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                      {item.SubmittedAt ? 'Просмотр сдачи' : 'Сдать работу'} ➔
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Список занятий и посещаемости</h3>
          {lessons.length === 0 ? (
            <p className="text-secondary">Занятия по данному предмету не проводились.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {lessons.map(lesson => {
                const grade = grades.find(g => g.LessonId === lesson.Id);
                return (
                  <div 
                    key={lesson.Id} 
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      padding: '12px 16px', 
                      borderBottom: '1px solid var(--border-color)' 
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 600 }}>
                        {new Date(lesson.Date).toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' })}
                      </span>
                      <span className="text-secondary" style={{ marginLeft: '16px', fontSize: '0.85rem' }}>
                        ⏰ {formatTime(lesson.StartTime)} - {formatTime(lesson.EndTime)}
                      </span>
                    </div>

                    <div>
                      {grade ? (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {grade.Grade !== null && grade.Grade !== undefined && grade.Grade !== '' && (
                            <span className={`grade-badge grade-${grade.Grade}`} style={{ width: '32px', height: '32px' }}>{grade.Grade}</span>
                          )}
                          {grade.AbsenceType === 'ABSENT' && (
                            <span className="absence-badge absent">Н</span>
                          )}
                          {grade.AbsenceType === 'LATE' && (
                            <span 
                              className="absence-badge late" 
                              title={grade.LatenessMinutes ? `Опоздал на ${grade.LatenessMinutes} мин` : 'Опоздал'}
                            >
                              {grade.LatenessMinutes ? `О (${grade.LatenessMinutes}м)` : 'О'}
                            </span>
                          )}
                          {(grade.Grade === null || grade.Grade === undefined || grade.Grade === '') && !grade.AbsenceType && (
                            <span style={{ color: 'var(--text-muted)' }}>—</span>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
