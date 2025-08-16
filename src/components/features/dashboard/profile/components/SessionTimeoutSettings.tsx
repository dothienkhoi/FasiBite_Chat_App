"use client";

import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
    Clock,
    Shield,
    RefreshCw,
    AlertTriangle,
    CheckCircle2,
    Settings
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";

interface SessionTimeoutSettingsProps {
    enabled: boolean;
    onToggle: (enabled: boolean) => void;
}

export function SessionTimeoutSettings({ enabled, onToggle }: SessionTimeoutSettingsProps) {
    const { user } = useAuthStore();
    const { addNotification } = useNotificationStore();
    const [timeoutMinutes, setTimeoutMinutes] = useState(30);
    const [remainingTime, setRemainingTime] = useState<number | null>(null);

    // Use session timeout hook
    const { extendSession, getRemainingTime, isEnabled } = useSessionTimeout({
        enabled,
        timeoutMinutes,
        warningMinutes: 5
    });

    // Update remaining time every second
    useEffect(() => {
        if (!isEnabled) return;

        const interval = setInterval(() => {
            const remaining = getRemainingTime();
            setRemainingTime(remaining);
        }, 1000);

        return () => clearInterval(interval);
    }, [isEnabled, getRemainingTime]);

    const handleToggle = (newEnabled: boolean) => {
        onToggle(newEnabled);

        const action = newEnabled ? "bật" : "tắt";
        toast.success(`Đã ${action} hết hạn phiên tự động!`, {
            description: newEnabled
                ? `Phiên sẽ tự động hết hạn sau ${timeoutMinutes} phút không hoạt động`
                : "Phiên sẽ không tự động hết hạn"
        });

        addNotification({
            title: `⏰ Hết hạn phiên tự động đã được ${action}`,
            message: newEnabled
                ? `Để bảo mật, bạn sẽ bị đăng xuất tự động sau ${timeoutMinutes} phút không có hoạt động.`
                : "Phiên của bạn sẽ không còn tự động hết hạn. Nhớ đăng xuất thủ công khi hoàn thành.",
            type: newEnabled ? "success" : "warning",
            icon: newEnabled ? "🔒" : "⚠️",
        });
    };

    const handleTimeoutChange = (newTimeout: string) => {
        const minutes = parseInt(newTimeout);
        setTimeoutMinutes(minutes);

        toast.info(`Thời gian hết hạn đã đổi thành ${minutes} phút`, {
            description: "Cài đặt sẽ áp dụng cho phiên tiếp theo"
        });
    };

    const handleExtendSession = () => {
        extendSession();
        addNotification({
            title: "🔄 Phiên đã được gia hạn",
            message: `Bạn có thêm ${timeoutMinutes} phút để sử dụng ứng dụng.`,
            type: "success",
            icon: "⏰",
        });
    };

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const getProgressValue = () => {
        if (!remainingTime) return 0;
        return (remainingTime / (timeoutMinutes * 60)) * 100;
    };

    const getProgressColor = () => {
        const progress = getProgressValue();
        if (progress > 50) return "bg-green-500";
        if (progress > 25) return "bg-yellow-500";
        return "bg-red-500";
    };

    return (
        <div className="space-y-4">
            {/* Main Toggle & Settings */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-orange-600" />
                    <div>
                        <p className="font-medium">Hết hạn phiên tự động</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Tự động đăng xuất sau thời gian không hoạt động
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant={enabled ? "default" : "secondary"}>
                        {enabled ? "Đã bật" : "Chưa bật"}
                    </Badge>
                    <Switch
                        checked={enabled}
                        onCheckedChange={handleToggle}
                    />
                </div>
            </div>

            {/* Timeout Duration Settings */}
            {enabled && (
                <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Settings className="h-4 w-4 text-orange-600" />
                            <span className="font-medium text-orange-800 dark:text-orange-200">
                                Thời gian hết hạn
                            </span>
                        </div>
                        <Select value={timeoutMinutes.toString()} onValueChange={handleTimeoutChange}>
                            <SelectTrigger className="w-32">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="15">15 phút</SelectItem>
                                <SelectItem value="30">30 phút</SelectItem>
                                <SelectItem value="60">1 giờ</SelectItem>
                                <SelectItem value="120">2 giờ</SelectItem>
                                <SelectItem value="240">4 giờ</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <p className="text-sm text-orange-600 dark:text-orange-400">
                        Bạn sẽ nhận cảnh báo 5 phút trước khi hết hạn
                    </p>
                </div>
            )}

            {/* Session Status */}
            {enabled && isEnabled && remainingTime !== null && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Shield className="h-5 w-5 text-blue-600" />
                            Trạng thái phiên hiện tại
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Time Remaining */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span>Thời gian còn lại:</span>
                                <span className="font-mono font-semibold text-lg">
                                    {formatTime(remainingTime)}
                                </span>
                            </div>
                            <Progress
                                value={getProgressValue()}
                                className="h-3"
                                // @ts-ignore
                                style={{ '--progress-background': getProgressColor().replace('bg-', '') }}
                            />
                            <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>0:00</span>
                                <span>{timeoutMinutes}:00</span>
                            </div>
                        </div>

                        {/* Status & Actions */}
                        <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <div className="flex items-center gap-2">
                                {remainingTime > 300 ? ( // > 5 minutes
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                ) : (
                                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                                )}
                                <span className="text-sm font-medium">
                                    {remainingTime > 300 ? "Phiên đang hoạt động bình thường" : "Sắp hết hạn!"}
                                </span>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleExtendSession}
                                className="border-blue-300 text-blue-600 hover:bg-blue-50"
                            >
                                <RefreshCw className="h-3 w-3 mr-1" />
                                Gia hạn
                            </Button>
                        </div>

                        {/* Warning if time is low */}
                        {remainingTime <= 300 && ( // <= 5 minutes
                            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                <div className="flex items-center gap-2 mb-2">
                                    <AlertTriangle className="h-4 w-4 text-red-600" />
                                    <span className="font-medium text-red-800 dark:text-red-200">
                                        Cảnh báo hết hạn
                                    </span>
                                </div>
                                <p className="text-sm text-red-600 dark:text-red-400">
                                    Phiên của bạn sẽ hết hạn trong ít phút nữa.
                                    Hãy gia hạn để tiếp tục sử dụng hoặc lưu công việc.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}


        </div>
    );
}
