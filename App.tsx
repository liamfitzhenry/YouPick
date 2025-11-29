import React, { useState, useEffect } from 'react';
import { ViewState, Decision, User, DecisionStatus } from './types';
import CreateDecision from './components/CreateDecision';
import DecisionDetail from './components/DecisionDetail';

// Mock Data
const CURRENT_USER: User = { id: 'u1', name: 'You' };

const INITIAL_DECISIONS: Decision[] = [
  {
    id: 'd1',
    title: '4HC3 Exam Study Spot',
    description: 'Where should we meet to study for the final exam? I need good wifi and coffee.',
    creatorId: 'u1', // Matches CURRENT_USER.id so 'Finalize' button appears
    invitees: ['Alice', 'Bob', 'Charlie'],
    status: DecisionStatus.ACTIVE,
    createdAt: Date.now() - 10000000,
    options: [
      { id: 'o1', text: 'Thode Library' },
      { id: 'o2', text: 'Williams Fresh Cafe' },
      { id: 'o3', text: 'Mills Learning Commons' },
      { id: 'o4', text: 'Student Centre Basement' }
    ],
    ballots: [
        { 
            userId: 'u2', 
            userName: 'Alice',
            rankings: { 'o1': 1, 'o2': 2, 'o3': 3, 'o4': 4 }, 
            isAnonymous: false,
            timestamp: Date.now() - 50000
        },
        { 
            userId: 'u3', 
            userName: 'Bob',
            rankings: { 'o1': 4, 'o2': 1, 'o3': 2, 'o4': 3 }, 
            isAnonymous: true,
            timestamp: Date.now() - 40000
        }
    ],
    comments: [
      { id: 'c1', author: 'Alice', text: 'Thode is usually quietest on Fridays.', timestamp: Date.now() - 500000 },
      { id: 'c2', author: 'Bob', text: 'But Williams has better bagels.', timestamp: Date.now() - 200000 }
    ]
  }
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('HOME');
  const [decisions, setDecisions] = useState<Decision[]>(INITIAL_DECISIONS);
  const [selectedDecisionId, setSelectedDecisionId] = useState<string | null>(null);

  // Persistence (Simple localStorage)
  useEffect(() => {
    const saved = localStorage.getItem('youpick_decisions');
    if (saved) {
      try {
        setDecisions(JSON.parse(saved));
      } catch (e) { console.error("Failed to load decisions", e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('youpick_decisions', JSON.stringify(decisions));
  }, [decisions]);

  const handleCreateDecision = (newDecision: Decision) => {
    setDecisions([newDecision, ...decisions]);
    setView('HOME');
  };

  const handleUpdateDecision = (updated: Decision) => {
    setDecisions(decisions.map(d => d.id === updated.id ? updated : d));
  };

  const handleSelectDecision = (id: string) => {
    setSelectedDecisionId(id);
    setView('DETAIL');
  };

  const activeDecision = decisions.find(d => d.id === selectedDecisionId);

  // --- Render Views ---

  if (view === 'CREATE') {
    return (
      <div className="app-content">
        <CreateDecision 
          onCancel={() => setView('HOME')} 
          onCreate={handleCreateDecision}
          currentUserId={CURRENT_USER.id}
        />
      </div>
    );
  }

  if (view === 'DETAIL' && activeDecision) {
    return (
      <div className="app-content">
        <DecisionDetail 
          decision={activeDecision}
          currentUserId={CURRENT_USER.id}
          currentUserName={CURRENT_USER.name}
          onBack={() => setView('HOME')}
          onUpdateDecision={handleUpdateDecision}
        />
      </div>
    );
  }

  // HOME View
  return (
    <div className="app-content">
      <div className="nav-bar">
        <div className="logo">You<span>Pick</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#2c3e50', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>
                {CURRENT_USER.name.charAt(0)}
            </div>
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <button onClick={() => setView('CREATE')} style={{ width: '100%', padding: '15px', fontSize: '16px' }}>
          + Create New Decision
        </button>
      </div>

      <h2 style={{borderBottom: '1px solid #eee', paddingBottom: '10px'}}>My Decisions</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '100%' }}>
        {decisions.length === 0 ? (
           <div style={{ padding: '40px', textAlign: 'center', color: '#999', background: '#f9f9f9', borderRadius: '8px' }}>
               You haven't created or joined any decisions yet.
           </div>
        ) : (
          decisions.map(decision => {
            const totalVoters = decision.ballots.length;
            const winner = decision.finalDecisionId ? decision.options.find(o => o.id === decision.finalDecisionId) : null;

            return (
              <div 
                key={decision.id}
                onClick={() => handleSelectDecision(decision.id)}
                className="card"
                style={{ 
                  cursor: 'pointer', 
                  borderLeft: decision.status === DecisionStatus.ACTIVE ? '4px solid #3498db' : '4px solid #e67e22',
                  minWidth: 0 /* Allows flex child to shrink properly with text truncation */
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <strong style={{ fontSize: '1.1em', color: '#2c3e50' }}>{decision.title}</strong>
                  <span className={`badge ${decision.status === DecisionStatus.ACTIVE ? 'active' : 'finalized'}`}>
                    {decision.status === DecisionStatus.ACTIVE ? 'Active' : 'Finalized'}
                  </span>
                </div>
                <p style={{ margin: '5px 0 15px 0', fontSize: '0.9em', color: '#666', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {decision.description || 'No description.'}
                </p>
                
                <div className="text-small" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0', paddingTop: '10px' }}>
                   <div>
                       {decision.status === DecisionStatus.FINALIZED && winner ? (
                          <span style={{ color: '#e67e22', fontWeight: 'bold' }}>
                            Winner: {winner.text}
                          </span>
                       ) : (
                         <span><strong style={{ color: '#3498db' }}>{totalVoters}</strong> people voted</span>
                       )}
                   </div>
                   <span style={{ color: '#999' }}>{new Date(decision.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default App;