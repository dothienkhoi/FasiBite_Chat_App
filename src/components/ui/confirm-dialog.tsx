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
import { AlertTriangle, Trash2, Info, HelpCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ConfirmDialogOptions {
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    type?: "default" | "danger" | "warning" | "info" | "success";
    icon?: "trash" | "warning" | "info" | "question" | "success";
}

interface ConfirmDialogProps extends ConfirmDialogOptions {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    isLoading?: boolean;
}

export function ConfirmDialog({
    open,
    onOpenChange,
    onConfirm,
    title,
    description,
    confirmText = "Xác nhận",
    cancelText = "Hủy",
    type = "default",
    icon = "question",
    isLoading = false
}: ConfirmDialogProps) {
    const getIcon = () => {
        switch (icon) {
            case "trash":
                return <Trash2 className="h-6 w-6" />;
            case "warning":
                return <AlertTriangle className="h-6 w-6" />;
            case "info":
                return <Info className="h-6 w-6" />;
            case "success":
                return <CheckCircle2 className="h-6 w-6" />;
            default:
                return <HelpCircle className="h-6 w-6" />;
        }
    };

    const getThemeColors = () => {
        switch (type) {
            case "danger":
                return {
                    iconBg: "from-red-500/10 to-orange-500/10",
                    iconGlow: "from-red-500/20 to-orange-500/20",
                    iconColor: "text-red-600 dark:text-red-400",
                    iconContainer: "border-red-200/50 dark:border-red-800/50",
                    button: "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
                };
            case "warning":
                return {
                    iconBg: "from-amber-500/10 to-yellow-500/10",
                    iconGlow: "from-amber-500/20 to-yellow-500/20",
                    iconColor: "text-amber-600 dark:text-amber-400",
                    iconContainer: "border-amber-200/50 dark:border-amber-800/50",
                    button: "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                };
            case "info":
                return {
                    iconBg: "from-blue-500/10 to-cyan-500/10",
                    iconGlow: "from-blue-500/20 to-cyan-500/20",
                    iconColor: "text-blue-600 dark:text-blue-400",
                    iconContainer: "border-blue-200/50 dark:border-blue-800/50",
                    button: "bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                };
            case "success":
                return {
                    iconBg: "from-green-500/10 to-emerald-500/10",
                    iconGlow: "from-green-500/20 to-emerald-500/20",
                    iconColor: "text-green-600 dark:text-green-400",
                    iconContainer: "border-green-200/50 dark:border-green-800/50",
                    button: "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                };
            default:
                return {
                    iconBg: "from-blue-500/10 to-purple-500/10",
                    iconGlow: "from-blue-500/20 to-purple-500/20",
                    iconColor: "text-blue-600 dark:text-blue-400",
                    iconContainer: "border-blue-200/50 dark:border-blue-800/50",
                    button: "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                };
        }
    };

    const colors = getThemeColors();

    const handleConfirm = () => {
        onConfirm();
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
                <DialogHeader className="text-center space-y-4">
                    <div className="relative mx-auto">
                        <div className={cn("absolute inset-0 bg-gradient-to-r rounded-full blur-lg", colors.iconGlow)} />
                        <div className={cn(
                            "relative w-16 h-16 bg-gradient-to-r rounded-full flex items-center justify-center border backdrop-blur-sm",
                            colors.iconBg,
                            colors.iconContainer
                        )}>
                            <div className={colors.iconColor}>
                                {getIcon()}
                            </div>
                        </div>
                    </div>

                    <DialogTitle className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                        {title}
                    </DialogTitle>

                    <DialogDescription className="text-slate-600 dark:text-slate-400 text-base leading-relaxed">
                        {description}
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="gap-3 sm:gap-3 border-t border-slate-200/50 dark:border-slate-700/50 pt-4">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isLoading}
                        className="flex-1 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                        {cancelText}
                    </Button>

                    <Button
                        onClick={handleConfirm}
                        disabled={isLoading}
                        className={cn(
                            "flex-1 text-white shadow-lg hover:shadow-xl transition-all duration-300",
                            colors.button
                        )}
                    >
                        {isLoading ? (
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                Đang xử lý...
                            </div>
                        ) : (
                            confirmText
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// Hook để sử dụng confirm dialog dễ dàng hơn
export function useConfirmDialog() {
    const [dialogState, setDialogState] = useState<{
        open: boolean;
        options: ConfirmDialogOptions;
        resolve?: (value: boolean) => void;
    }>({
        open: false,
        options: {
            title: "",
            description: ""
        }
    });

    const confirm = (options: ConfirmDialogOptions): Promise<boolean> => {
        return new Promise((resolve) => {
            setDialogState({
                open: true,
                options,
                resolve
            });
        });
    };

    const handleConfirm = () => {
        dialogState.resolve?.(true);
        setDialogState(prev => ({ ...prev, open: false }));
    };

    const handleCancel = () => {
        dialogState.resolve?.(false);
        setDialogState(prev => ({ ...prev, open: false }));
    };

    const ConfirmDialogComponent = () => (
        <ConfirmDialog
            open={dialogState.open}
            onOpenChange={handleCancel}
            onConfirm={handleConfirm}
            {...dialogState.options}
        />
    );

    return {
        confirm,
        ConfirmDialogComponent
    };
}


