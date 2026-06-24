// app/api/teacher/submissions/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';
import { notificationBroker } from '@/lib/notifications';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    // Fetch all student lab submissions
    const result = await executeQuery(`
      SELECT Sub.Id, Sub.SyllabusId, Sub.StudentId, Sub.FileUrl, Sub.FileName, Sub.SubmittedAt, Sub.Grade, Sub.Comment, Sub.Teammates,
             U.FullName AS StudentName, G.Name AS GroupName,
             Syl.Title AS LabTitle, Subj.Name AS SubjectName
      FROM LabSubmissions Sub
      JOIN Users U ON Sub.StudentId = U.Id
      JOIN Groups G ON U.GroupId = G.Id
      JOIN Syllabus Syl ON Sub.SyllabusId = Syl.Id
      JOIN Subjects Subj ON Syl.SubjectId = Subj.Id
      ORDER BY Sub.SubmittedAt DESC
    `);

    return new Response(JSON.stringify({ submissions: result.recordset }), { status: 200 });
  } catch (err) {
    console.error('Failed to load submissions:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}

// Grade lab submission
export async function PUT(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { submissionId, grade, comment } = await request.json();

    if (!submissionId || grade === undefined) {
      return new Response(JSON.stringify({ error: 'Параметры submissionId и grade обязательны' }), { status: 400 });
    }

    // 1. Fetch submission details to identify student(s) and syllabus item
    const subRes = await executeQuery(`
      SELECT Sub.StudentId, Sub.Teammates, Syl.Title, Subj.Name AS SubjectName
      FROM LabSubmissions Sub
      JOIN Syllabus Syl ON Sub.SyllabusId = Syl.Id
      JOIN Subjects Subj ON Syl.SubjectId = Subj.Id
      WHERE Sub.Id = @submissionId
    `, { submissionId });
    
    const submission = subRes.recordset[0];
    if (!submission) {
      return new Response(JSON.stringify({ error: 'Сдача не найдена' }), { status: 404 });
    }

    const dbGrade = grade === '' || grade === null ? null : Number(grade);
    const dbComment = comment === '' ? null : comment;

    // 2. Update submission
    await executeQuery(`
      UPDATE LabSubmissions 
      SET Grade = @grade, Comment = @comment
      WHERE Id = @submissionId
    `, { grade: dbGrade, comment: dbComment, submissionId });

    // 3. Notify the main student who submitted
    const message = `Преподаватель проверил вашу работу "${submission.Title}" по предмету ${submission.SubjectName}. Оценка: ${dbGrade || 'без оценки'}`;
    await notificationBroker.send(submission.StudentId, message);

    // 4. Notify teammates if it's a team work
    if (submission.Teammates) {
      try {
        const teammatesIds = JSON.parse(submission.Teammates);
        if (Array.isArray(teammatesIds)) {
          for (const partnerId of teammatesIds) {
            await notificationBroker.send(Number(partnerId), message);
          }
        }
      } catch (e) {
        console.error('Failed to parse teammates list:', e);
      }
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    console.error('Failed to grade submission:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
