"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";
import { toggle2FA } from "@/lib/api-client";
import { cn } from "@/lib/utils";

interface TwoFactorAuthSimpleProps {
    isEnabled: boolean;
    onStatusChange: (enabled: boolean) => void;
}

export function TwoFactorAuthSimple({ isEnabled, onStatusChange }: TwoFactorAuthSimpleProps) {
    const { updateUser } = useAuthStore();
    const { addNotification } = useNotificationStore();

    // Toggle 2FA Mutation
    const toggleMutation = useMutation({
        mutationFn: (enable: boolean) => toggle2FA(enable),
        onSuccess: (response, enable) => {
            if (response.success && response.data) {
                updateUser(response.data);
                onStatusChange(enable);

                toast.success(
                    enable ? "🛡️ Đã bật 2FA" : "Đã tắt 2FA",
                    {
                        description: enable
                            ? "Xác thực 2 yếu tố đã được kích hoạt"
                            : "Xác thực 2 yếu tố đã được tắt"
                    }
                );

                addNotification({
                    title: enable ? "2FA đã được bật! 🛡️" : "2FA đã được tắt",
                    message: enable
                        ? "Tài khoản của bạn giờ đây an toàn hơn với xác thực 2 yếu tố"
                        : "Xác thực 2 yếu tố đã được vô hiệu hóa",
                    type: enable ? "success" : "warning",
                    icon: enable ? "🛡️" : "⚠️",
                });
            }
        },
        onError: (error: Error, enable) => {
            toast.error(
                enable ? "❌ Không thể bật 2FA" : "❌ Không thể tắt 2FA",
                {
                    description: error.message
                }
            );
        },
    });

    const handleToggle = (checked: boolean) => {
        toggleMutation.mutate(checked);
    };

    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={cn(
                            "p-2.5 rounded-xl transition-colors",
                            isEnabled
                                ? "bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400 ring-1 ring-green-200 dark:ring-green-800/50"
                                : "bg-muted text-muted-foreground ring-1 ring-border"
                        )}>
                            <Shield className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                            <CardTitle className="text-lg font-semibold">Xác thực 2 yếu tố</CardTitle>
                            <CardDescription className="text-sm text-muted-foreground">
                                Bảo vệ tài khoản bằng mã OTP qua email
                            </CardDescription>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <Badge
                            variant={isEnabled ? "default" : "secondary"}
                            className={cn(
                                "gap-1.5 px-2.5 py-1 font-medium transition-colors",
                                isEnabled
                                    ? "bg-green-500 hover:bg-green-600 text-white dark:bg-green-600 dark:hover:bg-green-700"
                                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                            )}
                        >
                            {isEnabled ? (
                                <>
                                    <CheckCircle2 className="h-3 w-3" />
                                    Đã bật
                                </>
                            ) : (
                                <>
                                    <AlertCircle className="h-3 w-3" />
                                    Chưa bật
                                </>
                            )}
                        </Badge>

                        <div className="flex items-center gap-2">
                            <Switch
                                checked={isEnabled}
                                onCheckedChange={handleToggle}
                                disabled={toggleMutation.isPending}
                                className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-muted [&>span]:bg-black [&>span]:shadow-md"
                            />

                            {toggleMutation.isPending && (
                                <Loader2 className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" />
                            )}
                        </div>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="pt-2">
                <div className={cn(
                    "p-4 rounded-xl border transition-colors",
                    isEnabled
                        ? "bg-green-50/80 border-green-200 dark:bg-green-950/20 dark:border-green-800/50 shadow-sm"
                        : "bg-muted/50 border-border/50 dark:bg-muted/20"
                )}>
                    <div className="flex items-start gap-3">
                        {isEnabled ? (
                            <div className="p-1 rounded-lg bg-green-100 dark:bg-green-900/30">
                                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                            </div>
                        ) : (
                            <div className="p-1 rounded-lg bg-muted dark:bg-muted/50">
                                <AlertCircle className="h-4 w-4 text-muted-foreground" />
                            </div>
                        )}
                        <div className="space-y-1">
                            <p className={cn(
                                "font-medium text-sm",
                                isEnabled
                                    ? "text-green-700 dark:text-green-300"
                                    : "text-foreground"
                            )}>
                                {isEnabled ? "2FA đang bảo vệ tài khoản" : "2FA chưa được kích hoạt"}
                            </p>
                            <p className={cn(
                                "text-xs leading-relaxed",
                                isEnabled
                                    ? "text-green-600 dark:text-green-400"
                                    : "text-muted-foreground"
                            )}>
                                {isEnabled
                                    ? "Khi đăng nhập, bạn sẽ cần mã OTP từ email để xác thực."
                                    : "Bật 2FA để tăng cường bảo mật cho tài khoản của bạn."
                                }
                            </p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
