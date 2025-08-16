'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Volume2, Bell, Eye, Lock } from "lucide-react";

interface GroupSettings {
    notifications: boolean;
    sounds: boolean;
    showPreview: boolean;
    isPrivate: boolean;
}

interface SettingsDialogProps {
    isOpen: boolean;
    onClose: () => void;
    settings: GroupSettings;
    onSettingChange: (setting: keyof GroupSettings, value: boolean) => void;
    currentUserRole?: string;
}

export function SettingsDialog({
    isOpen,
    onClose,
    settings,
    onSettingChange,
    currentUserRole = "member"
}: SettingsDialogProps) {

    const canManageGroup = currentUserRole === "admin" || currentUserRole === "moderator";

    const handleToggleSetting = (setting: keyof GroupSettings) => {
        onSettingChange(setting, !settings[setting]);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Cài đặt nhóm</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Personal Settings */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                            Cài đặt cá nhân
                        </h4>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Bell className="h-4 w-4" />
                                <Label htmlFor="notifications" className="text-sm">
                                    Thông báo
                                </Label>
                            </div>
                            <Switch
                                id="notifications"
                                checked={settings.notifications}
                                onCheckedChange={() => handleToggleSetting('notifications')}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Volume2 className="h-4 w-4" />
                                <Label htmlFor="sounds" className="text-sm">
                                    Âm thanh
                                </Label>
                            </div>
                            <Switch
                                id="sounds"
                                checked={settings.sounds}
                                onCheckedChange={() => handleToggleSetting('sounds')}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Eye className="h-4 w-4" />
                                <Label htmlFor="preview" className="text-sm">
                                    Xem trước tin nhắn
                                </Label>
                            </div>
                            <Switch
                                id="preview"
                                checked={settings.showPreview}
                                onCheckedChange={() => handleToggleSetting('showPreview')}
                            />
                        </div>
                    </div>

                    {/* Group Management Settings */}
                    {canManageGroup && (
                        <>
                            <hr className="border-gray-200 dark:border-gray-700" />

                            <div className="space-y-3">
                                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                                    Quản lý nhóm
                                </h4>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Lock className="h-4 w-4" />
                                        <Label htmlFor="private" className="text-sm">
                                            Nhóm riêng tư
                                        </Label>
                                    </div>
                                    <Switch
                                        id="private"
                                        checked={settings.isPrivate}
                                        onCheckedChange={() => handleToggleSetting('isPrivate')}
                                    />
                                </div>
                            </div>

                            <div className="pt-4 space-y-2">
                                <Button variant="outline" className="w-full" size="sm">
                                    Quản lý thành viên
                                </Button>
                                <Button variant="outline" className="w-full" size="sm">
                                    Lịch sử nhóm
                                </Button>
                                <Button variant="destructive" className="w-full" size="sm">
                                    Xóa nhóm
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}





