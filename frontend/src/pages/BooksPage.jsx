import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { libraryApi } from "../api/client";
import ResponsiveModal from "../components/ResponsiveModal";

const EMPTY_BOOK = {
  title: "",
  author: "",
  category: "fiction",
  quantity: 1,
  borrowing_fee: "1.00",
};

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState(EMPTY_BOOK);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadBooks = useCallback(async (query = "") => {
    setLoading(true);
    setError("");
    try {
      const data = await libraryApi.listBooks(query);
      setBooks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBooks();
    libraryApi.getChoices().then((res) => setCategories(res.categories || [])).catch(() => {});
  }, [loadBooks]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadBooks(search);
  };

  const openAddModal = () => {
    setEditingBook(null);
    setForm({ ...EMPTY_BOOK, category: categories[0]?.value || "fiction" });
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setForm({
      title: book.title,
      author: book.author,
      category: book.category,
      quantity: book.quantity,
      borrowing_fee: book.borrowing_fee,
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const payload = { ...form, quantity: Number(form.quantity) };
      if (editingBook) {
        await libraryApi.updateBook(editingBook.id, payload);
      } else {
        await libraryApi.createBook(payload);
      }
      setModalOpen(false);
      await loadBooks(search);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book) => {
    if (!window.confirm(`Remove "${book.title}"?`)) return;
    try {
      await libraryApi.deleteBook(book.id);
      await loadBooks(search);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="card lms-card">
      <div className="card-header bg-white border-bottom py-3">
        <div className="row g-2 align-items-center justify-content-between">
          <div className="col-12 col-lg-auto">
            <h5 className="mb-0 fw-semibold">Books List</h5>
          </div>
          <div className="col-12 col-lg-auto">
            <div className="d-flex flex-column flex-md-row gap-2">
              <form className="d-flex gap-2 flex-grow-1" onSubmit={handleSearch}>
                <input
                  type="search"
                  className="form-control"
                  placeholder="Search title or author..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button className="btn btn-outline-primary flex-shrink-0" type="submit">
                  Search
                </button>
              </form>
              <div className="d-grid d-sm-flex gap-2" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <button type="button" className="btn btn-primary" onClick={openAddModal}>
                  <i className="bi bi-plus-lg" />
                  Add Book
                </button>
                <Link to="/lend-book" className="btn btn-success">
                  Lend Book
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card-body p-3 p-md-4">
        {error && <div className="alert alert-danger">{error}</div>}
        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" />
          </div>
        ) : books.length === 0 ? (
          <div className="text-center text-muted py-4">No books found.</div>
        ) : (
          <>
            {/* Phone card list */}
            <div className="d-flex flex-column gap-3 d-md-none">
              {books.map((book) => (
                <div key={book.id} className="lms-mobile-item">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div className="min-width-0">
                      <div className="fw-semibold">{book.title}</div>
                      <div className="text-muted small">
                        {book.author} • <span className="text-capitalize">{book.category}</span>
                      </div>
                    </div>
                    <span
                      className={`badge flex-shrink-0 ${
                        book.status === "available"
                          ? "bg-success-subtle text-success"
                          : "bg-danger-subtle text-danger"
                      }`}
                    >
                      {book.status === "available" ? "Available" : "Out of Stock"}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between small text-muted mt-2 pt-2 border-top">
                    <span>Fee: Ksh {Number(book.borrowing_fee).toFixed(2)}</span>
                    <span>Qty: {book.quantity}</span>
                  </div>

                  <div className="d-grid gap-2 mt-3" style={{ gridTemplateColumns: "1fr 1fr" }}>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => openEditModal(book)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(book)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop table */}
            <div className="table-responsive d-none d-md-block">
              <table className="table table-striped align-middle mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Fee</th>
                    <th>Qty</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book, idx) => (
                    <tr key={book.id}>
                      <td>{idx + 1}</td>
                      <td className="fw-medium">{book.title}</td>
                      <td>{book.author}</td>
                      <td className="text-capitalize">{book.category}</td>
                      <td>Ksh {Number(book.borrowing_fee).toFixed(2)}</td>
                      <td>{book.quantity}</td>
                      <td>
                        <span
                          className={`badge ${
                            book.status === "available"
                              ? "bg-success-subtle text-success"
                              : "bg-danger-subtle text-danger"
                          }`}
                        >
                          {book.status === "available" ? "Available" : "Not Available"}
                        </span>
                      </td>
                      <td className="text-end text-nowrap">
                        <div className="btn-group btn-group-sm">
                          <button type="button" className="btn btn-primary" onClick={() => openEditModal(book)}>
                            Edit
                          </button>
                          <button type="button" className="btn btn-danger" onClick={() => handleDelete(book)}>
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {modalOpen && (
        <ResponsiveModal
          title={editingBook ? "Edit Book" : "Add Book"}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSave}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>
            </>
          }
        >
          {formError && <div className="alert alert-danger py-2">{formError}</div>}
          <div className="mb-3">
            <label className="form-label" htmlFor="book-title">
              Title
            </label>
            <input
              id="book-title"
              type="text"
              className="form-control"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="book-author">
              Author
            </label>
            <input
              id="book-author"
              type="text"
              className="form-control"
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="book-category">
              Category
            </label>
            <select
              id="book-category"
              className="form-select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
          <div className="row g-3">
            <div className="col-12 col-sm-6">
              <label className="form-label" htmlFor="book-quantity">
                Quantity
              </label>
              <input
                id="book-quantity"
                type="number"
                inputMode="numeric"
                min="0"
                className="form-control"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                required
              />
            </div>
            <div className="col-12 col-sm-6">
              <label className="form-label" htmlFor="book-fee">
                Borrowing Fee (Ksh)
              </label>
              <input
                id="book-fee"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="1.00"
                className="form-control"
                value={form.borrowing_fee}
                onChange={(e) => setForm({ ...form, borrowing_fee: e.target.value })}
                required
              />
            </div>
          </div>
        </ResponsiveModal>
      )}
    </div>
  );
}
