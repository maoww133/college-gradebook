// app/student/lab/[id]/page.js
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function StudentLabDetails({ params }) {
  const labId = params.id;
  const router = useRouter();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPartners, setSelectedPartners] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadLab() {
      try {
        const res = await fetch(`/api/student/lab/${labId}`);
        const d = await res.json();
        setData(d);
        if (d.submission && d.submission.Teammates) {
          try {
            setSelectedPartners(JSON.parse(d.submission.Teammates));
          } catch (e) {
            console.error('Failed to parse teammates:', e);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadLab();
  }, [labId]);

  if (loading) {
    return <p className="text-secondary">Загрузка информации о лабораторной работе...</p>;
  }

  if (!data || data.error) {
    return <p className="text-secondary">Ошибка: {data?.error || 'Работа не найдена'}</p>;
  }

  const { lab, classmates, submission } = data;

  const handlePartnerToggle = (partnerId) => {
    setSelectedPartners(prev => 
      prev.includes(partnerId)
        ? prev.filter(id => id !== partnerId)
        : [...prev, partnerId]
    );
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUploadAndSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    if (!file && !submission) {
      setError('Пожалуйста, выберите файл решения.');
      return;
    }

    setSubmitting(true);

    try {
      let finalFileUrl = submission?.FileUrl || '';
      let finalFileName = submission?.FileName || '';

      // If a new file is selected, upload it first
      if (file) {
        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        const uploadRes = await fetch('/api/submissions/upload', {
          method: 'POST',
          body: formData
        });
        const uploadData = await uploadRes.json();

        if (!uploadRes.ok) {
          throw new Error(uploadData.error || 'Ошибка загрузки файла');
        }

        finalFileUrl = uploadData.fileUrl;
        finalFileName = uploadData.fileName;
        setUploading(false);
      }

      // Submit solution
      const submitRes = await fetch('/api/submissions/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          syllabusId: labId,
          fileUrl: finalFileUrl,
          fileName: finalFileName,
          teammates: selectedPartners
        })
      });
      const submitData = await submitRes.json();

      if (!submitRes.ok) {
        throw new Error(submitData.error || 'Ошибка сохранения решения');
      }

      setMessage('Работа успешно отправлена на проверку!');
      setFile(null);
      
      // Reload details to show updated submission
      const reloadRes = await fetch(`/api/student/lab/${labId}`);
      const reloadData = await reloadRes.json();
      setData(reloadData);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="app-header">
        <div>
          <span style={{ fontSize: '0.85rem', color: 'var(--primary-hover)' }}>🧪 {lab.SubjectName}</span>
          <h1>{lab.Title}</h1>
        </div>
        <Link href={`/student/subject/${lab.SubjectId}`} className="btn btn-secondary">
          ⬅ Назад к предмету
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px', alignItems: 'start' }}>
        
        {/* Left Column: Info & Upload */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Lab Specs */}
          <div className="glass-card">
            <h2>Описание лабораторной работы</h2>
            <p className="text-secondary" style={{ fontSize: '0.95rem', whiteSpace: 'pre-wrap' }}>
              {lab.Description || 'Описание отсутствует.'}
            </p>
            {lab.Deadline && (
              <div style={{ marginTop: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                📅 Срок сдачи (дедлайн): <strong style={{ color: 'var(--text-primary)' }}>{new Date(lab.Deadline).toLocaleDateString('ru-RU')}</strong>
              </div>
            )}
          </div>

          {/* Submission Form / Status */}
          <div className="glass-card">
            <h2>Отправить решение</h2>

            {message && (
              <div style={{ padding: '12px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', color: 'var(--success)', fontSize: '0.875rem', marginBottom: '20px' }}>
                {message}
              </div>
            )}
            {error && (
              <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '20px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleUploadAndSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Partner selection (if team work) */}
              {lab.IsTeamWork === true && (
                <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
                  <h3 style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>🤝 Выберите напарников (командная работа):</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px', maxHeight: '150px', overflowY: 'auto', paddingRight: '8px' }}>
                    {classmates.map(c => (
                      <label key={c.Id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer', padding: '6px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                        <input
                          type="checkbox"
                          checked={selectedPartners.includes(c.Id)}
                          onChange={() => handlePartnerToggle(c.Id)}
                          style={{ accentColor: 'var(--primary)' }}
                        />
                        {c.FullName}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload controls */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Прикрепить файл с решением (.zip, .pdf, .docx, .png):
                </label>
                
                <input
                  type="file"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  id="solution-file-upload"
                />
                
                <label 
                  htmlFor="solution-file-upload" 
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '30px',
                    border: '2px dashed var(--border-color)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: 'rgba(15, 23, 42, 0.2)',
                    transition: 'var(--transition)'
                  }}
                  className="upload-dropzone"
                >
                  <span style={{ fontSize: '1.8rem', marginBottom: '8px' }}>📁</span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    {file ? file.name : submission ? 'Заменить прикрепленный файл' : 'Выберите файл для загрузки'}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Нажмите для выбора'}
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary"
                style={{ width: '100%', padding: '12px' }}
              >
                {uploading ? 'Загрузка файла...' : submitting ? 'Отправка...' : submission ? 'Переотправить решение' : 'Отправить решение'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Status & Grading */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Status Box */}
          <div className="glass-card" style={{ textAlign: 'center', padding: '30px 20px' }}>
            <span className="text-secondary" style={{ fontSize: '0.85rem' }}>Текущий статус работы</span>
            <div style={{ margin: '16px 0' }}>
              {submission ? (
                submission.Grade !== null ? (
                  <div>
                    <span style={{ fontSize: '1.1rem', color: 'var(--success)', background: 'rgba(16, 185, 129, 0.1)', padding: '6px 16px', borderRadius: '20px', fontWeight: 600 }}>
                      Проверена
                    </span>
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                      <span className={`grade-badge grade-${submission.Grade}`} style={{ width: '60px', height: '60px', fontSize: '1.8rem' }}>
                        {submission.Grade}
                      </span>
                    </div>
                  </div>
                ) : (
                  <span style={{ fontSize: '1.1rem', color: 'var(--warning)', background: 'rgba(245, 158, 11, 0.1)', padding: '6px 16px', borderRadius: '20px', fontWeight: 600 }}>
                    На проверке
                  </span>
                )
              ) : (
                <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)', background: 'rgba(255, 255, 255, 0.05)', padding: '6px 16px', borderRadius: '20px', fontWeight: 600 }}>
                  Не сдана
                </span>
              )}
            </div>

            {submission && (
              <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '20px', paddingTop: '20px', textAlign: 'left', fontSize: '0.85rem' }}>
                <p style={{ color: 'var(--text-muted)', marginBottom: '8px' }}>Отправленный файл:</p>
                <a 
                  href={submission.FileUrl} 
                  download 
                  target="_blank" 
                  rel="noreferrer"
                  style={{ color: 'var(--primary-hover)', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}
                >
                  📥 {submission.FileName}
                </a>
                <p style={{ color: 'var(--text-muted)', marginTop: '12px' }}>
                  Дата отправки: {new Date(submission.SubmittedAt).toLocaleDateString('ru-RU')}
                </p>
              </div>
            )}
          </div>

          {/* Teacher Comment */}
          {submission && (
            <div className="glass-card">
              <h3>Комментарий преподавателя</h3>
              {submission.Comment ? (
                <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', borderLeft: '3px solid var(--primary)', fontSize: '0.9rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
                  &quot;{submission.Comment}&quot;
                </div>
              ) : (
                <p className="text-secondary" style={{ fontSize: '0.85rem' }}>
                  Преподаватель пока не оставил комментарий к вашей работе.
                </p>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
