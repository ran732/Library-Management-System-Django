import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { libraryApi } from "../api/client";

export default function LendBookPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const today = new Date().toISOString().split("T")[0];

  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [bookFilter, setBookFilter] = useState("");
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [selectedMember, setSelectedMember] = useState(memberId || "");
  const [selectedBooks, setSelectedBooks] = useState([]);
  const [returnDate, setReturnDate] = useState("");
  const [fine, setFine] = useState("0.00");
  const [paymentMethod, setPaymentMethod] = useState("cash");

  useEffect(() => {
    Promise.all([libraryApi.listMembers(), libraryApi.listBooks("", true), libraryApi.getChoices()])
      .then(([membersData, booksData, choicesData]) => {
        setMembers(membersData);
        setBooks(booksData);
        const methods = choicesData.payment_methods || [];
        setPaymentMethods(methods);
        if (!memberId && membersData.length > 0) {
          setSelectedMember(membersData[0].id);
        }
        if (methods.length > 0) {
          setPaymentMethod(methods[0].value);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [memberId]);

  const toggleBook = (bookId) => {
    setSelectedBooks((prev) =>
      prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [...prev, bookId]
    );
  };

  const filteredBooks = books.filter((b) => {
    if (!bookFilter.trim()) return true;
    const q = bookFilter.toLowerCase();
    return b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
  });

  const totalFee = books
    .filter((b) => selectedBooks.includes(b.id))
    .reduce((sum, b) => sum + Number(b.borrowing_fee), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedBooks.length === 0) {
      setError("Please select at least one book.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await libraryApi.lendBooks({
        member: selectedMember,
        books: selectedBooks,
        return_date: returnDate,
        fine,
        payment_method: paymentMethod,
      });
      navigate("/lent-books");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div className="card lms-card w-100 mx-auto" style={{ maxWidth: 760 }}>
      <div className="card-header bg-white border-bottom py-3">
        <h5 className="mb-0 fw-semibold">Lend Books</h5>
      </div>
      <div className="card-body p-3 p-md-4">
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-medium" htmlFor="lend-member">
              Member
            </label>
            <select
              id="lend-member"
              className="form-select"
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              disabled={Boolean(memberId)}
              required
            >
              <option value="">Select Member</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.email})
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2 gap-2">
              <label className="form-label fw-medium mb-0" htmlFor="lend-book-filter">
                Available Books
              </label>
              <span className="text-muted small">{selectedBooks.length} selected</span>
            </div>
            <input
              id="lend-book-filter"
              type="search"
              className="form-control mb-2"
              placeholder="Filter available books by title or author..."
              value={bookFilter}
              onChange={(e) => setBookFilter(e.target.value)}
            />
            <div className="lms-book-picker">
              {filteredBooks.length === 0 ? (
                <div className="text-muted p-2">No matching available books found.</div>
              ) : (
                filteredBooks.map((book) => (
                  <label
                    key={book.id}
                    className="lms-book-option d-flex flex-wrap align-items-center justify-content-between gap-2 w-100"
                  >
                    <div className="form-check mb-0 flex-grow-1">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={selectedBooks.includes(book.id)}
                        onChange={() => toggleBook(book.id)}
                      />
                      <span className="form-check-label fw-medium">
                        {book.title} <span className="text-muted fw-normal">by {book.author}</span>
                      </span>
                    </div>
                    <span className="badge bg-light text-dark border flex-shrink-0">
                      Ksh {Number(book.borrowing_fee).toFixed(2)} • {book.quantity} left
                    </span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-md-4">
              <label className="form-label fw-medium" htmlFor="lend-return-date">
                Return Date
              </label>
              <input
                id="lend-return-date"
                type="date"
                className="form-control"
                min={today}
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                required
              />
            </div>
            <div className="col-12 col-sm-6 col-md-4">
              <label className="form-label fw-medium" htmlFor="lend-fine">
                Overdue Fine (Ksh)
              </label>
              <input
                id="lend-fine"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                className="form-control"
                value={fine}
                onChange={(e) => setFine(e.target.value)}
                required
              />
            </div>
            <div className="col-12 col-sm-6 col-md-4">
              <label className="form-label fw-medium" htmlFor="lend-payment-method">
                Payment Method
              </label>
              <select
                id="lend-payment-method"
                className="form-select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {paymentMethods.map((pm) => (
                  <option key={pm.value} value={pm.value}>
                    {pm.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="alert alert-info d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span>Selected Books: {selectedBooks.length}</span>
            <strong>Total Borrowing Fee: Ksh {totalFee.toFixed(2)}</strong>
          </div>

          <div className="d-flex flex-column-reverse flex-sm-row gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Processing..." : "Confirm Lending"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
