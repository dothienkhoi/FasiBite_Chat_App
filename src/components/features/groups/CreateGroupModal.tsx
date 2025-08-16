"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface CreateGroupModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const categories = [
    "Công nghệ",
    "Du lịch",
    "Ẩm thực",
    "Giáo dục",
    "Kinh doanh",
    "Thể thao",
    "Âm nhạc",
    "Nghệ thuật",
    "Sức khỏe",
    "Khác"
];

const privacyOptions = [
    { value: "public", label: "Công khai", description: "Ai cũng có thể tìm thấy và tham gia" },
    { value: "private", label: "Riêng tư", description: "Chỉ thành viên được mời mới có thể tham gia" }
];

export function CreateGroupModal({ open, onOpenChange }: CreateGroupModalProps) {
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        category: "",
        privacy: "public",
        tags: [] as string[],
        newTag: ""
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: "" }));
        }
    };

    const handleAddTag = () => {
        if (formData.newTag.trim() && !formData.tags.includes(formData.newTag.trim())) {
            setFormData(prev => ({
                ...prev,
                tags: [...prev.tags, prev.newTag.trim()],
                newTag: ""
            }));
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.filter(tag => tag !== tagToRemove)
        }));
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddTag();
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = "Tên nhóm không được để trống";
        }
        if (!formData.description.trim()) {
            newErrors.description = "Mô tả nhóm không được để trống";
        }
        if (!formData.category) {
            newErrors.category = "Vui lòng chọn danh mục";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (validateForm()) {
            setIsSubmitting(true);

            try {
                // TODO: Gọi API để tạo nhóm
                // const response = await createGroup({
                //     name: formData.name,
                //     description: formData.description,
                //     category: formData.category,
                //     privacy: formData.privacy,
                //     tags: formData.tags
                // });

                // if (response.success) {
                //     onOpenChange(false);
                //     // Có thể thêm toast notification thành công
                // }

                // Tạm thời để test UI
                console.log("Creating group:", formData);
                onOpenChange(false);

            } catch (error) {
                console.error("Error creating group:", error);
                // TODO: Hiển thị lỗi cho người dùng
            } finally {
                setIsSubmitting(false);
            }
        }
    };

    const handleClose = () => {
        onOpenChange(false);
        // Reset form
        setFormData({
            name: "",
            description: "",
            category: "",
            privacy: "public",
            tags: [],
            newTag: ""
        });
        setErrors({});
        setIsSubmitting(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                        Tạo nhóm mới
                    </DialogTitle>
                    <DialogDescription>
                        Tạo nhóm để kết nối với những người có cùng sở thích và mục tiêu
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Group Avatar */}
                    <div className="flex flex-col items-center space-y-4">
                        <div className="w-24 h-24 bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/20 dark:to-red-900/20 rounded-full flex items-center justify-center border-2 border-dashed border-orange-300 dark:border-orange-600">
                            <Upload className="w-8 h-8 text-orange-500" />
                        </div>
                        <Button variant="outline" size="sm" className="text-orange-600 border-orange-200 hover:bg-orange-50">
                            Tải ảnh đại diện
                        </Button>
                    </div>

                    {/* Group Name */}
                    <div className="space-y-2">
                        <Label htmlFor="name" className="text-sm font-medium">
                            Tên nhóm <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="name"
                            placeholder="Nhập tên nhóm..."
                            value={formData.name}
                            onChange={(e) => handleInputChange("name", e.target.value)}
                            className={cn(
                                "transition-all duration-200",
                                errors.name && "border-red-500 focus:ring-red-500"
                            )}
                        />
                        {errors.name && (
                            <p className="text-sm text-red-500">{errors.name}</p>
                        )}
                    </div>

                    {/* Group Description */}
                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-sm font-medium">
                            Mô tả <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            id="description"
                            placeholder="Mô tả về nhóm của bạn..."
                            value={formData.description}
                            onChange={(e) => handleInputChange("description", e.target.value)}
                            rows={3}
                            className={cn(
                                "transition-all duration-200",
                                errors.description && "border-red-500 focus:ring-red-500"
                            )}
                        />
                        {errors.description && (
                            <p className="text-sm text-red-500">{errors.description}</p>
                        )}
                    </div>

                    {/* Category and Privacy */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="category" className="text-sm font-medium">
                                Danh mục <span className="text-red-500">*</span>
                            </Label>
                            <Select
                                value={formData.category}
                                onValueChange={(value) => handleInputChange("category", value)}
                            >
                                <SelectTrigger className={cn(
                                    "transition-all duration-200",
                                    errors.category && "border-red-500 focus:ring-red-500"
                                )}>
                                    <SelectValue placeholder="Chọn danh mục" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((category) => (
                                        <SelectItem key={category} value={category}>
                                            {category}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.category && (
                                <p className="text-sm text-red-500">{errors.category}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="privacy" className="text-sm font-medium">
                                Quyền riêng tư
                            </Label>
                            <Select
                                value={formData.privacy}
                                onValueChange={(value) => handleInputChange("privacy", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {privacyOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            <div>
                                                <div className="font-medium">{option.label}</div>
                                                <div className="text-xs text-gray-500">{option.description}</div>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Tags */}
                    <div className="space-y-3">
                        <Label className="text-sm font-medium">Tags</Label>
                        <div className="flex items-center gap-2">
                            <Input
                                placeholder="Thêm tag..."
                                value={formData.newTag}
                                onChange={(e) => handleInputChange("newTag", e.target.value)}
                                onKeyPress={handleKeyPress}
                                className="flex-1"
                            />
                            <Button
                                type="button"
                                onClick={handleAddTag}
                                variant="outline"
                                size="sm"
                                className="text-orange-600 border-orange-200 hover:bg-orange-50"
                            >
                                <Plus className="w-4 h-4" />
                            </Button>
                        </div>

                        {/* Tags Display */}
                        {formData.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {formData.tags.map((tag, index) => (
                                    <Badge
                                        key={index}
                                        variant="secondary"
                                        className="bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 px-3 py-1"
                                    >
                                        {tag}
                                        <button
                                            onClick={() => handleRemoveTag(tag)}
                                            className="ml-2 hover:bg-orange-200 dark:hover:bg-orange-800/40 rounded-full p-0.5"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter className="gap-3">
                    <Button
                        variant="outline"
                        onClick={handleClose}
                        className="border-gray-300 text-gray-700 hover:bg-gray-50"
                        disabled={isSubmitting}
                    >
                        Hủy
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                Đang tạo...
                            </>
                        ) : (
                            'Tạo nhóm'
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
