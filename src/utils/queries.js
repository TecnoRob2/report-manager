export const apiQueries = {

    getUserAndTournaments: `
        query GetUserAndTournaments {
            currentUser {
                id
                player { gamerTag }
                name
                tournaments(query: { perPage: 10, page: 1 }) {
                    nodes {
                        id
                        name
                        numAttendees
                        slug
                        startAt
                        events(filter: { videogameId: 1386 }) {
                            id
                            name
                            phases {
                                id
                                name
                                bracketType
                            }
                        }
                        admins { id }
                    }
                }
            }
        }
    `,

    getPhaseSeeding: `
        query GetPhaseSeeding($phaseId: ID!) {
            phase(id: $phaseId) {
                bracketType
                numSeeds
                seeds(query: { perPage: 64, page: 1 }) {
                    nodes {
                        id
                        seedNum
                        players {
                            id
                            gamerTag
                        }
                    }
                }
            }
        }
    `,

    updatePhaseSeeding: `
        mutation UpdatePhaseSeeding($phaseId: ID!, $seedMapping: [UpdatePhaseSeedInfo]!) {
            updatePhaseSeeding(phaseId: $phaseId, seedMapping: $seedMapping) {
                id
            }
        }
    `,

    getPlayerHistory: `
        query GetPlayerHistory($seedId: ID!, $count: Int!) {
            seed(id: $seedId) {
                players {
                    id
                    gamerTag
                    sets(perPage: $count, page: 1) {
                        nodes {
                            id
                            completedAt
                            fullRoundText
                            event {
                                name
                                tournament { name }
                            }
                            slots {
                                entrant { name }
                            }
                        }
                    }
                }
            }
        }
    `,

    // ── Sets de una fase ────────────────────────────────────────
    // Añadimos bestOf para detectar Bo3/Bo5 automáticamente
    getPhaseSets: `
        query GetPhaseSets($phaseId: ID!, $page: Int!) {
            phase(id: $phaseId) {
                id
                name
                sets(page: $page, perPage: 100, sortType: ROUND) {
                    pageInfo { totalPages }
                    nodes {
                        id
                        fullRoundText
                        round
                        state
                        bestOf
                        slots {
                            id
                            entrant {
                                id
                                name
                            }
                            standing {
                                stats {
                                    score { value }
                                }
                            }
                        }
                    }
                }
            }
        }
    `,

    // ── Reportar set game-by-game ───────────────────────────────
    // gameData: array de { winnerId, gameNum, selections: [{ entrantId, characterId }] }
    // characterId es opcional pero lo enviamos si el usuario lo seleccionó
    reportBracketSet: `
        mutation ReportBracketSet(
            $setId: ID!
            $winnerId: ID!
            $isDQ: Boolean
            $gameData: [BracketSetGameDataInput]
        ) {
            reportBracketSet(
                setId: $setId
                winnerId: $winnerId
                isDQ: $isDQ
                gameData: $gameData
            ) {
                id
                state
                slots {
                    entrant { id name }
                    standing {
                        placement
                        stats { score { value } }
                    }
                }
            }
        }
    `,

    markSetInProgress: `
        mutation MarkSetInProgress($setId: ID!) {
            markSetInProgress(setId: $setId) {
                id
                state
            }
        }
    `,
};