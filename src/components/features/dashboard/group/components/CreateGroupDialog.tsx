"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Users, Upload, X } from "lucide-react";
import { CreateGroupData, Group } from "@/types/group";
import { useGroupOperations } from "@/hooks/useGroupOperations";
import { toast } from "sonner";

interface CreateGroupDialogProps {
    onSuccess?: (newGroup?: Group) => void;
}

export function CreateGroupDialog({ onSuccess }: CreateGroupDialogProps) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<CreateGroupData>({
        groupName: "",
        description: "",
        groupType: 1, // Public by default
    });

    const { createGroup } = useGroupOperations();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.groupName.trim()) {
            toast.error("Vui lòng nhập tên nhóm");
            return;
        }

        setIsLoading(true);

        try {
            const submitData: CreateGroupData = {
                groupName: formData.groupName.trim(),
                description: formData.description.trim() || `Nhóm ${formData.groupName.trim()}`,
                groupType: formData.groupType,
            };

            console.log('Submitting group data:', submitData);

            const result = await createGroup(submitData);

            if (result && result.success) {
                // Create a new Group object from the API response
                const newGroup: Group = {
                    groupId: result.data.groupId,
                    groupName: result.data.groupName,
                    description: result.data.description,
                    groupType: result.data.groupType,
                    memberCount: result.data.memberCount || 1, // Start with 1 member (the creator)
                    isJoined: true, // User is automatically joined to their created group
                    isCreated: true, // User created this group
                    members: result.data.members || [],
                    tags: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    groupAvatarUrl: result.data.groupAvatarUrl || '',
                    coverImage: ''
                };

                // Reset form
                setFormData({
                    groupName: "",
                    description: "",
                    groupType: 1,
                });

                // Close dialog
                setOpen(false);

                // Call success callback with the new group data
                onSuccess?.(newGroup);
            } else {
                toast.error("Không thể tạo nhóm. Vui lòng thử lại.");
            }
        } catch (error: any) {
            console.error("Error creating group:", error);

            // Handle specific error cases
            if (error.message?.includes('400')) {
                toast.error("Dữ liệu không hợp lệ. Vui lòng kiểm tra lại thông tin.");
            } else if (error.message?.includes('401')) {
                toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
            } else if (error.message?.includes('500')) {
                toast.error("Lỗi server. Vui lòng thử lại sau.");
            } else {
                toast.error("Có lỗi xảy ra khi tạo nhóm. Vui lòng thử lại.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (field: keyof CreateGroupData, value: string | number) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleClose = () => {
        setOpen(false);
        // Reset form when closing
        setFormData({
            groupName: "",
            description: "",
            groupType: 1,
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg">
                    <Users className="h-4 w-4 mr-2" />
                    Tạo nhóm mới
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-white border-0 shadow-2xl rounded-2xl p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-4 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                        <DialogTitle className="text-xl font-semibold text-gray-900">
                            Nhóm mới
                        </DialogTitle>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleClose}
                            className="h-8 w-8 p-0 rounded-full hover:bg-gray-100"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Group Avatar Placeholder */}
                    <div className="flex justify-center">
                        <div className="relative w-24 h-24 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
                            <div className="text-3xl">👥</div>
                            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                                <Upload className="h-4 w-4 text-white" />
                            </div>
                        </div>
                    </div>

                    {/* Group Name */}
                    <div className="space-y-2">
                        <Label htmlFor="groupName" className="text-sm font-medium text-gray-700">
                            Tên nhóm <span className="text-red-500">*</span>
                        </Label>
                        <div className="relative">
                            <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                id="groupName"
                                type="text"
                                placeholder="Nhập tên nhóm"
                                value={formData.groupName}
                                onChange={(e) => handleInputChange('groupName', e.target.value)}
                                maxLength={100}
                                className="pl-10 border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                                required
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    {/* Group Description */}
                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                            Mô tả nhóm <span className="text-gray-400 font-normal">(tùy chọn)</span>
                        </Label>
                        <Textarea
                            id="description"
                            placeholder="Mô tả về nhóm của bạn..."
                            value={formData.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            maxLength={500}
                            rows={3}
                            className="border-gray-200 focus:border-purple-500 focus:ring-purple-500 resize-none"
                            disabled={isLoading}
                        />
                        <p className="text-xs text-gray-500">
                            {formData.description.length}/500 ký tự
                        </p>
                    </div>

                    {/* Group Type */}
                    <div className="space-y-3">
                        <Label className="text-sm font-medium text-gray-700">
                            Loại nhóm
                        </Label>
                        <RadioGroup
                            value={formData.groupType.toString()}
                            onValueChange={(value) => handleInputChange('groupType', parseInt(value))}
                            className="grid grid-cols-2 gap-4"
                            disabled={isLoading}
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="1" id="public" className="text-purple-600" />
                                <Label htmlFor="public" className="text-sm font-medium text-gray-700 cursor-pointer">
                                    Công khai
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="0" id="private" className="text-purple-600" />
                                <Label htmlFor="private" className="text-sm font-medium text-gray-700 cursor-pointer">
                                    Riêng tư
                                </Label>
                            </div>
                        </RadioGroup>
                        <p className="text-xs text-gray-500">
                            {formData.groupType === 1
                                ? "Mọi người có thể tìm thấy và tham gia nhóm này"
                                : "Chỉ những người được mời mới có thể tham gia nhóm này"
                            }
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isLoading}
                            className="flex-1 border-purple-200 text-purple-700 hover:bg-purple-50"
                        >
                            Hủy
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading || !formData.groupName.trim()}
                            className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                        >
                            {isLoading ? "Đang tạo..." : "Tạo nhóm"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}


