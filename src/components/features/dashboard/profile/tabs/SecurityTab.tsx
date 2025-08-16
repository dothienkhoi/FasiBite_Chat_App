"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Card components removed - using container from parent
import {
    Key,
    Eye,
    EyeOff,
    Save,
    LogOut,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useRouter } from "next/navigation";
import { SecurityData } from "../hooks/useProfileData";
import { TwoFactorAuth } from "../components/TwoFactorAuth";
import { changePassword } from "@/lib/api-client";
import {
    changePasswordSchema,
    type ChangePasswordFormData
} from "@/lib/schemas/auth.schema";

interface SecurityTabProps {
    securityData: SecurityData;
    setSecurityData: (data: SecurityData) => void;
}

interface SecurityValidationErrors {
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
}

export function SecurityTab({ securityData, setSecurityData }: SecurityTabProps) {
    const { user, logout } = useAuthStore();
    const { addNotification } = useNotificationStore();
    const router = useRouter();
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });
    const [errors, setErrors] = useState<SecurityValidationErrors>({});
    const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
    const [is2FAEnabled, setIs2FAEnabled] = useState<boolean>(user?.twoFactorEnabled || false);

    // Sync 2FA state với user từ auth store
    useEffect(() => {
        if (user?.twoFactorEnabled !== undefined) {
            console.log('=== SYNCING 2FA STATE ===');
            console.log('User 2FA status:', user.twoFactorEnabled);
            console.log('Current local state:', is2FAEnabled);
            setIs2FAEnabled(user.twoFactorEnabled);
        }
    }, [user?.twoFactorEnabled]);

    // Form handling với react-hook-form
    const changePasswordForm = useForm<ChangePasswordFormData>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
    });

    // API mutation cho đổi mật khẩu
    const changePasswordMutation = useMutation({
        mutationFn: changePassword,
        onSuccess: (response) => {
            if (response.success) {
                // Success toast
                toast.success("Đổi mật khẩu thành công!", {
                    description: "Mật khẩu của bạn đã được cập nhật an toàn"
                });

                // Add detailed success notification
                addNotification({
                    title: "✅ Đổi mật khẩu thành công!",
                    message: "Mật khẩu mới đã được cập nhật an toàn. Hãy đăng nhập lại với mật khẩu mới để đảm bảo bảo mật tối đa.",
                    type: "success",
                    icon: "🔒",
                    avatar: user?.avatarUrl || undefined,
                });

                // Additional security notification
                addNotification({
                    title: "🛡️ Bảo mật được tăng cường",
                    message: "Tài khoản của bạn giờ đây an toàn hơn. Khuyến nghị: Không chia sẻ mật khẩu mới với bất kỳ ai.",
                    type: "info",
                    icon: "🔐",
                });

                // Reset form completely
                changePasswordForm.reset();
                setSecurityData({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                });
                setErrors({});
                setTouchedFields(new Set());

                // Security recommendations
                setTimeout(() => {
                    addNotification({
                        title: "🔒 Khuyến nghị bảo mật",
                        message: "Để đảm bảo an toàn tối đa, hãy đăng xuất và đăng nhập lại với mật khẩu mới.",
                        type: "info",
                        icon: "🔄",
                    });
                }, 2000);

                // Additional security tips
                setTimeout(() => {
                    addNotification({
                        title: "🛡️ Bảo mật nâng cao",
                        message: "Gợi ý: Bật xác thực 2 yếu tố (2FA) để tăng cường bảo mật tài khoản của bạn.",
                        type: "info",
                        icon: "🔐",
                    });
                }, 5000);
            } else {
                throw new Error(response.message || "Đổi mật khẩu thất bại");
            }
        },
        onError: (error: unknown) => {
            console.error("=== CHANGE PASSWORD ERROR IN UI ===");
            console.error("Full error:", error);
            console.error("Error message:", (error as any)?.message);
            console.error("Error status:", (error as any)?.status);
            console.error("Error response:", (error as any)?.response?.data);

            let errorTitle = "❌ Đổi mật khẩu thất bại";
            let errorMessage = "Có lỗi xảy ra khi đổi mật khẩu";
            let errorDetails = "";
            let debugInfo = "";

            // Enhanced error analysis
            const status = (error as any)?.status || (error as any)?.response?.status;
            const responseData = (error as any)?.response?.data;
            const errorMsg = (error as any)?.message;

            console.log("=== ERROR ANALYSIS ===");
            console.log("Status:", status);
            console.log("Response data:", responseData);
            console.log("Error message:", errorMsg);

            switch (status) {
                case 400:
                    errorTitle = "⚠️ Dữ liệu không hợp lệ";
                    if (errorMsg && errorMsg.includes('All password fields are required')) {
                        errorMessage = "Vui lòng điền đầy đủ tất cả các trường mật khẩu";
                        errorDetails = "Cần có: mật khẩu hiện tại, mật khẩu mới và xác nhận mật khẩu";
                    } else if (errorMsg && errorMsg.includes('do not match')) {
                        errorMessage = "Mật khẩu mới và xác nhận không khớp";
                        errorDetails = "Vui lòng kiểm tra lại mật khẩu xác nhận";
                    } else if (errorMsg && errorMsg.includes('at least 6 characters')) {
                        errorMessage = "Mật khẩu mới quá ngắn";
                        errorDetails = "Mật khẩu phải có ít nhất 6 ký tự";
                    } else if (responseData?.message) {
                        errorMessage = responseData.message;
                        errorDetails = "Lỗi từ server. Vui lòng kiểm tra lại thông tin.";
                    } else {
                        errorMessage = "Mật khẩu hiện tại không đúng hoặc dữ liệu không hợp lệ";
                        errorDetails = "Vui lòng kiểm tra lại mật khẩu hiện tại";
                    }
                    break;
                case 401:
                    errorTitle = "🔐 Xác thực thất bại";
                    errorMessage = "Phiên đăng nhập đã hết hạn";
                    errorDetails = "Vui lòng đăng nhập lại để tiếp tục";
                    debugInfo = "Token authentication failed";
                    break;
                case 403:
                    errorTitle = "🚫 Không có quyền";
                    errorMessage = "Bạn không có quyền thay đổi mật khẩu";
                    errorDetails = "Liên hệ quản trị viên để được hỗ trợ";
                    break;
                case 422:
                    errorTitle = "📝 Validation Error";
                    errorMessage = "Mật khẩu không đáp ứng yêu cầu bảo mật";
                    errorDetails = "Mật khẩu phải có ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số";
                    break;
                case 500:
                    errorTitle = "🔧 Lỗi server";
                    errorMessage = "Server đang gặp sự cố";
                    errorDetails = "Vui lòng thử lại sau vài phút";
                    break;
                default:
                    if (errorMsg) {
                        errorMessage = errorMsg;
                    } else if (responseData?.message) {
                        errorMessage = responseData.message;
                    }
                    debugInfo = `Status: ${status || 'unknown'}, Network: ${!(error as any)?.response ? 'failed' : 'ok'}`;
            }

            console.log("=== FINAL ERROR MESSAGE ===");
            console.log("Title:", errorTitle);
            console.log("Message:", errorMessage);
            console.log("Details:", errorDetails);
            console.log("Debug:", debugInfo);

            // Error toast
            toast.error(errorMessage, {
                description: errorDetails || "Vui lòng thử lại sau",
                duration: 5000
            });

            // Add detailed error notification
            addNotification({
                title: errorTitle,
                message: `${errorMessage}${errorDetails ? `. ${errorDetails}` : ''}${debugInfo ? ` (Debug: ${debugInfo})` : ''}`,
                type: "error",
                icon: "🚫",
            });

            // Additional help notification for validation errors
            if (status === 400 || status === 422) {
                setTimeout(() => {
                    addNotification({
                        title: "💡 Hướng dẫn mật khẩu",
                        message: "Mật khẩu hợp lệ cần: tối thiểu 6 ký tự, có chữ hoa (A-Z), chữ thường (a-z), và số (0-9). Tránh sử dụng mật khẩu quá đơn giản.",
                        type: "info",
                        icon: "🔐",
                    });
                }, 3000);
            }

            // Debug notification for developers
            if (process.env.NODE_ENV === 'development') {
                setTimeout(() => {
                    addNotification({
                        title: "🔧 Debug Info",
                        message: `Status: ${status}, Error: ${errorMsg?.substring(0, 100) || 'Unknown'}, Response: ${JSON.stringify(responseData)?.substring(0, 100) || 'None'}`,
                        type: "info",
                        icon: "🐛",
                    });
                }, 5000);
            }
        },
    });

    const validateField = (field: string, value: string): string | undefined => {
        switch (field) {
            case 'currentPassword':
                if (!value.trim()) return "Mật khẩu hiện tại không được để trống";
                if (value.length < 3) return "Mật khẩu hiện tại quá ngắn";
                break;

            case 'newPassword':
                if (!value.trim()) return "Mật khẩu mới không được để trống";
                if (value.length < 6) return "Ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số";
                if (!/(?=.*[a-z])/.test(value)) return "Ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số";
                if (!/(?=.*[A-Z])/.test(value)) return "Ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số";
                if (!/(?=.*\d)/.test(value)) return "Ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số";
                if (value === securityData.currentPassword) return "Mật khẩu mới phải khác mật khẩu hiện tại";
                break;

            case 'confirmPassword':
                if (!value.trim()) return "Xác nhận mật khẩu không được để trống";
                if (value !== securityData.newPassword) return "Mật khẩu xác nhận không trùng khớp";
                break;
        }
        return undefined;
    };

    const validateAllFields = (): boolean => {
        const newErrors: SecurityValidationErrors = {};

        newErrors.currentPassword = validateField('currentPassword', securityData.currentPassword);
        newErrors.newPassword = validateField('newPassword', securityData.newPassword);
        newErrors.confirmPassword = validateField('confirmPassword', securityData.confirmPassword);

        // Remove undefined errors
        Object.keys(newErrors).forEach(key => {
            if (!newErrors[key as keyof SecurityValidationErrors]) {
                delete newErrors[key as keyof SecurityValidationErrors];
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleFieldChange = (field: keyof SecurityData, value: string) => {
        // Update the field
        setSecurityData({ ...securityData, [field]: value });

        // Real-time validation - only validate if field was touched or already has error
        if (touchedFields.has(field as string) || errors[field as keyof SecurityValidationErrors]) {
            const error = validateField(field as string, value);
            setErrors({ ...errors, [field]: error });
        }

        // Special case: when newPassword changes, also validate confirmPassword if it exists
        if (field === 'newPassword' && securityData.confirmPassword &&
            (touchedFields.has('confirmPassword') || errors.confirmPassword)) {
            const confirmError = validateField('confirmPassword', securityData.confirmPassword);
            setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
        }
    };

    const handleFieldBlur = (field: string, value: string) => {
        // Mark field as touched
        setTouchedFields(prev => new Set(prev).add(field));

        // Validate on blur
        const error = validateField(field, value);
        setErrors({ ...errors, [field]: error });
    };

    const handleChangePassword = () => {
        console.log('=== STARTING CHANGE PASSWORD ===');
        console.log('Current security data:', securityData);
        console.log('User email:', user?.email);

        if (validateAllFields()) {
            console.log('=== VALIDATION PASSED ===');

            const changeData = {
                currentPassword: securityData.currentPassword,
                newPassword: securityData.newPassword,
                confirmNewPassword: securityData.confirmPassword,
            };

            console.log('=== CALLING CHANGE PASSWORD API ===');
            console.log('Change data:', {
                currentPassword: '[hidden]',
                newPassword: '[hidden]',
                confirmNewPassword: '[hidden]'
            });

            // Loading toast
            toast.info("🔄 Đang đổi mật khẩu...", {
                description: "Vui lòng đợi trong giây lát"
            });

            changePasswordMutation.mutate(changeData);
        } else {
            console.log('=== VALIDATION FAILED ===');
            console.log('Validation errors:', errors);

            // Get specific error messages
            const errorMessages = Object.values(errors).filter(Boolean);
            const primaryError = errorMessages[0] || "Thông tin không hợp lệ";

            // Validation error toast
            toast.error("⚠️ Kiểm tra thông tin", {
                description: primaryError
            });

            // Add detailed validation error notification
            addNotification({
                title: "⚠️ Thông tin chưa đúng",
                message: `${primaryError}. Vui lòng kiểm tra và thử lại.`,
                type: "error",
                icon: "📝",
            });

            // Additional validation help
            if (errors.newPassword) {
                setTimeout(() => {
                    addNotification({
                        title: "💡 Yêu cầu mật khẩu",
                        message: "Mật khẩu phải có ít nhất 6 ký tự, bao gồm: chữ hoa (A-Z), chữ thường (a-z), và số (0-9)",
                        type: "info",
                        icon: "🔤",
                    });
                }, 1500);
            }
        }
    };

    const handleLogout = () => {
        console.log("Logout button clicked - SecurityTab");

        try {
            // Add notification before logout
            addNotification({
                title: "Đăng xuất từ bảo mật! 🚪",
                message: "Bạn đã đăng xuất an toàn khỏi tài khoản. Cảm ơn bạn đã bảo vệ thông tin cá nhân!",
                type: "success",
                icon: "🔒",
            });

            // Call logout from auth store (this should clear cookies and state)
            logout();

            toast.success("Đã đăng xuất thành công!");

            // Navigate to login page after logout
            setTimeout(() => {
                window.location.href = "/login";
            }, 1000);
        } catch (error) {
            console.error("Logout error:", error);
            toast.error("Có lỗi xảy ra khi đăng xuất!");
        }
    };

    return (
        <div className="space-y-8">
            {/* Password Change Section */}
            <div className="space-y-4">
                <div className="pb-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <Key className="h-5 w-5" />
                        Đổi mật khẩu
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Thay đổi mật khẩu để bảo vệ tài khoản của bạn
                    </p>
                </div>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="currentPassword">Mật khẩu hiện tại *</Label>
                        <div className="relative">
                            <Input
                                id="currentPassword"
                                type={showPasswords.current ? "text" : "password"}
                                value={securityData.currentPassword}
                                onChange={(e) => handleFieldChange('currentPassword', e.target.value)}
                                onBlur={(e) => handleFieldBlur('currentPassword', e.target.value)}
                                className={errors.currentPassword ? "border-red-500 focus:border-red-500" : ""}
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-7 w-7"
                                onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                            >
                                {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                        </div>
                        {errors.currentPassword && (
                            <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                                ⚠️ {errors.currentPassword}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="newPassword">Mật khẩu mới *</Label>
                        <div className="relative">
                            <Input
                                id="newPassword"
                                type={showPasswords.new ? "text" : "password"}
                                value={securityData.newPassword}
                                onChange={(e) => handleFieldChange('newPassword', e.target.value)}
                                onBlur={(e) => handleFieldBlur('newPassword', e.target.value)}
                                className={errors.newPassword ? "border-red-500 focus:border-red-500" : ""}
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-7 w-7"
                                onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                            >
                                {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                        </div>
                        {errors.newPassword ? (
                            <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                                ⚠️ {errors.newPassword}
                            </p>
                        ) : (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Xác nhận mật khẩu mới *</Label>
                        <div className="relative">
                            <Input
                                id="confirmPassword"
                                type={showPasswords.confirm ? "text" : "password"}
                                value={securityData.confirmPassword}
                                onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
                                onBlur={(e) => handleFieldBlur('confirmPassword', e.target.value)}
                                className={errors.confirmPassword ? "border-red-500 focus:border-red-500" : ""}
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-7 w-7"
                                onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                            >
                                {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                        </div>
                        {errors.confirmPassword && (
                            <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                                ⚠️ {errors.confirmPassword}
                            </p>
                        )}
                    </div>

                    <Button
                        onClick={handleChangePassword}
                        disabled={changePasswordMutation.isPending}
                        className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 disabled:opacity-50"
                    >
                        <Save className="h-4 w-4 mr-2" />
                        {changePasswordMutation.isPending ? "Đang đổi..." : "Đổi mật khẩu"}
                    </Button>
                </div>
            </div>

            {/* 2FA Section */}
            <div className="space-y-4">
                <div className="pb-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                        Bảo mật nâng cao
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Tăng cường bảo mật tài khoản với xác thực hai yếu tố
                    </p>
                </div>
                <TwoFactorAuth
                    isEnabled={is2FAEnabled}
                    onStatusChange={setIs2FAEnabled}
                />
            </div>

            {/* Logout Section */}
            <div className="space-y-4">
                <div className="pb-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <LogOut className="h-5 w-5" />
                        Đăng xuất
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Đăng xuất khỏi tài khoản trên thiết bị này
                    </p>
                </div>
                <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                            Đăng xuất tài khoản
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Bạn sẽ cần đăng nhập lại để truy cập tài khoản
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        onClick={handleLogout}
                        className="text-gray-900 dark:text-white border-gray-600 hover:bg-gray-50 hover:text-gray-700 dark:text-white dark:border-gray-400 dark:hover:bg-gray-900/10"
                    >
                        <LogOut className="h-4 w-4 mr-2" />
                        Đăng xuất
                    </Button>
                </div>
            </div>
        </div>
    );
}

