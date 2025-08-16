"use client";

import { useEffect, useState } from 'react';
import { Room, RoomEvent, RemoteParticipant, DisconnectReason, ConnectionState } from 'livekit-client';
import { getLiveKitUrl } from '@/services/livekitService';
import { Button } from '@/components/ui/button';
import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff, Settings, Users, X, Monitor, MonitorOff, Minimize2, Maximize2 } from 'lucide-react';
import { toast } from 'sonner';
import { VideoPlayer } from './VideoPlayer';

interface VideoCallRoomProps {
    token: string;
    serverUrl: string;
    roomName: string;
    onLeave: () => void;
    onError?: (error: string) => void;
}

export function VideoCallRoom({ token, serverUrl, roomName, onLeave, onError }: VideoCallRoomProps) {
    const [room, setRoom] = useState<Room | null>(null);
    const [isConnecting, setIsConnecting] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isCameraOn, setIsCameraOn] = useState(true);
    const [isMicOn, setIsMicOn] = useState(true);
    const [isManualDisconnect, setIsManualDisconnect] = useState(false);
    const [connectionAttempts, setConnectionAttempts] = useState(0);
    const [showFallbackUI, setShowFallbackUI] = useState(false);
    const [localVideoTrack, setLocalVideoTrack] = useState<MediaStreamTrack | null>(null);
    const [localAudioTrack, setLocalAudioTrack] = useState<MediaStreamTrack | null>(null);
    const [participants, setParticipants] = useState<RemoteParticipant[]>([]);
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [isScreenSharing, setIsScreenSharing] = useState(false);

    useEffect(() => {
        const connectToRoom = async () => {
            try {
                setIsConnecting(true);
                setError(null);

                const newRoom = new Room({
                    adaptiveStream: true,
                    dynacast: true,
                });

                // Set up event listeners
                newRoom.on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
                    console.log('Participant connected:', participant.identity);
                    setParticipants(prev => [...prev, participant]);
                    toast.success(`${participant.identity} đã tham gia cuộc gọi`);
                });

                newRoom.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) => {
                    console.log('Participant disconnected:', participant.identity);
                    setParticipants(prev => prev.filter(p => p.identity !== participant.identity));
                    toast.info(`${participant.identity} đã rời khỏi cuộc gọi`);
                });

                newRoom.on(RoomEvent.Disconnected, (reason?: DisconnectReason) => {
                    console.log('Disconnected from room, reason:', reason);

                    // Always call onLeave when disconnected, regardless of reason
                    console.log('Room disconnected, calling onLeave');
                    onLeave();
                });

                newRoom.on(RoomEvent.ConnectionStateChanged, (state: ConnectionState) => {
                    console.log('Connection state changed:', state);
                    if (state === ConnectionState.Disconnected) {
                        console.log('Connection lost, attempting to reconnect...');
                        setConnectionAttempts(prev => prev + 1);

                        // Show fallback UI after 3 failed attempts
                        if (connectionAttempts >= 2) {
                            console.log('Multiple connection failures, showing fallback UI');
                            setShowFallbackUI(true);
                        }
                    } else if (state === ConnectionState.Connected) {
                        console.log('Successfully connected to LiveKit');
                        setShowFallbackUI(false);
                        setConnectionAttempts(0);
                    }
                });

                newRoom.on(RoomEvent.Reconnecting, () => {
                    console.log('Reconnecting to room...');
                    toast.info('Đang kết nối lại...');
                });

                newRoom.on(RoomEvent.Reconnected, () => {
                    console.log('Reconnected to room');
                    toast.success('Đã kết nối lại thành công');
                });

                // Connect to the room with improved configuration
                const livekitUrl = getLiveKitUrl();
                console.log('Connecting to LiveKit URL:', livekitUrl);

                await newRoom.connect(livekitUrl, token, {
                    autoSubscribe: true,
                    // Add connection options to handle WebRTC issues
                    rtcConfig: {
                        iceServers: [
                            { urls: 'stun:stun.l.google.com:19302' },
                            { urls: 'stun:stun1.l.google.com:19302' },
                            { urls: 'stun:stun2.l.google.com:19302' },
                            { urls: 'stun:stun3.l.google.com:19302' },
                            { urls: 'stun:stun4.l.google.com:19302' }
                        ],
                        iceCandidatePoolSize: 10,
                        bundlePolicy: 'max-bundle',
                        rtcpMuxPolicy: 'require',
                        iceTransportPolicy: 'all'
                    }
                });

                setRoom(newRoom);
                setIsConnecting(false);
                toast.success('Đã kết nối cuộc gọi video');

                // Initialize local media tracks
                try {
                    const localParticipant = newRoom.localParticipant;

                    // Get local media stream first
                    const stream = await navigator.mediaDevices.getUserMedia({
                        video: {
                            width: { ideal: 1280 },
                            height: { ideal: 720 },
                            frameRate: { ideal: 30 }
                        },
                        audio: {
                            echoCancellation: true,
                            noiseSuppression: true,
                            autoGainControl: true
                        }
                    });
                    setLocalStream(stream);

                    // Enable camera and mic by default
                    await localParticipant.setCameraEnabled(true);
                    await localParticipant.setMicrophoneEnabled(true);

                    console.log('Local media tracks initialized successfully');
                } catch (err) {
                    console.error('Error initializing media tracks:', err);
                    // Try to enable without getUserMedia
                    try {
                        await newRoom.localParticipant.setCameraEnabled(true);
                        await newRoom.localParticipant.setMicrophoneEnabled(true);
                        console.log('Enabled camera/mic without getUserMedia');
                    } catch (fallbackErr) {
                        console.error('Fallback media enable failed:', fallbackErr);
                    }
                }

                // Add a longer delay to prevent immediate disconnect
                setTimeout(() => {
                    console.log('Room connection stabilized');
                }, 3000);

            } catch (err) {
                console.error('Error connecting to room:', err);
                const errorMessage = err instanceof Error ? err.message : 'Không thể kết nối cuộc gọi';
                setError(errorMessage);
                setIsConnecting(false);
                onError?.(errorMessage);
                // Call onLeave when there's an error
                onLeave();
            }
        };

        connectToRoom();

        return () => {
            if (room) {
                console.log('Cleaning up room connection...');
                room.disconnect();
            }
            // Clean up local stream
            if (localStream) {
                localStream.getTracks().forEach(track => {
                    track.stop();
                });
                setLocalStream(null);
            }
            // Call onLeave when component unmounts
            onLeave();
        };
    }, [token, serverUrl, roomName, onLeave, onError]);

    const toggleCamera = async () => {
        if (!room) return;

        try {
            if (isCameraOn) {
                await room.localParticipant.setCameraEnabled(false);
                setIsCameraOn(false);
            } else {
                await room.localParticipant.setCameraEnabled(true);
                setIsCameraOn(true);
            }
        } catch (err) {
            console.error('Error toggling camera:', err);
        }
    };

    const toggleMic = async () => {
        if (!room) return;

        try {
            if (isMicOn) {
                await room.localParticipant.setMicrophoneEnabled(false);
                setIsMicOn(false);
            } else {
                await room.localParticipant.setMicrophoneEnabled(true);
                setIsMicOn(true);
            }
        } catch (err) {
            console.error('Error toggling microphone:', err);
        }
    };

    const toggleScreenShare = async () => {
        if (!room) return;

        try {
            if (isScreenSharing) {
                await room.localParticipant.setScreenShareEnabled(false);
                setIsScreenSharing(false);
            } else {
                await room.localParticipant.setScreenShareEnabled(true);
                setIsScreenSharing(true);
            }
        } catch (err) {
            console.error('Error toggling screen share:', err);
        }
    };

    if (isConnecting) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-900">
                <div className="text-center text-white">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                    <p>Đang kết nối cuộc gọi...</p>
                    <Button
                        onClick={() => {
                            console.log('Connecting state - canceling call');
                            onLeave();
                        }}
                        variant="outline"
                        className="mt-4 text-white border-white hover:bg-white hover:text-black"
                    >
                        Hủy
                    </Button>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-900">
                <div className="text-center text-white">
                    <p className="text-red-400 mb-4">Lỗi: {error}</p>
                    <Button
                        onClick={() => {
                            console.log('Error state - leaving call');
                            onLeave();
                        }}
                        variant="destructive"
                    >
                        Thoát
                    </Button>
                </div>
            </div>
        );
    }

    if (!room) {
        // If no room, call onLeave to cleanup
        onLeave();
        return null;
    }

    return (
        <div className="h-full flex flex-col bg-black relative">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-black/50 backdrop-blur-sm border-b border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-white font-medium text-lg">Cuộc gọi video</span>
                    <span className="text-gray-400 text-sm">({roomName})</span>
                    <div className="ml-4 px-2 py-1 bg-green-900/30 rounded-full">
                        <span className="text-xs text-green-400">Đang kết nối</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="text-white text-sm">
                        {participants.length + 1} người tham gia
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-white hover:bg-white/10"
                        onClick={() => {
                            console.log('Show participants');
                        }}
                    >
                        <Users className="w-4 h-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-white hover:bg-white/10"
                        onClick={() => {
                            console.log('Show settings');
                        }}
                    >
                        <Settings className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* Video Area */}
            <div className="flex-1 relative bg-black overflow-hidden">
                {showFallbackUI ? (
                    // Fallback UI when LiveKit connection fails
                    <div className="h-full flex items-center justify-center">
                        <div className="text-center text-white">
                            <div className="w-20 h-20 bg-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Video className="w-10 h-10" />
                            </div>
                            <h2 className="text-2xl font-bold mb-4">Cuộc gọi video đang hoạt động</h2>
                            <p className="text-gray-400 mb-6 text-lg">Giao diện đơn giản (LiveKit đang kết nối lại...)</p>
                            <div className="space-y-4 max-w-md mx-auto">
                                <div className="p-4 bg-gray-800/50 rounded-xl backdrop-blur-sm">
                                    <p className="text-gray-300 mb-2">Cuộc gọi đã được tạo thành công</p>
                                    <p className="text-xs text-gray-500">Session ID: {room.name}</p>
                                </div>
                                <div className="p-4 bg-blue-900/20 rounded-xl border border-blue-700/50 backdrop-blur-sm">
                                    <p className="text-blue-300 mb-2">Đang thử kết nối lại...</p>
                                    <p className="text-blue-400 mb-4">Lần thử: {connectionAttempts}</p>
                                    <Button
                                        size="lg"
                                        onClick={() => {
                                            console.log('Manual retry connection');
                                            setConnectionAttempts(0);
                                            setShowFallbackUI(false);
                                            if (room) {
                                                room.disconnect();
                                                setTimeout(() => {
                                                    const livekitUrl = getLiveKitUrl();
                                                    room.connect(livekitUrl, token, {
                                                        autoSubscribe: true,
                                                        rtcConfig: {
                                                            iceServers: [
                                                                { urls: 'stun:stun.l.google.com:19302' },
                                                                { urls: 'stun:stun1.l.google.com:19302' },
                                                                { urls: 'stun:stun2.l.google.com:19302' }
                                                            ]
                                                        }
                                                    });
                                                }, 1000);
                                            }
                                        }}
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                                    >
                                        Thử lại kết nối
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    // Main video interface
                    <div className="h-full relative">
                        {/* Main video area */}
                        <div className="h-full flex items-center justify-center">
                            {localStream ? (
                                <VideoPlayer
                                    stream={localStream}
                                    isVideoEnabled={isCameraOn}
                                    isMuted={true}
                                    className="w-full h-full"
                                />
                            ) : (
                                <div className="text-center text-white">
                                    <div className="w-32 h-32 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Video className="w-16 h-16" />
                                    </div>
                                    <h2 className="text-2xl font-bold mb-4">Đang khởi tạo camera...</h2>
                                    <p className="text-gray-400">Vui lòng cho phép truy cập camera và microphone</p>
                                </div>
                            )}
                        </div>

                        {/* Participants grid (if any) */}
                        {participants.length > 0 && (
                            <div className="absolute top-4 right-4 grid grid-cols-2 gap-2">
                                {participants.map((participant) => (
                                    <div key={participant.identity} className="w-32 h-24 bg-gray-800 rounded-lg flex items-center justify-center">
                                        <span className="text-white text-sm">{participant.identity}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Connection status overlay */}
                        <div className="absolute top-4 left-4">
                            <div className="px-3 py-1 bg-black/50 backdrop-blur-sm rounded-full">
                                <span className="text-white text-sm">Room: {room.name}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Control Bar */}
            <div className="p-6 bg-black/50 backdrop-blur-sm border-t border-gray-800 relative z-50">
                <div className="flex items-center justify-center gap-6">
                    <Button
                        variant="ghost"
                        size="lg"
                        onClick={toggleMic}
                        className={`rounded-full w-14 h-14 transition-all duration-200 ${isMicOn
                            ? 'bg-gray-600 hover:bg-gray-500 text-white'
                            : 'bg-red-600 hover:bg-red-500 text-white'
                            }`}
                        title={isMicOn ? 'Tắt microphone' : 'Bật microphone'}
                    >
                        {isMicOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
                    </Button>

                    <Button
                        variant="ghost"
                        size="lg"
                        onClick={toggleCamera}
                        className={`rounded-full w-14 h-14 transition-all duration-200 ${isCameraOn
                            ? 'bg-gray-600 hover:bg-gray-500 text-white'
                            : 'bg-red-600 hover:bg-red-500 text-white'
                            }`}
                        title={isCameraOn ? 'Tắt camera' : 'Bật camera'}
                    >
                        {isCameraOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
                    </Button>

                    <Button
                        variant="ghost"
                        size="lg"
                        onClick={toggleScreenShare}
                        className={`rounded-full w-14 h-14 transition-all duration-200 ${isScreenSharing
                            ? 'bg-blue-600 hover:bg-blue-500 text-white'
                            : 'bg-gray-600 hover:bg-gray-500 text-white'
                            }`}
                        title={isScreenSharing ? 'Dừng chia sẻ màn hình' : 'Chia sẻ màn hình'}
                    >
                        {isScreenSharing ? <MonitorOff className="w-6 h-6" /> : <Monitor className="w-6 h-6" />}
                    </Button>

                    <Button
                        variant="destructive"
                        size="lg"
                        onClick={() => {
                            setIsManualDisconnect(true);
                            console.log('Manual disconnect initiated');
                            // Disconnect from room first
                            if (room) {
                                room.disconnect();
                            }
                            // Then call onLeave
                            onLeave();
                        }}
                        className="rounded-full w-14 h-14 bg-red-600 hover:bg-red-500 transition-all duration-200"
                        title="Kết thúc cuộc gọi"
                    >
                        <PhoneOff className="w-6 h-6" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
