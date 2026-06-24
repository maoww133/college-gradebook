// app/student/gradebook/page.js
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function StudentGradebook() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadGradebook() {
      try {
        const res = await fetch('/api/student/gradebook');
        const d = await res.json();
        setData(d);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadGradebook();
  }, []);

  if (loading) {
    return <p className="text-secondary">Загрузка журнала...</p>;
  }

  if (!data) {
    return <p className="text-secondary">Ошибка загрузки данных.</p>;
  }

  const { subjects, lessons, grades, syllabus } = data;

  // Extract all unique dates for table columns
  const allDates = Array.from(new Set(lessons.map(l => l.Date))).sort();

  // Helper to find grade/absence for a subject and date
  const getCellContent = (subjectId, dateStr) => {
    // Find the lesson on this date for this subject
    const lesson = lessons.find(l => l.SubjectId === subjectId && l.Date === dateStr);
    if (!lesson) return null; // No lesson for this subject on this date

    const grade = grades.find(g => g.LessonId === lesson.Id);
    if (!grade) return <span style={{ color: 'var(--text-muted)' }}>—</span>;

    let contents = [];
    if (grade.Grade !== null && grade.Grade !== undefined && grade.Grade !== '') {
      contents.push(<span key="g" className={`grade-badge grade-${grade.Grade}`}>{grade.Grade}</span>);
    }

    if (grade.AbsenceType === 'ABSENT') {
      contents.push(<span key="a" className="absence-badge absent">Н</span>);
    } else if (grade.AbsenceType === 'LATE') {
      contents.push(
        <span 
          key="l"
          className="absence-badge late" 
          title={grade.LatenessMinutes ? `Опоздал на ${grade.LatenessMinutes} мин` : 'Опоздал'}
        >
          {grade.LatenessMinutes ? `О (${grade.LatenessMinutes}м)` : 'О'}
        </span>
      );
    }

    if (contents.length > 0) {
      return <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>{contents}</div>;
    }

    return <span style={{ color: 'var(--text-muted)' }}>—</span>;
  };

  // Helper to calculate statistics
  const getStats = (subjectId = null) => {
    let filteredGrades = grades;
    if (subjectId) {
      const subjectLessonIds = lessons.filter(l => l.SubjectId === subjectId).map(l => l.Id);
      filteredGrades = grades.filter(g => subjectLessonIds.includes(g.LessonId));
    }

    const numericGrades = filteredGrades.filter(g => g.Grade).map(g => g.Grade);
    const avg = numericGrades.length > 0 
      ? (numericGrades.reduce((sum, g) => sum + g, 0) / numericGrades.length).toFixed(2)
      : '—';

    const absents = filteredGrades.filter(g => g.AbsenceType === 'ABSENT').length;
    const lates = filteredGrades.filter(g => g.AbsenceType === 'LATE').length;

    // Labs rate
    let subjectLabs = syllabus.filter(s => s.Type === 'LAB');
    if (subjectId) {
      subjectLabs = subjectLabs.filter(s => s.SubjectId === subjectId);
    }
    const completedLabs = subjectLabs.filter(l => l.SubGrade !== null && l.SubGrade >= 3).length;
    const labsRate = subjectLabs.length > 0
      ? `${completedLabs} / ${subjectLabs.length}`
      : '—';

    return { avg, absents, lates, labsRate };
  };

  const totalStats = getStats();

  return (
    <div>
      <div className="app-header">
        <div>
          <h1>Моя Успеваемость</h1>
          <p className="text-secondary">Сводные оценки, посещаемость и лабораторные работы</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary-hover)' }}>{totalStats.avg}</span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Средний балл</span>
        </div>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--absent)' }}>{totalStats.absents}</span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Пропуски (Н)</span>
        </div>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--late)' }}>{totalStats.lates}</span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Опоздания (О)</span>
        </div>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <span style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--success)' }}>{totalStats.labsRate}</span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Сданные лабы</span>
        </div>
      </div>

      {/* Interactive Journal Grid */}
      <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>📖 Электронный Журнал оценок</h2>
      <div className="grade-table-container" style={{ marginBottom: '32px' }}>
        <table className="grade-table">
          <thead>
            <tr>
              <th style={{ textAlign: 'left', minWidth: '180px' }}>Предмет</th>
              {allDates.map(dateStr => (
                <th key={dateStr} style={{ minWidth: '65px' }}>
                  {new Date(dateStr).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })}
                </th>
              ))}
              <th style={{ minWidth: '70px', borderLeft: '1px solid var(--border-color)' }}>Ср. балл</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map(subject => {
              const subjectStats = getStats(subject.Id);
              return (
                <tr key={subject.Id}>
                  <td style={{ textAlign: 'left', fontWeight: 500, color: 'var(--text-primary)' }}>
                    <Link href={`/student/subject/${subject.Id}`} style={{ color: 'var(--primary-hover)', hover: { textDecoration: 'underline' } }}>
                      {subject.Name} ➔
                    </Link>
                  </td>
                  {allDates.map(dateStr => (
                    <td key={dateStr}>
                      {getCellContent(subject.Id, dateStr)}
                    </td>
                  ))}
                  <td style={{ fontWeight: 600, borderLeft: '1px solid var(--border-color)', color: 'var(--primary-hover)' }}>
                    {subjectStats.avg}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Syllabus Labs Progress List */}
      <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>🧪 Статус лабораторных работ</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {syllabus.filter(s => s.Type === 'LAB').map(lab => (
          <div key={lab.Id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--primary-hover)', textTransform: 'uppercase', fontWeight: 600 }}>
                {subjects.find(s => s.Id === lab.SubjectId)?.Name}
              </span>
              <h3 style={{ margin: '4px 0 0 0', fontSize: '1rem', fontWeight: 600 }}>
                {lab.Title}
              </h3>
              {lab.Deadline && (
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Дедлайн: {new Date(lab.Deadline).toLocaleDateString('ru-RU')}
                </p>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div>
                {lab.SubGrade !== null ? (
                  <span className={`grade-badge grade-${lab.SubGrade}`} style={{ width: '40px', height: '40px', fontSize: '1.1rem' }}>
                    {lab.SubGrade}
                  </span>
                ) : lab.SubmittedAt ? (
                  <span style={{ color: 'var(--warning)', fontSize: '0.85rem', background: 'rgba(245, 158, 11, 0.1)', padding: '6px 12px', borderRadius: '8px' }}>
                    На проверке
                  </span>
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', background: 'rgba(255, 255, 255, 0.03)', padding: '6px 12px', borderRadius: '8px' }}>
                    Не сдана
                  </span>
                )}
              </div>
              <Link href={`/student/lab/${lab.Id}`} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                Открыть ➔
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
