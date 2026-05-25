import React from 'react';
import './MatchCard.css';

const MatchCard = ({ set, onStart, onReport }) => {
  const { slots, state, fullRoundText } = set;
  const isStarted = state === 2; // STARTED en start.gg
  const isCompleted = state === 3; // COMPLETED en start.gg

  return (
    <div className={`match-card state-${state}`}>
      <div className="match-header">{fullRoundText}</div>
      <div className="match-body">
        {slots.map((slot, index) => (
          <div key={slot.id || index} className="match-slot">
            <span className="entrant-name">
              {slot.entrant?.name || 'TBD'}
            </span>
            <span className="entrant-score">
              {slot.standing?.stats?.score?.value ?? '-'}
            </span>
          </div>
        ))}
      </div>
      <div className="match-footer">
        {state === 1 && (
          <button className="btn-start" onClick={() => onStart(set.id)}>
            Empezar
          </button>
        )}
        {state === 2 && (
          <button className="btn-report" onClick={() => onReport(set)}>
            Reportar
          </button>
        )}
        {isCompleted && <span className="status-label">Finalizado</span>}
      </div>
    </div>
  );
};

export default MatchCard;
