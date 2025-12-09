import { NextRequest, NextResponse } from 'next/server';
import { Chess } from 'chess.js';
import { getGame, updateGame } from '@/lib/game-store';
import { getPusherServer } from '@/lib/pusher-server';
import { GameState, MoveEvent } from '@/lib/chess-types';

export async function POST(request: NextRequest) {
    try {
        const { gameId, playerId, from, to, promotion } = await request.json();

        if (!gameId || !playerId || !from || !to) {
            return NextResponse.json(
                { error: 'Game ID, Player ID, from, and to are required' },
                { status: 400 }
            );
        }

        const game = getGame(gameId);
        if (!game) {
            return NextResponse.json({ error: 'Game not found' }, { status: 404 });
        }

        if (game.status !== 'playing') {
            return NextResponse.json({ error: 'Game is not in playing state' }, { status: 400 });
        }

        // Validate player turn
        const playerColor = game.players.white === playerId ? 'w' : game.players.black === playerId ? 'b' : null;
        if (!playerColor) {
            return NextResponse.json({ error: 'You are not a player in this game' }, { status: 403 });
        }

        if (game.turn !== playerColor) {
            return NextResponse.json({ error: 'Not your turn' }, { status: 400 });
        }

        // Validate and make the move using chess.js
        const chess = new Chess(game.fen);

        try {
            chess.move({ from, to, promotion: promotion || 'q' });
        } catch {
            return NextResponse.json({ error: 'Invalid move' }, { status: 400 });
        }

        // Determine game status
        let newStatus: GameState['status'] = 'playing';
        let winner: GameState['winner'];

        if (chess.isCheckmate()) {
            newStatus = 'checkmate';
            winner = playerColor;
        } else if (chess.isStalemate()) {
            newStatus = 'stalemate';
        } else if (chess.isDraw()) {
            newStatus = 'draw';
        }

        // Update game state
        const updatedGame = updateGame(gameId, {
            fen: chess.fen(),
            turn: chess.turn() as 'w' | 'b',
            status: newStatus,
            winner,
            lastMove: { from, to },
        });

        if (!updatedGame) {
            return NextResponse.json({ error: 'Failed to update game' }, { status: 500 });
        }

        // Broadcast move to opponent
        const pusher = getPusherServer();
        const moveEvent: MoveEvent = {
            from,
            to,
            fen: chess.fen(),
            turn: chess.turn() as 'w' | 'b',
            status: newStatus,
            winner,
            lastMove: { from, to },
        };

        if (pusher) {
            await pusher.trigger(`game-${gameId}`, 'move-made', moveEvent);
        }

        return NextResponse.json({
            success: true,
            game: updatedGame,
            inCheck: chess.inCheck(),
        });
    } catch (error) {
        console.error('Error making move:', error);
        return NextResponse.json({ error: 'Failed to make move' }, { status: 500 });
    }
}
