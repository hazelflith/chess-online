'use client';

import { Chess, Square as ChessSquare, PieceSymbol } from 'chess.js';
import { useMemo, useState } from 'react';
import { FILES, RANKS, indexToSquare } from '@/lib/chess-types';

interface ChessBoardProps {
    fen: string;
    playerColor: 'w' | 'b';
    isMyTurn: boolean;
    lastMove?: { from: string; to: string };
    onMove: (from: string, to: string) => void;
    disabled?: boolean;
}

// SVG Chess Pieces - Classic design matching the reference
const ChessPiece = ({ type, color }: { type: PieceSymbol; color: 'w' | 'b' }) => {
    const isWhite = color === 'w';
    const fill = isWhite ? '#ffffff' : '#333333';
    const stroke = isWhite ? '#000000' : '#1a1a1a';
    const strokeWidth = isWhite ? 1.5 : 1;

    const pieces: Record<PieceSymbol, React.ReactElement> = {
        // King
        k: (
            <svg viewBox="0 0 45 45" className="w-full h-full">
                <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22.5 11.63V6M20 8h5" strokeWidth="1.5" />
                    <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill={fill} strokeLinecap="butt" />
                    <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill={fill} />
                    <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke={stroke} fill="none" />
                </g>
            </svg>
        ),
        // Queen
        q: (
            <svg viewBox="0 0 45 45" className="w-full h-full">
                <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="6" cy="12" r="2.75" />
                    <circle cx="14" cy="9" r="2.75" />
                    <circle cx="22.5" cy="8" r="2.75" />
                    <circle cx="31" cy="9" r="2.75" />
                    <circle cx="39" cy="12" r="2.75" />
                    <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-3.5-7-5.5 9.5-5.5-9.5-3.5 7-7.5-12.5L9 26z" strokeLinecap="butt" />
                    <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" strokeLinecap="butt" />
                    <path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke={stroke} />
                    <path d="M11 29a35 35 1 0 1 23 0m-21.5 2.5h20m-21 3a35 35 1 0 0 22 0" fill="none" stroke={stroke} />
                </g>
            </svg>
        ),
        // Rook
        r: (
            <svg viewBox="0 0 45 45" className="w-full h-full">
                <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 39h27v-3H9v3zm3-3v-4h21v4H12zm-1-22V9h4v2h5V9h5v2h5V9h4v5" strokeLinecap="butt" />
                    <path d="M34 14l-3 3H14l-3-3" />
                    <path d="M31 17v12.5H14V17" strokeLinecap="butt" strokeLinejoin="miter" />
                    <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
                    <path d="M11 14h23" fill="none" stroke={stroke} strokeLinejoin="miter" />
                </g>
            </svg>
        ),
        // Bishop
        b: (
            <svg viewBox="0 0 45 45" className="w-full h-full">
                <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                    <g fill="none" strokeLinecap="butt">
                        <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" fill={fill} />
                    </g>
                    <g fill={fill} strokeLinecap="butt">
                        <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
                        <path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z" />
                    </g>
                    <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke={stroke} strokeLinejoin="miter" />
                </g>
            </svg>
        ),
        // Knight
        n: (
            <svg viewBox="0 0 45 45" className="w-full h-full">
                <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill={fill} />
                    <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill={fill} />
                    <circle cx="14.5" cy="15.5" r="1.5" fill={isWhite ? '#000' : '#fff'} stroke="none" />
                    <path d="M9 37.5c5-1.5 18.5-1.5 24 0" fill="none" stroke={stroke} />
                </g>
            </svg>
        ),
        // Pawn
        p: (
            <svg viewBox="0 0 45 45" className="w-full h-full">
                <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round">
                    <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
                </g>
            </svg>
        ),
    };

    return pieces[type];
};

