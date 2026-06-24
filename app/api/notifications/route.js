// app/api/notifications/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const result = await executeQuery(
      'SELECT Id, Message, IsRead, CreatedAt FROM Notifications WHERE UserId = @userId ORDER BY CreatedAt DESC',
      { userId: user.id }
    );

    return new Response(JSON.stringify({ notifications: result.recordset }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}

// Mark notifications as read
export async function PUT(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { id } = body;

    if (id) {
      await executeQuery(
        'UPDATE Notifications SET IsRead = 1 WHERE Id = @id AND UserId = @userId',
        { id, userId: user.id }
      );
    } else {
      await executeQuery(
        'UPDATE Notifications SET IsRead = 1 WHERE UserId = @userId',
        { userId: user.id }
      );
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
