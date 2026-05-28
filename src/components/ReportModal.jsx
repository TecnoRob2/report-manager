import React, { useState, useMemo } from 'react';
import { FaTrophy, FaChevronDown, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './ReportModal.css';

// ── Personajes Smash Ultimate ──────────────────────────────────────────────
const SMASH_CHARACTERS = [
    'Mario', 'Donkey Kong', 'Link', 'Samus', 'Dark Samus', 'Yoshi', 'Kirby',
    'Fox', 'Pikachu', 'Luigi', 'Ness', 'Captain Falcon', 'Jigglypuff',
    'Peach', 'Daisy', 'Bowser', 'Ice Climbers', 'Sheik', 'Zelda', 'Dr. Mario',
    'Pichu', 'Falco', 'Marth', 'Lucina', 'Young Link', 'Ganondorf', 'Mewtwo',
    'Roy', 'Chrom', 'Mr. Game & Watch', 'Meta Knight', 'Pit', 'Dark Pit',
    'Zero Suit Samus', 'Wario', 'Snake', 'Ike', 'Pokémon Trainer', 'Diddy Kong',
    'Lucas', 'Sonic', 'King Dedede', 'Olimar', 'Lucario', 'R.O.B.', 'Toon Link',
    'Wolf', 'Villager', 'Mega Man', 'Wii Fit Trainer', 'Rosalina & Luma',
    'Little Mac', 'Greninja', 'Mii Gunner', 'Mii Swordfighter', 'Mii Brawler',
    'Palutena', 'Pac-Man', 'Robin', 'Shulk', 'Bowser Jr.', 'Duck Hunt',
    'Ryu', 'Ken', 'Cloud', 'Corrin', 'Bayonetta', 'Inkling', 'Ridley',
    'Simon', 'Richter', 'King K. Rool', 'Isabelle', 'Incineroar',
    'Piranha Plant', 'Joker', 'Hero', 'Banjo & Kazooie', 'Terry', 'Byleth',
    'Min Min', 'Steve', 'Sephiroth', 'Pyra/Mythra', 'Kazuya', 'Sora'
];

// ── Helpers ────────────────────────────────────────────────────────────────

/** Devuelve el número máximo de games según bestOf */
function maxGames(bestOf) {
    return bestOf ?? Infinity;
}

/** Devuelve cuántos games necesita ganar un jugador para ganar el set */
function winsNeeded(bestOf) {
    return bestOf ? Math.ceil(bestOf / 2) : null;
}

/** Estado inicial de un game vacío */
function emptyGame(gameNum) {
    return { gameNum, winnerId: null, characters: ['', ''] };
}

// ── Componente CharacterPicker ─────────────────────────────────────────────
function CharacterPicker({ value, onChange, label }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');

    const filtered = SMASH_CHARACTERS.filter(c =>
        c.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="char-picker" onClick={e => e.stopPropagation()}>
            <button
                className="char-picker-btn"
                onClick={() => { setOpen(o => !o); setSearch(''); }}
                type="button"
            >
                <span>{value || `${label} — personaje`}</span>
                <FaChevronDown size={12} />
            </button>

            {open && (
                <div className="char-picker-dropdown">
                    <div className="char-picker-search">
                        <input
                            placeholder="Buscar..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            autoFocus
                        />
                    </div>
                    <div className="char-picker-grid">
                        {filtered.map(char => (
                            <button
                                key={char}
                                className={`char-option ${value === char ? 'selected' : ''}`}
                                onClick={() => { onChange(char); setOpen(false); }}
                                type="button"
                            >
                                {char}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Componente principal ───────────────────────────────────────────────────
const ReportModal = ({ match, onClose, onSave }) => {
    const bestOf   = match.bestOf ?? null;
    const needed   = winsNeeded(bestOf);
    const maxG     = maxGames(bestOf);
    const p0       = match.slots[0];
    const p1       = match.slots[1];
    const name0    = p0?.entrant?.name ?? 'Jugador 1';
    const name1    = p1?.entrant?.name ?? 'Jugador 2';
    const id0      = p0?.entrant?.id   ?? null;
    const id1      = p1?.entrant?.id   ?? null;

    // ── Estado ─────────────────────────────────────────────────────────────
    const [games, setGames] = useState([emptyGame(1)]);
    const [currentGame, setCurrentGame] = useState(0);
    const [editMode, setEditMode] = useState(false); // Nuevo: modo edición
    const [summaryOpen, setSummaryOpen] = useState(true);

    // ── Marcador acumulado ─────────────────────────────────────────────────
    const score = useMemo(() => {
        let s0 = 0, s1 = 0;
        games.forEach(g => {
            if (g.winnerId === id0) s0++;
            else if (g.winnerId === id1) s1++;
        });
        return [s0, s1];
    }, [games, id0, id1]);

    // ── ¿El set ya tiene ganador? ──────────────────────────────────────────
    const setWinnerId = useMemo(() => {
        const allCompleted = games.every(g => g.winnerId !== null);
        const hasExtraGames = bestOf && games.length > bestOf;

        if (bestOf) {
            if (!allCompleted && hasExtraGames) {
                return null;
            }
            if (!allCompleted) {
                if (score[0] >= needed) return id0;
                if (score[1] >= needed) return id1;
                return null;
            }
            if (score[0] > score[1]) return id0;
            if (score[1] > score[0]) return id1;
            return null;
        }

        if (!allCompleted) return null;
        if (score[0] > score[1]) return id0;
        if (score[1] > score[0]) return id1;
        return null;
    }, [score, needed, bestOf, games, id0, id1]);

    const setWinnerName = setWinnerId === id0 ? name0 : setWinnerId === id1 ? name1 : null;
    const isWinner0 = setWinnerId === id0;
    const isWinner1 = setWinnerId === id1;

    // ── Función para recalcular games después de una edición ───────────────
    const recalcGamesAfterEdit = (newGames, editedIndex) => {
        // Recalcular scores
        let s0 = 0, s1 = 0;
        newGames.forEach(g => {
            if (g.winnerId === id0) s0++;
            else if (g.winnerId === id1) s1++;
        });

        const allCompleted = newGames.every(g => g.winnerId !== null);
        const hasWinner = bestOf
            ? s0 >= needed || s1 >= needed
            : allCompleted && s0 !== s1;

        if (!hasWinner) {
            // Si después de la edición no hay ganador, eliminar games extra
            const neededGames = editedIndex + 1;
            const trimmedGames = newGames.slice(0, neededGames);
            
            const newS0 = trimmedGames.filter(g => g.winnerId === id0).length;
            const newS1 = trimmedGames.filter(g => g.winnerId === id1).length;
            const latestGameComplete = Boolean(trimmedGames[trimmedGames.length - 1]?.winnerId);
            const addNextGame = bestOf
                ? latestGameComplete && trimmedGames.length < maxG
                : latestGameComplete && trimmedGames.every(g => g.winnerId !== null) && newS0 === newS1;
            
            if (addNextGame) {
                return [...trimmedGames, emptyGame(trimmedGames.length + 1)];
            }
            return trimmedGames;
        }
        
        return newGames;
    };

    // ── Helpers de mutación ────────────────────────────────────────────────
    const updateGame = (index, patch) => {
        setGames(prev => {
            const newGames = prev.map((g, i) => i === index ? { ...g, ...patch } : g);
            return recalcGamesAfterEdit(newGames, index);
        });
    };

    const handleWinner = (playerId) => {
        updateGame(currentGame, { winnerId: playerId });
        
        // Salir del modo edición si estábamos editando
        if (editMode) {
            setEditMode(false);
        }
    };

    const handleCharacter = (gameIndex, playerSlot, char) => {
        const g = games[gameIndex];
        const newChars = [...g.characters];
        newChars[playerSlot] = char;
        updateGame(gameIndex, { characters: newChars });
    };

    const handleAddGame = () => {
        setGames(prev => {
            const nextGames = [...prev, emptyGame(prev.length + 1)];
            setCurrentGame(nextGames.length - 1);
            return nextGames;
        });
    };

    // ── Editar último game ─────────────────────────────────────────────────
    const handleEditLastGame = () => {
        if (games.length === 0) return;
        
        const lastIndex = games.length - 1;
        const lastGame = games[lastIndex];
        
        // Limpiar el winner del último game si existe
        if (lastGame.winnerId) {
            setGames(prev => {
                const newGames = [...prev];
                newGames[lastIndex] = { ...newGames[lastIndex], winnerId: null };
                // Eliminar games adicionales que puedan existir
                const trimmedGames = newGames.slice(0, lastIndex + 1);
                return trimmedGames;
            });
        }
        
        setCurrentGame(lastIndex);
        setEditMode(true);
    };

    // ── ¿El game actual está completo? ─────────────────────────────────────
    const currentGameComplete = games[currentGame]?.winnerId !== null;
    const currentGameIncomplete = games[currentGame]?.winnerId === null;
    const canAddGame = !editMode && games[games.length - 1]?.winnerId !== null;
    
    const hasIncompleteGame = games.some(g => g.winnerId === null);

    // Determinar si el panel de juego debe mostrarse
    const showGamePanel = !setWinnerId || canAddGame || currentGameIncomplete || (editMode && currentGame === games.length - 1);
    
    // Determinar si el botón de confirmar debe estar habilitado
    const canConfirm = setWinnerId !== null && !editMode && !hasIncompleteGame;

    // ── Guardar set completo ───────────────────────────────────────────────
    const handleSave = () => {
        if (!setWinnerId) return;

        // Filtrar solo games que tienen winner
        const validGames = games.filter(g => g.winnerId !== null);
        
        const gameData = validGames.map(g => ({
            gameNum:   g.gameNum,
            winnerId:  g.winnerId,
            selections: [
                { entrantId: id0, characterId: null, characterName: g.characters[0] || null },
                { entrantId: id1, characterId: null, characterName: g.characters[1] || null }
            ].filter(s => s.entrantId)
        }));

        onSave(match.id, setWinnerId, gameData);
    };

    // ── Render ─────────────────────────────────────────────────────────────
    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="report-modal-enhanced">

                {/* ── Cabecera ─────────────────────────────────────────── */}
                <div className="modal-header">
                    <h2>Reportar Resultado</h2>
                    <p className="round-info">{match.fullRoundText}</p>
                    <p className="bestof-info">
                        {bestOf
                            ? `Best of ${bestOf} — primero en ganar ${needed}`
                            : 'Reporte libre de games: añade todos los games del set y confirma cuando haya un ganador'}
                    </p>
                </div>

                {/* ── Marcador ─────────────────────────────────────────── */}
                <div className="scoreboard">
                    <div className={`score-player ${isWinner0 ? 'winner' : ''}`}>
                        <span className="score-name">{name0}</span>
                        <span className="score-num">{score[0]}</span>
                    </div>
                    <span className="score-sep">–</span>
                    <div className={`score-player ${isWinner1 ? 'winner' : ''}`}>
                        <span className="score-num">{score[1]}</span>
                        <span className="score-name">{name1}</span>
                    </div>
                </div>

                {/* ── Navegación de games ──────────────────────────────── */}
                <div className="games-nav">
                    {games.map((g, i) => {
                        // Mostrar el game actual aún si está incompleto, para poder reportarlo.
                        if (!editMode && setWinnerId && !g.winnerId && i !== currentGame) {
                            return null;
                        }
                        return (
                            <button
                                key={i}
                                className={`game-nav-btn
                                    ${i === currentGame ? 'active' : ''}
                                    ${g.winnerId === id0 ? 'won-p0' : ''}
                                    ${g.winnerId === id1 ? 'won-p1' : ''}
                                `}
                                onClick={() => setCurrentGame(i)}
                                type="button"
                            >
                                G{g.gameNum}
                            </button>
                        );
                    })}

                    {canAddGame && (
                        <button
                            className="game-nav-btn game-add-btn"
                            onClick={handleAddGame}
                            type="button"
                        >
                            + Añadir game
                        </button>
                    )}
                </div>

                <div className="set-summary-wrapper">
                    {/* ── Game actual ───────────────────────────────────────── */}
                    {showGamePanel && (
                        <div className="game-panel">
                        <p className="game-title">Game {games[currentGame]?.gameNum}</p>

                        {/* Ganador del game */}
                        <p className="game-hint">¿Quién ganó este game?</p>
                        <div className="game-winner-row">
                            <button
                                className={`btn-game-winner ${games[currentGame]?.winnerId === id0 ? 'selected' : ''}`}
                                onClick={() => handleWinner(id0)}
                                type="button"
                            >
                                {name0}
                            </button>
                            <button
                                className={`btn-game-winner ${games[currentGame]?.winnerId === id1 ? 'selected' : ''}`}
                                onClick={() => handleWinner(id1)}
                                type="button"
                            >
                                {name1}
                            </button>
                        </div>

                        {/* Personajes (opcionales) */}
                        <div className="game-chars-row">
                            <CharacterPicker
                                value={games[currentGame]?.characters[0]}
                                onChange={char => handleCharacter(currentGame, 0, char)}
                                label={name0}
                            />
                            <span className="game-chars-sep">vs</span>
                            <CharacterPicker
                                value={games[currentGame]?.characters[1]}
                                onChange={char => handleCharacter(currentGame, 1, char)}
                                label={name1}
                            />
                        </div>

                        {editMode && (
                            <p className="edit-hint">✏️ Editando el último game — puedes cambiar el ganador</p>
                        )}
                    </div>
                )}

                    {/* ── Resumen cuando el set está cerrado ───────────────── */}
                    {setWinnerId && !editMode && (
                        <div className="set-summary-card">
                            <button
                                className="summary-toggle"
                                type="button"
                                onClick={() => setSummaryOpen(open => !open)}
                            >
                                <span>Resumen del set</span>
                                <span className={`summary-toggle-icon ${summaryOpen ? 'open' : ''}`}>
                                    {summaryOpen ? '▾' : '▸'}
                                </span>
                            </button>

                            {summaryOpen && (
                                <>
                                    <div className="set-winner-announce">
                                        <FaTrophy className="trophy-icon" />
                                        <span>{setWinnerName} gana el set {score[0]}–{score[1]}</span>
                                    </div>

                                    <div className="games-summary">
                                        {games.filter(g => g.winnerId !== null).map((g, i) => {
                                            const gWinner = g.winnerId === id0 ? name0 : name1;
                                            return (
                                                <div key={i} className="game-summary-row">
                                                    <span className="gsrow-num">G{g.gameNum}</span>
                                                    <span className="gsrow-chars">
                                                        {g.characters[0] || '?'} vs {g.characters[1] || '?'}
                                                    </span>
                                                    <span className="gsrow-winner">→ {gWinner}</span>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <button
                                        className="btn-edit-games"
                                        onClick={handleEditLastGame}
                                        type="button"
                                    >
                                        ✏️ Editar último game
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* ── Acciones ─────────────────────────────────────────── */}
                <div className="modal-actions">
                    <button className="btn-cancel" onClick={onClose} type="button">
                        Cancelar
                    </button>
                    <button
                        className={`btn-confirm ${!canConfirm ? 'disabled' : ''}`}
                        onClick={handleSave}
                        disabled={!canConfirm}
                        type="button"
                        title={!canConfirm ? (editMode ? 'Termina de editar primero' : 'Completa todos los games primero') : ''}
                    >
                        Confirmar resultado
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReportModal;