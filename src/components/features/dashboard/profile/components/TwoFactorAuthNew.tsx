"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
    Shield,
    Mail,
    Clock,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Send,
    Key,
    X
} from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";
import { send2FACode, verify2FA, toggle2FA } from "@/lib/api-client";
import { cn } from "@/lib/utils";

interface TwoFactorAuthNewProps {
    isEnabled: boolean;
    onStatusChange: (enabled: boolean) => void;
}

export function TwoFactorAuthNew({ isEnabled, onStatusChange }: TwoFactorAuthNewProps) {
    const { user, updateUser } = useAuthStore();
    const { addNotification } = useNotificationStore();

    const [showEnableDialog, setShowEnableDialog] = useState(false);
    const [showDisableDialog, setShowDisableDialog] = useState(false);
    const [verificationCode, setVerificationCode] = useState("");
    const [step, setStep] = useState<"send" | "verify">("send");

    // Send 2FA Code Mutation
    const sendCodeMutation = useMutation({
        mutationFn: () => send2FACode(user?.email),
        onSuccess: (response) => {
            if (response.success) {
                toast.success("📧 Đã gửi mã 2FA!", {
                    description: "Vui lòng kiểm tra email để lấy mã xác thực"
                });
                setStep("verify");

                addNotification({
                    title: "Mã 2FA đã được gửi! 📧",
                    message: `Mã xác thực đã được gửi đến ${user?.email}`,
                    type: "info",
                    icon: "📧",
                });
            } else {
                toast.error("Gửi mã thất bại", {
                    description: response.message || "Vui lòng thử lại"
                });
            }
        },
        onError: (error: Error) => {
            toast.error("❌ Gửi mã thất bại", {
                description: error.message
            });
        },
    });

    // Verify 2FA Code Mutation  
    const verifyCodeMutation = useMutation({
        mutationFn: () => verify2FA({
            email: user?.email || "",
            code: verificationCode,
            rememberMe: false
        }),
        onSuccess: (response) => {
            if (response.success) {
                toast.success("✅ Xác thực thành công!", {
                    description: "2FA đã được kích hoạt cho tài khoản của bạn"
                });

                // Enable 2FA in profile
                enableMutation.mutate();
            } else {
                toast.error("Mã không chính xác", {
                    description: response.message || "Vui lòng kiểm tra lại mã"
                });
            }
        },
        onError: (error: Error) => {
            toast.error("❌ Xác thực thất bại", {
                description: error.message
            });
        },
    });

    // Enable 2FA Mutation
    const enableMutation = useMutation({
        mutationFn: () => toggle2FA(true),
        onSuccess: (response) => {
            if (response.success && response.data) {
                updateUser(response.data);
                onStatusChange(true);

                toast.success("🛡️ 2FA đã được kích hoạt!", {
                    description: "Tài khoản của bạn giờ đây được bảo vệ bởi xác thực 2 yếu tố"
                });

                addNotification({
                    title: "Bảo mật đã được nâng cao! 🛡️",
                    message: "Xác thực 2 yếu tố đã được kích hoạt thành công",
                    type: "success",
                    icon: "🛡️",
                });

                setShowEnableDialog(false);
                setStep("send");
                setVerificationCode("");
            }
        },
        onError: (error: Error) => {
            toast.error("❌ Kích hoạt 2FA thất bại", {
                description: error.message
            });
        },
    });

    // Disable 2FA Mutation
    const disableMutation = useMutation({
        mutationFn: () => toggle2FA(false),
        onSuccess: (response) => {
            if (response.success && response.data) {
                updateUser(response.data);
                onStatusChange(false);

                toast.success("2FA đã được tắt", {
                    description: "Xác thực 2 yếu tố đã được vô hiệu hóa"
                });

                addNotification({
                    title: "2FA đã được tắt ⚠️",
                    message: "Xác thực 2 yếu tố đã được vô hiệu hóa khỏi tài khoản",
                    type: "warning",
                    icon: "⚠️",
                });

                setShowDisableDialog(false);
            }
        },
        onError: (error: Error) => {
            toast.error("❌ Tắt 2FA thất bại", {
                description: error.message
            });
        },
    });

    const handleToggle2FA = (checked: boolean) => {
        if (checked) {
            setShowEnableDialog(true);
            setStep("send");
            setVerificationCode("");
        } else {
            setShowDisableDialog(true);
        }
    };

    const handleSendCode = () => {
        if (!user?.email) {
            toast.error("Không tìm thấy email");
            return;
        }
        sendCodeMutation.mutate();
    };

    const handleVerifyCode = () => {
        if (!verificationCode || verificationCode.length !== 6) {
            toast.error("Vui lòng nhập mã 6 chữ số");
            return;
        }
        verifyCodeMutation.mutate();
    };

    const isLoading = sendCodeMutation.isPending || verifyCodeMutation.isPending ||
        enableMutation.isPending || disableMutation.isPending;

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={cn(
                                "p-2 rounded-lg",
                                isEnabled
                                    ? "bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400"
                                    : "bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400"
                            )}>
                                <Shield className="h-5 w-5" />
                            </div>
                            <div>
                                <CardTitle className="text-lg">Xác thực 2 yếu tố</CardTitle>
                                <CardDescription>
                                    Thêm lớp bảo mật bằng mã OTP qua email
                                </CardDescription>
                            </div>
                        </div>

                        <Switch
                            checked={isEnabled}
                            onCheckedChange={handleToggle2FA}
                            disabled={isLoading}
                        />
                    </div>
                </CardHeader>

                <CardContent className="space-y-4">
                    {/* Status */}
                    <div className="flex items-center gap-2">
                        <Badge
                            variant={isEnabled ? "default" : "secondary"}
                            className={cn(
                                "gap-1",
                                isEnabled && "bg-green-500 hover:bg-green-600"
                            )}
                        >
                            {isEnabled ? (
                                <>
                                    <CheckCircle2 className="h-3 w-3" />
                                    Đã kích hoạt
                                </>
                            ) : (
                                <>
                                    <AlertCircle className="h-3 w-3" />
                                    Chưa kích hoạt
                                </>
                            )}
                        </Badge>

                        {isEnabled && (
                            <span className="text-sm text-green-600 dark:text-green-400">
                                Tài khoản được bảo vệ
                            </span>
                        )}
                    </div>

                    {/* Description */}
                    <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                        <div className="flex items-start gap-2">
                            <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                            <div className="text-sm text-blue-700 dark:text-blue-300">
                                <p className="font-medium mb-1">
                                    {isEnabled ? "2FA đang hoạt động" : "Tăng cường bảo mật"}
                                </p>
                                <p>
                                    {isEnabled
                                        ? "Mỗi lần đăng nhập, bạn sẽ nhận mã OTP qua email để xác thực."
                                        : "Khi kích hoạt, bạn sẽ cần mã OTP từ email mỗi lần đăng nhập."
                                    }
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex gap-2">
                        {isEnabled ? (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowDisableDialog(true)}
                                disabled={isLoading}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                                <X className="h-4 w-4 mr-2" />
                                Tắt 2FA
                            </Button>
                        ) : (
                            <Button
                                size="sm"
                                onClick={() => setShowEnableDialog(true)}
                                disabled={isLoading}
                                className="bg-green-600 hover:bg-green-700"
                            >
                                <Shield className="h-4 w-4 mr-2" />
                                Kích hoạt 2FA
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Enable 2FA Dialog */}
            <Dialog open={showEnableDialog} onOpenChange={setShowEnableDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5 text-green-600" />
                            Kích hoạt xác thực 2 yếu tố
                        </DialogTitle>
                        <DialogDescription>
                            {step === "send"
                                ? "Chúng tôi sẽ gửi mã xác thực đến email của bạn"
                                : "Nhập mã 6 chữ số từ email để hoàn tất"
                            }
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        {step === "send" ? (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                                    <Mail className="h-4 w-4 text-blue-600" />
                                    <span className="text-sm text-blue-700 dark:text-blue-300">
                                        {user?.email}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Mã xác thực sẽ được gửi đến email này và có hiệu lực trong 5 phút.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <Label htmlFor="verification-code">Mã xác thực</Label>
                                <Input
                                    id="verification-code"
                                    placeholder="Nhập mã 6 chữ số"
                                    value={verificationCode}
                                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    maxLength={6}
                                    className="text-center text-lg tracking-widest"
                                />
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <Clock className="h-3 w-3" />
                                    Mã có hiệu lực trong 5 phút
                                </div>
                            </div>
                        )}
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowEnableDialog(false);
                                setStep("send");
                                setVerificationCode("");
                            }}
                            disabled={isLoading}
                        >
                            Hủy
                        </Button>

                        {step === "send" ? (
                            <Button
                                onClick={handleSendCode}
                                disabled={isLoading}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                {sendCodeMutation.isPending ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Đang gửi...
                                    </>
                                ) : (
                                    <>
                                        <Send className="h-4 w-4 mr-2" />
                                        Gửi mã
                                    </>
                                )}
                            </Button>
                        ) : (
                            <Button
                                onClick={handleVerifyCode}
                                disabled={isLoading || verificationCode.length !== 6}
                                className="bg-green-600 hover:bg-green-700"
                            >
                                {verifyCodeMutation.isPending || enableMutation.isPending ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Đang xác thực...
                                    </>
                                ) : (
                                    <>
                                        <Key className="h-4 w-4 mr-2" />
                                        Xác thực
                                    </>
                                )}
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Disable 2FA Dialog */}
            <Dialog open={showDisableDialog} onOpenChange={setShowDisableDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-orange-600" />
                            Tắt xác thực 2 yếu tố
                        </DialogTitle>
                        <DialogDescription>
                            Bạn có chắc chắn muốn tắt 2FA? Điều này sẽ giảm mức độ bảo mật của tài khoản.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="bg-orange-50 dark:bg-orange-950/20 rounded-lg p-3 border border-orange-200 dark:border-orange-800">
                        <div className="flex items-start gap-2">
                            <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5" />
                            <div className="text-sm text-orange-700 dark:text-orange-300">
                                <p className="font-medium">Cảnh báo bảo mật</p>
                                <p>Tắt 2FA sẽ làm tài khoản dễ bị tấn công hơn nếu mật khẩu bị lộ.</p>
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setShowDisableDialog(false)}
                            disabled={isLoading}
                        >
                            Hủy
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => disableMutation.mutate()}
                            disabled={isLoading}
                        >
                            {disableMutation.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Đang tắt...
                                </>
                            ) : (
                                <>
                                    <X className="h-4 w-4 mr-2" />
                                    Tắt 2FA
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
