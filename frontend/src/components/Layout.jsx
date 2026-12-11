import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Morning";
  if (hour < 16) return "Afternoon";
  return "Evening";
}

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", shortLabel: "Home", icon: "bi-grid-1x2-fill", end: true },
  { to: "/members", label: "Members", shortLabel: "Members", icon: "bi-people-fill" },
  { to: "/books", label: "Books", shortLabel: "Books", icon: "bi-book-fill" },
  { to: "/lend-book", label: "Lend Book", shortLabel: "Lend", icon: "bi-journal-arrow-up" },
  { to: "/lent-books", label: "Lent Books", shortLabel: "Lent", icon: "bi-journal-check" },
  { to: "/overdue-books", label: "Overdue Books", shortLabel: "Overdue", icon: "bi-exclamation-triangle-fill" },
  { to: "/payments", label: "Payments", shortLabel: "Payments", icon: "bi-credit-card-fill" },
];

const BOTTOM_NAV_ITEMS = NAV_ITEMS.slice(0, 4);

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    setSidebarOpen(false);
    await logout();
    navigate("/login");
  };

  return (
    <div className="lms-shell">
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-lg-none"
          style={{ zIndex: 1040 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`lms-sidebar ${sidebarOpen ? "open" : ""}`} aria-label="Sidebar navigation">
        <div className="d-flex align-items-center justify-content-between border-bottom pe-2">
          <Link to="/" className="lms-brand border-bottom-0 flex-grow-1" onClick={() => setSidebarOpen(false)}>
            <i className="bi bi-book-half fs-4" />
            <span>LMS Portal</span>
          </Link>
          <button
            type="button"
            className="btn-close d-lg-none me-2"
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
          />
        </div>

        <nav className="p-3 d-flex flex-column gap-1 flex-grow-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `lms-nav-link ${isActive ? "active" : ""}`}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-top">
          <div className="small text-muted mb-2 d-lg-none text-truncate">{user?.email}</div>
          <button type="button" className="btn btn-outline-danger w-100" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-2" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="lms-main">
        <header className="lms-topbar">
          <div className="d-flex align-items-center gap-2 gap-md-3 min-width-0 flex-grow-1">
            <button
              type="button"
              className="btn btn-outline-secondary d-lg-none flex-shrink-0"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <i className="bi bi-list fs-5" />
            </button>
            <h6 className="mb-0 fw-normal text-secondary text-truncate fs-md-5">
              Good {getGreeting()},{" "}
              <strong className="text-dark">
                {user?.first_name} {user?.last_name}
              </strong>
            </h6>
          </div>

          <div className="d-flex align-items-center gap-2 text-muted small flex-shrink-0">
            <i className="bi bi-person-circle fs-4 text-primary" />
            <span className="d-none d-md-inline">{user?.email}</span>
          </div>
        </header>

        <main className="lms-content">
          <Outlet />
        </main>
      </div>

      <nav className="lms-bottom-nav d-md-none" aria-label="Mobile quick navigation">
        {BOTTOM_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `lms-bottom-nav-item ${isActive ? "active" : ""}`}
          >
            <i className={`bi ${item.icon} fs-5`} />
            <span>{item.shortLabel}</span>
          </NavLink>
        ))}
        <button
          type="button"
          className="lms-bottom-nav-item"
          onClick={() => setSidebarOpen(true)}
        >
          <i className="bi bi-three-dots fs-5" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
