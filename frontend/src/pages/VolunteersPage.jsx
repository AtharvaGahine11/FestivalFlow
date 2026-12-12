import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  Download,
  Upload,
  Users,
  UserCheck,
  UserPlus,
  Building2,
  Award,
  ClipboardCheck,
  MailPlus,
  Copy,
  Check,
} from 'lucide-react';
import { useFestival } from '../hooks/FestivalContext';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';
import ConfirmDialog from '../components/ConfirmDialog';
import VolunteerCard from '../components/VolunteerCard';
import VolunteerDetailDrawer from '../components/VolunteerDetailDrawer';
import DashboardStatCard from '../components/DashboardStatCard';
import MagneticButton from '../components/MagneticButton';
import { StatusBadge } from '../components/GlassPanel';

const DEPARTMENTS = [
  'Registration Team',
  'Stage Management',
  'Photography & Media',
  'Technical Support',
  'Crowd Management',
  'Hospitality',
  'Logistics',
  'Social Media',
  'Sponsorship',
  'Event Coordination',
];

const emptyForm = {
  id: '',
  name: '',
  email: '',
  phone: '',
  department: 'Registration Team',
  roleTitle: 'Festival Volunteer',
  skillsText: '',
  experienceLevel: 'Intermediate',
  preferredText: '',
  availability: 'Full Day',
  attendanceStatus: 'Present',
  volunteerStatus: 'Active',
  notes: '',
};

const PAGE_SIZE = 12;

