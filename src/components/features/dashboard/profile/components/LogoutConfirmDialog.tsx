"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    LogOut,
    Shield,
    AlertTriangle,
    Clock,
    Smartphone
} from "lucide-react";

interface LogoutConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    isLoading?: boolean;
}

export function LogoutConfirmDialog({
    open,
    onOpenChange,
    onConfirm,
    isLoading = false
}: LogoutConfirmDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
                <DialogHeader className="text-center space-y-4">
                    <div className="relative mx-auto">
                        <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-orange-500/20 rounded-full blur-lg" />
                        <div className="relative w-16 h-16 bg-gradient-to-r from-red-500/10 to-orange-500/10 rounded-full flex items-center justify-center border border-red-200/50 dark:border-red-800/50 backdrop-blur-sm">
                            <LogOut className="h-8 w-8 text-red-600 dark:text-red-400" />
                        </div>
                    </div>

                    <DialogTitle className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                        Xác nhận đăng xuất
                    </DialogTitle>

                    <DialogDescription className="text-slate-600 dark:text-slate-400 text-base">
                        Bạn có chắc chắn muốn đăng xuất khỏi tài khoản không?
                    </DialogDescription>
                </DialogHeader>

                {/* Warning Info */}
                <Card className="bg-slate-50/50 dark:bg-slate-800/50 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm p-4 space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-1 rounded-md bg-amber-100 dark:bg-amber-900/20">
                            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        </div>
                        <span className="font-medium text-sm text-slate-900 dark:text-slate-100">Lưu ý khi đăng xuất:</span>
                    </div>

                    <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                            <div className="p-0.5 rounded-sm bg-blue-100 dark:bg-blue-900/20">
                                <Shield className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                            </div>
                            <span>Phiên làm việc hiện tại sẽ kết thúc</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="p-0.5 rounded-sm bg-green-100 dark:bg-green-900/20">
                                <Clock className="h-3 w-3 text-green-600 dark:text-green-400" />
                            </div>
                            <span>Cần đăng nhập lại để tiếp tục sử dụng</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="p-0.5 rounded-sm bg-purple-100 dark:bg-purple-900/20">
                                <Smartphone className="h-3 w-3 text-purple-600 dark:text-purple-400" />
                            </div>
                            <span>Dữ liệu cục bộ sẽ được xóa an toàn</span>
                        </div>
                    </div>
                </Card>

                <DialogFooter className="gap-3 sm:gap-3 border-t border-slate-200/50 dark:border-slate-700/50 pt-4">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isLoading}
                        className="flex-1 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                        Hủy bỏ
                    </Button>

                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                        {isLoading ? (
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                Đang xuất...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <LogOut className="h-4 w-4" />
                                Đăng xuất
                            </div>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
