// app/teacher/gradebook/page.js
"use client";

import { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';

export default function TeacherGradebook() {
  // Dropdown states
  const [subjects, setSubjects] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  
  // Gradebook grid data
  const [students, setStudents] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Modals
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [showEditGrade, setShowEditGrade] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null); // { studentId, lessonId, currentGrade, currentAbsence }
  
  // Add lesson form
  const [newLessonDate, setNewLessonDate] = useState('');
  const [newLessonStart, setNewLessonStart] = useState('08:30');
  const [newLessonEnd, setNewLessonEnd] = useState('10:00');
  
  // Edit grade form
  const [editGradeVal, setEditGradeVal] = useState('');
  const [editAbsenceVal, setEditAbsenceVal] = useState('');
  const [editLatenessVal, setEditLatenessVal] = useState('');
  const [autoDetectTardy, setAutoDetectTardy] = useState(false);
  
  // Keyboard grid navigation state
  const [focusedCell, setFocusedCell] = useState(null); // { studentIndex, lessonIndex }
  const tableRef = useRef(null);

  // File import state
  const [importStatus, setImportStatus] = useState('');
  const fileInputRef = useRef(null);

  // Hover highlighting state
  const [hoveredCol, setHoveredCol] = useState(null); // lessonId
  const [hoveredRow, setHoveredRow] = useState(null); // studentId

  // Load dropdown lists
  useEffect(() => {
    async function loadMetadata() {
      try {
        const res = await fetch('/api/teacher/gradebook/metadata');
        const data = await res.json();
        if (data.subjects && data.groups) {
          setSubjects(data.subjects);
          setGroups(data.groups);
          if (data.subjects.length > 0) setSelectedSubject(data.subjects[0].Id.toString());
          if (data.groups.length > 0) setSelectedGroup(data.groups[0].Id.toString());
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadMetadata();
  }, []);

  // Fetch grid data
  const fetchGridData = async () => {
    if (!selectedSubject || !selectedGroup) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/teacher/gradebook?subjectId=${selectedSubject}&groupId=${selectedGroup}`);
      const data = await res.json();
      if (data.students && data.lessons && data.grades) {
        setStudents(data.students);
        setLessons(data.lessons);
        setGrades(data.grades);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGridData();
  }, [selectedSubject, selectedGroup]);

  // Handle cell click (Edit Grade modal)
  const handleCellClick = (student, lesson) => {
    const gradeRecord = grades.find(g => g.StudentId === student.Id && g.LessonId === lesson.Id);
    setSelectedCell({
      student,
      lesson,
      currentGrade: gradeRecord?.Grade || '',
      currentAbsence: gradeRecord?.AbsenceType || '',
      currentLateness: gradeRecord?.LatenessMinutes || ''
    });
    setEditGradeVal(gradeRecord?.Grade || '');
    setEditAbsenceVal(gradeRecord?.AbsenceType || '');
    setEditLatenessVal(gradeRecord?.LatenessMinutes || '');
    setAutoDetectTardy(false);
    setShowEditGrade(true);
  };

  // Keyboard navigation & direct input
  const handleKeyDown = async (e) => {
    if (!focusedCell || showEditGrade || showAddLesson) return;

    const { studentIndex, lessonIndex } = focusedCell;
    const maxStudents = students.length;
    const maxLessons = lessons.length;

    // 1. Navigation with arrow keys
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (studentIndex > 0) setFocusedCell({ studentIndex: studentIndex - 1, lessonIndex });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (studentIndex < maxStudents - 1) setFocusedCell({ studentIndex: studentIndex + 1, lessonIndex });
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (lessonIndex > 0) setFocusedCell({ studentIndex, lessonIndex: lessonIndex - 1 });
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (lessonIndex < maxLessons - 1) setFocusedCell({ studentIndex, lessonIndex: lessonIndex + 1 });
    }
    
    // 2. Direct grade input on focused cell
    const student = students[studentIndex];
    const lesson = lessons[lessonIndex];
    if (!student || !lesson || student.IsExpelled) return;

    let targetGrade = null;
    let targetAbsence = null;
    let shouldUpdate = false;

    const gradeRecord = grades.find(g => g.StudentId === student.Id && g.LessonId === lesson.Id);

    // Check key pressed
    if (e.key === '0') {
      targetGrade = gradeRecord?.Grade === 1 ? 10 : 0;
      targetAbsence = null;
      shouldUpdate = true;
    } else if (['1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(e.key)) {
      targetGrade = Number(e.key);
      targetAbsence = null;
      shouldUpdate = true;
    } else if (['h', 'н', 'H', 'Н', 'a', 'A'].includes(e.key)) {
      targetGrade = null;
      targetAbsence = 'ABSENT';
      shouldUpdate = true;
    } else if (['o', 'о', 'O', 'О', 'l', 'L'].includes(e.key)) {
      targetGrade = null;
      targetAbsence = 'LATE';
      shouldUpdate = true;
    } else if (['Backspace', 'Delete', 'c', 'с'].includes(e.key)) {
      targetGrade = null;
      targetAbsence = null;
      shouldUpdate = true;
    }

    if (shouldUpdate) {
      e.preventDefault();
      try {
        const res = await fetch('/api/teacher/gradebook/grade', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lessonId: lesson.Id,
            studentId: student.Id,
            grade: targetGrade,
            absenceType: targetAbsence,
            autoDetect: false
          })
        });
        const result = await res.json();
        
        // Update local grades state immediately
        if (res.ok) {
          setGrades(prev => {
            const list = prev.filter(g => !(g.LessonId === lesson.Id && g.StudentId === student.Id));
            if (result.grade !== null || result.absenceType !== null) {
              list.push({
                LessonId: lesson.Id,
                StudentId: student.Id,
                Grade: result.grade,
                AbsenceType: result.absenceType
              });
            }
            return list;
          });
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Focus effect for key events
  useEffect(() => {
    if (focusedCell) {
      tableRef.current?.focus();
    }
  }, [focusedCell]);

  // Submit new lesson
  const handleAddLessonSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/teacher/gradebook/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: selectedSubject,
          groupId: selectedGroup,
          date: newLessonDate,
          startTime: `${newLessonStart}:00`,
          endTime: `${newLessonEnd}:00`
        })
      });
      if (res.ok) {
        setShowAddLesson(false);
        setNewLessonDate('');
        fetchGridData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit edit grade modal
  const handleEditGradeSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCell) return;

    try {
      const res = await fetch('/api/teacher/gradebook/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId: selectedCell.lesson.Id,
          studentId: selectedCell.student.Id,
          grade: editGradeVal,
          absenceType: editAbsenceVal,
          autoDetect: autoDetectTardy,
          latenessMinutes: editAbsenceVal === 'LATE' ? editLatenessVal : null
        })
      });
      const result = await res.json();

      if (res.ok) {
        setGrades(prev => {
          const list = prev.filter(g => !(g.LessonId === selectedCell.lesson.Id && g.StudentId === selectedCell.student.Id));
          if (result.grade !== null || result.absenceType !== null) {
            list.push({
              LessonId: selectedCell.lesson.Id,
              StudentId: selectedCell.student.Id,
              Grade: result.grade,
              AbsenceType: result.absenceType,
              LatenessMinutes: result.latenessMinutes
            });
          }
          return list;
        });
        setShowEditGrade(false);
        setSelectedCell(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Export Grid to Excel
  const handleExportExcel = () => {
    const headers = ['ФИО Студента', 'Логин'];
    lessons.forEach(l => {
      headers.push(new Date(l.Date).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }));
    });

    const rows = students.map(student => {
      const rowData = [student.FullName, student.Username];
      lessons.forEach(lesson => {
        const gradeRecord = grades.find(g => g.StudentId === student.Id && g.LessonId === lesson.Id);
        if (gradeRecord?.Grade) rowData.push(gradeRecord.Grade);
        else if (gradeRecord?.AbsenceType === 'ABSENT') rowData.push('Н');
        else if (gradeRecord?.AbsenceType === 'LATE') rowData.push(gradeRecord.LatenessMinutes ? `О (${gradeRecord.LatenessMinutes} мин)` : 'О');
        else rowData.push('');
      });
      return rowData;
    });

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Журнал оценок');
    XLSX.writeFile(workbook, `Журнал_${groups.find(g => g.Id == selectedGroup)?.Name || 'группы'}.xlsx`);
  };

  // Export Grid to CSV
  const handleExportCSV = () => {
    let csvContent = '\uFEFF'; // BOM for Excel encoding support
    
    const headers = ['ФИО Студента', 'Логин'];
    lessons.forEach(l => {
      headers.push(new Date(l.Date).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }));
    });
    csvContent += headers.join(';') + '\n';

    students.forEach(student => {
      const rowData = [student.FullName, student.Username];
      lessons.forEach(lesson => {
        const gradeRecord = grades.find(g => g.StudentId === student.Id && g.LessonId === lesson.Id);
        if (gradeRecord?.Grade) rowData.push(gradeRecord.Grade);
        else if (gradeRecord?.AbsenceType === 'ABSENT') rowData.push('Н');
        else if (gradeRecord?.AbsenceType === 'LATE') rowData.push(gradeRecord.LatenessMinutes ? `О (${gradeRecord.LatenessMinutes} мин)` : 'О');
        else rowData.push('');
      });
      csvContent += rowData.join(';') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Журнал_${groups.find(g => g.Id == selectedGroup)?.Name || 'группы'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Import Grades from Excel/CSV file
  const handleImportFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImportStatus('Чтение файла...');
    const reader = new FileReader();

    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const wsname = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[wsname];
        const fileData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        // Expected headers: [ФИО Студента, Логин, 01.06, 05.06, ...]
        const headers = fileData[0];
        if (!headers || headers.length < 2) {
          throw new Error('Неверный формат заголовков файла');
        }

        const importRows = [];
        
        // Loop students rows
        for (let r = 1; r < fileData.length; r++) {
          const row = fileData[r];
          if (!row || !row[1]) continue; // Username missing
          const username = row[1];

          // Loop columns (lesson dates)
          for (let c = 2; c < headers.length; c++) {
            const dateStr = headers[c];
            const val = row[c];
            
            if (val === undefined || val === '') continue;

            let grade = null;
            let absence = null;

            if ([1, 2, 3, 4, 5, '1', '2', '3', '4', '5'].includes(val)) {
              grade = Number(val);
            } else if (String(val).toUpperCase() === 'Н' || String(val).toUpperCase() === 'ABSENT') {
              absence = 'ABSENT';
            } else if (String(val).toUpperCase() === 'О' || String(val).toUpperCase() === 'LATE') {
              absence = 'LATE';
            }

            // Convert header DD.MM to full ISO date of the lesson (if matching)
            // Or backend will resolve date: we can pass dateStr as is e.g. "2026-06-24" or let backend parse DD.MM of current year
            let year = new Date().getFullYear();
            let resolvedDate = dateStr;
            
            if (dateStr.includes('.')) {
              const [day, month] = dateStr.split('.');
              resolvedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
            }

            importRows.push({
              username,
              date: resolvedDate,
              grade,
              absence
            });
          }
        }

        setImportStatus('Отправка на сервер...');
        const res = await fetch('/api/teacher/gradebook/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subjectId: selectedSubject,
            groupId: selectedGroup,
            rows: importRows
          })
        });

        const resData = await res.json();
        if (res.ok) {
          setImportStatus(`Успешно импортировано! Добавлено/обновлено: ${resData.successCount} записей.`);
          fetchGridData();
        } else {
          setImportStatus(`Ошибка импорта: ${resData.error}`);
        }
      } catch (err) {
        console.error(err);
        setImportStatus(`Ошибка чтения файла: ${err.message}`);
      }
    };

    reader.readAsBinaryString(file);
  };

  return (
    <div 
      ref={tableRef} 
      tabIndex={0} 
      onKeyDown={handleKeyDown} 
      style={{ outline: 'none' }}
    >
      <div className="app-header">
        <div>
          <h1>Электронный Журнал оценок</h1>
          <p className="text-secondary">Управление оценками, пропусками и расписанием</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => setShowAddLesson(true)} className="btn btn-primary">
            ➕ Добавить урок
          </button>
          
          {/* Export options */}
          <button onClick={handleExportExcel} className="btn btn-secondary">
            📥 Экспорт Excel
          </button>
          <button onClick={handleExportCSV} className="btn btn-secondary">
            📄 Экспорт CSV
          </button>

          {/* Import option */}
          <button onClick={() => fileInputRef.current?.click()} className="btn btn-secondary" style={{ borderColor: 'var(--success)' }}>
            📤 Импорт Excel/CSV
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImportFile} 
            accept=".xlsx,.xls,.csv" 
            style={{ display: 'none' }} 
          />
        </div>
      </div>

      {importStatus && (
        <div style={{ padding: '12px 18px', background: 'rgba(79, 70, 229, 0.05)', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>ℹ️ {importStatus}</span>
          <button onClick={() => setImportStatus('')} style={{ cursor: 'pointer', background: 'none', border: 'none', color: 'var(--text-muted)' }}>✕</button>
        </div>
      )}

      {/* Selectors Dropdowns */}
      <div className="glass-card" style={{ display: 'flex', gap: '20px', padding: '16px 24px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Учебная Группа</label>
          <select 
            value={selectedGroup} 
            onChange={(e) => setSelectedGroup(e.target.value)}
            style={{ padding: '8px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
          >
            {groups.map(g => <option key={g.Id} value={g.Id}>{g.Name}</option>)}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Дисциплина / Предмет</label>
          <select 
            value={selectedSubject} 
            onChange={(e) => setSelectedSubject(e.target.value)}
            style={{ padding: '8px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
          >
            {subjects.map(s => <option key={s.Id} value={s.Id}>{s.Name}</option>)}
          </select>
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          ⌨️ Выделите клетку: цифры 0-10 (оценка), Н (отсутствие), О (опоздание), Backspace (стереть), Стрелочки (навигация)
        </div>
      </div>

      {/* Grid Container */}
      {loading ? (
        <p className="text-secondary">Загрузка данных...</p>
      ) : lessons.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
          <p className="text-secondary" style={{ fontSize: '1.1rem' }}>
            По этому предмету еще нет занятий для выбранной группы.
          </p>
        </div>
      ) : (
        <div className="grade-table-container">
          <table className="grade-table">
            <thead>
              <tr>
                <th style={{ textAlign: 'left', minWidth: '200px' }}>ФИО Студента</th>
                {lessons.map((lesson, lIdx) => (
                  <th 
                    key={lesson.Id} 
                    style={{ 
                      minWidth: '70px',
                      background: hoveredCol === lesson.Id ? 'var(--primary-glow)' : 'rgba(148, 163, 184, 0.08)',
                      transition: 'var(--transition)'
                    }}
                    onMouseEnter={() => setHoveredCol(lesson.Id)}
                    onMouseLeave={() => setHoveredCol(null)}
                  >
                    <div>{new Date(lesson.Date).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {lesson.StartTime && lesson.StartTime.includes('T') 
                        ? lesson.StartTime.split('T')[1].substring(0, 5) 
                        : lesson.StartTime?.substring(0, 5)}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((student, sIdx) => {
                const isFocusedRow = focusedCell?.studentIndex === sIdx;
                return (
                  <tr 
                    key={student.Id} 
                    className={student.IsExpelled ? 'student-expelled' : ''}
                    style={{
                      background: hoveredRow === student.Id ? 'rgba(255,255,255,0.03)' : 'transparent',
                      transition: 'var(--transition)'
                    }}
                    onMouseEnter={() => setHoveredRow(student.Id)}
                    onMouseLeave={() => setHoveredRow(null)}
                  >
                    <td style={{ textAlign: 'left', fontWeight: 500, display: 'flex', alignItems: 'center' }}>
                      {student.FullName}
                      {student.IsNew && <span className="student-new-badge" title="Новый студент" />}
                    </td>
                    {lessons.map((lesson, lIdx) => {
                      const gradeRecord = grades.find(g => g.StudentId === student.Id && g.LessonId === lesson.Id);
                      const isFocusedCell = isFocusedRow && focusedCell?.lessonIndex === lIdx;
                      const isHoveredCol = hoveredCol === lesson.Id;

                      let cellVal = [];
                      if (gradeRecord?.Grade !== null && gradeRecord?.Grade !== undefined && gradeRecord?.Grade !== '') {
                        cellVal.push(<span key="g" className={`grade-badge grade-${gradeRecord.Grade}`}>{gradeRecord.Grade}</span>);
                      }
                      if (gradeRecord?.AbsenceType === 'ABSENT') {
                        cellVal.push(<span key="a" className="absence-badge absent">Н</span>);
                      } else if (gradeRecord?.AbsenceType === 'LATE') {
                        cellVal.push(
                          <span 
                            key="l"
                            className="absence-badge late" 
                            title={gradeRecord.LatenessMinutes ? `Опоздал на ${gradeRecord.LatenessMinutes} мин` : 'Опоздал'}
                          >
                            {gradeRecord.LatenessMinutes ? `О (${gradeRecord.LatenessMinutes}м)` : 'О'}
                          </span>
                        );
                      }
                      if (cellVal.length > 0) {
                        cellVal = <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>{cellVal}</div>;
                      } else {
                        cellVal = <span style={{ color: 'var(--text-muted)' }}>—</span>;
                      }

                      return (
                        <td 
                          key={lesson.Id}
                          onClick={() => !student.IsExpelled && handleCellClick(student, lesson)}
                          onFocus={() => !student.IsExpelled && setFocusedCell({ studentIndex: sIdx, lessonIndex: lIdx })}
                          tabIndex={student.IsExpelled ? -1 : 0}
                          style={{
                            cursor: student.IsExpelled ? 'default' : 'pointer',
                            outline: isFocusedCell ? '2px solid var(--primary)' : 'none',
                            background: isFocusedCell 
                              ? 'rgba(79, 70, 229, 0.05)' 
                              : isHoveredCol 
                                ? 'rgba(255,255,255,0.01)' 
                                : 'transparent',
                            transition: 'var(--transition)'
                          }}
                        >
                          {cellVal}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Add Lesson */}
      {showAddLesson && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="glass-card" style={{ width: '400px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2>Добавить урок в журнал</h2>
            <form onSubmit={handleAddLessonSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Дата урока</label>
                <input 
                  type="date" 
                  value={newLessonDate} 
                  onChange={(e) => setNewLessonDate(e.target.value)} 
                  required 
                  style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Начало</label>
                  <input 
                    type="time" 
                    value={newLessonStart} 
                    onChange={(e) => setNewLessonStart(e.target.value)} 
                    required 
                    style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Конец</label>
                  <input 
                    type="time" 
                    value={newLessonEnd} 
                    onChange={(e) => setNewLessonEnd(e.target.value)} 
                    required 
                    style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Сохранить</button>
                <button type="button" onClick={() => setShowAddLesson(false)} className="btn btn-secondary" style={{ flex: 1 }}>Отмена</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Grade */}
      {showEditGrade && selectedCell && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="glass-card" style={{ width: '400px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--primary-hover)' }}>Выставление оценки</span>
              <h2 style={{ fontSize: '1.25rem', margin: '4px 0' }}>{selectedCell.student.FullName}</h2>
              <p className="text-secondary" style={{ fontSize: '0.85rem' }}>Урок от {new Date(selectedCell.lesson.Date).toLocaleDateString('ru-RU')}</p>
            </div>

            <form onSubmit={handleEditGradeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
               <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Оценка (0-10)</label>
                <select 
                  value={editGradeVal} 
                  onChange={(e) => {
                    setEditGradeVal(e.target.value);
                    if (e.target.value && editAbsenceVal === 'ABSENT') setEditAbsenceVal('');
                  }}
                  style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
                >
                  <option value="">Без оценки</option>
                  <option value="10">10 (Отлично)</option>
                  <option value="9">9 (Отлично)</option>
                  <option value="8">8 (Хорошо)</option>
                  <option value="7">7 (Хорошо)</option>
                  <option value="6">6 (Удовл.)</option>
                  <option value="5">5 (Удовл.)</option>
                  <option value="4">4 (Удовл.)</option>
                  <option value="3">3 (Удовл.)</option>
                  <option value="2">2 (Непроходной)</option>
                  <option value="1">1 (Непроходной)</option>
                  <option value="0">0 (Непроходной)</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Посещаемость</label>
                <select 
                  value={editAbsenceVal} 
                  onChange={(e) => {
                    setEditAbsenceVal(e.target.value);
                    if (e.target.value === 'ABSENT') {
                      setEditGradeVal('');
                      setEditLatenessVal('');
                    }
                    if (e.target.value !== 'LATE') setEditLatenessVal('');
                  }}
                  style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
                >
                  <option value="">Присутствовал</option>
                  <option value="ABSENT">Н (Отсутствовал)</option>
                  <option value="LATE">О (Опоздал)</option>
                </select>
              </div>

              {editAbsenceVal === 'LATE' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Время опоздания (минут)</label>
                  <input 
                    type="number"
                    min="1"
                    placeholder="Например, 15"
                    value={editLatenessVal}
                    onChange={(e) => setEditLatenessVal(e.target.value)}
                    style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
                  />
                </div>
              )}

              {/* Auto detect tardiness option */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer', margin: '8px 0' }}>
                <input 
                  type="checkbox" 
                  checked={autoDetectTardy} 
                  onChange={(e) => setAutoDetectTardy(e.target.checked)} 
                  style={{ accentColor: 'var(--primary)' }}
                />
                Автоопределение опозданий по времени
              </label>

              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Сохранить</button>
                <button type="button" onClick={() => { setShowEditGrade(false); setSelectedCell(null); }} className="btn btn-secondary" style={{ flex: 1 }}>Отмена</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
