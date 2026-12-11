import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { libraryApi } from "../api/client";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    libraryApi
      .getDashboard()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  const statCards = [
    { label: "Members", value: data.total_members, to: "/members", icon: "bi-people-fill", color: "text-primary" },
    { label: "Books", value: data.total_books, to: "/books", icon: "bi-book-fill", color: "text-success" },
    {
      label: "Borrowed",
      value: data.total_borrowed_books,
      to: "/lent-books",
      icon: "bi-journal-check",
      color: "text-info",
    },
    {
      label: "Overdue",
      value: data.total_overdue_books,
      to: "/overdue-books",
      icon: "bi-exclamation-triangle-fill",
      color: "text-danger",
    },
  ];

  return (
    <div className="d-flex flex-column gap-3 gap-md-4">
      <div className="row g-2 g-md-3">
        {statCards.map((stat) => (
          <div className="col-6 col-lg-3" key={stat.label}>
            <Link to={stat.to} className="card lms-stat-card h-100">
              <div className="card-body p-3 p-md-4 d-flex justify-content-between align-items-center gap-2">
                <div className="min-width-0">
                  <div className="text-muted small fw-semibold text-uppercase text-truncate">{stat.label}</div>
                  <div className="fs-3 fs-md-2 fw-bold mt-1">{stat.value}</div>
                </div>
                <i className={`bi ${stat.icon} fs-2 fs-md-1 ${stat.color} opacity-75 flex-shrink-0`} />
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="row g-3 g-md-4">
        <div className="col-12 col-lg-8">
          <div className="card lms-card h-100">
            <div className="card-body p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-center mb-3 gap-2">
                <h5 className="card-title mb-0 fw-semibold">Recently Added Books</h5>
                <Link to="/books" className="btn btn-sm btn-outline-primary flex-shrink-0">
                  View All
                </Link>
              </div>

              {data.recently_added_books.length === 0 ? (
                <p className="text-center text-muted py-4 mb-0">No books added yet.</p>
              ) : (
                <>
                  {/* Phone card list */}
                  <div className="d-flex flex-column gap-2 d-sm-none">
                    {data.recently_added_books.map((book) => (
                      <div key={book.id} className="lms-mobile-item">
                        <div className="d-flex justify-content-between align-items-start gap-2">
                          <div className="fw-semibold">{book.title}</div>
                          <span className="badge bg-primary-subtle text-primary flex-shrink-0">
                            Qty: {book.quantity}
                          </span>
                        </div>
                        <div className="text-muted small mt-1">
                          {book.author} • <span className="text-capitalize">{book.category}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tablet & Desktop table */}
                  <div className="table-responsive d-none d-sm-block">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Title</th>
                          <th>Author</th>
                          <th>Category</th>
                          <th>Quantity</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recently_added_books.map((book) => (
                          <tr key={book.id}>
                            <td className="fw-medium">{book.title}</td>
                            <td>{book.author}</td>
                            <td className="text-capitalize">{book.category}</td>
                            <td>{book.quantity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="row g-3 g-md-4">
            <div className="col-12 col-sm-6 col-lg-12">
              <div className="card lms-amount-card h-100">
                <div className="card-body p-3 p-md-4">
                  <div className="text-white-50 small text-uppercase fw-semibold">Total Collected</div>
                  <h2 className="fw-bold mt-2 mb-0">Ksh {Number(data.total_amount).toFixed(2)}</h2>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-12">
              <div className="card lms-amount-card h-100">
                <div className="card-body p-3 p-md-4">
                  <div className="text-white-50 small text-uppercase fw-semibold">Overdue Amount</div>
                  <h2 className="fw-bold mt-2 mb-0">Ksh {Number(data.overdue_amount).toFixed(2)}</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
