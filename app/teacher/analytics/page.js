// app/teacher/analytics/page.js
"use client";

import { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, 
  BarChart, Bar, Cell, PieChart, Pie 
} from 'recharts';

export default function TeacherAnalytics() {
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('');

  // Fetch groups on mount
  useEffect(() => {
    async function loadGroups() {
      try {
        const res = await fetch('/api/teacher/analytics');
        const d = await res.json();
        if (d.groups) {
          setGroups(d.groups);
          if (d.groups.length > 0) {
            setSelectedGroup(d.groups[0].Id.toString());
          }
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadGroups();
  }, []);

  // Fetch analytics for selected group
  useEffect(() => {
    if (!selectedGroup) return;
    setLoading(true);
    async function loadAnalytics() {
      try {
        const res = await fetch(`/api/teacher/analytics?groupId=${selectedGroup}`);
        const d = await res.json();
        setData(d);
        setSelectedStudent(''); // Reset selected student
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, [selectedGroup]);

  if (loading || !data) {
    return <p className="text-secondary">Загрузка аналитики...</p>;
  }

  const { students, distribution, attendance, trends, studentGrades } = data;

  // 1. Calculate Summary cards
  const validStudentAverages = students.filter(s => s.AvgGrade !== null).map(s => s.AvgGrade);
  const groupAvg = validStudentAverages.length > 0
    ? (validStudentAverages.reduce((sum, val) => sum + val, 0) / validStudentAverages.length).toFixed(2)
    : '—';

  const totalStudents = students.length;
  const topStudent = students.length > 0 && students[0].AvgGrade !== null ? students[0] : null;

  const totalAttendanceCount = attendance.Present + attendance.Absent + attendance.Late;
  const attendanceRate = totalAttendanceCount > 0
    ? `${(((attendance.Present + attendance.Late) / totalAttendanceCount) * 100).toFixed(0)}%`
    : '100%';

  // 2. Prepare Grade Distribution Chart Data
  const distributionData = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(g => {
    const item = distribution.find(d => d.Grade === g);
    return {
      name: `${g}`,
      Количество: item ? item.Count : 0
    };
  }).reverse();

  const getGradeColor = (gradeNum) => {
    if (gradeNum >= 9) return '#10b981'; // excellent
    if (gradeNum >= 7) return '#84cc16'; // good
    if (gradeNum >= 5) return '#f59e0b'; // sat
    if (gradeNum >= 3) return '#f97316'; // low
    return '#ef4444'; // fail
  };

  // 3. Prepare Attendance Pie Data
  const pieData = [
    { name: 'Присутствие', value: attendance.Present, color: '#10b981' },
    { name: 'Опоздание', value: attendance.Late, color: '#eab308' },
    { name: 'Пропуск', value: attendance.Absent, color: '#f43f5e' }
  ].filter(d => d.value > 0);

  // 4. Prepare Trend Data (Overlaying selected student grade if selected)
  const trendChartData = trends.map(t => {
    const dateStr = new Date(t.Date).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
    const row = {
      date: dateStr,
      'Средний балл группы': Number(t.AvgGrade.toFixed(2))
    };

    if (selectedStudent) {
      const studGrade = studentGrades.find(sg => sg.StudentId == selectedStudent && sg.Date === t.Date);
      if (studGrade) {
        row['Оценка студента'] = studGrade.Grade;
      }
    }
    return row;
  });

  return (
    <div>
      <div className="app-header">
        <div>
          <h1>Аналитика успеваемости</h1>
          <p className="text-secondary">Статистические графики и отчеты по группам и студентам</p>
        </div>
        <div>
          <select 
            value={selectedGroup} 
            onChange={(e) => setSelectedGroup(e.target.value)}
            style={{ padding: '10px 20px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', fontWeight: 500 }}
          >
            {groups.map(g => <option key={g.Id} value={g.Id}>Группа: {g.Name}</option>)}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px' }}>
          <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary-hover)' }}>{groupAvg}</span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Средний балл группы</span>
        </div>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px' }}>
          <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{totalStudents}</span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Студентов в группе</span>
        </div>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px' }}>
          <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--success)' }}>{attendanceRate}</span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Посещаемость лекций</span>
        </div>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px' }}>
          <span style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--warning)', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
            {topStudent ? `${topStudent.FullName} (${topStudent.AvgGrade.toFixed(1)})` : '—'}
          </span>
          <span className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>Лучший студент</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
        
        {/* Chart 1: Grade Trends */}
        <div className="glass-card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>📈 Динамика успеваемости</h3>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              style={{ padding: '6px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem' }}
            >
              <option value="">Сравнить со студентом</option>
              {students.map(s => <option key={s.Id} value={s.Id}>{s.FullName}</option>)}
            </select>
          </div>
          
          <div style={{ flex: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendChartData}>
                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} />
                <YAxis domain={[0, 10]} stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Legend />
                <Line type="monotone" dataKey="Средний балл группы" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4 }} />
                {selectedStudent && (
                  <Line type="monotone" dataKey="Оценка студента" stroke="var(--warning)" strokeWidth={2} dot={{ r: 5 }} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Grade Distribution */}
        <div className="glass-card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '16px' }}>📊 Распределение оценок</h3>
          <div style={{ flex: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distributionData}>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Bar dataKey="Количество" radius={[6, 6, 0, 0]}>
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getGradeColor(Number(entry.name))} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '30px' }}>
        
        {/* Chart 3: Attendance Pie */}
        <div className="glass-card" style={{ height: '360px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '16px' }}>🕒 Посещаемость группы</h3>
          {pieData.length === 0 ? (
            <p className="text-secondary" style={{ textAlign: 'center', margin: 'auto' }}>Нет данных о посещаемости</p>
          ) : (
            <div style={{ flex: 1, position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                  <Legend verticalAlign="bottom" height={36} />
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Student Leaderboard */}
        <div className="glass-card" style={{ height: '360px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '16px' }}>🏆 Рейтинг студентов по среднему баллу</h3>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <table className="grade-table" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Студент</th>
                  <th>Средний балл</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, idx) => (
                  <tr key={student.Id}>
                    <td style={{ textAlign: 'left', fontWeight: 500 }}>
                      {idx + 1}. {student.FullName}
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--primary-hover)' }}>
                      {student.AvgGrade !== null ? student.AvgGrade.toFixed(2) : '—'}
                    </td>
                    <td>
                      {student.AvgGrade >= 4.5 ? (
                        <span style={{ color: 'var(--success)', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem' }}>Отличник</span>
                      ) : student.AvgGrade >= 3.5 ? (
                        <span style={{ color: 'var(--primary-hover)', background: 'rgba(79, 70, 229, 0.1)', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem' }}>Хорошист</span>
                      ) : student.AvgGrade ? (
                        <span style={{ color: 'var(--warning)', background: 'rgba(245, 158, 11, 0.1)', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem' }}>В зоне риска</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Нет оценок</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
