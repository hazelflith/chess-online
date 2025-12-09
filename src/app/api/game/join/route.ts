import { NextRequest, NextResponse } from 'next/server';
import { joinGame, getGame } from '@/lib/game-store';
import { getPusherServer } from '@/lib/pusher-server';

export async function POST(request: NextRequest) {
    try {
        const { gameId, playerId } = await request.json();

        if (!gameId || !playerId) {
            return NextResponse.json(
                { error: 'Game ID and Player ID are required' },
                { status: 400 }
            );
        }

        const result = joinGame(gameId, playerId);

        if (!result) {
            // Check if game exists
            const game = getGame(gameId);
            if (!game) {
                return NextResponse.json({ error: 'Game not found' }, { status: 404 });
            }
            return NextResponse.json({ error: 'Game is full' }, { status: 400 });
        }

        const { game, color } = result;

        // If game is now playing (2 players), broadcast game start
        if (game.status === 'playing') {
            const pusher = getPusherServer();
            if (pusher) {
                await pusher.trigger(`game-${gameId}`, 'game-start', {
                    gameState: game,
                });
            }
        }

        return NextResponse.json({
            color,
            game,
        });
    } catch (error) {
        console.error('Error joining game:', error);
        return NextResponse.json({ error: 'Failed to join game' }, { status: 500 });
    }
}
