import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { createGame, findWaitingGame, joinGame } from '@/lib/game-store';

export async function POST(request: NextRequest) {
    try {
        const { playerId } = await request.json();

        if (!playerId) {
            return NextResponse.json({ error: 'Player ID is required' }, { status: 400 });
        }

        // Check if there's already a waiting game that this player can join
        const waitingGame = findWaitingGame(playerId);

        if (waitingGame) {
            // Join the existing game instead of creating a new one
            const result = joinGame(waitingGame.id, playerId);

            if (result) {
                console.log(`Player ${playerId} joined existing game ${waitingGame.id} instead of creating new`);
                return NextResponse.json({
                    gameId: result.game.id,
                    color: result.color,
                    game: result.game,
                    joinedExisting: true,
                });
            }
        }

        // No waiting game available, create a new one
        const gameId = uuidv4().slice(0, 8); // Short game ID
        const game = createGame(gameId, playerId);

        return NextResponse.json({
            gameId: game.id,
            color: 'w',
            game,
            joinedExisting: false,
        });
    } catch (error) {
        console.error('Error creating game:', error);
        return NextResponse.json({ error: 'Failed to create game' }, { status: 500 });
    }
}
