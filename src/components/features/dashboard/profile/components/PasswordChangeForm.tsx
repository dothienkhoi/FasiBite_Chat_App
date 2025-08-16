"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
    Eye,
    EyeOff,
    Shield,
    Check,
    X,
    AlertCircle,
    Lock,
    Key,
    CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useNotificationStore } from "@/store/notificationStore";
import { changePassword } from "@/lib/api-client";
import { useMutation } from "@tanstack/react-query";

interface PasswordStrength {
    score: number;
    label: string;
    color: string;
    requirements: {
        length: boolean;
        uppercase: boolean;
        lowercase: boolean;
        number: boolean;
        special: boolean;
    };
}

export function PasswordChangeForm() {
    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const { addNotification } = useNotificationStore();

    // Password strength calculation
    const calculatePasswordStrength = (password: string): PasswordStrength => {
        const requirements = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };

        const metRequirements = Object.values(requirements).filter(Boolean).length;
        let score = (metRequirements / 5) * 100;

        // Bonus for length
        if (password.length >= 12) score += 10;
        if (password.length >= 16) score += 10;

        score = Math.min(score, 100);

        let label = "Rất yếu";
        let color = "bg-red-500";

        if (score >= 80) {
            label = "Rất mạnh";
            color = "bg-green-500";
        } else if (score >= 60) {
            label = "Mạnh";
            color = "bg-blue-500";
        } else if (score >= 40) {
            label = "Trung bình";
            color = "bg-yellow-500";
        } else if (score >= 20) {
            label = "Yếu";
            color = "bg-orange-500";
        }

        return { score, label, color, requirements };
    };

    const passwordStrength = calculatePasswordStrength(formData.newPassword);

    // Validation
    const validateField = (field: string, value: string): string => {
        switch (field) {
            case 'currentPassword':
                if (!value.trim()) return "Vui lòng nhập mật khẩu hiện tại";
                return "";

            case 'newPassword':
                if (!value.trim()) return "Vui lòng nhập mật khẩu mới";
                if (value.length < 8) return "Mật khẩu phải có ít nhất 8 ký tự";
                if (value === formData.currentPassword) return "Mật khẩu mới phải khác mật khẩu hiện tại";
                if (passwordStrength.score < 40) return "Mật khẩu quá yếu, vui lòng chọn mật khẩu mạnh hơn";
                return "";

            case 'confirmPassword':
                if (!value.trim()) return "Vui lòng xác nhận mật khẩu mới";
                if (value !== formData.newPassword) return "Mật khẩu xác nhận không khớp";
                return "";

            default:
                return "";
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: "" }));
        }

        // Validate confirm password when new password changes
        if (field === 'newPassword' && formData.confirmPassword && touched.confirmPassword) {
            const confirmError = validateField('confirmPassword', formData.confirmPassword);
            setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
        }
    };

    const handleBlur = (field: string) => {
        setTouched(prev => ({ ...prev, [field]: true }));
        const error = validateField(field, formData[field as keyof typeof formData]);
        setErrors(prev => ({ ...prev, [field]: error }));
    };

    // API mutation
    const changePasswordMutation = useMutation({
        mutationFn: changePassword,
        onMutate: () => {
            toast.info("🔄 Đang thay đổi mật khẩu...", {
                description: "Vui lòng đợi trong giây lát"
            });
        },
        onSuccess: () => {
            // Reset form
            setFormData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });
            setErrors({});
            setTouched({});

            // Success notifications
            toast.success("✅ Đổi mật khẩu thành công!", {
                description: "Mật khẩu của bạn đã được cập nhật an toàn"
            });

            addNotification({
                title: "🔒 Mật khẩu đã được thay đổi",
                message: "Mật khẩu mới đã được cập nhật thành công. Tài khoản của bạn giờ đây an toàn hơn.",
                type: "success",
                icon: "🎉",
            });

            // Security recommendation
            setTimeout(() => {
                addNotification({
                    title: "🛡️ Khuyến nghị bảo mật",
                    message: "Để đảm bảo tối đa an toàn, hãy đăng xuất khỏi tất cả thiết bị và đăng nhập lại với mật khẩu mới.",
                    type: "info",
                    icon: "🔐",
                });
            }, 3000);
        },
        onError: (error: any) => {
            const errorMessage = error.message || "Có lỗi xảy ra khi đổi mật khẩu";

            toast.error("❌ Đổi mật khẩu thất bại", {
                description: errorMessage
            });

            addNotification({
                title: "🚫 Không thể đổi mật khẩu",
                message: errorMessage,
                type: "error",
                icon: "⚠️",
            });

            // Set field-specific errors if applicable
            if (error.message?.includes("current password")) {
                setErrors(prev => ({ ...prev, currentPassword: "Mật khẩu hiện tại không đúng" }));
            }
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validate all fields
        const newErrors: Record<string, string> = {};
        Object.keys(formData).forEach(field => {
            const error = validateField(field, formData[field as keyof typeof formData]);
            if (error) newErrors[field] = error;
        });

        setErrors(newErrors);
        setTouched({
            currentPassword: true,
            newPassword: true,
            confirmPassword: true
        });

        // If no errors, submit
        if (Object.keys(newErrors).length === 0) {
            changePasswordMutation.mutate({
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword,
                confirmNewPassword: formData.confirmPassword
            });
        } else {
            toast.error("Vui lòng kiểm tra lại thông tin", {
                description: "Có lỗi trong form, vui lòng sửa và thử lại"
            });
        }
    };

    const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
        setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const RequirementItem = ({ met, text }: { met: boolean; text: string }) => (
        <div className={cn(
            "flex items-center gap-2 text-sm transition-colors",
            met ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"
        )}>
            {met ? (
                <CheckCircle2 className="h-3 w-3 text-green-600 dark:text-green-400" />
            ) : (
                <X className="h-3 w-3 text-gray-400 dark:text-gray-500" />
            )}
            <span>{text}</span>
        </div>
    );

    return (
        <Card className="w-full transform-gpu border-slate-200/50 dark:border-slate-700/50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl shadow-2xl rounded-2xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-blue-50/40 dark:from-slate-800/40 dark:to-blue-950/40" />
            <CardHeader className="relative space-y-4 pb-8 border-b border-slate-200/50 dark:border-slate-700/50">
                <CardTitle className="flex items-center gap-4 text-2xl font-bold">
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur-md opacity-30" />
                        <div className="relative p-3 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg">
                            <Shield className="h-6 w-6" />
                        </div>
                    </div>
                    <span className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                        Đổi mật khẩu
                    </span>
                </CardTitle>
                <CardDescription className="text-lg text-muted-foreground ml-16">
                    Cập nhật mật khẩu của bạn để đảm bảo tài khoản luôn an toàn. Vui lòng chọn mật khẩu mạnh và duy nhất.
                </CardDescription>
            </CardHeader>

            <CardContent className="relative p-8">
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Current Password */}
                    <div className="space-y-2">
                        <Label htmlFor="currentPassword" className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <Lock className="h-4 w-4 text-muted-foreground" />
                            Mật khẩu hiện tại
                        </Label>
                        <div className="relative">
                            <Input
                                id="currentPassword"
                                type={showPasswords.current ? "text" : "password"}
                                value={formData.currentPassword}
                                onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                                onBlur={() => handleBlur('currentPassword')}
                                className={cn(
                                    "pr-10",
                                    errors.currentPassword && touched.currentPassword && "border-red-500 focus:border-red-500"
                                )}
                                placeholder="Nhập mật khẩu hiện tại"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={() => togglePasswordVisibility('current')}
                            >
                                {showPasswords.current ? (
                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                )}
                            </Button>
                        </div>
                        <div className="min-h-[20px]">
                            {errors.currentPassword && touched.currentPassword && (
                                <p className="text-sm text-red-600 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {errors.currentPassword}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* New Password */}
                    <div className="space-y-2">
                        <Label htmlFor="newPassword" className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <Key className="h-4 w-4 text-muted-foreground" />
                            Mật khẩu mới
                        </Label>
                        <div className="relative">
                            <Input
                                id="newPassword"
                                type={showPasswords.new ? "text" : "password"}
                                value={formData.newPassword}
                                onChange={(e) => handleInputChange('newPassword', e.target.value)}
                                onBlur={() => handleBlur('newPassword')}
                                className={cn(
                                    "pr-10",
                                    errors.newPassword && touched.newPassword && "border-red-500 focus:border-red-500"
                                )}
                                placeholder="Nhập mật khẩu mới"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={() => togglePasswordVisibility('new')}
                            >
                                {showPasswords.new ? (
                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                )}
                            </Button>
                        </div>

                        {/* Password Strength */}
                        {formData.newPassword && (
                            <div className="space-y-3 p-3 rounded-lg bg-muted/30 border border-border/50">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground font-medium">Độ mạnh mật khẩu:</span>
                                    <Badge variant="outline" className={cn(
                                        "text-xs font-medium border-current",
                                        passwordStrength.color.replace('bg-', 'text-').replace('500', '600 dark:text-').replace('600', '400')
                                    )}>
                                        {passwordStrength.label}
                                    </Badge>
                                </div>
                                <Progress
                                    value={passwordStrength.score}
                                    className="h-2 bg-muted"
                                />

                                {/* Requirements */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
                                    <RequirementItem
                                        met={passwordStrength.requirements.length}
                                        text="Ít nhất 8 ký tự"
                                    />
                                    <RequirementItem
                                        met={passwordStrength.requirements.uppercase}
                                        text="Chữ hoa (A-Z)"
                                    />
                                    <RequirementItem
                                        met={passwordStrength.requirements.lowercase}
                                        text="Chữ thường (a-z)"
                                    />
                                    <RequirementItem
                                        met={passwordStrength.requirements.number}
                                        text="Số (0-9)"
                                    />
                                    <RequirementItem
                                        met={passwordStrength.requirements.special}
                                        text="Ký tự đặc biệt (!@#$%)"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="min-h-[20px]">
                            {errors.newPassword && touched.newPassword && (
                                <p className="text-sm text-red-600 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {errors.newPassword}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword" className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <Check className="h-4 w-4 text-muted-foreground" />
                            Xác nhận mật khẩu mới
                        </Label>
                        <div className="relative">
                            <Input
                                id="confirmPassword"
                                type={showPasswords.confirm ? "text" : "password"}
                                value={formData.confirmPassword}
                                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                onBlur={() => handleBlur('confirmPassword')}
                                className={cn(
                                    "pr-10",
                                    errors.confirmPassword && touched.confirmPassword && "border-red-500 focus:border-red-500",
                                    formData.confirmPassword && formData.confirmPassword === formData.newPassword && "border-green-500 focus:border-green-500"
                                )}
                                placeholder="Nhập lại mật khẩu mới"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={() => togglePasswordVisibility('confirm')}
                            >
                                {showPasswords.confirm ? (
                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                )}
                            </Button>
                        </div>

                        <div className="min-h-[20px]">
                            {formData.confirmPassword && formData.confirmPassword === formData.newPassword && !errors.confirmPassword && (
                                <p className="text-sm text-green-600 flex items-center gap-1">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Mật khẩu xác nhận khớp
                                </p>
                            )}

                            {errors.confirmPassword && touched.confirmPassword && (
                                <p className="text-sm text-red-600 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {errors.confirmPassword}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Enhanced Submit Button */}
                    <div className="pt-8 border-t border-slate-200/50 dark:border-slate-700/50">
                        <div className="relative">
                            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl blur-lg opacity-0 hover:opacity-100 transition-opacity duration-300" />
                            <Button
                                type="submit"
                                className="relative w-full h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 dark:from-blue-500 dark:to-purple-500 dark:hover:from-blue-600 dark:hover:to-purple-600 shadow-xl hover:shadow-2xl transition-all duration-300 rounded-xl font-semibold text-lg transform hover:scale-[1.02]"
                                disabled={changePasswordMutation.isPending || Object.keys(errors).some(key => errors[key])}
                            >
                                {changePasswordMutation.isPending ? (
                                    <div className="flex items-center gap-3">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Đang thay đổi...</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-3">
                                        <Shield className="h-5 w-5" />
                                        <span>Đổi mật khẩu</span>
                                    </div>
                                )}
                            </Button>
                        </div>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
