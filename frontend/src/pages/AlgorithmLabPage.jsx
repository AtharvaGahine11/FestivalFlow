import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Binary, Gauge, FlaskConical, BookOpen } from 'lucide-react';
import DpSimulatorPage from './DpSimulatorPage';
import ComplexityPage from './ComplexityPage';
import TestLabPage from './TestLabPage';
import DocumentationPage from './DocumentationPage';

const TABS = [
  { id: 'simulator', label: 'DP Simulator', icon: Binary },
  { id: 'complexity', label: 'Complexity Analysis', icon: Gauge },
  { id: 'tests', label: 'Test Lab (18 Cases)', icon: FlaskConical },
  { id: 'docs', label: 'Algorithm Docs', icon: BookOpen },
];

export default function AlgorithmLabPage() {
  const [activeTab, setActiveTab] = useState('simulator');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <header
        style={{
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '12px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/admin" className="btn btn-sm">
            <ArrowLeft size={14} /> Back to Admin Control Room
          </Link>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Algorithm Lab — Bitmask Dynamic Programming</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
              DSA-III Case Study #15 • Educational Visualization &amp; Verification Sandbox
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`btn btn-sm ${activeTab === id ? 'btn-primary' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="page-content">
        {activeTab === 'simulator' && <DpSimulatorPage />}
        {activeTab === 'complexity' && <ComplexityPage />}
        {activeTab === 'tests' && <TestLabPage />}
        {activeTab === 'docs' && <DocumentationPage />}
      </main>
    </div>
  );
}