export default function ChessBoard({
    fen,
    playerColor,
    isMyTurn,
    lastMove,
    onMove,
    disabled = false,
}: ChessBoardProps) {
    const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
    const chess = useMemo(() => new Chess(fen), [fen]);

    // Get valid moves for selected piece
    const validMoves = useMemo((): string[] => {
        if (!selectedSquare) return [];
        try {
            const moves = chess.moves({ square: selectedSquare as ChessSquare, verbose: true });
            return moves.map((m) => m.to as string);
        } catch {
            return [];
        }
    }, [chess, selectedSquare]);

    // Determine if king is in check
    const inCheck = chess.inCheck();
    const kingSquare = useMemo(() => {
        if (!inCheck) return null;
        const turn = chess.turn();
        const board = chess.board();
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = board[r][c];
                if (piece && piece.type === 'k' && piece.color === turn) {
                    return indexToSquare(r, c);
                }
            }
        }
        return null;
    }, [chess, inCheck]);

    // Render board - flip if player is black
    const boardRows = playerColor === 'b' ? [...RANKS].reverse() : RANKS;
    const boardCols = playerColor === 'b' ? [...FILES].reverse() : FILES;
    const displayRanks = playerColor === 'b' ? ['1', '2', '3', '4', '5', '6', '7', '8'] : ['8', '7', '6', '5', '4', '3', '2', '1'];
    const displayFiles = playerColor === 'b' ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'] : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

    const handleSquareClick = (square: string) => {
        if (disabled || !isMyTurn) return;

        const piece = chess.get(square as ChessSquare);

        // If clicking on own piece, select it
        if (piece && piece.color === playerColor) {
            setSelectedSquare(square);
            return;
        }

        // If a piece is selected and clicking on a valid move, make the move
        if (selectedSquare && validMoves.includes(square)) {
            onMove(selectedSquare, square);
            setSelectedSquare(null);
            return;
        }

        // Otherwise, deselect
        setSelectedSquare(null);
    };

    return (
        <div className="inline-block">
            {/* Wooden frame with coordinates */}
            <div
                className="p-3 rounded-lg"
                style={{
                    backgroundColor: '#b58863',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 2px 4px rgba(255,255,255,0.2), inset 0 -2px 4px rgba(0,0,0,0.2)'
                }}
            >
                {/* Top file labels */}
                <div className="flex mb-1">
                    <div className="w-6 h-5" />
                    {displayFiles.map((file) => (
                        <div key={`top-${file}`} className="w-12 sm:w-14 md:w-16 h-5 flex items-center justify-center">
                            <span className="text-sm font-bold" style={{ color: '#8b6914' }}>{file}</span>
                        </div>
                    ))}
                    <div className="w-6 h-5" />
                </div>

                <div className="flex">
                    {/* Left rank labels */}
                    <div className="flex flex-col justify-around w-6">
                        {displayRanks.map((rank) => (
                            <div key={`left-${rank}`} className="h-12 sm:h-14 md:h-16 flex items-center justify-center">
                                <span className="text-sm font-bold" style={{ color: '#8b6914' }}>{rank}</span>
                            </div>
                        ))}
                    </div>

                    {/* Chess board */}
                    <div
                        className="grid grid-cols-8 gap-0 rounded overflow-hidden"
                        style={{ boxShadow: 'inset 0 0 8px rgba(0,0,0,0.3)' }}
                    >
                        {boardRows.map((rank) =>
                            boardCols.map((file) => {
                                const square = `${file}${rank}`;
                                const piece = chess.get(square as ChessSquare);
                                const isLight = (FILES.indexOf(file) + RANKS.indexOf(rank)) % 2 === 1;
                                const isSelected = selectedSquare === square;
                                const isValidMove = validMoves.includes(square);
                                const isLastMove = lastMove && (lastMove.from === square || lastMove.to === square);
                                const isKingInCheck = kingSquare === square;

                                // Classic wooden board colors
                                let bgColor = isLight ? '#f0d9b5' : '#b58863';
                                if (isSelected) bgColor = '#829769';
                                else if (isKingInCheck) bgColor = '#e64c4c';
                                else if (isLastMove) bgColor = isLight ? '#cdd26a' : '#aaa23a';

                                return (
                                    <div
                                        key={square}
                                        onClick={() => handleSquareClick(square)}
                                        className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center relative cursor-pointer transition-all duration-100"
                                        style={{ backgroundColor: bgColor }}
                                    >
                                        {/* Valid move indicator */}
                                        {isValidMove && (
                                            <div
                                                className={`absolute rounded-full ${piece
                                                    ? 'w-full h-full border-[5px] opacity-50'
                                                    : 'w-[30%] h-[30%] opacity-40'
                                                    }`}
                                                style={{
                                                    backgroundColor: piece ? 'transparent' : '#000',
                                                    borderColor: piece ? '#000' : 'transparent'
                                                }}
                                            />
                                        )}

                                        {/* Chess piece */}
                                        {piece && (
                                            <div className={`w-[85%] h-[85%] z-10 transition-transform duration-100 ${isSelected ? 'scale-105' : ''}`}>
                                                <ChessPiece type={piece.type as PieceSymbol} color={piece.color} />
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Right rank labels */}
                    <div className="flex flex-col justify-around w-6">
                        {displayRanks.map((rank) => (
                            <div key={`right-${rank}`} className="h-12 sm:h-14 md:h-16 flex items-center justify-center">
                                <span className="text-sm font-bold" style={{ color: '#8b6914' }}>{rank}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom file labels */}
                <div className="flex mt-1">
                    <div className="w-6 h-5" />
                    {displayFiles.map((file) => (
                        <div key={`bottom-${file}`} className="w-12 sm:w-14 md:w-16 h-5 flex items-center justify-center">
                            <span className="text-sm font-bold" style={{ color: '#8b6914' }}>{file}</span>
                        </div>
                    ))}
                    <div className="w-6 h-5" />
                </div>
            </div>
        </div>
    );
}
