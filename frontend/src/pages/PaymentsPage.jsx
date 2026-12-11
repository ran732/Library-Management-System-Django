import { useCallback, useEffect, useState } from "react";
import { libraryApi } from "../api/client";

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPayments = useCallback(async (query = "") => {
    setLoading(true);
    setError("");
    try {
      const data = await libraryApi.listPayments(query);
      setPayments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadPayments(search);
  };

  const handleDelete = async (payment) => {
    if (!window.confirm(`Remove payment from "${payment.member_name}"?`)) return;
    try {
      await libraryApi.deletePayment(payment.id);
      await loadPayments(search);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="card lms-card">
      <div className="card-header bg-white border-bottom py-3">
        <div className="row g-2 align-items-center justify-content-between">
          <div className="col-12 col-md-auto">
            <h5 className="mb-0 fw-semibold">Payments List</h5>
          </div>
          <div className="col-12 col-md-auto">
            <form className="d-flex gap-2" onSubmit={handleSearch}>
              <input
                type="search"
                className="form-control"
                placeholder="Search by member name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="btn btn-outline-primary flex-shrink-0" type="submit">
                Search
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="card-body p-3 p-md-4">
        {error && <div className="alert alert-danger">{error}</div>}
        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" />
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center text-muted py-4">No payments recorded.</div>
        ) : (
          <>
            {/* Phone card list */}
            <div className="d-flex flex-column gap-3 d-md-none">
              {payments.map((payment) => (
                <div key={payment.id} className="lms-mobile-item">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <div className="fw-semibold">{payment.member_name}</div>
                      <div className="text-muted small text-capitalize">
                        {payment.payment_method} • {new Date(payment.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <span className="badge bg-success-subtle text-success fs-6">
                      Ksh {Number(payment.amount).toFixed(2)}
                    </span>
                  </div>
                  <div className="d-grid mt-3">
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(payment)}>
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
                    <th>Paid By</th>
                    <th>Payment Method</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment, idx) => (
                    <tr key={payment.id}>
                      <td>{idx + 1}</td>
                      <td className="fw-medium">{payment.member_name}</td>
                      <td className="text-capitalize">{payment.payment_method}</td>
                      <td>Ksh {Number(payment.amount).toFixed(2)}</td>
                      <td className="text-nowrap">{new Date(payment.created_at).toLocaleDateString()}</td>
                      <td className="text-end text-nowrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(payment)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
