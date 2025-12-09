'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Chess } from 'chess.js';
import ChessBoard from '@/components/ChessBoard';
import { getPusherClient } from '@/lib/pusher-client';
import { GameState, MoveEvent } from '@/lib/chess-types';

export default function GamePage() {
    const params = useParams();
    const router = useRouter();
    const gameId = params.gameId as string;

    const [playerId, setPlayerId] = useState<string | null>(null);

    // Initialize playerId on client only
    useEffect(() => {
        let id = localStorage.getItem('chess-player-id');
        if (!id) {
            id = crypto.randomUUID();
            localStorage.setItem('chess-player-id', id);
        }
        setPlayerId(id);
    }, []);

    const [gameState, setGameState] = useState<GameState | null>(null);
    const [playerColor, setPlayerColor] = useState<'w' | 'b' | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const joinedRef = useRef(false);

    // Join the game
    const joinGame = useCallback(async () => {
        if (joinedRef.current || !playerId) return;
        joinedRef.current = true;

        try {
            const res = await fetch('/api/game/join', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gameId, playerId }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to join game');
                setLoading(false);
                return;
            }

            setPlayerColor(data.color);
            setGameState(data.game);
            setLoading(false);
        } catch (err) {
            setError('Failed to connect to server');
            setLoading(false);
        }
    }, [gameId, playerId]);

    // Subscribe to Pusher events (if configured) or use polling fallback
    useEffect(() => {
        if (!gameId) return;

        const pusher = getPusherClient();

        // If Pusher is available, use it for real-time updates
        if (pusher) {
            const channel = pusher.subscribe(`game-${gameId}`);

            channel.bind('game-start', (data: { gameState: GameState }) => {
                setGameState(data.gameState);
            });

            channel.bind('move-made', (data: MoveEvent) => {
                setGameState((prev) => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        fen: data.fen,
                        turn: data.turn,
                        status: data.status,
                        winner: data.winner,
                        lastMove: data.lastMove,
                    };
                });
            });

            return () => {
                channel.unbind_all();
                pusher.unsubscribe(`game-${gameId}`);
            };
        }

        // Polling fallback when Pusher is not configured
        const pollInterval = setInterval(async () => {
            try {
                const res = await fetch(`/api/game/state?gameId=${gameId}`);
                if (res.ok) {
                    const data = await res.json();
                    setGameState((prev) => {
                        // Only update if something changed
                        if (!prev || prev.fen !== data.game.fen || prev.status !== data.game.status) {
                            return data.game;
                        }
                        return prev;
                    });
                }
            } catch (err) {
                console.error('Polling failed:', err);
            }
        }, 2000); // Poll every 2 seconds

        return () => clearInterval(pollInterval);
    }, [gameId]);

    // Join game on mount
    useEffect(() => {
        joinGame();
    }, [joinGame]);

    // Make a move
    const handleMove = async (from: string, to: string) => {
        if (!gameState || !playerColor) return;

        // Check for pawn promotion
        const chess = new Chess(gameState.fen);
        const piece = chess.get(from as any);
        let promotion: string | undefined;

        if (piece?.type === 'p') {
            const targetRank = to[1];
            if ((piece.color === 'w' && targetRank === '8') || (piece.color === 'b' && targetRank === '1')) {
                promotion = 'q'; // Auto-promote to queen for simplicity
            }
        }

        try {
            const res = await fetch('/api/game/move', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gameId, playerId, from, to, promotion }),
            });

            const data = await res.json();

            if (!res.ok) {
                console.error('Move failed:', data.error);
                return;
            }

            // Update local state immediately for responsiveness
            setGameState(data.game);
        } catch (err) {
            console.error('Failed to make move:', err);
        }
    };

    const copyGameLink = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
    };

    const handleEndGame = async () => {
        if (!confirm('Are you sure you want to end this game?')) return;

        try {
            await fetch('/api/game/end', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gameId }),
            });
            router.push('/');
        } catch (err) {
            console.error('Failed to end game:', err);
            router.push('/');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-white text-xl">Connecting to game...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                <div className="text-center bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                    <p className="text-red-400 text-xl mb-4">{error}</p>
                    <button
                        onClick={() => router.push('/')}
                        className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-colors"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    if (!gameState || !playerColor) {
        return null;
    }

    const isMyTurn = gameState.turn === playerColor;
    const isWaiting = gameState.status === 'waiting';
    const isGameOver = ['checkmate', 'stalemate', 'draw'].includes(gameState.status);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-6">
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                        ♛ Chess Online
                    </h1>
                    <p className="text-purple-300 mb-3">
                        Game ID: <span className="font-mono bg-purple-800/50 px-2 py-1 rounded">{gameId}</span>
                    </p>
                    <button
                        onClick={handleEndGame}
                        className="px-4 py-2 bg-red-600/80 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        🚪 End Game
                    </button>
                </div>

                {/* Status messages */}
                {isWaiting && (
                    <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-xl p-4 mb-6 text-center">
                        <p className="text-yellow-200 text-lg">
                            ⏳ Waiting for opponent to join...
                        </p>
                        <button
                            onClick={copyGameLink}
                            className="mt-3 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors"
                        >
                            📋 Copy Game Link
                        </button>
                    </div>
                )}

                {isGameOver && (
                    <div className={`rounded-xl p-4 mb-6 text-center border ${gameState.status === 'checkmate' && gameState.winner === playerColor
                        ? 'bg-emerald-500/20 border-emerald-500/50'
                        : gameState.status === 'checkmate'
                            ? 'bg-red-500/20 border-red-500/50'
                            : 'bg-gray-500/20 border-gray-500/50'
                        }`}>
                        <p className="text-white text-xl">
                            {gameState.status === 'checkmate' && gameState.winner === playerColor && '🎉 Checkmate! You win!'}
                            {gameState.status === 'checkmate' && gameState.winner !== playerColor && '😔 Checkmate! You lose.'}
                            {gameState.status === 'stalemate' && '🤝 Stalemate! Draw.'}
                            {gameState.status === 'draw' && '🤝 Draw!'}
                        </p>
                        <button
                            onClick={() => router.push('/')}
                            className="mt-3 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                        >
                            Play Again
                        </button>
                    </div>
                )}

                {/* Game info */}
                {!isWaiting && !isGameOver && (
                    <div className={`rounded-xl p-4 mb-6 text-center border ${isMyTurn
                        ? 'bg-emerald-500/20 border-emerald-500/50'
                        : 'bg-slate-500/20 border-slate-500/50'
                        }`}>
                        <p className="text-white text-lg">
                            {isMyTurn ? "✨ Your turn" : "⏳ Opponent's turn"}
                        </p>
                    </div>
                )}

                {/* Player info */}
                <div className="flex justify-between items-center mb-4 px-4">
                    <div className={`flex items-center gap-2 ${playerColor === 'b' ? 'order-2' : ''}`}>
                        <span className="text-3xl">♔</span>
                        <span className={`text-white ${playerColor === 'w' ? 'font-bold' : 'opacity-60'}`}>
                            White {playerColor === 'w' && '(You)'}
                        </span>
                    </div>
                    <div className={`flex items-center gap-2 ${playerColor === 'b' ? 'order-1' : ''}`}>
                        <span className="text-3xl">♚</span>
                        <span className={`text-white ${playerColor === 'b' ? 'font-bold' : 'opacity-60'}`}>
                            Black {playerColor === 'b' && '(You)'}
                        </span>
                    </div>
                </div>

                {/* Chess board */}
                <div className="flex justify-center">
                    <ChessBoard
                        fen={gameState.fen}
                        playerColor={playerColor}
                        isMyTurn={isMyTurn}
                        lastMove={gameState.lastMove}
                        onMove={handleMove}
                        disabled={isWaiting || isGameOver}
                    />
                </div>
            </div>
        </div>
    );
}
