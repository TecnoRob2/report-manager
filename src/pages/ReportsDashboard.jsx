import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { userStore } from '../store/userStore';
import { tournamentStore } from '../store/tournamentStore';
import { MOCK_TOURNAMENTS } from '../utils/mockData';
import './ReportsDashboard.css'; 
import { FaClipboardList, FaArrowRight, FaMoon, FaSun } from 'react-icons/fa'; // Icono de reporte (portapapeles)

export default function ReportsDashboard() {
  const navigate = useNavigate();
  const setTournament = tournamentStore((state) => state.setTournament);
    // Control de Tema
  const tema = userStore((state) => state.tema);
  const toggleTema = userStore((state) => state.toggleTema);
  // Extraemos los torneos del store
  const tournaments = userStore((state) => state.tournaments); 
  const allEvents = useMemo(() => [...MOCK_TOURNAMENTS, ...tournaments], [tournaments]);

  const groupedTournaments = useMemo(() => {
    const groups = {};
    allEvents.forEach((event) => {
      const key = event.tournamentName || event.name;
      if (!groups[key]) {
        groups[key] = {
          tournamentName: key,
          numAttendees: event.numAttendees,
          startAt: event.startAt,
          events: [event],
        };
      } else {
        groups[key].events.push(event);
      }
    });
    return Object.values(groups);
  }, [allEvents]);

  // Al pulsar un torneo, en vez de ir al bracket, vamos a la nueva vista de combates
  function selectTournamentForReports(eventId) {
    const selectedEvent = allEvents.find((event) => event.id === eventId);
    if (!selectedEvent) return;
    
    setTournament(selectedEvent);
    navigate(`/torneo/${selectedEvent.id}/bracket`);
  }

  return (
    <div className="bracket-page">
      <header className="bp-header">
        <div className="bp-title-group">
          {/* Nuevo icono */}
          <span className="bp-icon-trophy"><FaClipboardList /></span>
          <h1>Reportes de Torneos</h1>
        </div>
        <div className="bp-header-buttons">
            <button className="btn-cambiar-token" style={{backgroundColor: '#6c757d'}} onClick={() => navigate('/')}>
            Cerrar sesión
            </button>
            <button className="btn-tema" onClick={toggleTema} title="Cambiar tema">
                {tema === 'dark' ? <FaSun size={20} /> : <FaMoon size={20} />}
            </button>
        </div>
      </header>

      <main className="bp-list">
        {groupedTournaments.map((group) => (
          <div 
            key={group.tournamentName} 
            className="bp-card" 
            onClick={() => selectTournamentForReports(group.events[0].id)}
          >
            <div className="bp-card-info">
              <h2>{group.tournamentName}</h2>
              <div className="bp-card-details">
                <p>Nº Participantes: {group.numAttendees}</p>
                <p>Fecha: {group.startAt}</p>
                {group.events.length > 1 && (
                  <p>{group.events.length} pools disponibles</p>
                )}
              </div>
            </div>
            
            <div className="bp-card-actions">
              <button className="btn-icon" title="Abrir enfrentamientos">
                <FaArrowRight color="#0056b3" />
              </button>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}