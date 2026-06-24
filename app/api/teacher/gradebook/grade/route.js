// app/api/teacher/gradebook/grade/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';
import { notificationBroker } from '@/lib/notifications';

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    let { lessonId, studentId, grade, absenceType, autoDetect } = await request.json();

    if (!lessonId || !studentId) {
      return new Response(JSON.stringify({ error: 'Не указаны lessonId или studentId' }), { status: 400 });
    }

    // 1. Check if lesson details exist for auto-tardiness check
    const lessonRes = await executeQuery('SELECT Date, StartTime, EndTime, SubjectId FROM Lessons WHERE Id = @lessonId', { lessonId });
    const lesson = lessonRes.recordset[0];
    if (!lesson) {
      return new Response(JSON.stringify({ error: 'Урок не найден' }), { status: 404 });
    }

    // Auto-tardiness check (тайминги хардкожены в БД)
    if (autoDetect) {
      const now = new Date();
      const lessonDate = new Date(lesson.Date);
      
      // Compare dates (ignoring time)
      const isSameDate = now.getFullYear() === lessonDate.getFullYear() &&
                         now.getMonth() === lessonDate.getMonth() &&
                         now.getDate() === lessonDate.getDate();

      if (isSameDate) {
        // Parse lesson times (HH:MM:SS)
        const [startH, startM, startS] = lesson.StartTime.split(':').map(Number);
        const [endH, endM, endS] = lesson.EndTime.split(':').map(Number);

        const lessonStart = new Date(now);
        lessonStart.setHours(startH, startM, startS, 0);

        const lessonEnd = new Date(now);
        lessonEnd.setHours(endH, endM, endS, 0);

        // Grace period of 5 minutes past start
        const lateThreshold = new Date(lessonStart.getTime() + 5 * 60 * 1000);

        if (now > lateThreshold && now <= lessonEnd) {
          absenceType = 'LATE';
          grade = null; // Clear grade if marked late/absent initially, or keep
        } else if (now > lessonEnd) {
          absenceType = 'ABSENT';
          grade = null;
        }
      }
    }

    // Convert empty strings to nulls
    const dbGrade = grade === '' || grade === undefined ? null : Number(grade);
    const dbAbsence = absenceType === '' || absenceType === undefined ? null : absenceType;

    // Check if record exists
    const checkRes = await executeQuery('SELECT Id FROM Grades WHERE LessonId = @lessonId AND StudentId = @studentId', { lessonId, studentId });
    
    if (dbGrade === null && dbAbsence === null) {
      // Clear grade (delete record)
      if (checkRes.recordset.length > 0) {
        await executeQuery('DELETE FROM Grades WHERE LessonId = @lessonId AND StudentId = @studentId', { lessonId, studentId });
      }
    } else {
      if (checkRes.recordset.length > 0) {
        // Update
        await executeQuery(`
          UPDATE Grades 
          SET Grade = @grade, AbsenceType = @absenceType, InputTime = GETDATE()
          WHERE LessonId = @lessonId AND StudentId = @studentId
        `, { grade: dbGrade, absenceType: dbAbsence, lessonId, studentId });
      } else {
        // Insert
        await executeQuery(`
          INSERT INTO Grades (LessonId, StudentId, Grade, AbsenceType, InputTime)
          VALUES (@lessonId, @studentId, @grade, @absenceType, GETDATE())
        `, { grade: dbGrade, absenceType: dbAbsence, lessonId, studentId });
      }
    }

    // 2. Fetch subject name for notifications
    const subjectRes = await executeQuery('SELECT Name FROM Subjects WHERE Id = @subjectId', { subjectId: lesson.SubjectId });
    const subjectName = subjectRes.recordset[0]?.Name || '';

    // 3. Send Notification to Student (Push-уведомление)
    let notifyMessage = '';
    if (dbGrade) {
      notifyMessage = `Вам выставлена оценка ${dbGrade} по предмету ${subjectName}`;
    } else if (dbAbsence === 'ABSENT') {
      notifyMessage = `Вы отмечены как отсутствующий (Н) по предмету ${subjectName}`;
    } else if (dbAbsence === 'LATE') {
      notifyMessage = `Вы отмечены как опоздавший (О) по предмету ${subjectName}`;
    } else {
      notifyMessage = `Оценка/посещаемость по предмету ${subjectName} была изменена`;
    }

    await notificationBroker.send(studentId, notifyMessage);

    return new Response(JSON.stringify({ success: true, absenceType: dbAbsence, grade: dbGrade }), { status: 200 });
  } catch (err) {
    console.error('Failed to update grade:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
