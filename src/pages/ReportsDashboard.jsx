import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userStore } from '../store/userStore';
import { tournamentStore } from '../store/tournamentStore';
import { MOCK_TOURNAMENT } from '../utils/mockData';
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
  const [torneos] = useState([MOCK_TOURNAMENT, ...tournaments]);

  // Al pulsar un torneo, en vez de ir al bracket, vamos a la nueva vista de combates
  function selectTournamentForReports(tId) {
    const selectedTournament = torneos.find((torneo) => torneo.id === tId);
    if (!selectedTournament) return;
    
    setTournament(selectedTournament);
    // Cambiamos la ruta de destino:
    navigate(`/torneo/${selectedTournament.id}/bracket`); 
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
        {torneos.map((torneo) => (
          <div 
            key={torneo.id} 
            className="bp-card" 
            onClick={() => selectTournamentForReports(torneo.id)}
          >
            <div className="bp-card-info">
              <h2>{torneo.name}</h2>
              <div className="bp-card-details">
                <p>Nº Participantes: {torneo.numAttendees}</p>
                <p>Fecha: {torneo.startAt}</p>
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