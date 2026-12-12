import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { api } from '../services/api';

export default function VerifyCertificatePage() {
  const { certificateId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.verifyCertificate(certificateId)
      .then(setData)
      .catch(() => setData({ status: 'UNKNOWN', valid: false, certificateId }))
      .finally(() => setLoading(false));
  }, [certificateId]);

  return (
    <div style={{ minHeight: '100vh', background: '#06070b', color: '#f5f7ff', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div className="grain-overlay" />
      <div className="card" style={{ maxWidth: 540, width: '100%', position: 'relative', zIndex: 2, padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <span className="brand-title" style={{ fontSize: 15 }}>FESTIVALFLOW VERIFICATION</span>
          <Link to="/" className="btn btn-sm"><ArrowLeft size={13} /> Home</Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Verifying credential authenticity...</p>
        ) : data?.valid ? (
          <div>
            <div className="badge badge-green" style={{ padding: '6px 12px', marginBottom: 14 }}>
              <CheckCircle2 size={15} /> VALID VERIFIED CERTIFICATE
            </div>
            <h2 style={{ margin: '0 0 6px' }}>{data.recipientName}</h2>
            <p style={{ margin: '0 0 16px', color: 'var(--text-secondary)', fontSize: 14 }}>
              {data.certificateType} • {data.festivalName}
            </p>
            <div className="grid-2" style={{ fontSize: 13.5, gap: 10 }}>
              <div><strong>Certificate ID:</strong> <span className="mono">{data.certificateId}</span></div>
              <div><strong>Issue Date:</strong> {data.issueDate}</div>
              <div><strong>Department:</strong> {data.department}</div>
              <div><strong>Role:</strong> {data.role}</div>
              <div><strong>Issuing Org:</strong> {data.issuingOrganization}</div>
            </div>
          </div>
        ) : data?.status === 'REVOKED' ? (
          <div>
            <div className="badge badge-red" style={{ padding: '6px 12px', marginBottom: 14 }}>
              <XCircle size={15} /> REVOKED CERTIFICATE
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              Certificate <span className="mono">{data.certificateId}</span> was revoked on {data.revokedAt}.
            </p>
          </div>
        ) : (
          <div>
            <div className="badge badge-amber" style={{ padding: '6px 12px', marginBottom: 14 }}>
              <AlertTriangle size={15} /> UNKNOWN / INVALID CERTIFICATE
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              No matching certificate was found for ID <span className="mono">{certificateId}</span>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
