import { useEffect, useMemo, useState } from 'react';
import { BookOpenText, Loader2, Pencil, Plus, RefreshCw, Save, Trash2, X } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || '';

const initialForm = {
  title: '',
  category: '',
  content: ''
};

function formatDate(value) {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

function App() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const totalCategories = useMemo(() => {
    return new Set(notes.map((note) => note.category).filter(Boolean)).size;
  }, [notes]);

  async function loadNotes() {
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/notes`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not load notes.');
      }

      setNotes(data.notes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotes();
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startEdit(note) {
    setEditingId(note.id);
    setForm({
      title: note.title,
      category: note.category || '',
      content: note.content
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(initialForm);
  }

  async function saveNote(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    const isEditing = Boolean(editingId);

    try {
      const response = await fetch(`${API_BASE}/api/notes${isEditing ? `/${editingId}` : ''}`, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not save note.');
      }

      if (isEditing) {
        setNotes((current) => current.map((note) => (note.id === editingId ? data.note : note)));
      } else {
        setNotes((current) => [data.note, ...current]);
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteNote(id) {
    setError('');
    setDeletingId(id);

    try {
      const response = await fetch(`${API_BASE}/api/notes/${id}`, {
        method: 'DELETE'
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete note.');
      }

      setNotes((current) => current.filter((note) => note.id !== id));
      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="app-shell">
      <section className="workspace" aria-labelledby="app-title">
        <header className="topbar">
          <div className="brand-lockup">
            <span className="brand-mark" aria-hidden="true">
              <BookOpenText size={24} />
            </span>
            <div>
              <h1 id="app-title">Study Notes</h1>
              <p>{notes.length} notes · {totalCategories} categories</p>
            </div>
          </div>

          <button className="icon-button" type="button" onClick={loadNotes} aria-label="Refresh notes">
            {loading ? <Loader2 className="spin" size={18} /> : <RefreshCw size={18} />}
          </button>
        </header>

        <div className="content-grid">
          <form className="note-form" onSubmit={saveNote}>
            <div className="form-header">
              <h2>{editingId ? 'Edit note' : 'New note'}</h2>
              {editingId && (
                <button className="text-button" type="button" onClick={resetForm}>
                  <X size={16} />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              maxLength={120}
              onChange={updateField}
              placeholder="Database indexing"
              required
              type="text"
              value={form.title}
            />

            <label htmlFor="category">Category</label>
            <input
              id="category"
              name="category"
              maxLength={80}
              onChange={updateField}
              placeholder="Backend"
              type="text"
              value={form.category}
            />

            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              name="content"
              onChange={updateField}
              placeholder="Write the key idea here..."
              required
              rows="8"
              value={form.content}
            />

            <button className="primary-button" disabled={saving} type="submit">
              {saving ? <Loader2 className="spin" size={18} /> : editingId ? <Save size={18} /> : <Plus size={18} />}
              <span>{saving ? 'Saving' : editingId ? 'Save changes' : 'Add note'}</span>
            </button>
          </form>

          <section className="notes-panel" aria-live="polite">
            {error && <div className="alert">{error}</div>}

            {loading && (
              <div className="state-block">
                <Loader2 className="spin" size={28} />
                <p>Loading notes</p>
              </div>
            )}

            {!loading && notes.length === 0 && (
              <div className="state-block">
                <BookOpenText size={36} />
                <p>No notes yet</p>
              </div>
            )}

            {!loading && notes.length > 0 && (
              <div className="notes-list">
                {notes.map((note) => (
                  <article className="note-card" key={note.id}>
                    <div className="note-card-header">
                      <div>
                        <h2>{note.title}</h2>
                        <p>{formatDate(note.created_at)}</p>
                      </div>
                      <div className="card-actions">
                        <button
                          className="edit-button"
                          disabled={deletingId === note.id}
                          onClick={() => startEdit(note)}
                          type="button"
                          aria-label={`Edit ${note.title}`}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          className="danger-button"
                          disabled={deletingId === note.id}
                          onClick={() => deleteNote(note.id)}
                          type="button"
                          aria-label={`Delete ${note.title}`}
                        >
                          {deletingId === note.id ? <Loader2 className="spin" size={17} /> : <Trash2 size={17} />}
                        </button>
                      </div>
                    </div>

                    {note.category && <span className="category-chip">{note.category}</span>}
                    <p className="note-content">{note.content}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

export default App;
