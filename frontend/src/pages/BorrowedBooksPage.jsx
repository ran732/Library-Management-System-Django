import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { libraryApi } from "../api/client";
import ResponsiveModal from "../components/ResponsiveModal";

function StatusBadge({ rec }) {
  if (rec.returned) {
    return <span className="badge bg-success-subtle text-success">Returned</span>;
  }
  if (rec.is_overdue) {
    return <span className="badge bg-danger-subtle text-danger">Overdue</span>;
  }
  return <span className="badge bg-warning-subtle text-warning-emphasis">Not Returned</span>;
}

export default function BorrowedBooksPage({ overdueOnly = false }) {
  const [records, setRecords] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingRecord, setEditingRecord] = useState(null);
  const [editForm, setEditForm] = useState({ return_date: "", fine: "0.00" });

  const [fineRecord, setFineRecord] = useState(null);
  const [finePaymentMethod, setFinePaymentMethod] = useState("cash");
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadRecords = useCallback(
    async (query = "") => {
      setLoading(true);
      setError("");
      try {
        const data = await libraryApi.listBorrowedBooks(query, overdueOnly);
        setRecords(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [overdueOnly]
  );

  useEffect(() => {
    loadRecords();
    libraryApi
      .getChoices()
      .then((res) => {
        const methods = res.payment_methods || [];
        setPaymentMethods(methods);
        if (methods.length > 0) setFinePaymentMethod(methods[0].value);
      })
      .catch(() => {});
  }, [loadRecords]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadRecords(search);
  };

  const handleReturn = async (record) => {
    if (record.is_overdue) {
      setFineRecord(record);
      setModalError("");
      return;
    }
    try {
      await libraryApi.returnBorrowedBook(record.id);
      await loadRecords(search);
    } catch (err) {
      if (err.data?.requires_fine_payment) {
        setFineRecord(record);
        setModalError("");
      } else {
        setError(err.message);
      }
    }
  };

  const handleConfirmFineReturn = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      await libraryApi.returnBorrowedBook(fineRecord.id, { payment_method: finePaymentMethod });
      setFineRecord(null);
      await loadRecords(search);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setEditForm({ return_date: record.return_date, fine: record.fine });
    setModalError("");
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      await libraryApi.updateBorrowedBook(editingRecord.id, editForm);
      setEditingRecord(null);
      await loadRecords(search);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    if (!window.confirm(`Remove record for "${record.book_title}"?`)) return;
    try {
      await libraryApi.deleteBorrowedBook(record.id);
      await loadRecords(search);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="card lms-card">
      <div className="card-header bg-white border-bottom py-3">
        <div className="row g-2 align-items-center justify-content-between">
          <div className="col-12 col-md-auto">
            <h5 className="mb-0 fw-semibold">{overdueOnly ? "Overdue Books" : "Borrowed Books List"}</h5>
          </div>
          <div className="col-12 col-md-auto">
            <div className="d-flex flex-column flex-sm-row gap-2">
              <form className="d-flex gap-2 flex-grow-1" onSubmit={handleSearch}>
                <input
                  type="search"
                  className="form-control"
                  placeholder="Search book or member..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button className="btn btn-outline-primary flex-shrink-0" type="submit">
                  Search
                </button>
              </form>
              <Link to="/lend-book" className="btn btn-primary flex-shrink-0">
                Lend Book
              </Link>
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
        ) : records.length === 0 ? (
          <div className="text-center text-muted py-4">
            {overdueOnly ? "No overdue books." : "No borrowed books found."}
          </div>
        ) : (
          <>
            {/* Phone card list */}
            <div className="d-flex flex-column gap-3 d-md-none">
              {records.map((rec) => (
                <div key={rec.id} className="lms-mobile-item">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div className="min-width-0">
                      <div className="fw-semibold">{rec.book_title}</div>
                      <div className="text-muted small">Member: {rec.member_name}</div>
                    </div>
                    <StatusBadge rec={rec} />
                  </div>

                  <div className="d-flex justify-content-between small text-muted mt-2 pt-2 border-top">
                    <span>Return: {rec.return_date}</span>
                    <span>Fine: Ksh {Number(rec.fine).toFixed(2)}</span>
                  </div>

                  <div className="d-grid gap-2 mt-3" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${rec.returned ? "btn-light disabled" : "btn-success"}`}
                      disabled={rec.returned}
                      onClick={() => handleReturn(rec)}
                    >
                      {rec.returned ? "Returned" : "Return"}
                    </button>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => openEditModal(rec)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(rec)}>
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
                    <th>Book Title</th>
                    <th>Member</th>
                    <th>Return Date</th>
                    <th>Fine</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec, idx) => (
                    <tr key={rec.id}>
                      <td>{idx + 1}</td>
                      <td className="fw-medium">{rec.book_title}</td>
                      <td>{rec.member_name}</td>
                      <td className="text-nowrap">{rec.return_date}</td>
                      <td>Ksh {Number(rec.fine).toFixed(2)}</td>
                      <td>
                        <StatusBadge rec={rec} />
                      </td>
                      <td className="text-end text-nowrap">
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className={`btn ${rec.returned ? "btn-light disabled" : "btn-success"}`}
                            disabled={rec.returned}
                            onClick={() => handleReturn(rec)}
                          >
                            {rec.returned ? "Returned" : "Return"}
                          </button>
                          <button type="button" className="btn btn-primary" onClick={() => openEditModal(rec)}>
                            Edit
                          </button>
                          <button type="button" className="btn btn-danger" onClick={() => handleDelete(rec)}>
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

      {editingRecord && (
        <ResponsiveModal
          title="Edit Borrowed Book"
          onClose={() => setEditingRecord(null)}
          onSubmit={handleSaveEdit}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setEditingRecord(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>
            </>
          }
        >
          {modalError && <div className="alert alert-danger py-2">{modalError}</div>}
          <div className="mb-3">
            <label className="form-label" htmlFor="edit-return-date">
              Return Date
            </label>
            <input
              id="edit-return-date"
              type="date"
              className="form-control"
              value={editForm.return_date}
              onChange={(e) => setEditForm({ ...editForm, return_date: e.target.value })}
              required
            />
          </div>
          <div className="mb-0">
            <label className="form-label" htmlFor="edit-fine">
              Fine (Ksh)
            </label>
            <input
              id="edit-fine"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              className="form-control"
              value={editForm.fine}
              onChange={(e) => setEditForm({ ...editForm, fine: e.target.value })}
              required
            />
          </div>
        </ResponsiveModal>
      )}

      {fineRecord && (
        <ResponsiveModal
          title="Pay Overdue Fine"
          onClose={() => setFineRecord(null)}
          onSubmit={handleConfirmFineReturn}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setFineRecord(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-success" disabled={saving}>
                {saving ? "Processing..." : "Pay Fine & Return"}
              </button>
            </>
          }
        >
          {modalError && <div className="alert alert-danger py-2">{modalError}</div>}
          <p className="mb-3">
            <strong>{fineRecord.book_title}</strong> borrowed by <strong>{fineRecord.member_name}</strong> is overdue.
            Fine due: <strong>Ksh {Number(fineRecord.fine).toFixed(2)}</strong>
          </p>
          <label className="form-label" htmlFor="fine-payment-method">
            Payment Method
          </label>
          <select
            id="fine-payment-method"
            className="form-select"
            value={finePaymentMethod}
            onChange={(e) => setFinePaymentMethod(e.target.value)}
          >
            {paymentMethods.map((pm) => (
              <option key={pm.value} value={pm.value}>
                {pm.label}
              </option>
            ))}
          </select>
        </ResponsiveModal>
      )}
    </div>
  );
}
