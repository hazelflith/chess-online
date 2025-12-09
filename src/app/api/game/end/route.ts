import { NextRequest, NextResponse } from 'next/server';
import { deleteGame, getGame } from '@/lib/game-store';

export async function POST(request: NextRequest) {
    try {
        const { gameId } = await request.json();

        if (!gameId) {
            return NextResponse.json({ error: 'Game ID is required' }, { status: 400 });
        }

        const game = getGame(gameId);
        if (!game) {
            return NextResponse.json({ error: 'Game not found' }, { status: 404 });
        }

        const deleted = deleteGame(gameId);
        console.log(`Game ${gameId} ended and deleted`);

        return NextResponse.json({ success: deleted });
    } catch (error) {
        console.error('Error ending game:', error);
        return NextResponse.json({ error: 'Failed to end game' }, { status: 500 });
    }
}
