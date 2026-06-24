// app/api/submissions/submit/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';
import { notificationBroker } from '@/lib/notifications';

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'STUDENT') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { syllabusId, fileUrl, fileName, teammates } = await request.json();

    if (!syllabusId || !fileUrl || !fileName) {
      return new Response(JSON.stringify({ error: 'Не все обязательные поля заполнены' }), { status: 400 });
    }

    // Convert teammates array to a JSON string or NULL
    const teammatesJson = teammates && teammates.length > 0 
      ? JSON.stringify(teammates) 
      : null;

    // Check if a submission already exists
    // The submission can exist where StudentId = studentId, OR where this student is listed in Teammates
    const searchPattern = `%"${user.id}"%`;
    const searchPatternAlt = `%[${user.id}]%`;
    const searchPatternRaw = `%${user.id}%`;

    const checkRes = await executeQuery(`
      SELECT Id FROM LabSubmissions 
      WHERE SyllabusId = @syllabusId AND (
        StudentId = @studentId 
        OR Teammates LIKE @pattern 
        OR Teammates LIKE @patternAlt 
        OR Teammates LIKE @patternRaw
      )
    `, { 
      syllabusId, 
      studentId: user.id, 
      pattern: searchPattern, 
      patternAlt: searchPatternAlt, 
      patternRaw: searchPatternRaw 
    });

    let submissionId;
    
    if (checkRes.recordset.length > 0) {
      // Update existing submission
      submissionId = checkRes.recordset[0].Id;
      await executeQuery(`
        UPDATE LabSubmissions 
        SET FileUrl = @fileUrl, FileName = @fileName, SubmittedAt = GETDATE(), Teammates = @teammates, Grade = NULL, Comment = NULL
        WHERE Id = @submissionId
      `, { 
        fileUrl, 
        fileName, 
        teammates: teammatesJson, 
        submissionId 
      });
    } else {
      // Create new submission
      const insertRes = await executeQuery(`
        INSERT INTO LabSubmissions (SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates)
        OUTPUT INSERTED.Id
        VALUES (@syllabusId, @studentId, @fileUrl, @fileName, GETDATE(), NULL, NULL, @teammates)
      `, { 
        syllabusId, 
        studentId: user.id, 
        fileUrl, 
        fileName, 
        teammates: teammatesJson 
      });
      submissionId = insertRes.recordset[0].Id;
    }

    // Notify teachers about this submission
    const labInfoRes = await executeQuery(`
      SELECT Syl.Title, Subj.Name AS SubjectName
      FROM Syllabus Syl
      JOIN Subjects Subj ON Syl.SubjectId = Subj.Id
      WHERE Syl.Id = @syllabusId
    `, { syllabusId });
    
    const labTitle = labInfoRes.recordset[0]?.Title || 'Лабораторная работа';
    const subjectName = labInfoRes.recordset[0]?.SubjectName || '';

    const teachersRes = await executeQuery("SELECT Id FROM Users WHERE Role = 'TEACHER'");
    const message = `Студент ${user.fullName} сдал работу "${labTitle}" по предмету ${subjectName}`;
    
    for (const teacher of teachersRes.recordset) {
      await notificationBroker.send(teacher.Id, message);
    }

    return new Response(JSON.stringify({ success: true, submissionId }), { status: 200 });
  } catch (err) {
    console.error('Submission error:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера при отправке работы' }), { status: 500 });
  }
}
