import { apiQueries } from "../utils/queries"
import { fetchStartGG } from "../core/api"
import { parsePhasesSeeding } from "../utils/parser";
import { tournamentStore } from "../store/tournamentStore";
import { MOCK_SETS } from "../utils/mockData";
export const userService = {

    getUserAndTournaments: async function (apiToken) {
        try {
            const response = await fetchStartGG(apiToken, apiQueries.getUserAndTournaments);
            console.log('Respuesta de fetchStartGG en userService:', response);
            if (response.errors || !response.data.currentUser) {
                throw new Error('El token es inválido o no tiene permisos.');
            }
            return response.data;   
        } catch (error) {
            console.error('Error al obtener usuario y torneos:', error);
            return { error: error.message };
        }
    },

    /**
     * 
     * @param {string} apiToken
     * @param {number} phaseId
     * @returns {Promise<{phase: Phase} | {error: string}>}
     */
    getPhaseSeeding: async function (apiToken, phaseId) {
        try {
            const currentPhases = tournamentStore.getState().phases;
            const setPhases = tournamentStore.getState().setPhases;
            if (currentPhases.length > 0 && currentPhases[0]?.id === phaseId) {
                return { phase: currentPhases[0] }; // Retorna la fase ya cargada en el store
            }
            console.log('No se encontró la fase en el store, realizando fetch a la API para obtener el seeding de la fase con ID:', phaseId, currentPhases[0]?.id);
            const response = await fetchStartGG(apiToken, apiQueries.getPhaseSeeding, { phaseId });
            console.log('Respuesta de fetchStartGG en getPhaseSeeding:', response);
            if (response.errors || !response.data.phase) {
                throw new Error('No se pudo obtener la información de la fase. Verifica el ID de la fase y el token.');
            }

            const phases = [parsePhasesSeeding(response.data, phaseId)];
            setPhases(phases); // Guarda la fase parseada en el store para futuros accesos

            return { phase: phases[0] }; // Retorna la fase parseada
        } catch (error) {
            console.error('Error al obtener el seeding de la fase:', error);
            return { error: error.message };
        }
    },

    updatePhaseSeeding: async function(apiToken, phaseId, seedMapping) {
        try {
            const response = await fetchStartGG(apiToken, apiQueries.updatePhaseSeeding, { phaseId, seedMapping });
            console.log('Respuesta de fetchStartGG en updatePhaseSeeding:', response);
            if (response.errors || !response.data.updatePhaseSeeding) {
                throw new Error('No se pudo actualizar el seeding de la fase. Verifica los datos enviados y el token.');
            }
            return { success: true };
        } catch (error) {
            console.error('Error al actualizar el seeding de la fase:', error);
            return { error: error.message };
        }
    },

    getPhaseSets: async function(apiToken, phaseId) {
         try {
             if (phaseId.startsWith("mock-phase")) {
                 return { phaseName: "Plantilla", sets: MOCK_SETS };
             }
             let allSets = [];
            let page = 1;
            let totalPages = 1;

            do {
                const response = await fetchStartGG(apiToken, apiQueries.getPhaseSets, { phaseId, page });
                if (response.errors || !response.data.phase) {
                    throw new Error('No se pudieron obtener los sets de la fase.');
                }
                allSets = [...allSets, ...response.data.phase.sets.nodes];
                totalPages = response.data.phase.sets.pageInfo.totalPages;
                page++;
            } while (page <= totalPages);

            return { phaseName: "Phase", sets: allSets }; // El nombre se puede ajustar
        } catch (error) {
            console.error('Error al obtener sets:', error);
            return { error: error.message };
        }
    },

    reportSet: async function(apiToken, setId, winnerId, scores) {
         try {
             if (setId.startsWith("mock-")) return { success: true };
             // scores es un array de { entrantId: ID, score: Int }
            const gameData = scores.map(s => ({
                winnerId: s.entrantId === winnerId ? winnerId : null,
                entrant1Score: s.entrantId === winnerId ? s.score : null, // Simplificado, depende de la API
            }));
            
            const response = await fetchStartGG(apiToken, apiQueries.reportBracketSet, { 
                setId, 
                winnerId,
                // StartGG a veces solo necesita winnerId y scores en slots
            });

            if (response.errors) throw new Error(response.errors[0].message);
            return { success: true };
        } catch (error) {
            console.error('Error al reportar set:', error);
            return { error: error.message };
        }
    },

    startSet: async function(apiToken, setId) {
         try {
             if (setId.startsWith("mock-")) return { success: true };
             const response = await fetchStartGG(apiToken, apiQueries.markSetInProgress, { setId });
            if (response.errors) throw new Error(response.errors[0].message);
            return { success: true };
        } catch (error) {
            console.error('Error al empezar set:', error);
            return { error: error.message };
        }
    }
}