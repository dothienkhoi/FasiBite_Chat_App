"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Shield,
    ShieldCheck,
    AlertTriangle,
    CheckCircle,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useNotificationStore } from "@/store/notificationStore";
import { useAuthStore } from "@/store/authStore";
import { updateUserProfile } from "@/lib/api-client";
import { useMutation } from "@tanstack/react-query";

interface TwoFactorAuthProps {
    isEnabled: boolean;
    onStatusChange: (enabled: boolean) => void;
}

export function TwoFactorAuth({ isEnabled, onStatusChange }: TwoFactorAuthProps) {
    const { addNotification } = useNotificationStore();
    const { user, updateUser } = useAuthStore();
    const [isToggling, setIsToggling] = useState(false);

    // Toggle 2FA Mutation (Simple toggle without OTP verification)
    const toggle2FAMutation = useMutation({
        mutationFn: async (enable: boolean) => {
            console.log('=== TOGGLING 2FA ===');
            console.log('Action:', enable ? 'Enable' : 'Disable');
            console.log('User:', user?.email);

            setIsToggling(true);

            // Update user profile với twoFactorEnabled
            return await updateUserProfile({
                firstName: user?.firstName || "",
                lastName: user?.lastName || "",
                dateOfBirth: user?.dateOfBirth || new Date().toISOString(),
                bio: user?.bio || "",
                twoFactorEnabled: enable
            });
        },
        onSuccess: (response, enable) => {
            console.log('=== 2FA TOGGLED SUCCESSFULLY ===');
            console.log('Parameter enable:', enable);
            console.log('Action performed:', enable ? 'ENABLED 2FA' : 'DISABLED 2FA');
            console.log('Response:', response);
            console.log('Response.data.twoFactorEnabled:', response.data?.twoFactorEnabled);
            console.log('Match:', response.data?.twoFactorEnabled === enable);

            setIsToggling(false);

            if (response.success && response.data) {
                const action = enable ? "bật" : "tắt";
                const icon = enable ? "🔐" : "🔓";
                const type = "success"; // Both enable and disable are success actions

                console.log('Toast message will be:', `2FA đã được ${action} thành công!`);
                toast.success(`2FA đã được ${action} thành công!`);

                // Update local state
                onStatusChange(enable);

                // Update global auth store
                console.log('Updating auth store with twoFactorEnabled:', enable);
                updateUser({ twoFactorEnabled: enable });
                console.log('Auth store updated. Current user:', useAuthStore.getState().user);

                // Add notification
                addNotification({
                    title: `2FA đã được ${action}! ${icon}`,
                    message: enable
                        ? "Tài khoản của bạn giờ đã được bảo mật bằng xác thực hai yếu tố"
                        : "Xác thực hai yếu tố đã được tắt. Tài khoản của bạn ít an toàn hơn.",
                    type: type,
                    icon: icon,
                    avatar: user?.avatarUrl || undefined,
                });
            } else {
                throw new Error(response.message || `Không thể ${enable ? 'bật' : 'tắt'} 2FA`);
            }
        },
        onError: (error: any, enable) => {
            console.error("=== TOGGLE 2FA ERROR ===");
            console.error("Error:", error);
            console.error("Response data:", error?.response?.data);

            setIsToggling(false);

            const action = enable ? "bật" : "tắt";
            const errorMessage = error?.response?.data?.message || error?.message || `Có lỗi xảy ra khi ${action} 2FA`;

            toast.error(`${action} 2FA thất bại`, {
                description: errorMessage
            });

            addNotification({
                title: `Lỗi ${action} 2FA ❌`,
                message: errorMessage,
                type: "error",
                icon: "⚠️",
            });
        }
    });

    // Handle toggle 2FA
    const handleToggle2FA = () => {
        const newState = !isEnabled;
        console.log('=== 2FA TOGGLE CLICKED ===');
        console.log('Current isEnabled prop:', isEnabled);
        console.log('Action being performed:', newState ? 'ENABLE 2FA' : 'DISABLE 2FA');
        console.log('Expected button text:', isEnabled ? 'Tắt 2FA' : 'Bật 2FA');
        console.log('Expected toast message:', newState ? '2FA đã được bật thành công!' : '2FA đã được tắt thành công!');
        console.log('Mutating with newState:', newState);

        toggle2FAMutation.mutate(newState);
    };

    return (
        <Card className="p-6 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700">
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    {isEnabled ? (
                        <ShieldCheck className="h-6 w-6 text-green-500" />
                    ) : (
                        <Shield className="h-6 w-6 text-gray-400" />
                    )}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Xác thực hai yếu tố (2FA)
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Bảo vệ tài khoản với xác thực qua Gmail
                        </p>
                    </div>
                </div>

                <div className={cn(
                    "p-4 rounded-lg border",
                    isEnabled
                        ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
                        : "bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800"
                )}>
                    <div className="flex items-center gap-2 mb-2">
                        {isEnabled ? (
                            <>
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                <span className="text-sm font-medium text-green-700 dark:text-green-300">
                                    Đã bật xác thực 2FA
                                </span>
                            </>
                        ) : (
                            <>
                                <AlertTriangle className="h-4 w-4 text-orange-600" />
                                <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                                    Chưa bật xác thực 2FA
                                </span>
                            </>
                        )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                        {isEnabled
                            ? "Tài khoản của bạn được bảo vệ bởi xác thực hai yếu tố qua Gmail"
                            : "Khuyến nghị bật 2FA để tăng cường bảo mật tài khoản"
                        }
                    </p>
                </div>

                {/* Simple Toggle Button */}
                <div className="flex gap-3">
                    <Button
                        onClick={handleToggle2FA}
                        disabled={isToggling || toggle2FAMutation.isPending}
                        className={cn(
                            "flex items-center gap-2",
                            isEnabled
                                ? "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
                                : "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                        )}
                    >
                        {isToggling || toggle2FAMutation.isPending ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                {isEnabled ? "Đang tắt..." : "Đang bật..."}
                            </>
                        ) : (
                            <>
                                {isEnabled ? (
                                    <>
                                        <Shield className="h-4 w-4" />
                                        Bật 2FA
                                    </>
                                ) : (
                                    <>
                                        <X className="h-4 w-4" />
                                        Tắt 2FA
                                    </>
                                )}
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </Card>
    );
}





