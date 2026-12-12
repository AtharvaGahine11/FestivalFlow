import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Download,
  Plus,
  ShieldCheck,
  Sparkles,
  Archive,
  RotateCcw,
  Ban,
  ExternalLink,
  History,
  Save,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/AuthContext';
import { useFestival } from '../hooks/FestivalContext';
import { useToast } from '../components/ToastProvider';
import CertificatePreview from '../components/CertificatePreview';
import CertificateCelebration from '../components/CertificateCelebration';
import DashboardStatCard from '../components/DashboardStatCard';
import MagneticButton from '../components/MagneticButton';

const CERT_TYPES = [
  'Certificate of Participation',
  'Certificate of Appreciation',
  'Certificate of Outstanding Contribution',
  'Certificate of Excellence',
  'Team Leader Recognition',
  'Special Recognition Award',
];

export default function CertificatesPage({ myCertificatesOnly = false }) {
  const { user } = useAuth();
  const { festival, volunteers } = useFestival();
  const { addToast } = useToast();

  const isAdmin = user?.role === 'ROLE_ADMIN';
  const [activeTab, setActiveTab] = useState('studio'); // studio | issued | audit
  const [templates, setTemplates] = useState([]);
  const [certs, setCerts] = useState([]);
  const [eligibility, setEligibility] = useState([]);
  const [stats, setStats] = useState(null);
  const [audits, setAudits] = useState([]);

  // Studio state
  const [templateId, setTemplateId] = useState('TPL_LUXURY_BLACK_GOLD');
  const [certificateType, setCertificateType] = useState('Certificate of Appreciation');
  const [customCategory, setCustomCategory] = useState('');
  const [festivalName, setFestivalName] = useState('');
  const [festivalDates, setFestivalDates] = useState('');
  const [customMessage, setCustomMessage] = useState(
    'In recognition of their valuable contribution, dedication, teamwork, and commitment towards making the festival a memorable success.'
  );
  const [signatoryName, setSignatoryName] = useState('Authorized Festival Signatory');
  const [signatoryDesignation, setSignatoryDesignation] = useState('Event Operations Lead');
  const [logoDataUrl, setLogoDataUrl] = useState('');
  const [signatureDataUrl, setSignatureDataUrl] = useState('');

  // Selection & Filters
  const [previewVolId, setPreviewVolId] = useState('');
  const [selectedVolIds, setSelectedVolIds] = useState([]);
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [searchCert, setSearchCert] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedCertIds, setSelectedCertIds] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [celebration, setCelebration] = useState({ visible: false, recipientName: '', certificateCode: '' });

  const effectiveType = customCategory.trim() || certificateType;

  useEffect(() => {
    if (festival) {
      setFestivalName((prev) => prev || festival.name || '');
      setFestivalDates((prev) => prev || festival.date || '');
    }
  }, [festival]);

  const loadAll = async () => {
    try {
      const tplList = await api.listCertificateTemplates();
      setTemplates(tplList);
      if (myCertificatesOnly && volunteers[0]) {
        const myCerts = await api.listVolunteerCertificates(volunteers[0].id);
        setCerts(myCerts);
      } else if (!myCertificatesOnly) {
        const [allCerts, st] = await Promise.all([
          api.listCertificates(),
          api.getCertificateStatistics(),
        ]);
        setCerts(allCerts);
        setStats(st);
        if (isAdmin) {
          const [elig, aud] = await Promise.all([
            api.getCertificateEligibility(effectiveType),
            api.getCertificateAudit(),
          ]);
          setEligibility(elig);
          setAudits(aud);
          if (!previewVolId && elig[0]) setPreviewVolId(elig[0].volunteerId);
        }
      }
    } catch {}
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myCertificatesOnly, volunteers.length, effectiveType]);

  const handleFileUpload = (e, setter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setter(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSaveTemplate = async () => {
    const current = templates.find((t) => t.id === templateId);
    if (!current) return;
    try {
      await api.saveCertificateTemplate({
        ...current,
        messageTemplate: customMessage,
        signatoryName,
        signatoryDesignation,
        logoDataUrl,
        signatureDataUrl,
      });
      addToast(`Saved design settings for ${current.name}`, 'success');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleGenerateSingle = async () => {
    if (!previewVolId) return;
    setGenerating(true);
    try {
      const created = await api.generateCertificate({
        volunteerId: previewVolId,
        templateId,
        certificateType: effectiveType,
        festivalName,
        festivalDates,
        customMessage,
        signatoryName,
        signatoryDesignation,
        forceReissue: false,
      });
      setCelebration({
        visible: true,
        recipientName: selectedPreviewVol?.name || 'Volunteer',
        certificateCode: created?.certificateCode || 'Official PDF',
      });
      setTimeout(() => setCelebration((prev) => ({ ...prev, visible: false })), 4200);
      addToast('PDF certificate generated and saved!', 'success');
      await loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleBulkGenerate = async () => {
    if (selectedVolIds.length === 0) return;
    setGenerating(true);
    try {
      const created = await api.bulkGenerateCertificates(selectedVolIds, {
        templateId,
        certificateType: effectiveType,
        festivalName,
        festivalDates,
        customMessage,
        signatoryName,
        signatoryDesignation,
        forceReissue: false,
      });
      setCelebration({
        visible: true,
        recipientName: `${created.length} Volunteers`,
        certificateCode: 'Batch ZIP Ready',
      });
      setTimeout(() => setCelebration((prev) => ({ ...prev, visible: false })), 4200);
      addToast(`Generated ${created.length} personalized PDF certificates!`, 'success');
      setSelectedVolIds([]);
      await loadAll();
      setActiveTab('issued');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = async (cert) => {
    try {
      const blob = await api.downloadCertificatePdf(cert.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${cert.certificateCode}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDownloadZip = async () => {
    const ids = selectedCertIds.length > 0 ? selectedCertIds : filteredCerts.map((c) => c.id);
    if (ids.length === 0) return;
    try {
      const blob = await api.downloadBulkCertificatesZip(ids);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'festivalflow-certificates.zip';
      a.click();
      URL.revokeObjectURL(url);
      addToast(`Downloaded ${ids.length} certificates as ZIP.`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleRevoke = async (id) => {
    try {
      await api.revokeCertificate(id, 'Revoked by Admin');
      addToast('Certificate revoked.', 'info');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleReissue = async (id) => {
    try {
      await api.reissueCertificate(id);
      addToast('New certificate reissued!', 'success');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const previewVol = eligibility.find((e) => e.volunteerId === previewVolId) || volunteers[0];

  const departments = useMemo(
    () => Array.from(new Set(eligibility.map((e) => e.department).filter(Boolean))),
    [eligibility]
  );

  const filteredElig = eligibility.filter((e) =>
    deptFilter === 'ALL' ? true : e.department === deptFilter
  );

  const volName = (id) => volunteers.find((v) => v.id === id)?.name || id;

  const filteredCerts = certs.filter((c) => {
    const name = volName(c.volunteerId).toLowerCase();
    const matchQ =
      c.certificateCode.toLowerCase().includes(searchCert.toLowerCase()) ||
      name.includes(searchCert.toLowerCase()) ||
      (c.department || '').toLowerCase().includes(searchCert.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || c.verificationStatus === statusFilter;
    return matchQ && matchStatus;
  });

  // VOLUNTEER PORTAL: My Certificates
  if (myCertificatesOnly) {
    return (
      <div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#c8ff5a', marginBottom: 4 }}>
              Official Credentials
            </div>
            <h1 style={{ margin: 0, fontSize: 24 }}>My Certificates</h1>
          </div>
          <span
            className="badge"
            style={{
              padding: '6px 12px',
              background: 'linear-gradient(120deg, rgba(212, 175, 55, 0.22), rgba(200, 255, 90, 0.16), rgba(212, 175, 55, 0.22))',
              borderColor: 'rgba(212, 175, 55, 0.5)',
              color: '#fde68a',
              boxShadow: '0 0 20px rgba(212, 175, 55, 0.24)',
            }}
          >
            <ShieldCheck size={14} /> Verified Digital Seal
          </span>
        </div>

        {certs.length === 0 ? (
          <div className="card" style={{ color: 'var(--text-secondary)', padding: 32, textAlign: 'center' }}>
            You have not been issued any certificates yet. Once an Admin issues your participation or recognition certificate, it will appear here.
          </div>
        ) : (
          <div className="grid-2">
            {certs.map((c) => (
              <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <CertificatePreview
                  templateId={c.templateId}
                  certificateType={c.certificateType || c.roleTitle}
                  recipientName={volunteers[0]?.name || 'Volunteer'}
                  department={c.department || 'Operations'}
                  roleTitle={c.roleTitle}
                  festivalName={c.festivalName || festival?.name}
                  festivalDates={c.festivalDates || festival?.date}
                  message={c.customMessage}
                  signatoryName={c.signatoryName}
                  signatoryDesignation={c.signatoryDesignation}
                  certificateCode={c.certificateCode}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span className={`badge ${c.verificationStatus === 'VALID' ? 'badge-green' : 'badge-red'}`}>
                    <ShieldCheck size={12} /> {c.verificationStatus}
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link to={`/verify-certificate/${c.certificateCode}`} className="btn btn-sm">
                      <ExternalLink size={13} /> Verify
                    </Link>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => handleDownloadPdf(c)}>
                      <Download size={13} /> Download PDF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <CertificateCelebration
        visible={celebration.visible}
        recipientName={celebration.recipientName}
        certificateCode={celebration.certificateCode}
        onClose={() => setCelebration((prev) => ({ ...prev, visible: false }))}
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#d4af37', marginBottom: 4 }}>
            Certificate Design Studio
          </div>
          <h1 style={{ margin: 0, fontSize: 24 }}>Certificates &amp; Recognition</h1>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className={`btn btn-sm ${activeTab === 'studio' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('studio')}>
            <Sparkles size={14} /> Design Studio
          </button>
          <button type="button" className={`btn btn-sm ${activeTab === 'issued' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('issued')}>
            <Award size={14} /> Issued ({certs.length})
          </button>
          {isAdmin && (
            <button type="button" className={`btn btn-sm ${activeTab === 'audit' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('audit')}>
              <History size={14} /> Audit Trail
            </button>
          )}
        </div>
      </div>

      {stats && (
        <div className="stats-grid">
          <DashboardStatCard label="Total Issued" value={stats.totalIssued} icon={Award} accentColor="#d4af37" />
          <DashboardStatCard label="Valid Credentials" value={stats.validCertificates} icon={ShieldCheck} accentColor="#10b981" />
          <DashboardStatCard label="Eligible Volunteers" value={stats.eligibleVolunteers} icon={Plus} accentColor="#8b5cf6" />
          <DashboardStatCard label="Revoked" value={stats.revokedCertificates} icon={Ban} accentColor="#ef4444" />
        </div>
      )}

      {activeTab === 'studio' && isAdmin && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Left: Studio Controls & Bulk Selection */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="card-title">Template &amp; Branding</h3>
                <button type="button" className="btn btn-sm" onClick={handleSaveTemplate}>
                  <Save size={13} /> Save Template
                </button>
              </div>

              <div className="grid-2">
                <div>
                  <label className="field-label">Certificate Template</label>
                  <select className="select" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">Certificate Category</label>
                  <select className="select" value={certificateType} onChange={(e) => setCertificateType(e.target.value)}>
                    {CERT_TYPES.map((ct) => <option key={ct} value={ct}>{ct}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="field-label">Custom Category (Optional Override)</label>
                <input type="text" className="input" placeholder="e.g. Best Stage Crew Award" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} />
              </div>

              <div className="grid-2">
                <div>
                  <label className="field-label">Festival Name</label>
                  <input type="text" className="input" value={festivalName} onChange={(e) => setFestivalName(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Festival Dates</label>
                  <input type="text" className="input" value={festivalDates} onChange={(e) => setFestivalDates(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="field-label">Appreciation Message</label>
                <textarea className="textarea" rows={2} value={customMessage} onChange={(e) => setCustomMessage(e.target.value)} />
              </div>

              <div className="grid-2">
                <div>
                  <label className="field-label">Authorized Signatory Name</label>
                  <input type="text" className="input" value={signatoryName} onChange={(e) => setSignatoryName(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Signatory Designation</label>
                  <input type="text" className="input" value={signatoryDesignation} onChange={(e) => setSignatoryDesignation(e.target.value)} />
                </div>
              </div>

              <div className="grid-2">
                <div>
                  <label className="field-label">Upload Approved Logo</label>
                  <input type="file" accept="image/*" className="input" onChange={(e) => handleFileUpload(e, setLogoDataUrl)} />
                </div>
                <div>
                  <label className="field-label">Upload Signature Asset</label>
                  <input type="file" accept="image/*" className="input" onChange={(e) => handleFileUpload(e, setSignatureDataUrl)} />
                </div>
              </div>
            </div>

            {/* Eligible Volunteer Selection */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <h3 className="card-title">Select Recipients ({selectedVolIds.length} selected)</h3>
                <div style={{ display: 'flex', gap: 6 }}>
                  <select className="select" style={{ width: 150 }} value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                    <option value="ALL">All Departments</option>
                    {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      setSelectedVolIds(
                        filteredElig.filter((e) => e.eligibilityStatus === 'ELIGIBLE').map((e) => e.volunteerId)
                      )
                    }
                  >
                    Select Eligible
                  </button>
                </div>
              </div>

              <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {filteredElig.map((e) => {
                  const checked = selectedVolIds.includes(e.volunteerId);
                  return (
                    <div
                      key={e.volunteerId}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: previewVolId === e.volunteerId ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 12.5,
                      }}
                    >
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', flex: 1 }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={e.eligibilityStatus !== 'ELIGIBLE'}
                          onChange={(ev) =>
                            setSelectedVolIds((prev) =>
                              ev.target.checked ? [...prev, e.volunteerId] : prev.filter((id) => id !== e.volunteerId)
                            )
                          }
                        />
                        <span onClick={() => setPreviewVolId(e.volunteerId)}>
                          <strong>{e.name}</strong> • {e.department}
                        </span>
                      </label>
                      <span
                        className={`badge ${
                          e.eligibilityStatus === 'ELIGIBLE'
                            ? 'badge-green'
                            : e.eligibilityStatus === 'ALREADY_ISSUED'
                            ? 'badge-blue'
                            : 'badge-red'
                        }`}
                      >
                        {e.eligibilityStatus}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                <MagneticButton className="btn btn-primary" onClick={handleGenerateSingle} disabled={generating || !previewVolId}>
                  <Plus size={14} /> Generate for Previewed
                </MagneticButton>
                <MagneticButton className="btn btn-lime" onClick={handleBulkGenerate} disabled={generating || selectedVolIds.length === 0}>
                  <Sparkles size={14} /> Bulk Generate ({selectedVolIds.length})
                </MagneticButton>
              </div>
            </div>
          </div>

          {/* Right: Live A4 Landscape Preview */}
          <div className="card" style={{ position: 'sticky', top: 82 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <h3 className="card-title">Live Landscape A4 Preview</h3>
                <p className="card-subtitle">Updates instantly as you customize design &amp; recipient</p>
              </div>
              <span className="badge badge-violet">{previewVol?.name || 'Sample'}</span>
            </div>

            <CertificatePreview
              templateId={templateId}
              certificateType={effectiveType}
              recipientName={previewVol?.name || 'Atharva'}
              department={previewVol?.department || 'Stage Management'}
              roleTitle={previewVol?.roleTitle || 'Festival Volunteer'}
              festivalName={festivalName}
              festivalDates={festivalDates}
              message={customMessage}
              signatoryName={signatoryName}
              signatoryDesignation={signatoryDesignation}
              logoDataUrl={logoDataUrl}
              signatureDataUrl={signatureDataUrl}
            />
          </div>
        </div>
      )}

      {activeTab === 'issued' && (
        <div className="card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
            <div style={{ display: 'flex', gap: 10, flex: 1 }}>
              <input
                type="search"
                className="input"
                style={{ maxWidth: 280 }}
                placeholder="Search code, recipient, department..."
                value={searchCert}
                onChange={(e) => setSearchCert(e.target.value)}
              />
              <select className="select" style={{ width: 150 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="ALL">All Statuses</option>
                <option value="VALID">Valid Only</option>
                <option value="REVOKED">Revoked Only</option>
              </select>
            </div>
            {isAdmin && (
              <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadZip} disabled={filteredCerts.length === 0}>
                <Archive size={14} /> Download {selectedCertIds.length > 0 ? `Selected (${selectedCertIds.length})` : 'All'} as ZIP
              </button>
            )}
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      onChange={(e) =>
                        setSelectedCertIds(e.target.checked ? filteredCerts.map((c) => c.id) : [])
                      }
                    />
                  </th>
                  <th>Certificate ID</th>
                  <th>Recipient</th>
                  <th>Category &amp; Template</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCerts.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedCertIds.includes(c.id)}
                        onChange={(e) =>
                          setSelectedCertIds((prev) =>
                            e.target.checked ? [...prev, c.id] : prev.filter((id) => id !== c.id)
                          )
                        }
                      />
                    </td>
                    <td className="mono">{c.certificateCode}</td>
                    <td>
                      <strong>{volName(c.volunteerId)}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{c.department} • {c.roleTitle}</div>
                    </td>
                    <td>
                      <div>{c.certificateType}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.templateId}</div>
                    </td>
                    <td>
                      <span className={`badge ${c.verificationStatus === 'VALID' ? 'badge-green' : 'badge-red'}`}>
                        {c.verificationStatus}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-sm btn-primary" onClick={() => handleDownloadPdf(c)} title="Download PDF">
                          <Download size={13} />
                        </button>
                        <Link to={`/verify-certificate/${c.certificateCode}`} className="btn btn-sm" title="Public Verify">
                          <ExternalLink size={13} />
                        </Link>
                        {isAdmin && c.verificationStatus === 'VALID' && (
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => handleRevoke(c.id)} title="Revoke">
                            <Ban size={13} />
                          </button>
                        )}
                        {isAdmin && (
                          <button type="button" className="btn btn-sm" onClick={() => handleReissue(c.id)} title="Reissue">
                            <RotateCcw size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'audit' && isAdmin && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>Certificate Issuance Audit History</h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Certificate ID</th>
                  <th>Performed By</th>
                  <th>Reason / Notes</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {audits.map((a) => (
                  <tr key={a.id}>
                    <td><span className="badge badge-violet">{a.action}</span></td>
                    <td className="mono">{a.certificateId}</td>
                    <td>{a.performedBy}</td>
                    <td>{a.reason}</td>
                    <td className="mono" style={{ fontSize: 11.5 }}>{a.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
