import { AccessToken } from 'livekit-server-sdk';

export interface LiveKitConfig {
    url: string;
    apiKey: string;
    apiSecret: string;
}

export const getLiveKitConfig = (): LiveKitConfig => {
    return {
        url: process.env.NEXT_PUBLIC_LIVEKIT_URL || 'wss://duan-kryqhcty.livekit.cloud',
        apiKey: process.env.LIVEKIT_API_KEY || 'APIGJHWPy9xQPF3',
        apiSecret: process.env.LIVEKIT_API_SECRET || 'bMxSCKBA0mWuG6aMBIIbVHMtQtSXiEaI2coarHVbxbH'
    };
};

export const generateLiveKitToken = (identity: string, roomName: string): string => {
    const config = getLiveKitConfig();

    const at = new AccessToken(config.apiKey, config.apiSecret, {
        identity,
        name: identity,
    });

    at.addGrant({ roomJoin: true, room: roomName });

    return at.toJwt();
};

export const getLiveKitUrl = (): string => {
    return process.env.NEXT_PUBLIC_LIVEKIT_URL || 'wss://duan-kryqhcty.livekit.cloud';
};

