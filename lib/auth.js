// lib/auth.js
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'gradebook_secret_key_123_change_in_prod';

export function signToken(user) {
  return jwt.sign(
    {
      id: user.Id,
      username: user.Username,
      fullName: user.FullName,
      role: user.Role,
      groupId: user.GroupId
    },
    JWT_SECRET,
    { expiresIn: '1d' }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

// Next.js App Router helper to get current user from cookies in Server Components / API Routes
export async function getCurrentUser() {
  const { cookies } = await import('next/headers');
  const cookieStore = cookies();
  const token = cookieStore.get('token')?.value;
  
  if (!token) return null;
  return verifyToken(token);
}
