import { NextRequest, NextResponse } from 'next/server';
import { getGame } from '@/lib/game-store';

export async function GET(request: NextRequest) {
    const gameId = request.nextUrl.searchParams.get('gameId');

    if (!gameId) {
        return NextResponse.json({ error: 'Game ID is required' }, { status: 400 });
    }

    const game = getGame(gameId);

    if (!game) {
        return NextResponse.json({ error: 'Game not found' }, { status: 404 });
    }

    return NextResponse.json({ game });
}
