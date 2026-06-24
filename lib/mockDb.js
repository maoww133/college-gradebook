// lib/mockDb.js
// In-memory mock database to fallback to if MS SQL Server is unavailable (e.g. on deployed serverless platforms)

let groups = [
  { Id: 1, Name: 'ИП-21' },
  { Id: 2, Name: 'ИП-22' }
];

let users = [
  { Id: 1, Username: 'teacher1', PasswordHash: 'password123', Role: 'TEACHER', FullName: 'Дмитрий Сергеевич Воробьев', GroupId: null, IsExpelled: false, IsNew: false },
  { Id: 2, Username: 'eva', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Ева Козлова', GroupId: 1, IsExpelled: false, IsNew: false },
  { Id: 3, Username: 'ulyana', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Ульяна Морозова', GroupId: 1, IsExpelled: false, IsNew: false },
  { Id: 4, Username: 'petr', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Петр Петров', GroupId: 1, IsExpelled: false, IsNew: false },
  { Id: 5, Username: 'sidor', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Сидор Сидоров', GroupId: 1, IsExpelled: true, IsNew: false },
  { Id: 6, Username: 'alexey', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Алексей Новиков', GroupId: 1, IsExpelled: false, IsNew: true },
  { Id: 7, Username: 'maria', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Мария Семенова', GroupId: 2, IsExpelled: false, IsNew: false }
];

let subjects = [
  { Id: 1, Name: 'Веб-разработка' },
  { Id: 2, Name: 'Базы данных' }
];

let syllabus = [
  { Id: 1, SubjectId: 1, Type: 'LAB', Title: 'Лабораторная работа 1: Основы HTML/CSS', Description: 'Создать адаптивный одностраничный сайт-визитку с использованием семантической разметки и Flexbox.', Deadline: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false },
  { Id: 2, SubjectId: 1, Type: 'LAB', Title: 'Лабораторная работа 2: JavaScript DOM и события', Description: 'Разработать интерактивную галерею изображений с поиском и фильтрацией на клиенте.', Deadline: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false },
  { Id: 3, SubjectId: 1, Type: 'LAB', Title: 'Лабораторная работа 3: Разработка веб-приложения на Next.js', Description: 'Создать полноценное веб-приложение электронного журнала.', Deadline: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: true },
  { Id: 4, SubjectId: 1, Type: 'THEORY', Title: 'Лекция 1: Введение в веб-технологии', Description: 'Основные понятия: клиенты, серверы, протоколы, DNS, HTTP/HTTPS.', Deadline: null, FileUrl: null, IsTeamWork: false },
  { Id: 5, SubjectId: 2, Type: 'LAB', Title: 'Лабораторная работа 1: Проектирование БД (ER-диаграммы)', Description: 'Спроектировать ER-диаграмму ER-модели предметной области "Библиотека".', Deadline: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false },
  { Id: 6, SubjectId: 2, Type: 'LAB', Title: 'Лабораторная работа 2: SQL запросы и DML', Description: 'Написать выборки, объединения, группировки и подзапросы на языке SQL.', Deadline: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false }
];

let lessons = [
  { Id: 1, SubjectId: 1, GroupId: 1, Date: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 2, SubjectId: 1, GroupId: 1, Date: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 3, SubjectId: 1, GroupId: 1, Date: new Date().toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 4, SubjectId: 1, GroupId: 1, Date: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 5, SubjectId: 2, GroupId: 1, Date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 6, SubjectId: 2, GroupId: 1, Date: new Date().toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' }
];

let grades = [
  { Id: 1, LessonId: 1, StudentId: 2, Grade: 5, AbsenceType: null },
  { Id: 2, LessonId: 1, StudentId: 3, Grade: 4, AbsenceType: null },
  { Id: 3, LessonId: 1, StudentId: 4, Grade: 3, AbsenceType: null },
  { Id: 4, LessonId: 1, StudentId: 5, Grade: null, AbsenceType: 'ABSENT' },
  { Id: 5, LessonId: 5, StudentId: 2, Grade: 4, AbsenceType: null },
  { Id: 6, LessonId: 5, StudentId: 3, Grade: 5, AbsenceType: null },
  { Id: 7, LessonId: 5, StudentId: 5, Grade: null, AbsenceType: 'LATE' }
];

let submissions = [
  { Id: 1, SyllabusId: 1, StudentId: 2, FileUrl: '/uploads/labs/lab1_eva.zip', FileName: 'lab1_eva.zip', SubmittedAt: new Date(Date.now() - 11 * 24 * 3600 * 1000), Grade: 5, Comment: 'Отличная верстка, адаптив работает корректно.', Teammates: null },
  { Id: 2, SyllabusId: 1, StudentId: 3, FileUrl: '/uploads/labs/lab1_ulyana.zip', FileName: 'lab1_ulyana.zip', SubmittedAt: new Date(Date.now() - 10 * 24 * 3600 * 1000), Grade: 4, Comment: 'Хорошая работа, но сетка съезжает на экранах менее 360px.', Teammates: null },
  { Id: 3, SyllabusId: 2, StudentId: 2, FileUrl: '/uploads/labs/lab2_eva.zip', FileName: 'lab2_eva.zip', SubmittedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000), Grade: null, Comment: null, Teammates: null },
  { Id: 4, SyllabusId: 2, StudentId: 3, FileUrl: '/uploads/labs/lab2_team.zip', FileName: 'lab2_team.zip', SubmittedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000), Grade: 5, Comment: 'Замечательное галерейное решение, плавные анимации.', Teammates: '[2]' }
];

let notifications = [
  { Id: 1, UserId: 2, Message: 'Вы получили оценку 5 за Лабораторную работу 1 по предмету Веб-разработка', IsRead: true, CreatedAt: new Date(Date.now() - 11 * 24 * 3600 * 1000) },
  { Id: 2, UserId: 3, Message: 'Вы получили оценку 4 за Лабораторную работу 1 по предмету Веб-разработка', IsRead: false, CreatedAt: new Date(Date.now() - 10 * 24 * 3600 * 1000) }
];

export async function executeMockQuery(queryText, params = {}) {
  // Normalize query spaces for matching
  const sql = queryText.replace(/\s+/g, ' ').trim();

  // --- USERS QUERIES ---
  if (sql.includes('FROM Users WHERE Username = @username')) {
    const user = users.find(u => u.Username.toLowerCase() === params.username.toLowerCase());
    return { recordset: user ? [user] : [] };
  }
  if (sql.includes('FROM Users WHERE GroupId = @groupId AND Role = \'STUDENT\'')) {
    let list = users.filter(u => u.GroupId == params.groupId && u.Role === 'STUDENT');
    if (params.studentId) {
      list = list.filter(u => u.Id != params.studentId);
    }
    return { recordset: list };
  }
  if (sql.includes('SELECT Id, Username, FullName, IsExpelled, IsNew FROM Users WHERE GroupId = @groupId')) {
    const list = users.filter(u => u.GroupId == params.groupId && u.Role === 'STUDENT');
    return { recordset: list };
  }
  if (sql.includes('SELECT Id FROM Users WHERE Role = \'TEACHER\'')) {
    const list = users.filter(u => u.Role === 'TEACHER');
    return { recordset: list };
  }

  // --- GROUPS & METADATA ---
  if (sql === 'SELECT Id, Name FROM Groups ORDER BY Name ASC') {
    return { recordset: groups };
  }
  if (sql === 'SELECT Id, Name FROM Subjects ORDER BY Name ASC') {
    return { recordset: subjects };
  }

  // --- TIMETABLE ---
  if (sql.includes('FROM Lessons L') && params.groupId) {
    // Filter by group
    const list = lessons.filter(l => l.GroupId == params.groupId).map(l => {
      const subject = subjects.find(s => s.Id === l.SubjectId);
      const group = groups.find(g => g.Id === l.GroupId);
      return {
        ...l,
        SubjectName: subject?.Name || '',
        GroupName: group?.Name || ''
      };
    });
    return { recordset: list };
  }
  if (sql.includes('FROM Lessons L') && !params.groupId) {
    const list = lessons.map(l => {
      const subject = subjects.find(s => s.Id === l.SubjectId);
      const group = groups.find(g => g.Id === l.GroupId);
      return {
        ...l,
        SubjectName: subject?.Name || '',
        GroupName: group?.Name || ''
      };
    });
    return { recordset: list };
  }

  // --- LESSONS ---
  if (sql.includes('INSERT INTO Lessons')) {
    const id = lessons.length + 1;
    const newLesson = {
      Id: id,
      SubjectId: Number(params.subjectId),
      GroupId: Number(params.groupId),
      Date: params.date,
      StartTime: params.startTime,
      EndTime: params.endTime
    };
    lessons.push(newLesson);
    return { recordset: [{ Id: id }] };
  }
  if (sql.includes('SELECT Date, StartTime, EndTime, SubjectId FROM Lessons WHERE Id = @lessonId')) {
    const lesson = lessons.find(l => l.Id == params.lessonId);
    return { recordset: lesson ? [lesson] : [] };
  }

  // --- SUBJECT DETAILS ---
  if (sql.includes('FROM Subjects WHERE Id = @subjectId')) {
    const subj = subjects.find(s => s.Id == params.subjectId);
    return { recordset: subj ? [subj] : [] };
  }
  if (sql.includes('FROM Lessons L WHERE L.SubjectId = @subjectId AND L.GroupId = @groupId')) {
    const list = lessons.filter(l => l.SubjectId == params.subjectId && l.GroupId == params.groupId);
    return { recordset: list };
  }
  if (sql.includes('SELECT DISTINCT S.Id, S.Name FROM Subjects S JOIN Lessons L ON L.SubjectId = S.Id WHERE L.GroupId = @groupId')) {
    const lessonSubjectIds = lessons.filter(l => l.GroupId == params.groupId).map(l => l.SubjectId);
    const list = subjects.filter(s => lessonSubjectIds.includes(s.Id));
    return { recordset: list };
  }

  // --- GRADES ---
  if (sql.includes('FROM Grades G JOIN Lessons L ON G.LessonId = L.Id WHERE L.SubjectId = @subjectId AND G.StudentId = @studentId')) {
    const list = grades.filter(g => {
      const lesson = lessons.find(l => l.Id === g.LessonId);
      return lesson?.SubjectId == params.subjectId && g.StudentId == params.studentId;
    });
    return { recordset: list };
  }
  if (sql.includes('SELECT G.Id, G.LessonId, G.StudentId, G.Grade, G.AbsenceType, G.InputTime FROM Grades G JOIN Lessons L ON G.LessonId = L.Id WHERE L.SubjectId = @subjectId AND L.GroupId = @groupId')) {
    const list = grades.filter(g => {
      const lesson = lessons.find(l => l.Id === g.LessonId);
      return lesson?.SubjectId == params.subjectId && lesson?.GroupId == params.groupId;
    });
    return { recordset: list };
  }
  if (sql.includes('SELECT G.LessonId, G.Grade, G.AbsenceType, G.InputTime FROM Grades G WHERE G.StudentId = @studentId')) {
    const list = grades.filter(g => g.StudentId == params.studentId);
    return { recordset: list };
  }
  if (sql.includes('SELECT Id FROM Grades WHERE LessonId = @lessonId AND StudentId = @studentId')) {
    const grade = grades.find(g => g.LessonId == params.lessonId && g.StudentId == params.studentId);
    return { recordset: grade ? [grade] : [] };
  }
  if (sql.includes('DELETE FROM Grades WHERE LessonId = @lessonId AND StudentId = @studentId')) {
    grades = grades.filter(g => !(g.LessonId == params.lessonId && g.StudentId == params.studentId));
    return { recordset: [] };
  }
  if (sql.includes('UPDATE Grades SET Grade = @grade, AbsenceType = @absenceType')) {
    const grade = grades.find(g => g.LessonId == params.lessonId && g.StudentId == params.studentId);
    if (grade) {
      grade.Grade = params.grade;
      grade.AbsenceType = params.absenceType;
    }
    return { recordset: [] };
  }
  if (sql.includes('INSERT INTO Grades (LessonId, StudentId, Grade, AbsenceType')) {
    const id = grades.length + 1;
    grades.push({
      Id: id,
      LessonId: Number(params.lessonId),
      StudentId: Number(params.studentId),
      Grade: params.grade,
      AbsenceType: params.absenceType
    });
    return { recordset: [] };
  }

  // --- SYLLABUS ---
  if (sql.includes('SELECT Id, SubjectId, Type, Title, Description, Deadline, FileUrl, IsTeamWork FROM Syllabus WHERE SubjectId = @subjectId')) {
    const list = syllabus.filter(s => s.SubjectId == params.subjectId);
    return { recordset: list };
  }
  if (sql.includes('SELECT S.Id, S.SubjectId, S.Type, S.Title, S.Description, S.Deadline, S.FileUrl, S.IsTeamWork, Subj.Name AS SubjectName FROM Syllabus S')) {
    const list = syllabus.filter(s => s.Id == params.syllabusId).map(s => {
      const subject = subjects.find(sub => sub.Id === s.SubjectId);
      return { ...s, SubjectName: subject?.Name || '' };
    });
    return { recordset: list };
  }
  if (sql.includes('FROM Syllabus Syl LEFT JOIN LabSubmissions Sub ON Sub.SyllabusId = Syl.Id AND Sub.StudentId = @studentId')) {
    const list = syllabus.map(s => {
      const sub = submissions.find(sub => sub.SyllabusId === s.Id && sub.StudentId == params.studentId);
      return {
        Id: s.Id,
        SubjectId: s.SubjectId,
        Type: s.Type,
        Title: s.Title,
        Deadline: s.Deadline,
        SubGrade: sub ? sub.Grade : null,
        SubmittedAt: sub ? sub.SubmittedAt : null,
        FileUrl: sub ? sub.FileUrl : null
      };
    });
    return { recordset: list };
  }
  if (sql.includes('INSERT INTO Syllabus')) {
    const id = syllabus.length + 1;
    syllabus.push({
      Id: id,
      SubjectId: Number(params.subjectId),
      Type: params.type,
      Title: params.title,
      Description: params.description,
      Deadline: params.dbDeadline,
      FileUrl: params.dbFileUrl,
      IsTeamWork: params.dbIsTeamWork == 1
    });
    return { recordset: [{ Id: id }] };
  }
  if (sql.includes('DELETE FROM Syllabus WHERE Id = @id')) {
    syllabus = syllabus.filter(s => s.Id != params.id);
    return { recordset: [] };
  }

  // --- SUBMISSIONS ---
  if (sql.includes('SELECT Id, SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates FROM LabSubmissions WHERE SyllabusId = @syllabusId')) {
    const searchId = String(params.studentId);
    const sub = submissions.find(s => 
      s.SyllabusId == params.syllabusId && 
      (s.StudentId == params.studentId || (s.Teammates && s.Teammates.includes(searchId)))
    );
    return { recordset: sub ? [sub] : [] };
  }
  if (sql.includes('SELECT Id FROM LabSubmissions WHERE SyllabusId = @syllabusId')) {
    const searchId = String(params.studentId);
    const sub = submissions.find(s => 
      s.SyllabusId == params.syllabusId && 
      (s.StudentId == params.studentId || (s.Teammates && s.Teammates.includes(searchId)))
    );
    return { recordset: sub ? [sub] : [] };
  }
  if (sql.includes('INSERT INTO LabSubmissions')) {
    const id = submissions.length + 1;
    submissions.push({
      Id: id,
      SyllabusId: Number(params.syllabusId),
      StudentId: Number(params.studentId),
      FileUrl: params.fileUrl,
      FileName: params.fileName,
      SubmittedAt: new Date(),
      Grade: null,
      Comment: null,
      Teammates: params.teammates
    });
    return { recordset: [{ Id: id }] };
  }
  if (sql.includes('UPDATE LabSubmissions SET FileUrl = @fileUrl')) {
    const sub = submissions.find(s => s.Id == params.submissionId);
    if (sub) {
      sub.FileUrl = params.fileUrl;
      sub.FileName = params.fileName;
      sub.Teammates = params.teammates;
      sub.Grade = null;
      sub.Comment = null;
      sub.SubmittedAt = new Date();
    }
    return { recordset: [] };
  }
  if (sql.includes('FROM LabSubmissions Sub JOIN Users U ON Sub.StudentId = U.Id')) {
    const list = submissions.map(sub => {
      const student = users.find(u => u.Id === sub.StudentId);
      const group = groups.find(g => g.Id === student?.GroupId);
      const syl = syllabus.find(s => s.Id === sub.SyllabusId);
      const subject = subjects.find(s => s.Id === syl?.SubjectId);
      return {
        ...sub,
        StudentName: student?.FullName || '',
        GroupName: group?.Name || '',
        LabTitle: syl?.Title || '',
        SubjectName: subject?.Name || ''
      };
    });
    return { recordset: list };
  }
  if (sql.includes('SELECT Sub.StudentId, Sub.Teammates, Syl.Title, Subj.Name AS SubjectName FROM LabSubmissions Sub')) {
    const sub = submissions.find(s => s.Id == params.submissionId);
    if (sub) {
      const syl = syllabus.find(s => s.Id === sub.SyllabusId);
      const subject = subjects.find(s => s.Id === syl?.SubjectId);
      return {
        recordset: [{
          StudentId: sub.StudentId,
          Teammates: sub.Teammates,
          Title: syl?.Title || '',
          SubjectName: subject?.Name || ''
        }]
      };
    }
    return { recordset: [] };
  }
  if (sql.includes('UPDATE LabSubmissions SET Grade = @grade, Comment = @comment')) {
    const sub = submissions.find(s => s.Id == params.submissionId);
    if (sub) {
      sub.Grade = params.grade;
      sub.Comment = params.comment;
    }
    return { recordset: [] };
  }

  // --- NOTIFICATIONS ---
  if (sql.includes('INSERT INTO Notifications (UserId, Message, IsRead, CreatedAt) OUTPUT INSERTED.Id')) {
    const id = notifications.length + 1;
    notifications.push({
      Id: id,
      UserId: Number(params.userId),
      Message: params.message,
      IsRead: false,
      CreatedAt: new Date()
    });
    return { recordset: [{ Id: id }] };
  }
  if (sql.includes('SELECT Id, Message, IsRead, CreatedAt FROM Notifications WHERE UserId = @userId')) {
    const list = notifications.filter(n => n.UserId == params.userId).sort((a,b) => b.CreatedAt - a.CreatedAt);
    return { recordset: list };
  }
  if (sql.includes('UPDATE Notifications SET IsRead = 1 WHERE Id = @id')) {
    const n = notifications.find(item => item.Id == params.id && item.UserId == params.userId);
    if (n) n.IsRead = true;
    return { recordset: [] };
  }
  if (sql.includes('UPDATE Notifications SET IsRead = 1 WHERE UserId = @userId')) {
    notifications.forEach(n => {
      if (n.UserId == params.userId) n.IsRead = true;
    });
    return { recordset: [] };
  }

  // --- ANALYTICS ---
  if (sql.includes('AVG(CAST(G.Grade AS FLOAT)) as AvgGrade FROM Users U LEFT JOIN Grades G ON G.StudentId = U.Id WHERE U.GroupId = @groupId')) {
    const groupStudents = users.filter(u => u.GroupId == params.groupId && u.Role === 'STUDENT' && !u.IsExpelled);
    const list = groupStudents.map(student => {
      const studentGrades = grades.filter(g => g.StudentId === student.Id && g.Grade !== null).map(g => g.Grade);
      const avg = studentGrades.length > 0
        ? studentGrades.reduce((sum, g) => sum + g, 0) / studentGrades.length
        : null;
      return {
        Id: student.Id,
        FullName: student.FullName,
        AvgGrade: avg
      };
    }).sort((a,b) => (b.AvgGrade || 0) - (a.AvgGrade || 0));
    return { recordset: list };
  }
  if (sql.includes('SELECT G.Grade, COUNT(*) as Count FROM Grades G JOIN Users U ON G.StudentId = U.Id WHERE U.GroupId = @groupId')) {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0 };
    grades.forEach(g => {
      const student = users.find(u => u.Id === g.StudentId);
      if (student?.GroupId == params.groupId && g.Grade) {
        counts[g.Grade]++;
      }
    });
    const list = Object.entries(counts).map(([grade, count]) => ({ Grade: Number(grade), Count: count }));
    return { recordset: list };
  }
  if (sql.includes('SUM(CASE WHEN G.AbsenceType IS NULL AND G.Grade IS NOT NULL THEN 1 ELSE 0 END) as Present')) {
    let present = 0, absent = 0, late = 0;
    grades.forEach(g => {
      const student = users.find(u => u.Id === g.StudentId);
      if (student?.GroupId == params.groupId) {
        if (g.AbsenceType === 'ABSENT') absent++;
        else if (g.AbsenceType === 'LATE') late++;
        else if (g.Grade) present++;
      }
    });
    return { recordset: [{ Present: present, Absent: absent, Late: late }] };
  }
  if (sql.includes('SELECT L.Date, AVG(CAST(G.Grade AS FLOAT)) as AvgGrade FROM Grades G JOIN Lessons L ON G.LessonId = L.Id')) {
    // Trends over time
    const dates = Array.from(new Set(lessons.filter(l => l.GroupId == params.groupId).map(l => l.Date))).sort();
    const list = dates.map(date => {
      const dateLessonIds = lessons.filter(l => l.Date === date && l.GroupId == params.groupId).map(l => l.Id);
      const dateGrades = grades.filter(g => dateLessonIds.includes(g.LessonId) && g.Grade !== null).map(g => g.Grade);
      const avg = dateGrades.length > 0
        ? dateGrades.reduce((sum, g) => sum + g, 0) / dateGrades.length
        : null;
      return { Date: date, AvgGrade: avg };
    }).filter(item => item.AvgGrade !== null);
    return { recordset: list };
  }
  if (sql.includes('SELECT G.StudentId, L.Date, G.Grade FROM Grades G JOIN Lessons L')) {
    const list = grades.filter(g => {
      const student = users.find(u => u.Id === g.StudentId);
      return student?.GroupId == params.groupId && g.Grade !== null;
    }).map(g => {
      const lesson = lessons.find(l => l.Id === g.LessonId);
      return {
        StudentId: g.StudentId,
        Date: lesson?.Date || '',
        Grade: g.Grade
      };
    });
    return { recordset: list };
  }

  // Default fallback
  console.log('UNHANDLED MOCK QUERY:', sql, params);
  return { recordset: [] };
}
