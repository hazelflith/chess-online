// Types for game state and pieces
export type PieceColor = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface Piece {
    type: PieceType;
    color: PieceColor;
}

export interface Square {
    piece: Piece | null;
    highlight?: 'selected' | 'valid-move' | 'last-move' | 'check';
}

export interface GameState {
    id: string;
    fen: string;
    players: {
        white: string | null;
        black: string | null;
    };
    status: 'waiting' | 'playing' | 'checkmate' | 'stalemate' | 'draw';
    turn: PieceColor;
    lastMove?: { from: string; to: string };
    winner?: PieceColor;
}

export interface MoveEvent {
    from: string;
    to: string;
    fen: string;
    turn: PieceColor;
    status: GameState['status'];
    winner?: PieceColor;
    lastMove: { from: string; to: string };
}

export interface PlayerJoinedEvent {
    playerId: string;
    color: PieceColor;
    gameState: GameState;
}

// Unicode chess pieces
export const PIECE_SYMBOLS: Record<PieceColor, Record<PieceType, string>> = {
    w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
    b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

// File and rank labels
export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

// Convert algebraic notation to index
export function squareToIndex(square: string): { row: number; col: number } {
    const file = square[0];
    const rank = square[1];
    const col = FILES.indexOf(file as typeof FILES[number]);
    const row = RANKS.indexOf(rank as typeof RANKS[number]);
    return { row, col };
}

// Convert index to algebraic notation
export function indexToSquare(row: number, col: number): string {
    return `${FILES[col]}${RANKS[row]}`;
}
