import React from 'react';
import { BookOpen, Binary, ShieldCheck, Layers } from 'lucide-react';

export default function DocumentationPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 22 }}>Academic & Algorithm Documentation</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          DSA-III Case Study #15 • Intelligent Festival Volunteer Allocation Using Bitmask Dynamic Programming
        </p>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <BookOpen size={17} color="var(--accent)" />
          <h3 className="card-title">1. Mathematical Formulation</h3>
        </div>
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
          Given <code className="mono">V</code> volunteers and <code className="mono">S</code> activity slots with
          compatibility scores <code className="mono">C[i][j]</code> and eligibility flags{' '}
          <code className="mono">compat[i][j]</code>, choose binary assignment variables{' '}
          <code className="mono">x[i][j] ∈ &#123;0, 1&#125;</code> to maximize{' '}
          <code className="mono">Σ C[i][j] · x[i][j]</code> subject to:
        </p>
        <ul style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          <li><strong>One volunteer per slot:</strong> <code className="mono">Σ_i x[i][j] ≤ 1</code> (equality for mandatory slots).</li>
          <li><strong>Default 1-to-1 capacity assumption:</strong> <code className="mono">Σ_j x[i][j] ≤ 1</code> (configurable in Allocation Engine).</li>
          <li><strong>Compatibility restriction:</strong> <code className="mono">compat[i][j] = false ⇒ x[i][j] = 0</code>.</li>
        </ul>
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Binary size={17} color="var(--accent)" />
            <h3 className="card-title">2. Bitmask State & Recurrence</h3>
          </div>
          <pre
            className="mono"
            style={{
              margin: 0,
              padding: 12,
              borderRadius: 8,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              fontSize: 12.5,
              overflowX: 'auto',
              lineHeight: 1.6,
            }}
          >{`State: DP[i][mask] = max score after i volunteers
       with exact slot subset 'mask' filled.

Base:  DP[0][0] = 0;  DP[0][mask != 0] = -INF

Skip:  DP[i+1][mask] = max(DP[i+1][mask], DP[i][mask])

Assign (if (mask & (1<<j)) == 0 && compat[i][j]):
  newMask = mask | (1 << j)
  DP[i+1][newMask] = max(DP[i+1][newMask],
                         DP[i][mask] + C[i][j])`}</pre>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Layers size={17} color="var(--accent)" />
            <h3 className="card-title">3. Why Subset DP (Not Greedy / Brute Force)</h3>
          </div>
          <ul style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.65, paddingLeft: 18 }}>
            <li><strong>Brute Force</strong> explores permutations in <code className="mono">O(S! / (S-V)!)</code>, repeating identical slot sets.</li>
            <li><strong>Greedy Heuristic</strong> picks locally highest scores, which can block globally optimal pairings or violate mandatory slots.</li>
            <li><strong>Bitmask DP</strong> merges all orderings that fill the same slot set into one <code className="mono">mask</code>, guaranteeing global optimality in <code className="mono">O(V · S · 2^S)</code>.</li>
          </ul>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <ShieldCheck size={17} color="var(--success)" />
          <h3 className="card-title">4. Correctness Proof Sketch (Induction on i)</h3>
        </div>
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.65, margin: 0 }}>
          <strong>Base Case (i = 0):</strong> With 0 volunteers, only the empty slot subset <code className="mono">mask = 0</code> is
          reachable with score 0. <strong>Inductive Hypothesis:</strong> Assume <code className="mono">DP[i][mask]</code> holds the
          exact maximum score over all valid partial assignments using volunteers <code className="mono">0..i-1</code> that fill{' '}
          <code className="mono">mask</code>. <strong>Inductive Step:</strong> Volunteer <code className="mono">i</code> either takes no
          slot (preserving <code className="mono">mask</code>) or takes an unoccupied compatible slot <code className="mono">j</code>{' '}
          (transitioning from <code className="mono">mask</code> to <code className="mono">mask | (1&lt;&lt;j)</code>). Taking the maximum
          over all valid predecessors preserves optimality for <code className="mono">i + 1</code>. At <code className="mono">i = V</code>,
          filtering masks where <code className="mono">(mask &amp; mandatoryMask) == mandatoryMask</code> yields the exact global optimum.
        </p>
      </div>
    </div>
  );
}
