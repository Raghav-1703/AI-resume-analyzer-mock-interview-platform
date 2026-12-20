import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import EmptyState from '../components/dashboard/EmptyState.jsx';
import { useToast } from '../context/ToastContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import {
  deleteResume,
  getResume,
  getResumes,
  uploadResume,
} from '../services/resumeService.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function Resumes() {
  usePageTitle('Resumes');
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [resumes, setResumes] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // View extracted text modal state
  const [selectedResume, setSelectedResume] = useState(null);
  const [loadingModal, setLoadingModal] = useState(false);

  // Delete confirmation modal state
  const [resumeToDelete, setResumeToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchResumes() {
      try {
        const data = await getResumes();
        if (isMounted) {
          setResumes(data.resumes || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.error || 'Failed to load your resumes.'
          );
        }
      } finally {
        if (isMounted) {
          setLoadingList(false);
        }
      }
    }

    fetchResumes();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedResume(null);
        if (!deleting) setResumeToDelete(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleting]);

  const validateAndUpload = async (file) => {
    if (!file) return;
    setError('');
    setSuccess('');

    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError('Only PDF files are allowed. Please select a .pdf resume.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('File is too large. Maximum allowed size is 5 MB.');
      return;
    }

    setUploading(true);
    try {
      const data = await uploadResume(file);
      setResumes((prev) => [data.resume, ...prev]);
      setSuccess(`"${data.resume.file_name}" uploaded and parsed successfully.`);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Failed to upload resume. Please try again.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    validateAndUpload(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    validateAndUpload(file);
  };

  const handleView = async (id) => {
    setError('');
    setLoadingModal(true);
    try {
      const data = await getResume(id);
      setSelectedResume(data.resume);
    } catch (err) {
      setError(
        err.response?.data?.error || 'Could not load extracted resume text.'
      );
    } finally {
      setLoadingModal(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!resumeToDelete) return;
    setError('');
    setSuccess('');
    setDeleting(true);
    try {
      await deleteResume(resumeToDelete.id);
      setResumes((prev) =>
        prev.filter((item) => item.id !== resumeToDelete.id)
      );
      if (selectedResume?.id === resumeToDelete.id) {
        setSelectedResume(null);
      }
      setSuccess(`"${resumeToDelete.file_name}" deleted.`);
      showToast(`"${resumeToDelete.file_name}" deleted`);
      setResumeToDelete(null);
    } catch (err) {
      const msg =
        err.response?.data?.error || 'Failed to delete resume. Please try again.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <section>
        <h2 className="text-3xl font-bold tracking-tight text-ink-heading dark:text-slate-100">
          Your Resumes
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400 sm:text-base">
          Upload a text-based PDF resume (up to 5 MB) to extract its text and
          manage your history.
        </p>
      </section>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <span className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
            className="text-red-500 hover:text-red-700 dark:hover:text-red-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          <span className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{success}</span>
          </span>
          <button
            type="button"
            onClick={() => setSuccess('')}
            aria-label="Dismiss message"
            className="text-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Drag-and-drop upload zone */}
      <section className="card p-6">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
            dragActive
              ? 'border-primary-blue bg-badge-bg/50 dark:border-primary-cyan dark:bg-primary-cyan/10'
              : 'border-slate-300 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-900/40'
          }`}
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-gradient text-white shadow-soft">
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <UploadCloud className="h-6 w-6" />
            )}
          </div>

          <h3 className="text-base font-semibold text-ink-heading dark:text-slate-100">
            {uploading
              ? 'Uploading and extracting text...'
              : 'Drag and drop your PDF resume here'}
          </h3>
          <p className="mt-1 text-sm text-ink-muted dark:text-slate-400">
            PDF only, maximum size 5 MB
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? 'Processing...' : 'Browse file'}
          </button>
        </div>
      </section>

      {/* Resume history */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Resume History
          </h3>
          <span className="text-sm text-ink-muted dark:text-slate-400">
            {resumes.length} {resumes.length === 1 ? 'resume' : 'resumes'}
          </span>
        </div>

        {loadingList ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2].map((item) => (
              <div key={item} className="card animate-pulse space-y-3 p-6">
                <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-3 w-36 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-12 w-full rounded bg-slate-200 dark:bg-slate-700" />
                <div className="flex gap-2 pt-2">
                  <div className="h-9 w-20 rounded-xl bg-slate-200 dark:bg-slate-700" />
                  <div className="h-9 w-20 rounded-xl bg-slate-200 dark:bg-slate-700" />
                </div>
              </div>
            ))}
          </div>
        ) : resumes.length === 0 ? (
          <div className="card p-6">
            <EmptyState
              icon={FileText}
              title="No resumes uploaded yet"
              description="Upload your first PDF resume above to extract its text and keep track of your versions."
              buttonLabel="Browse file"
              onClick={() => fileInputRef.current?.click()}
            />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {resumes.map((resume) => (
              <article
                key={resume.id}
                className="card flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-base font-semibold text-ink-heading dark:text-slate-100">
                        {resume.file_name}
                      </h4>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(resume.created_at)}
                        </span>
                        {resume.page_count && (
                          <span>
                            {resume.page_count}{' '}
                            {resume.page_count === 1 ? 'page' : 'pages'}
                          </span>
                        )}
                        {resume.has_review && resume.review_score != null && (
                          <span className="rounded-full bg-badge-bg px-2 py-0.5 text-[11px] font-semibold text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                            Score: {resume.review_score}/100
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {resume.preview && (
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-body dark:text-slate-300">
                      {resume.preview}
                      {resume.preview.length >= 200 ? '...' : ''}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-200/60 pt-4 dark:border-slate-700/60">
                  <Link
                    to={`/resumes/${resume.id}/review`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary-gradient px-3.5 py-2 text-xs font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {resume.has_review ? 'View Review' : 'Analyze with AI'}
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleView(resume.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/60 bg-white px-3.5 py-2 text-xs font-semibold text-ink-heading transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>

                  <button
                    type="button"
                    onClick={() => setResumeToDelete(resume)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/50 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Loading overlay when opening view modal */}
      {loadingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
          <div className="card flex items-center gap-3 px-6 py-4">
            <Loader2 className="h-5 w-5 animate-spin text-badge-text dark:text-primary-cyan" />
            <span className="text-sm font-medium text-ink-heading dark:text-slate-100">
              Loading extracted text...
            </span>
          </div>
        </div>
      )}

      {/* View extracted text modal */}
      {selectedResume && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            aria-hidden="true"
            onClick={() => setSelectedResume(null)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
          />

          <div className="card relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/60 px-6 py-4 dark:border-slate-700/60">
              <div className="min-w-0">
                <h3
                  id="resume-modal-title"
                  className="truncate text-lg font-semibold text-ink-heading dark:text-slate-100"
                >
                  {selectedResume.file_name}
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted dark:text-slate-400">
                  Uploaded {formatDate(selectedResume.created_at)}
                  {selectedResume.page_count
                    ? ` • ${selectedResume.page_count} ${selectedResume.page_count === 1 ? 'page' : 'pages'}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResume(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-slate-100 hover:text-ink-heading dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-ink-body dark:text-slate-300">
                {selectedResume.extracted_text}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {resumeToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            aria-hidden="true"
            onClick={() => !deleting && setResumeToDelete(null)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
          />

          <div className="card relative z-10 w-full max-w-md p-6">
            <h3
              id="delete-modal-title"
              className="text-lg font-semibold text-ink-heading dark:text-slate-100"
            >
              Delete resume?
            </h3>
            <p className="mt-2 text-sm text-ink-muted dark:text-slate-400">
              Are you sure you want to delete{' '}
              <span className="font-medium text-ink-heading dark:text-slate-100">
                {resumeToDelete.file_name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setResumeToDelete(null)}
                className="rounded-xl border border-slate-200/60 bg-white px-4 py-2 text-sm font-medium text-ink-body transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
