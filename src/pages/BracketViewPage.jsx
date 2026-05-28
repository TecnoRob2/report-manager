import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userStore } from '../store/userStore';
import { tournamentStore } from '../store/tournamentStore';
import { userService } from '../services/userService';
import { MOCK_TOURNAMENTS } from '../utils/mockData';
import BracketVisualization from '../components/BracketVisualization';
import ReportModal from '../components/ReportModal';

import { FaArrowLeft, FaSync, FaMoon, FaSun } from 'react-icons/fa';
import './BracketViewPage.css';

export default function BracketViewPage() {
  const navigate = useNavigate();

  // ── Store ──────────────────────────────────────────────────
  const tema        = userStore((state) => state.tema);
  const toggleTema  = userStore((state) => state.toggleTema);
  const apiToken    = userStore((state) => state.apiToken); // puede ser null en modo mock

  const tournament       = tournamentStore((state) => state.tournament);
  const sets             = tournamentStore((state) => state.sets);
  const setSets          = tournamentStore((state) => state.setSets);
  const updateLocalSet   = tournamentStore((state) => state.updateLocalSet);
  const setTournament    = tournamentStore((state) => state.setTournament);
  const pendingChanges   = tournamentStore((state) => state.pendingChanges);
  const addPendingChange = tournamentStore((state) => state.addPendingChange);
  const clearPendingChanges = tournamentStore((state) => state.clearPendingChanges);
  const tournaments      = userStore((state) => state.tournaments);

  const allEvents = useMemo(() => [...MOCK_TOURNAMENTS, ...tournaments], [tournaments]);

  // ── Estado local ──────────────────────────────────────────
  const [loading, setLoading]           = useState(true);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [syncing, setSyncing]           = useState(false);
  const [syncError, setSyncError]       = useState('');

  // ── Detectar si estamos en modo mock ──────────────────────
  const isMock = !apiToken || tournament?.phases?.[0]?.id?.startsWith('mock-phase');

  const relatedEvents = tournament
    ? allEvents.filter((event) => event.tournamentName === tournament.tournamentName)
    : [];

  // ── Carga inicial ─────────────────────────────────────────
  useEffect(() => {
    // Si no hay torneo seleccionado, volver al inicio de reportes
    if (!tournament) {
      navigate('/reportes');
      return;
    }
    loadSets();
  }, [tournament]);

  useEffect(() => {
    if (!tournament) return;
    const interval = setInterval(() => {
      if (!tournament) return;
      if (pendingChanges.length === 0 || isMock) {
        loadSets();
      }
    }, 20000);

    return () => clearInterval(interval);
  }, [tournament, pendingChanges.length, isMock]);

  const loadSets = async () => {
    setLoading(true);
    const phaseId = tournament?.phases?.[0]?.id;
    if (phaseId) {
      // userService ya maneja el mock internamente:
      // si phaseId === "mock-phase-id" devuelve MOCK_SETS sin tocar la API
      const data = await userService.getPhaseSets(apiToken, phaseId);
      if (data.sets) {
        setSets(data.sets);
      }
    }
    setLoading(false);
  };

  // ── Handlers ──────────────────────────────────────────────

  // Marcar set como "en curso" localmente (y añadir cambio pendiente si es real)
  const handleStartMatch = (setId) => {
    updateLocalSet(setId, { state: 2 });
    if (!isMock) {
      addPendingChange({ setId, action: 'start' });
    }
  };

  // Abrir modal de reporte
  const handleOpenReport = (match) => {
    // Solo abrir si el set está en curso (state 2) o es mock (podemos reportar cualquiera)
    if (match.state === 2 || isMock) {
      setSelectedMatch(match);
    }
  };

  // Guardar resultado localmente
  const handleSaveReportLocal = (setId, winnerId, scores) => {
    const updatedSlots = selectedMatch.slots.map((slot, i) => ({
      ...slot,
      standing: { stats: { score: { value: scores[i]?.score ?? 0 } } }
    }));

    updateLocalSet(setId, { state: 3, slots: updatedSlots });

    if (!isMock) {
      addPendingChange({ setId, action: 'report', data: { winnerId, scores } });
    }

    setSelectedMatch(null);
  };

  // Sincronizar cambios pendientes con start.gg
  const handleSyncWithAPI = async () => {
    if (isMock) return; // No hay nada que sincronizar en modo mock
    setSyncing(true);
    setSyncError('');

    for (const change of pendingChanges) {
      try {
        if (change.action === 'start') {
          await userService.startSet(apiToken, change.setId);
        } else if (change.action === 'report') {
          await userService.reportSet(apiToken, change.setId, change.data.winnerId, change.data.scores);
        }
      } catch (err) {
        console.error('Error sincronizando cambio:', change, err);
        setSyncError('Hubo un error al sincronizar. Revisa la consola.');
      }
    }

    clearPendingChanges();
    await loadSets(); // Recargar desde la API para confirmar estado real
    setSyncing(false);
  };

  // ── Render ────────────────────────────────────────────────
  if (loading) {
    return <div className="loading">Cargando bracket...</div>;
  }

  return (
    <div className="bracket-view-page">

      {/* ── Top bar ─────────────────────────────────────── */}
      <div className="bv-top-bar">
        <button className="btn-volver" onClick={() => navigate('/reportes')}>
          <FaArrowLeft /> Reportes
        </button>

        <div className="bv-actions">
          {/* Cambios pendientes: solo en modo real */}
          {!isMock && pendingChanges.length > 0 && (
            <button className="btn-sync" onClick={handleSyncWithAPI} disabled={syncing}>
              <FaSync className={syncing ? 'spin' : ''} />
              {syncing ? 'Sincronizando...' : `Sincronizar (${pendingChanges.length})`}
            </button>
          )}

          {syncError && <span className="sync-error">{syncError}</span>}

          <button className="btn-tema" onClick={toggleTema} title="Cambiar tema">
            {tema === 'dark' ? <FaSun /> : <FaMoon />}
          </button>
        </div>
      </div>

      {/* ── Cabecera ─────────────────────────────────────── */}
      <header className="bv-header">
        <h1>{tournament.tournamentName}</h1>
        <p className="bv-event-name">{tournament.name}</p>

        {relatedEvents.length > 1 && (
          <div className="bv-event-tabs">
            {relatedEvents.map((event) => (
              <button
                key={event.id}
                className={`bv-event-tab ${event.id === tournament.id ? 'active' : ''}`}
                onClick={() => {
                  if (event.id !== tournament.id) {
                    setTournament(event);
                    navigate(`/torneo/${event.id}/bracket`);
                  }
                }}
                type="button"
              >
                {event.name}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ── Bracket ──────────────────────────────────────── */}
      <main className="bracket-scroll-container">
        <BracketVisualization
          sets={sets}
          onReport={handleOpenReport}
          onStart={handleStartMatch}
        />
      </main>

      {/* ── Modal de reporte ─────────────────────────────── */}
      {selectedMatch && (
        <ReportModal
          match={selectedMatch}
          onClose={() => setSelectedMatch(null)}
          onSave={handleSaveReportLocal}
        />
      )}
    </div>
  );
}