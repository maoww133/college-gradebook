// app/api/teacher/gradebook/import/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';
import { notificationBroker } from '@/lib/notifications';

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { subjectId, groupId, rows } = await request.json();

    if (!subjectId || !groupId || !rows || !Array.from(rows).length) {
      return new Response(JSON.stringify({ error: 'Неполные параметры запроса или пустые данные' }), { status: 400 });
    }

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    // Fetch subject details for notifications
    const subjectRes = await executeQuery('SELECT Name FROM Subjects WHERE Id = @subjectId', { subjectId });
    const subjectName = subjectRes.recordset[0]?.Name || '';

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const { username, date, grade, absence } = row;

      if (!username || !date) {
        errors.push(`Строка ${i + 1}: пропущено имя пользователя или дата`);
        errorCount++;
        continue;
      }

      // 1. Resolve student by Username
      const studentRes = await executeQuery('SELECT Id, FullName FROM Users WHERE Username = @username AND Role = \'STUDENT\'', { username });
      const student = studentRes.recordset[0];
      if (!student) {
        errors.push(`Строка ${i + 1}: студент с логином "${username}" не найден`);
        errorCount++;
        continue;
      }

      // 2. Resolve lesson by SubjectId, GroupId and Date
      // Convert date string to SQL Date format (YYYY-MM-DD)
      let parsedDate;
      try {
        const d = new Date(date);
        if (isNaN(d.getTime())) throw new Error();
        parsedDate = d.toISOString().split('T')[0];
      } catch (e) {
        errors.push(`Строка ${i + 1}: неверный формат даты "${date}"`);
        errorCount++;
        continue;
      }

      const lessonRes = await executeQuery(`
        SELECT Id FROM Lessons 
        WHERE SubjectId = @subjectId AND GroupId = @groupId AND Date = @parsedDate
      `, { subjectId, groupId, parsedDate });
      
      let lessonId;
      if (lessonRes.recordset.length === 0) {
        // Option: we can create the lesson automatically or fail
        // Let's create a default lesson on that day if it doesn't exist, to make imports super user-friendly!
        // Default time: 09:00:00 - 10:30:00
        const insertLessonRes = await executeQuery(`
          INSERT INTO Lessons (SubjectId, GroupId, Date, StartTime, EndTime)
          OUTPUT INSERTED.Id
          VALUES (@subjectId, @groupId, @parsedDate, '09:00:00', '10:30:00')
        `, { subjectId, groupId, parsedDate });
        lessonId = insertLessonRes.recordset[0].Id;
      } else {
        lessonId = lessonRes.recordset[0].Id;
      }

      // 3. Format grade and absence values
      const dbGrade = grade === '' || grade === undefined || grade === null ? null : Number(grade);
      const dbAbsence = absence === '' || absence === undefined || absence === null ? null : String(absence).toUpperCase();

      const validAbsences = ['ABSENT', 'LATE', 'Н', 'О'];
      let finalAbsence = null;
      if (dbAbsence) {
        if (dbAbsence === 'Н' || dbAbsence === 'ABSENT') finalAbsence = 'ABSENT';
        else if (dbAbsence === 'О' || dbAbsence === 'LATE') finalAbsence = 'LATE';
      }

      // Check if entry already exists
      const checkRes = await executeQuery('SELECT Id FROM Grades WHERE LessonId = @lessonId AND StudentId = @studentId', { 
        lessonId, 
        studentId: student.Id 
      });

      if (dbGrade === null && finalAbsence === null) {
        // Clear grade if empty
        if (checkRes.recordset.length > 0) {
          await executeQuery('DELETE FROM Grades WHERE LessonId = @lessonId AND StudentId = @studentId', { 
            lessonId, 
            studentId: student.Id 
          });
        }
      } else {
        if (checkRes.recordset.length > 0) {
          await executeQuery(`
            UPDATE Grades 
            SET Grade = @grade, AbsenceType = @absenceType, LatenessMinutes = NULL, InputTime = GETDATE()
            WHERE LessonId = @lessonId AND StudentId = @studentId
          `, { 
            grade: dbGrade, 
            absenceType: finalAbsence, 
            lessonId, 
            studentId: student.Id 
          });
        } else {
          await executeQuery(`
            INSERT INTO Grades (LessonId, StudentId, Grade, AbsenceType, InputTime)
            VALUES (@lessonId, @studentId, @grade, @absenceType, GETDATE())
          `, { 
            grade: dbGrade, 
            absenceType: finalAbsence, 
            lessonId, 
            studentId: student.Id 
          });
        }
      }

      // Send notifications to student
      let notifyMessage = '';
      if (dbGrade) {
        notifyMessage = `Вам выставлена оценка ${dbGrade} по предмету ${subjectName} (импорт данных)`;
      } else if (finalAbsence === 'ABSENT') {
        notifyMessage = `Вы отмечены как отсутствующий (Н) по предмету ${subjectName} (импорт данных)`;
      } else if (finalAbsence === 'LATE') {
        notifyMessage = `Вы отмечены как опоздавший (О) по предмету ${subjectName} (импорт данных)`;
      }

      if (notifyMessage) {
        await notificationBroker.send(student.Id, notifyMessage);
      }

      successCount++;
    }

    return new Response(JSON.stringify({ 
      success: true, 
      successCount, 
      errorCount, 
      errors 
    }), { status: 200 });
  } catch (err) {
    console.error('Import error:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
