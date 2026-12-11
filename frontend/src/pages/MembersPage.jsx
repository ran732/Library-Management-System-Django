import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { libraryApi } from "../api/client";
import ResponsiveModal from "../components/ResponsiveModal";

const EMPTY_FORM = { name: "", email: "" };

export default function MembersPage() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadMembers = useCallback(async (query = "") => {
    setLoading(true);
    setError("");
    try {
      const data = await libraryApi.listMembers(query);
      setMembers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadMembers(search);
  };

  const openAddModal = () => {
    setEditingMember(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditingMember(member);
    setForm({ name: member.name, email: member.email });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editingMember) {
        await libraryApi.updateMember(editingMember.id, form);
      } else {
        await libraryApi.createMember(form);
      }
      setModalOpen(false);
      await loadMembers(search);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member) => {
    if (!window.confirm(`Remove member "${member.name}"?`)) return;
    try {
      await libraryApi.deleteMember(member.id);
      await loadMembers(search);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="card lms-card">
      <div className="card-header bg-white border-bottom py-3">
        <div className="row g-2 align-items-center justify-content-between">
          <div className="col-12 col-md-auto">
            <h5 className="mb-0 fw-semibold">Members List</h5>
          </div>
          <div className="col-12 col-md-auto">
            <div className="d-flex flex-column flex-sm-row gap-2">
              <form className="d-flex gap-2 flex-grow-1" onSubmit={handleSearch}>
                <input
                  type="search"
                  className="form-control"
                  placeholder="Search member..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button className="btn btn-outline-primary flex-shrink-0" type="submit">
                  Search
                </button>
              </form>
              <button type="button" className="btn btn-primary flex-shrink-0" onClick={openAddModal}>
                <i className="bi bi-plus-lg" />
                Add Member
              </button>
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
        ) : members.length === 0 ? (
          <div className="text-center text-muted py-4">No members found.</div>
        ) : (
          <>
            {/* Phone card list */}
            <div className="d-flex flex-column gap-3 d-md-none">
              {members.map((member) => (
                <div key={member.id} className="lms-mobile-item">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div className="min-width-0">
                      <div className="fw-semibold text-truncate">{member.name}</div>
                      <div className="text-muted small text-break">{member.email}</div>
                    </div>
                    <span className="badge bg-light text-dark border flex-shrink-0">
                      Due: Ksh {Number(member.computed_amount_due).toFixed(2)}
                    </span>
                  </div>
                  <div className="d-grid gap-2 mt-3" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
                    <Link to={`/lend-book/${member.id}`} className="btn btn-sm btn-success">
                      Lend
                    </Link>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => openEditModal(member)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(member)}>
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
                    <th>Name</th>
                    <th>Email</th>
                    <th>Amount Due</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member, idx) => (
                    <tr key={member.id}>
                      <td>{idx + 1}</td>
                      <td className="fw-medium">{member.name}</td>
                      <td>{member.email}</td>
                      <td>Ksh {Number(member.computed_amount_due).toFixed(2)}</td>
                      <td className="text-end text-nowrap">
                        <div className="btn-group btn-group-sm">
                          <Link to={`/lend-book/${member.id}`} className="btn btn-success">
                            Lend Book
                          </Link>
                          <button type="button" className="btn btn-primary" onClick={() => openEditModal(member)}>
                            Edit
                          </button>
                          <button type="button" className="btn btn-danger" onClick={() => handleDelete(member)}>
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
          title={editingMember ? "Edit Member" : "Add Member"}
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
            <label className="form-label" htmlFor="member-name">
              Name
            </label>
            <input
              id="member-name"
              type="text"
              className="form-control"
              placeholder="Enter Member Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="mb-0">
            <label className="form-label" htmlFor="member-email">
              Email
            </label>
            <input
              id="member-email"
              type="email"
              inputMode="email"
              className="form-control"
              placeholder="Enter Member Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
        </ResponsiveModal>
      )}
    </div>
  );
}
