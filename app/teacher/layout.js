// app/teacher/layout.js
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import TeacherSidebar from '@/components/TeacherSidebar';
import NotificationListener from '@/components/NotificationListener';

export const metadata = {
  title: 'Панель преподавателя | Электронный журнал',
  description: 'Панель управления для выставления оценок, посещаемости, добавления уроков и аналитики успеваемости.',
};

export default async function TeacherLayout({ children }) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'TEACHER') {
    redirect('/');
  }

  return (
    <div className="app-container">
      <TeacherSidebar />
      <main className="main-content">
        {children}
      </main>
      <NotificationListener />
    </div>
  );
}
