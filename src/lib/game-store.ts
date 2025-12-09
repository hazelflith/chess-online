import { GameState } from './chess-types';

// In-memory game store (for demo purposes)
// In production, use Vercel KV, Upstash Redis, or similar

// Use globalThis to persist games across hot reloads in development
const globalGames = globalThis as unknown as { __chessGames?: Map<string, GameState> };

if (!globalGames.__chessGames) {
    globalGames.__chessGames = new Map<string, GameState>();
}

const games = globalGames.__chessGames;

export function createGame(gameId: string, whitePlayerId: string): GameState {
    const game: GameState = {
        id: gameId,
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', // Starting position
        players: {
            white: whitePlayerId,
            black: null,
        },
        status: 'waiting',
        turn: 'w',
    };
    games.set(gameId, game);
    console.log(`Game created: ${gameId}, total games: ${games.size}`);
    return game;
}

export function getGame(gameId: string): GameState | undefined {
    const game = games.get(gameId);
    console.log(`Get game ${gameId}: ${game ? 'found' : 'not found'}, total games: ${games.size}`);
    return game;
}

export function updateGame(gameId: string, updates: Partial<GameState>): GameState | undefined {
    const game = games.get(gameId);
    if (!game) return undefined;

    const updatedGame = { ...game, ...updates };
    games.set(gameId, updatedGame);
    return updatedGame;
}

export function joinGame(gameId: string, playerId: string): { game: GameState; color: 'w' | 'b' } | null {
    const game = games.get(gameId);
    if (!game) {
        console.log(`Join failed: game ${gameId} not found, available games: ${Array.from(games.keys()).join(', ')}`);
        return null;
    }

    // If player already in game, return their color
    if (game.players.white === playerId) {
        return { game, color: 'w' };
    }
    if (game.players.black === playerId) {
        return { game, color: 'b' };
    }

    // Assign to black if available
    if (!game.players.black) {
        game.players.black = playerId;
        if (game.players.white && game.players.black) {
            game.status = 'playing';
        }
        games.set(gameId, game);
        return { game, color: 'b' };
    }

    // Game is full
    return null;
}

export function deleteGame(gameId: string): boolean {
    return games.delete(gameId);
}

// Find a game that is waiting for a second player (excludes games created by the same player)
export function findWaitingGame(excludePlayerId?: string): GameState | undefined {
    for (const game of games.values()) {
        if (game.status === 'waiting' && game.players.white !== excludePlayerId) {
            return game;
        }
    }
    return undefined;
}