export default function VolunteersPage() {
  const { volunteers, latestResult, loading, refreshAll } = useFestival();
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();

  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [assignFilter, setAssignFilter] = useState('ALL');
  const [availFilter, setAvailFilter] = useState('ALL');
  const [attFilter, setAttFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('NAME_ASC');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkDept, setBulkDept] = useState('Registration Team');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [detailVolId, setDetailVolId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [csvText, setCsvText] = useState('Name,Email,Department,Experience,Availability\n');
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', department: 'Registration Team', skillsText: '' });
  const [inviteLink, setInviteLink] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const formDialogRef = useRef(null);
  const importDialogRef = useRef(null);
  const inviteDialogRef = useRef(null);

  const loadStats = () => api.getVolunteerStatistics().then(setStats).catch(() => {});
  useEffect(() => { loadStats(); }, [volunteers.length]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearch(q);
    if (searchParams.get('invite') === '1') {
      setInviteLink('');
      inviteDialogRef.current?.showModal();
    }
  }, [searchParams]);

  const assignedMap = useMemo(() => {
    const m = new Map();
    if (latestResult?.assignments) {
      latestResult.assignments.forEach((a) => m.set(a.volunteerId, a));
    }
    return m;
  }, [latestResult]);

  const filtered = useMemo(() => {
    const list = volunteers.filter((v) => {
      const q = search.toLowerCase();
      const matchQ =
        v.name.toLowerCase().includes(q) ||
        (v.email || '').toLowerCase().includes(q) ||
        (v.id || '').toLowerCase().includes(q) ||
        (v.skills || []).some((s) => s.toLowerCase().includes(q));
      const matchDept = deptFilter === 'ALL' || v.department === deptFilter;
      const isAssigned = assignedMap.has(v.id);
      const matchAssign =
        assignFilter === 'ALL' ||
        (assignFilter === 'ASSIGNED' && isAssigned) ||
        (assignFilter === 'AVAILABLE' && !isAssigned);
      const matchAvail = availFilter === 'ALL' || v.availability === availFilter;
      const matchAtt = attFilter === 'ALL' || (v.attendanceStatus || 'Present') === attFilter;
      return matchQ && matchDept && matchAssign && matchAvail && matchAtt;
    });

    list.sort((a, b) => {
      if (sortBy === 'NAME_ASC') return a.name.localeCompare(b.name);
      if (sortBy === 'NAME_DESC') return b.name.localeCompare(a.name);
      if (sortBy === 'DEPT') return (a.department || '').localeCompare(b.department || '');
      return (a.experienceLevel || '').localeCompare(b.experienceLevel || '');
    });
    return list;
  }, [volunteers, search, deptFilter, assignFilter, availFilter, attFilter, sortBy, assignedMap]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleBulkDept = async () => {
    if (selectedIds.length === 0) return;
    try {
      await api.bulkVolunteerAction({ volunteerIds: selectedIds, department: bulkDept });
      addToast(`Assigned ${selectedIds.length} volunteers to ${bulkDept}`, 'success');
      setSelectedIds([]);
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleExportCsv = async () => {
    try {
      const csv = await api.exportVolunteersCsv();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'festivalflow-volunteers.csv';
      a.click();
      URL.revokeObjectURL(url);
      addToast('Exported volunteers CSV.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleImportCsv = async (e) => {
    e.preventDefault();
    try {
      const res = await api.importVolunteersCsv(csvText);
      addToast(`Imported ${res.importedCount} volunteers (${res.skippedCount} skipped).`, 'success');
      importDialogRef.current?.close();
      await refreshAll();
      loadStats();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    formDialogRef.current?.showModal();
  };

  const openEdit = (v) => {
    setEditingId(v.id);
    setForm({
      id: v.id,
      name: v.name,
      email: v.email || '',
      phone: v.phone || '',
      department: v.department || 'Registration Team',
      roleTitle: v.roleTitle || 'Festival Volunteer',
      skillsText: (v.skills || []).join(', '),
      experienceLevel: v.experienceLevel || 'Intermediate',
      preferredText: (v.preferredActivities || []).join(', '),
      availability: v.availability || 'Full Day',
      attendanceStatus: v.attendanceStatus || 'Present',
      volunteerStatus: v.volunteerStatus || 'Active',
      notes: v.notes || '',
    });
    formDialogRef.current?.showModal();
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      id: editingId || form.id.trim() || undefined,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      department: form.department,
      roleTitle: form.roleTitle.trim(),
      skills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      experienceLevel: form.experienceLevel,
      preferredActivities: form.preferredText.split(',').map((s) => s.trim()).filter(Boolean),
      availability: form.availability.trim(),
      attendanceStatus: form.attendanceStatus,
      volunteerStatus: form.volunteerStatus,
      notes: form.notes.trim(),
    };
    try {
      if (editingId) {
        await api.updateVolunteer(editingId, payload);
        addToast(`Updated volunteer ${payload.name}`, 'success');
      } else {
        await api.addVolunteer(payload);
        addToast(`Added volunteer ${payload.name}`, 'success');
      }
      formDialogRef.current?.close();
      await refreshAll();
      loadStats();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.deleteVolunteer(deleteTarget.id);
      addToast(`Removed volunteer ${deleteTarget.name}`, 'success');
      if (detailVolId === deleteTarget.id) setDetailVolId(null);
      setDeleteTarget(null);
      await refreshAll();
      loadStats();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-lime)', marginBottom: 4 }}>
            Volunteer Operations CRM
          </div>
          <h1 style={{ margin: 0, fontSize: 24 }}>Volunteers ({volunteers.length})</h1>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="btn btn-sm" onClick={() => importDialogRef.current?.showModal()}>
            <Upload size={14} /> Import CSV
          </button>
          <button type="button" className="btn btn-sm" onClick={handleExportCsv}>
            <Download size={14} /> Export CSV
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setInviteLink('');
              setCopiedInvite(false);
              inviteDialogRef.current?.showModal();
            }}
          >
            <MailPlus size={14} /> Invite Volunteer
          </button>
          <MagneticButton className="btn btn-primary btn-sm" onClick={openAdd}>
            <Plus size={14} /> Add Volunteer
          </MagneticButton>
        </div>
      </div>

      {/* Live Calculated CRM Stats */}
      {stats && (
        <div className="stats-grid">
          <DashboardStatCard label="Total Volunteers" value={stats.totalVolunteers} icon={Users} accentColor="#8b5cf6" />
          <DashboardStatCard label="Assigned" value={stats.assignedVolunteers} icon={UserCheck} accentColor="#10b981" />
          <DashboardStatCard label="Available" value={stats.availableVolunteers} icon={UserPlus} accentColor="#38bdf8" />
          <DashboardStatCard label="Departments" value={stats.departmentCount} icon={Building2} accentColor="#f59e0b" />
          <DashboardStatCard label="Present Today" value={stats.presentCount} icon={ClipboardCheck} accentColor="#c4ff3e" />
          <DashboardStatCard label="Certificates Issued" value={stats.certificatesIssued} icon={Award} accentColor="#a855f7" />
        </div>
      )}

      {/* Search, Filters, Sort & View Toggle */}
      <div className="card" style={{ marginBottom: 16, padding: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-muted)' }} />
            <input
              type="search"
              className="input"
              style={{ paddingLeft: 32 }}
              placeholder="Search name, ID, email, skill..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="select" style={{ width: 170 }} value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }}>
            <option value="ALL">All Departments</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="select" style={{ width: 140 }} value={assignFilter} onChange={(e) => { setAssignFilter(e.target.value); setPage(1); }}>
            <option value="ALL">All Roles</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="AVAILABLE">Available</option>
          </select>
          <select className="select" style={{ width: 140 }} value={attFilter} onChange={(e) => { setAttFilter(e.target.value); setPage(1); }}>
            <option value="ALL">All Attendance</option>
            <option value="Present">Present</option>
            <option value="Pending">Pending</option>
            <option value="Absent">Absent</option>
          </select>
          <select className="select" style={{ width: 140 }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="NAME_ASC">Name (A-Z)</option>
            <option value="NAME_DESC">Name (Z-A)</option>
            <option value="DEPT">Department</option>
            <option value="EXP">Experience</option>
          </select>
          <div style={{ display: 'flex', gap: 4 }}>
            <button type="button" className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : ''}`} onClick={() => setViewMode('grid')} aria-label="Grid view">
              <LayoutGrid size={14} />
            </button>
            <button type="button" className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : ''}`} onClick={() => setViewMode('table')} aria-label="Table view">
              <List size={14} />
            </button>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-subtle)', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <span className="badge badge-lime">{selectedIds.length} Selected</span>
            <select className="select" style={{ width: 190 }} value={bulkDept} onChange={(e) => setBulkDept(e.target.value)}>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <button type="button" className="btn btn-sm btn-primary" onClick={handleBulkDept}>
              Bulk Assign Department
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setSelectedIds([])}>Clear</button>
          </div>
        )}
      </div>

      {/* Directory Content */}
      {loading && volunteers.length === 0 ? (
        <div className="grid-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card" style={{ display: 'grid', gap: 12, minHeight: 168 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="skeleton-block" style={{ width: 42, height: 42, borderRadius: '50%' }} />
                <div style={{ flex: 1, display: 'grid', gap: 7 }}>
                  <div className="skeleton-block" style={{ height: 14, width: '68%' }} />
                  <div className="skeleton-block" style={{ height: 11, width: '44%' }} />
                </div>
              </div>
              <div className="skeleton-block" style={{ height: 12, width: '90%' }} />
              <div className="skeleton-block" style={{ height: 28, width: '100%' }} />
            </div>
          ))}
        </div>
      ) : paginated.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>
          No volunteers match your current filters.
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid-3">
          {paginated.map((v, idx) => (
            <VolunteerCard
              key={v.id}
              volunteer={v}
              assignment={assignedMap.get(v.id)}
              index={idx}
              onSelect={() => setDetailVolId(v.id)}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Volunteers CRM table">
            <table className="data-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      onChange={(e) => setSelectedIds(e.target.checked ? paginated.map((v) => v.id) : [])}
                    />
                  </th>
                  <th>Volunteer</th>
                  <th>Department</th>
                  <th>Experience</th>
                  <th>Availability</th>
                  <th>Assigned Activity</th>
                  <th>Attendance</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((v) => {
                  const assignment = assignedMap.get(v.id);
                  return (
                    <tr key={v.id} style={{ cursor: 'pointer' }} onClick={() => setDetailVolId(v.id)}>
                      <td onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(v.id)}
                          onChange={(e) =>
                            setSelectedIds((prev) =>
                              e.target.checked ? [...prev, v.id] : prev.filter((id) => id !== v.id)
                            )
                          }
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <strong>{v.name}</strong>
                          {v.demoData && <span className="badge badge-amber">Demo</span>}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{v.id} • {v.email}</div>
                      </td>
                      <td>{v.department || 'General'}</td>
                      <td>{v.experienceLevel}</td>
                      <td>{v.availability}</td>
                      <td>
                        {assignment ? (
                          <span className="badge badge-violet">{assignment.activityName}</span>
                        ) : (
                          <StatusBadge status="Available" />
                        )}
                      </td>
                      <td><StatusBadge status={v.attendanceStatus || 'Present'} /></td>
                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="btn btn-sm" onClick={() => openEdit(v)} style={{ marginRight: 6 }}>
                          <Pencil size={13} />
                        </button>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(v)}>
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} volunteers
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </button>
            <span className="badge badge-neutral">Page {page} / {totalPages}</span>
            <button type="button" className="btn btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </button>
          </div>
        </div>
      )}

      <VolunteerDetailDrawer volunteerId={detailVolId} onClose={() => setDetailVolId(null)} onEdit={openEdit} />

      {/* Add/Edit Modal */}
      <dialog ref={formDialogRef} className="app-dialog" aria-labelledby="vol-form-title">
        <h1 id="vol-form-title" style={{ margin: '0 0 14px', fontSize: 18 }}>
          {editingId ? 'Edit Volunteer Profile' : 'Add New Volunteer'}
        </h1>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          <div>
            <label className="field-label">Full Name *</label>
            <input type="text" className="input" required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid-2">
            <div>
              <label className="field-label">Email</label>
              <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Department</label>
              <select className="select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div>
              <label className="field-label">Role Title</label>
              <input type="text" className="input" value={form.roleTitle} onChange={(e) => setForm({ ...form, roleTitle: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Experience</label>
              <select className="select" value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}>
                <option value="Senior">Senior</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Junior">Junior</option>
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div>
              <label className="field-label">Availability</label>
              <select className="select" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}>
                <option value="Full Day">Full Day</option>
                <option value="Morning & Afternoon">Morning &amp; Afternoon</option>
                <option value="Afternoon & Evening">Afternoon &amp; Evening</option>
                <option value="Weekend Only">Weekend Only</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>
            <div>
              <label className="field-label">Attendance</label>
              <select className="select" value={form.attendanceStatus} onChange={(e) => setForm({ ...form, attendanceStatus: e.target.value })}>
                <option value="Present">Present</option>
                <option value="Pending">Pending</option>
                <option value="Absent">Absent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="field-label">Skills (comma-separated)</label>
            <input type="text" className="input" value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn" onClick={() => formDialogRef.current?.close()}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Add Volunteer'}</button>
          </div>
        </form>
      </dialog>

      {/* CSV Import Modal */}
      <dialog ref={importDialogRef} className="app-dialog" aria-labelledby="csv-import-title">
        <h1 id="csv-import-title" style={{ margin: '0 0 12px', fontSize: 18 }}>Import Volunteers (CSV)</h1>
        <form onSubmit={handleImportCsv} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <textarea className="textarea mono" rows={6} value={csvText} onChange={(e) => setCsvText(e.target.value)} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn" onClick={() => importDialogRef.current?.close()}>Cancel</button>
            <button type="submit" className="btn btn-primary">Import Records</button>
          </div>
        </form>
      </dialog>

      {/* Invite Volunteer Modal */}
      <dialog ref={inviteDialogRef} className="app-dialog" aria-labelledby="invite-vol-title">
        <h1 id="invite-vol-title" style={{ margin: '0 0 6px', fontSize: 18 }}>Invite Volunteer to Active Event</h1>
        <p style={{ margin: '0 0 14px', fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Adds the volunteer to the active event roster and generates a direct registration link so they can sign in to their Volunteer Portal.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api.addVolunteer({
                name: inviteForm.name,
                email: inviteForm.email,
                department: inviteForm.department,
                experienceLevel: 'Intermediate',
                availability: 'Full Day',
                attendanceStatus: 'Pending',
                skills: inviteForm.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
                preferredActivities: [],
              });
              const params = new URLSearchParams({
                tab: 'register',
                name: inviteForm.name,
                email: inviteForm.email,
              });
              setInviteLink(`${window.location.origin}/login?${params.toString()}`);
              addToast(`Invited ${inviteForm.name} to the active event!`, 'success');
              await refreshAll();
              loadStats();
            } catch (err) {
              addToast(err.message, 'error');
            }
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 11 }}
        >
          <div>
            <label className="field-label">Volunteer Name *</label>
            <input
              type="text"
              className="input"
              required
              placeholder="e.g. Rohan Kulkarni"
              value={inviteForm.name}
              onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
            />
          </div>
          <div>
            <label className="field-label">Email Address *</label>
            <input
              type="email"
              className="input"
              required
              placeholder="e.g. rohan@fest.edu"
              value={inviteForm.email}
              onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
            />
          </div>
          <div className="grid-2" style={{ gap: 10 }}>
            <div>
              <label className="field-label">Department</label>
              <select
                className="select"
                value={inviteForm.department}
                onChange={(e) => setInviteForm({ ...inviteForm, department: e.target.value })}
              >
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Skills (comma-separated)</label>
              <input
                type="text"
                className="input"
                placeholder="Stage Ops, Sound"
                value={inviteForm.skillsText}
                onChange={(e) => setInviteForm({ ...inviteForm, skillsText: e.target.value })}
              />
            </div>
          </div>

          {inviteLink && (
            <div style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#34d399', marginBottom: 4 }}>
                Shareable Volunteer Invite Link:
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="text" readOnly className="input mono" value={inviteLink} style={{ fontSize: 11.5 }} />
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    navigator.clipboard?.writeText(inviteLink);
                    setCopiedInvite(true);
                    addToast('Invite link copied!', 'success');
                  }}
                >
                  {copiedInvite ? <Check size={13} /> : <Copy size={13} />}
                  {copiedInvite ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
            <button type="button" className="btn" onClick={() => inviteDialogRef.current?.close()}>Close</button>
            <button type="submit" className="btn btn-primary">
              <MailPlus size={14} /> Send Invite &amp; Generate Link
            </button>
          </div>
        </form>
      </dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Volunteer?"
        message={`Remove "${deleteTarget?.name}" from the festival roster?`}
        confirmLabel="Remove"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
