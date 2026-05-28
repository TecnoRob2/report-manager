// ─────────────────────────────────────────────────────────────────────────────
//  MOCK DATA  –  Single Elimination 8 jugadores con bestOf por set
//
//  Estados:  1 = PENDING  |  2 = STARTED  |  3 = COMPLETED
//
//  Para retirar el mock cuando tengas cuenta real:
//    1. Quita MOCK_TOURNAMENT del array en ReportsDashboard.jsx
//    2. Borra el bloque `if (phaseId === "mock-phase-id")` en userService.js
// ─────────────────────────────────────────────────────────────────────────────

export const MOCK_TOURNAMENTS = [
    {
        id: "mock-event-id-1",
        name: "Bracket Principal",
        tournamentName: "Weekly de prueba",
        numAttendees: 8,
        startAt: "10/05/2026",
        phases: [
            { id: "mock-phase-id", name: "Bracket Principal", bracketType: "SINGLE_ELIMINATION" }
        ]
    },
    {
        id: "mock-event-id-2",
        name: "Valhalla",
        tournamentName: "Weekly de prueba",
        numAttendees: 8,
        startAt: "10/05/2026",
        phases: [
            { id: "mock-phase-valhalla-id", name: "Valhalla", bracketType: "SINGLE_ELIMINATION" }
        ]
    }
];

export const MOCK_SETS = [

    // ── WINNERS QUARTER-FINALS  (round 1)  ─────────────────────────────────
    // QF suelen ser Bo3
    {
        id: "mock-set-1",
        fullRoundText: "Winners Quarter-Final 1",
        round: 1,
        state: 3, // COMPLETED
        bestOf: 3,
        slots: [
            { id: "s1", entrant: { id: "p1", name: "Starchild" },  standing: { stats: { score: { value: 2 } } } },
            { id: "s2", entrant: { id: "p2", name: "Xiorad" },     standing: { stats: { score: { value: 1 } } } }
        ],
        // games guardados para previsualización (solo mock)
        games: [
            { gameNum: 1, winnerId: "p1", player1Character: "Marth",   player2Character: "Fox" },
            { gameNum: 2, winnerId: "p2", player1Character: "Marth",   player2Character: "Fox" },
            { gameNum: 3, winnerId: "p1", player1Character: "Lucina",  player2Character: "Fox" }
        ]
    },
    {
        id: "mock-set-2",
        fullRoundText: "Winners Quarter-Final 2",
        round: 1,
        state: 3, // COMPLETED
        bestOf: 3,
        slots: [
            { id: "s3", entrant: { id: "p3", name: "Simbionz" },   standing: { stats: { score: { value: 2 } } } },
            { id: "s4", entrant: { id: "p4", name: "Cardii" },     standing: { stats: { score: { value: 0 } } } }
        ],
        games: [
            { gameNum: 1, winnerId: "p3", player1Character: "Pikachu",  player2Character: "Roy" },
            { gameNum: 2, winnerId: "p3", player1Character: "Pikachu",  player2Character: "Chrom" }
        ]
    },
    {
        id: "mock-set-3",
        fullRoundText: "Winners Quarter-Final 3",
        round: 1,
        state: 2, // STARTED  ← en juego ahora mismo
        bestOf: 3,
        slots: [
            { id: "s5", entrant: { id: "p5", name: "Descartes" },  standing: { stats: { score: { value: 0 } } } },
            { id: "s6", entrant: { id: "p6", name: "InkLucario" }, standing: { stats: { score: { value: 0 } } } }
        ],
        games: [
            { gameNum: 1, winnerId: "p5", player1Character: "Snake",    player2Character: "Lucario" },
            { gameNum: 2, winnerId: "p6", player1Character: "Snake",    player2Character: "Lucario" }
        ]
    },
    {
        id: "mock-set-4",
        fullRoundText: "Winners Quarter-Final 4",
        round: 1,
        state: 1, // PENDING
        bestOf: 3,
        slots: [
            { id: "s7", entrant: { id: "p7", name: "Zargof" },    standing: { stats: { score: { value: 0 } } } },
            { id: "s8", entrant: { id: "p8", name: "Nayru" },     standing: { stats: { score: { value: 0 } } } }
        ],
        games: []
    },

    // ── WINNERS SEMI-FINALS  (round 2)  ────────────────────────────────────
    // SF suelen ser Bo5 en locales con buen nivel
    {
        id: "mock-set-5",
        fullRoundText: "Winners Semi-Final 1",
        round: 2,
        state: 1, // PENDING
        bestOf: 5,
        slots: [
            { id: "s9",  entrant: { id: "p1", name: "Starchild" }, standing: { stats: { score: { value: 0 } } } },
            { id: "s10", entrant: null,                             standing: { stats: { score: { value: 0 } } } }
        ],
        games: []
    },
    {
        id: "mock-set-6",
        fullRoundText: "Winners Semi-Final 2",
        round: 2,
        state: 1, // PENDING
        bestOf: 5,
        slots: [
            { id: "s11", entrant: { id: "p3", name: "Simbionz" }, standing: { stats: { score: { value: 0 } } } },
            { id: "s12", entrant: null,                            standing: { stats: { score: { value: 0 } } } }
        ],
        games: []
    },

    // ── WINNERS GRAND FINAL  (round 3)  ────────────────────────────────────
    {
        id: "mock-set-7",
        fullRoundText: "Winners Grand Final",
        round: 3,
        state: 1, // PENDING
        bestOf: 5,
        slots: [
            { id: "s13", entrant: null, standing: { stats: { score: { value: 0 } } } },
            { id: "s14", entrant: null, standing: { stats: { score: { value: 0 } } } }
        ],
        games: []
    }
];