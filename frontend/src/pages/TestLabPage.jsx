import React, { useState } from 'react';
import { Play, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';

export default function TestLabPage() {
  const { addToast } = useToast();
  const [results, setResults] = useState([]);
  const [running, setRunning] = useState(false);

  const handleRunAll = async () => {
    setRunning(true);
    try {
      const data = await api.runAllTests();
      setResults(data);
      const passedCount = data.filter((r) => r.passed).length;
      addToast(`Executed ${data.length} backend tests: ${passedCount}/${data.length} passed.`, passedCount === data.length ? 'success' : 'error');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setRunning(false);
    }
  };

  const passedTotal = results.filter((r) => r.passed).length;
  const bfCount = results.filter((r) => r.bruteForceVerified).length;

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>Interactive Test Lab</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Execute 18 formal test scenarios directly on the Java Bitmask DP & Brute-Force Reference solvers.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleRunAll} disabled={running}>
          <Play size={15} /> {running ? 'Running All 18 Scenarios...' : 'Run All 18 Tests'}
        </button>
      </div>

      {results.length > 0 && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Executed</div>
            <div className="stat-value">{results.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Passed</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>{passedTotal} / {results.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Brute-Force Cross-Verified</div>
            <div className="stat-value" style={{ color: 'var(--accent)' }}>{bfCount}</div>
          </div>
        </div>
      )}

      <div className="card">
        {results.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 36, color: 'var(--text-secondary)' }}>
            <p style={{ margin: '0 0 14px' }}>
              No test scenarios have been executed in this session yet. Click <strong>Run All 18 Tests</strong> to run
              normal, boundary, negative-score, infeasible, scale, and multi-capacity tests on the Java backend.
            </p>
            <button type="button" className="btn btn-primary" onClick={handleRunAll} disabled={running}>
              <Play size={15} /> Run All Tests
            </button>
          </div>
        ) : (
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Test lab results table">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Test Scenario</th>
                  <th>Input</th>
                  <th>Expected</th>
                  <th>Actual</th>
                  <th>Status</th>
                  <th>Brute-Force</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td className="mono">{r.id}</td>
                    <td>
                      <strong>{r.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.explanation}</div>
                    </td>
                    <td style={{ fontSize: 12 }}>{r.inputSummary}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{r.expectedResult}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{r.actualResult}</td>
                    <td>
                      <span className={`badge ${r.passed ? 'badge-green' : 'badge-red'}`}>
                        {r.passed ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                        {r.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </td>
                    <td>
                      {r.bruteForceVerified ? (
                        <span className="badge badge-blue"><ShieldCheck size={12} /> Verified</span>
                      ) : (
                        <span className="badge badge-neutral">N/A</span>
                      )}
                    </td>
                    <td className="mono" style={{ fontSize: 12 }}>
                      {(r.executionTimeNs / 1_000_000).toFixed(3)} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
