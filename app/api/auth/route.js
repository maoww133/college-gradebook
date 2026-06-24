// app/api/auth/route.js
import { executeQuery } from '@/lib/db';
import { signToken, verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

// Login Endpoint
export async function POST(request) {
  try {
    const { username, password } = await request.json();
    
    if (!username || !password) {
      return new Response(JSON.stringify({ error: 'Имя пользователя и пароль обязательны' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Query database for the user
    const result = await executeQuery(
      'SELECT Id, Username, PasswordHash, Role, FullName, GroupId, IsExpelled, IsNew FROM Users WHERE Username = @username',
      { username }
    );

    const user = result.recordset[0];

    if (!user || user.IsExpelled === true) {
      return new Response(JSON.stringify({ error: 'Неверное имя пользователя или пользователь отчислен' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Direct comparison for mock database simplicity (passwords are stored as plain text in seed data)
    if (user.PasswordHash !== password) {
      return new Response(JSON.stringify({ error: 'Неверный пароль' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Generate JWT token
    const token = signToken(user);

    // Set cookie
    const cookieStore = cookies();
    cookieStore.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 1 day
      path: '/'
    });

    return new Response(JSON.stringify({ success: true, role: user.Role, fullName: user.FullName }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error('Login error:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Get Current User / Logout endpoint
export async function GET() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return new Response(JSON.stringify({ user: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return new Response(JSON.stringify({ user: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ user: decoded }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Logout endpoint
export async function DELETE() {
  const cookieStore = cookies();
  cookieStore.delete('token');
  
  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
