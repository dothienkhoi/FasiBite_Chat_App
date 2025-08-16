"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
    BarChart3,
    CheckCircle,
    Circle,
    Clock,
    Users,
    Lock,
    Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import {
    getPollDetails,
    votePoll,
    closePoll,
    PollDetails,
    PollOption
} from '@/services/pollService';

interface PollMessageProps {
    pollId: number;
    conversationId: number;
    accessToken: string | null;
    isCreator?: boolean;
    initialData?: PollDetails;
}

export function PollMessage({
    pollId,
    conversationId,
    accessToken,
    isCreator = false,
    initialData
}: PollMessageProps) {
    const [pollData, setPollData] = useState<PollDetails | null>(initialData || null);
    const [isLoading, setIsLoading] = useState(!initialData);
    const [isVoting, setIsVoting] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    // Load poll details if not provided
    useEffect(() => {
        if (!initialData && accessToken) {
            loadPollDetails();
        }
    }, [pollId, conversationId, accessToken]);

    // Auto-refresh poll every 30 seconds if not closed
    useEffect(() => {
        if (!pollData?.isClosed && accessToken) {
            const interval = setInterval(() => {
                loadPollDetails();
            }, 30000); // 30 seconds

            return () => clearInterval(interval);
        }
    }, [pollData?.isClosed, accessToken]);

    const loadPollDetails = async () => {
        if (!accessToken) return;

        setIsLoading(true);
        try {
            const response = await getPollDetails(accessToken, conversationId, pollId);
            if (response.success) {
                setPollData(response.data);
            } else {
                toast.error('Không thể tải thông tin bình chọn');
            }
        } catch (error) {
            console.error('❌ Error loading poll details:', error);
            toast.error('Có lỗi xảy ra khi tải thông tin bình chọn');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVote = async (optionId: number) => {
        if (!accessToken || !pollData || pollData.isClosed) return;

        setIsVoting(true);
        try {
            const response = await votePoll(accessToken, conversationId, pollId, optionId);
            if (response.success) {
                // Reload poll details to get updated results
                await loadPollDetails();
                toast.success('Đã bỏ phiếu thành công!');
            } else {
                toast.error('Không thể bỏ phiếu');
            }
        } catch (error) {
            console.error('❌ Error voting:', error);
            toast.error('Có lỗi xảy ra khi bỏ phiếu');
        } finally {
            setIsVoting(false);
        }
    };

    const handleClosePoll = async () => {
        if (!accessToken || !isCreator) return;

        if (!confirm('Bạn có chắc chắn muốn đóng cuộc bình chọn này?')) {
            return;
        }

        setIsClosing(true);
        try {
            const response = await closePoll(accessToken, conversationId, pollId);
            if (response.success) {
                await loadPollDetails();
                toast.success('Đã đóng cuộc bình chọn');
            } else {
                toast.error('Không thể đóng cuộc bình chọn');
            }
        } catch (error) {
            console.error('❌ Error closing poll:', error);
            // Check if it's a JSON parsing error
            if (error instanceof SyntaxError && error.message.includes('JSON')) {
                // This might be a 204 response that we tried to parse as JSON
                console.log('🔄 Retrying poll close with proper handling...');
                try {
                    await loadPollDetails();
                    toast.success('Đã đóng cuộc bình chọn');
                } catch (retryError) {
                    console.error('❌ Error on retry:', retryError);
                    toast.error('Có lỗi xảy ra khi đóng cuộc bình chọn');
                }
            } else {
                toast.error('Có lỗi xảy ra khi đóng cuộc bình chọn');
            }
        } finally {
            setIsClosing(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <Loader2 className="w-5 h-5 animate-spin text-gray-500" />
                <span className="ml-2 text-sm text-gray-500">Đang tải bình chọn...</span>
            </div>
        );
    }

    if (!pollData) {
        return (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <span className="text-sm text-red-600 dark:text-red-400">
                    Không thể tải thông tin bình chọn
                </span>
            </div>
        );
    }

    const totalVotes = pollData.totalVoteCount;
    const maxVotes = Math.max(...pollData.options.map(opt => opt.voteCount), 1);

    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-purple-100 dark:bg-purple-900 rounded-lg">
                        <BarChart3 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-white">
                        Cuộc bình chọn
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    {pollData.isClosed && (
                        <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                            <Lock className="w-3 h-3 mr-1" />
                            Đã đóng
                        </Badge>
                    )}
                    {pollData.closesAt && !pollData.isClosed && (
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                            <Clock className="w-3 h-3 mr-1" />
                            {new Date(pollData.closesAt).toLocaleDateString('vi-VN')}
                        </Badge>
                    )}
                    {isCreator && !pollData.isClosed && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleClosePoll}
                            disabled={isClosing}
                            className="text-red-600 border-red-300 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                            {isClosing ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                                <Lock className="w-3 h-3" />
                            )}
                        </Button>
                    )}
                </div>
            </div>

            {/* Question */}
            <div>
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    {pollData.question}
                </h4>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Users className="w-4 h-4" />
                    <span>{totalVotes} phiếu bầu</span>
                </div>
            </div>

            {/* Options */}
            <div className="space-y-2">
                {pollData.options.map((option) => {
                    const percentage = totalVotes > 0 ? (option.voteCount / totalVotes) * 100 : 0;
                    const progressWidth = totalVotes > 0 ? (option.voteCount / maxVotes) * 100 : 0;
                    const hasVoted = option.hasVotedByCurrentUser;

                    return (
                        <div
                            key={option.optionId}
                            className={`relative p-3 rounded-lg border-2 transition-all duration-200 ${hasVoted
                                ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                                : 'border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600'
                                }`}
                        >
                            {/* Progress bar background */}
                            <div className="absolute inset-0 bg-purple-100 dark:bg-purple-900/10 rounded-lg opacity-50" />

                            {/* Content */}
                            <div className="relative flex items-center justify-between">
                                <div className="flex items-center gap-3 flex-1">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => !pollData.isClosed && handleVote(option.optionId)}
                                        disabled={pollData.isClosed || isVoting}
                                        className={`p-1 h-auto ${hasVoted
                                            ? 'text-purple-600 hover:text-purple-700'
                                            : 'text-gray-400 hover:text-gray-600'
                                            }`}
                                    >
                                        {isVoting ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : hasVoted ? (
                                            <CheckCircle className="w-5 h-5" />
                                        ) : (
                                            <Circle className="w-5 h-5" />
                                        )}
                                    </Button>

                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-gray-900 dark:text-white truncate">
                                            {option.optionText}
                                        </p>
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <span>{option.voteCount} phiếu</span>
                                            <span>({percentage.toFixed(1)}%)</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Progress bar */}
                                <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-purple-500 transition-all duration-300"
                                        style={{ width: `${progressWidth}%` }}
                                    />
                                </div>
                            </div>

                            {/* Voters list */}
                            {option.voters.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                                    <div className="flex flex-wrap gap-1">
                                        {option.voters.slice(0, 3).map((voter, index) => (
                                            <span
                                                key={voter.userId}
                                                className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded"
                                            >
                                                {voter.fullName}
                                            </span>
                                        ))}
                                        {option.voters.length > 3 && (
                                            <span className="text-xs text-gray-500">
                                                +{option.voters.length - 3} người khác
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>
                        Tổng cộng: {totalVotes} phiếu bầu
                    </span>
                    {pollData.closesAt && (
                        <span>
                            Kết thúc: {new Date(pollData.closesAt).toLocaleString('vi-VN')}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
