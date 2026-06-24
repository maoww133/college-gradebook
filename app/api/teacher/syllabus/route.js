// app/api/teacher/syllabus/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

export async function GET(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get('subjectId');

    if (!subjectId) {
      return new Response(JSON.stringify({ error: 'Параметр subjectId обязателен' }), { status: 400 });
    }

    const result = await executeQuery(`
      SELECT Id, SubjectId, Type, Title, Description, Deadline, FileUrl, IsTeamWork
      FROM Syllabus
      WHERE SubjectId = @subjectId
      ORDER BY Id ASC
    `, { subjectId });

    return new Response(JSON.stringify({ syllabus: result.recordset }), { status: 200 });
  } catch (err) {
    console.error('Failed to load syllabus:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { subjectId, type, title, description, deadline, fileUrl, isTeamWork } = await request.json();

    if (!subjectId || !type || !title) {
      return new Response(JSON.stringify({ error: 'Заполните обязательные поля (предмет, тип, название)' }), { status: 400 });
    }

    const dbDeadline = deadline === '' ? null : deadline;
    const dbFileUrl = fileUrl === '' ? null : fileUrl;
    const dbIsTeamWork = isTeamWork === true ? 1 : 0;

    const result = await executeQuery(`
      INSERT INTO Syllabus (SubjectId, Type, Title, Description, Deadline, FileUrl, IsTeamWork)
      OUTPUT INSERTED.Id
      VALUES (@subjectId, @type, @title, @description, @dbDeadline, @dbFileUrl, @dbIsTeamWork)
    `, { 
      subjectId, 
      type, 
      title, 
      description, 
      dbDeadline, 
      dbFileUrl, 
      dbIsTeamWork 
    });

    const newId = result.recordset[0].Id;

    return new Response(JSON.stringify({ success: true, id: newId }), { status: 200 });
  } catch (err) {
    console.error('Failed to create syllabus item:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return new Response(JSON.stringify({ error: 'Параметр id обязателен' }), { status: 400 });
    }

    await executeQuery('DELETE FROM Syllabus WHERE Id = @id', { id });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    console.error('Failed to delete syllabus item:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
