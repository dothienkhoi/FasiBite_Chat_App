"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import {
    Shield,
    LogOut,
    Settings,
    Key,
    Smartphone,
    AlertTriangle
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";
import { toast } from "sonner";
import { PasswordChangeForm } from "../components/PasswordChangeForm";
import { LogoutConfirmDialog } from "../components/LogoutConfirmDialog";
import { TwoFactorAuthSimple } from "../components/TwoFactorAuthSimple";


import { logoutUser } from "@/lib/api-client";

export function SecurityTabNew() {
    const { user, logout } = useAuthStore();
    const { addNotification } = useNotificationStore();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [showLogoutDialog, setShowLogoutDialog] = useState(false);

    // Security settings
    const [securitySettings, setSecuritySettings] = useState({
        twoFactorEnabled: user?.twoFactorEnabled || false
    });

    const handleLogoutClick = () => {
        setShowLogoutDialog(true);
    };

    const handleLogoutConfirm = async () => {
        setIsLoggingOut(true);
        setShowLogoutDialog(false);

        try {
            toast.info("🔄 Đang đăng xuất...", {
                description: "Vui lòng đợi trong giây lát"
            });

            const { refreshToken } = useAuthStore.getState();
            if (refreshToken) {
                await logoutUser(refreshToken);
            }
            logout();

            toast.success("✅ Đã đăng xuất thành công", {
                description: "Hẹn gặp lại bạn!"
            });

            addNotification({
                title: "👋 Đã đăng xuất",
                message: "Bạn đã đăng xuất an toàn khỏi tài khoản. Cảm ơn bạn đã sử dụng dịch vụ!",
                type: "success",
                icon: "🔒",
            });

        } catch (error) {
            console.error('Logout error:', error);
            // Force logout even if API fails
            logout();

            toast.warning("⚠️ Đã đăng xuất (offline)", {
                description: "Không thể kết nối server, nhưng bạn đã được đăng xuất cục bộ"
            });
        } finally {
            setIsLoggingOut(false);
        }
    };

    const handleSecuritySettingChange = (setting: keyof typeof securitySettings, value: boolean) => {
        setSecuritySettings(prev => ({ ...prev, [setting]: value }));

        const settingNames = {
            twoFactorEnabled: "Xác thực 2 yếu tố"
        };

        toast.success(`${value ? "Đã bật" : "Đã tắt"} ${settingNames[setting]}`, {
            description: value ? "Tính năng bảo mật đã được kích hoạt" : "Tính năng bảo mật đã được tắt"
        });

        addNotification({
            title: `🔧 Cập nhật bảo mật`,
            message: `${settingNames[setting]} đã được ${value ? "bật" : "tắt"}. ${value ? "Tài khoản của bạn an toàn hơn." : "Hãy cân nhắc bật lại để bảo mật tốt hơn."}`,
            type: value ? "success" : "warning",
            icon: value ? "🛡️" : "⚠️",
        });
    };

    return (
        <div className="space-y-10 transform-gpu">
            {/* Enhanced Password Change Section */}
            <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-3xl blur-lg opacity-50" />
                <div className="relative">
                    <PasswordChangeForm />
                </div>
            </div>

            {/* Enhanced Security Settings */}
            <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-3xl blur-lg opacity-50" />
                <Card className="relative transform-gpu border-slate-200/50 dark:border-slate-700/50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl shadow-2xl rounded-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-slate-50/40 dark:from-slate-800/40 dark:to-slate-900/40" />
                    <CardHeader className="relative space-y-4 pb-8 border-b border-slate-200/50 dark:border-slate-700/50">
                        <CardTitle className="flex items-center gap-4 text-2xl font-bold">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-green-500 rounded-2xl blur-md opacity-30" />
                                <div className="relative p-3 rounded-2xl bg-gradient-to-r from-blue-500 to-green-500 text-white shadow-lg">
                                    <Settings className="h-6 w-6" />
                                </div>
                            </div>
                            <span className="bg-gradient-to-r from-blue-600 to-green-600 dark:from-blue-400 dark:to-green-400 bg-clip-text text-transparent">
                                Cài đặt bảo mật
                            </span>
                        </CardTitle>
                        <CardDescription className="text-lg text-muted-foreground ml-16">
                            Quản lý các tính năng bảo mật nâng cao để bảo vệ tài khoản của bạn tốt nhất
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="relative p-8 space-y-8">
                        {/* Two-Factor Authentication */}
                        <TwoFactorAuthSimple
                            isEnabled={user?.twoFactorEnabled || false}
                            onStatusChange={(enabled) => {
                                setSecuritySettings(prev => ({ ...prev, twoFactorEnabled: enabled }));
                            }}
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Enhanced Account Actions */}
            <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-red-500/20 to-orange-500/20 rounded-3xl blur-lg opacity-50" />
                <Card className="relative transform-gpu border-red-200/50 dark:border-red-800/50 bg-red-50/60 dark:bg-red-950/30 backdrop-blur-xl shadow-2xl rounded-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-red-50/40 to-orange-50/40 dark:from-red-950/40 dark:to-orange-950/40" />
                    <CardHeader className="relative space-y-4 pb-8 border-b border-red-200/50 dark:border-red-800/50">
                        <CardTitle className="flex items-center gap-4 text-2xl font-bold">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur-md opacity-30" />
                                <div className="relative p-3 rounded-2xl bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg">
                                    <AlertTriangle className="h-6 w-6" />
                                </div>
                            </div>
                            <span className="bg-gradient-to-r from-red-600 to-orange-600 dark:from-red-400 dark:to-orange-400 bg-clip-text text-transparent">
                                Hành động tài khoản
                            </span>
                        </CardTitle>
                        <CardDescription className="text-lg text-muted-foreground ml-16">
                            Các hành động quan trọng và nhạy cảm liên quan đến tài khoản của bạn
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="relative p-8 space-y-8">
                        {/* Enhanced Current Session Logout */}
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-red-600/20 to-orange-600/20 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative flex items-center justify-between p-6 border border-red-200/60 dark:border-red-800/60 rounded-2xl bg-gradient-to-r from-red-50/80 to-orange-50/80 dark:from-red-950/20 dark:to-orange-950/20 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
                                <div className="flex items-center gap-4">
                                    <div className="relative">
                                        <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl blur-sm opacity-30" />
                                        <div className="relative p-3 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg">
                                            <LogOut className="h-5 w-5" />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-lg font-semibold text-red-800 dark:text-red-200">
                                            Đăng xuất khỏi thiết bị này
                                        </p>
                                        <p className="text-sm text-red-600/80 dark:text-red-400/80">
                                            Kết thúc phiên làm việc hiện tại một cách an toàn và bảo mật
                                        </p>
                                    </div>
                                </div>
                                <div className="relative">
                                    <Button
                                        variant="destructive"
                                        onClick={handleLogoutClick}
                                        disabled={isLoggingOut}
                                        className="relative min-w-[140px] h-12 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 border-0 rounded-xl transform hover:scale-105"
                                    >
                                        {isLoggingOut ? (
                                            <div className="flex items-center gap-3">
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                <span>Đang xuất...</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-3">
                                                <LogOut className="h-5 w-5" />
                                                <span>Đăng xuất</span>
                                            </div>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Logout Confirmation Dialog */}
            <LogoutConfirmDialog
                open={showLogoutDialog}
                onOpenChange={setShowLogoutDialog}
                onConfirm={handleLogoutConfirm}
                isLoading={isLoggingOut}
            />
        </div>
    );
}
