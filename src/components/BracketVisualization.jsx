import React, { useMemo } from 'react';
import './BracketVisualization.css';

// ── Helpers ────────────────────────────────────────────────────────────────

const STATE_LABEL = { 1: 'Pendiente', 2: 'En curso', 3: 'Finalizado' };

/** Un set es "lanzable" (se puede empezar) si ambos entrants están confirmados */
function hasEntrants(set) {
    return set.slots.every(s => s.entrant?.id);
}

/** Un set "en curso" o "finalizado" siempre se muestra */
function shouldShow(set) {
    if (set.state === 2 || set.state === 3) return true;
    if (set.state === 1) return hasEntrants(set);
    return false;
}

function getStateColor(state) {
    switch (state) {
        case 1: return '#555';
        case 2: return '#ffa500';
        case 3: return '#00c97a';
        default: return '#333';
    }
}

// ── MatchCard ───────────────────────────────────────────────────────────────

function MatchCard({ set, onReport, onStart }) {
    const canStart  = set.state === 1 && hasEntrants(set);
    const canReport = set.state === 2;
    const done      = set.state === 3;

    // Obtener scores
    const p0 = set.slots[0];
    const p1 = set.slots[1];
    const score0 = p0?.standing?.stats?.score?.value;
    const score1 = p1?.standing?.stats?.score?.value;
    const isWinner0 = done && score0 !== null && score0 !== undefined && 
        score0 > (score1 ?? -1);
    const isWinner1 = done && score1 !== null && score1 !== undefined && 
        score1 > (score0 ?? -1);

    return (
        <div className={`bv-match state-${set.state}`}>
            {/* Header */}
            <div className="bv-match-header">
                <span className="bv-round-text">{set.fullRoundText}</span>
                <div className="bv-match-meta">
                    {set.bestOf && (
                        <span className="bv-bestof">Bo{set.bestOf}</span>
                    )}
                    <span className={`bv-state-badge state-${set.state}`}>
                        {STATE_LABEL[set.state] ?? '?'}
                    </span>
                </div>
            </div>

            {/* Slots */}
            <div className="bv-slots">
                <div className={`bv-slot ${isWinner0 ? 'is-winner' : ''}`}>
                    <span className="bv-slot-name">
                        {p0?.entrant?.name ?? <em className="tbd">TBD</em>}
                    </span>
                    {(done || set.state === 2) && (
                        <span className={`bv-slot-score ${isWinner0 ? 'win' : set.state === 2 ? 'ongoing' : 'lose'}`}>
                            {score0 ?? (set.state === 2 ? 0 : '-')}
                        </span>
                    )}
                </div>
                <div className={`bv-slot ${isWinner1 ? 'is-winner' : ''}`}>
                    <span className="bv-slot-name">
                        {p1?.entrant?.name ?? <em className="tbd">TBD</em>}
                    </span>
                    {(done || set.state === 2) && (
                        <span className={`bv-slot-score ${isWinner1 ? 'win' : set.state === 2 ? 'ongoing' : 'lose'}`}>
                            {score1 ?? (set.state === 2 ? 0 : '-')}
                        </span>
                    )}
                </div>
            </div>

            {/* Acciones */}
            {canStart && (
                <div className="bv-match-action">
                    <button
                        className="bv-btn-start"
                        onClick={e => { e.stopPropagation(); onStart(set.id); }}
                        type="button"
                    >
                        Empezar set
                    </button>
                </div>
            )}
            {canReport && (
                <div className="bv-match-action">
                    <button
                        className="bv-btn-report"
                        onClick={e => { e.stopPropagation(); onReport(set); }}
                        type="button"
                    >
                        Reportar resultado
                    </button>
                </div>
            )}
        </div>
    );
}

// ── Componente Column ───────────────────────────────────────────────────────

function Column({ title, color, sets, onReport, onStart, emptyMessage }) {
    return (
        <div className="bv-column">
            <div className="bv-column-header" style={{ borderBottomColor: color }}>
                <h3>
                    <span>{title}</span>
                    <span className="bv-column-count">{sets.length}</span>
                </h3>
            </div>
            <div className="bv-column-matches">
                {sets.length === 0 ? (
                    <div className="bv-column-empty">
                        <p>{emptyMessage}</p>
                    </div>
                ) : (
                    sets.map(set => (
                        <MatchCard
                            key={set.id}
                            set={set}
                            onReport={onReport}
                            onStart={onStart}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

// ── Componente principal ───────────────────────────────────────────────────

const BracketVisualization = ({ sets, onReport, onStart }) => {
    // Filtrar solo sets que deberían mostrarse
    const visible = useMemo(() => sets.filter(shouldShow), [sets]);

    const pending   = useMemo(() => visible.filter(s => s.state === 1), [visible]);
    const ongoing   = useMemo(() => visible.filter(s => s.state === 2), [visible]);
    const completed = useMemo(() => visible.filter(s => s.state === 3), [visible]);

    if (visible.length === 0) {
        return (
            <div className="bv-empty-state">
                <p>No hay sets disponibles todavía.</p>
                <p className="bv-empty-sub">Los sets aparecerán aquí cuando ambos jugadores estén confirmados.</p>
            </div>
        );
    }

    return (
        <div className="bv-root">
            {/* Columna 1: Por empezar */}
            <Column
                title="Por empezar"
                color="#666"
                sets={pending}
                onReport={onReport}
                onStart={onStart}
                emptyMessage="No hay sets pendientes"
            />

            {/* Columna 2: En curso */}
            <Column
                title="En curso"
                color="#ffa500"
                sets={ongoing}
                onReport={onReport}
                onStart={onStart}
                emptyMessage="No hay sets en curso"
            />

            {/* Columna 3: Finalizados */}
            <Column
                title="Finalizados"
                color="#00c97a"
                sets={completed}
                onReport={onReport}
                onStart={onStart}
                emptyMessage="No hay sets finalizados"
            />
        </div>
    );
};

export default BracketVisualization;