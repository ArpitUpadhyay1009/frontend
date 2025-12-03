"use client";
import { useEffect, useState, FormEvent, use } from "react";

interface Book {
  id: number;
  title: string;
  authors?: string;
  description?: string;
  cover_url?: string | null;
}

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // form state
  const [title, setTitle] = useState<string>("");
  const [authors, setAuthors] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [coverUrl, setCoverUrl] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);

  const API = process.env.NEXT_PUBLIC_API_URL as string;

  useEffect(() => {
    fetchBooks();
  }, []);

  async function fetchBooks() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/books/`);
      const data: Book[] = await res.json();
      setBooks(data);
    } catch (err) {
      console.error("Failed to fetch books", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim()) {
      alert("Title is required");
      return;
    }

    setSaving(true);

    const payload = {
      title: title.trim(),
      authors: authors.trim(),
      description: description.trim(),
      cover_url: coverUrl.trim() || null,
    };

    try {
      const res = await fetch(`${API}/books/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`${res.status} ${errText}`);
      }

      const created: Book = await res.json();
      setBooks((prev) => [created, ...prev]);

      // reset form fields
      setTitle("");
      setAuthors("");
      setDescription("");
      setCoverUrl("");
    } catch (err) {
      console.error("Create book failed", err);
      alert("Failed to create book. Check console for details.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ padding: 20, fontFamily: "system-ui, sans-serif" }}>
      <h1>Booktracker — Books</h1>

      <section style={{ marginBottom: 20 }}>
        <h2>Add a book</h2>
        <form
          onSubmit={handleSubmit}
          style={{ display: "grid", gap: 8, maxWidth: 600 }}
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title *"
            required
          />

          <input
            value={authors}
            onChange={(e) => setAuthors(e.target.value)}
            placeholder="Authors (comma separated)"
          />

          <input
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            placeholder="Cover image URL (optional)"
          />

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            rows={4}
          />

          <button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Add Book"}
          </button>
        </form>
      </section>

      <section>
        <h2>All books</h2>

        {loading ? (
          <div>Loading books…</div>
        ) : books.length === 0 ? (
          <div>No books yet — add one above or use Django admin.</div>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {books.map((b) => (
              <li
                key={b.id}
                style={{
                  marginBottom: 16,
                  borderBottom: "1px solid #eee",
                  paddingBottom: 12,
                }}
              >
                <div style={{ display: "flex", gap: 12 }}>
                  {b.cover_url ? (
                    <img
                      src={b.cover_url}
                      alt={b.title}
                      style={{ height: 120, objectFit: "cover" }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 80,
                        height: 120,
                        background: "#f4f4f4",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      No cover
                    </div>
                  )}

                  <div>
                    <h3 style={{ margin: 0 }}>{b.title}</h3>
                    {b.authors && (
                      <div style={{ color: "#555" }}>{b.authors}</div>
                    )}
                    {b.description && (
                      <p style={{ marginTop: 8 }}>{b.description}</p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
