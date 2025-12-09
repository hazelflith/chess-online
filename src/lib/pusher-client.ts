import PusherClient from 'pusher-js';

// Client-side Pusher instance (singleton)
let pusherClient: PusherClient | null = null;

export function getPusherClient(): PusherClient | null {
    // Check if Pusher is configured
    const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

    if (!key || !cluster) {
        console.warn('Pusher not configured. Real-time updates disabled.');
        return null;
    }

    if (!pusherClient) {
        pusherClient = new PusherClient(key, { cluster });
    }
    return pusherClient;
}
