"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
    BarChart3,
    Plus,
    X,
    Calendar,
    Clock,
    Loader2,
    AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { createPoll, CreatePollRequest } from '@/services/pollService';

interface PollDialogProps {
    isOpen: boolean;
    onClose: () => void;
    conversationId: number;
    accessToken: string | null;
    onPollCreated?: (pollData: any) => void;
}

export function PollDialog({
    isOpen,
    onClose,
    conversationId,
    accessToken,
    onPollCreated
}: PollDialogProps) {
    const [question, setQuestion] = useState('');
    const [options, setOptions] = useState(['', '']); // Ít nhất 2 lựa chọn
    const [allowMultipleChoices, setAllowMultipleChoices] = useState(false);
    const [closesAt, setClosesAt] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const addOption = () => {
        if (options.length < 10) { // Giới hạn tối đa 10 lựa chọn
            setOptions([...options, '']);
        }
    };

    const removeOption = (index: number) => {
        if (options.length > 2) { // Phải có ít nhất 2 lựa chọn
            setOptions(options.filter((_, i) => i !== index));
        }
    };

    const updateOption = (index: number, value: string) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    };

    const validateForm = (): boolean => {
        if (!question.trim()) {
            toast.error('Vui lòng nhập câu hỏi');
            return false;
        }

        if (question.trim().length < 3) {
            toast.error('Câu hỏi phải có ít nhất 3 ký tự');
            return false;
        }

        const validOptions = options.filter(option => option.trim());
        if (validOptions.length < 2) {
            toast.error('Cần ít nhất 2 lựa chọn');
            return false;
        }

        // Check for duplicate options
        const uniqueOptions = new Set(validOptions.map(opt => opt.trim().toLowerCase()));
        if (uniqueOptions.size !== validOptions.length) {
            toast.error('Các lựa chọn không được trùng lặp');
            return false;
        }

        // Check option length
        for (const option of validOptions) {
            if (option.trim().length < 1) {
                toast.error('Lựa chọn không được để trống');
                return false;
            }
            if (option.trim().length > 200) {
                toast.error('Lựa chọn không được quá 200 ký tự');
                return false;
            }
        }

        if (closesAt && new Date(closesAt) <= new Date()) {
            toast.error('Thời gian kết thúc phải trong tương lai');
            return false;
        }

        return true;
    };

    const handleCreatePoll = async () => {
        if (!accessToken) {
            toast.error('Không có quyền truy cập');
            return;
        }

        if (!validateForm()) {
            return;
        }

        setIsCreating(true);
        try {
            const pollData: CreatePollRequest = {
                question: question.trim(),
                options: options.filter(option => option.trim()),
                allowMultipleChoices,
                ...(closesAt && { closesAt: new Date(closesAt).toISOString() })
            };

            console.log('🗳️ Creating poll with data:', pollData);
            const response = await createPoll(accessToken, conversationId, pollData);

            if (response.success) {
                toast.success('Đã tạo cuộc bình chọn thành công!');
                onPollCreated?.(response.data);
                handleClose();
            } else {
                toast.error(response.message || 'Không thể tạo cuộc bình chọn');
            }
        } catch (error) {
            console.error('❌ Error creating poll:', error);
            toast.error('Có lỗi xảy ra khi tạo cuộc bình chọn');
        } finally {
            setIsCreating(false);
        }
    };

    const handleClose = () => {
        // Reset form
        setQuestion('');
        setOptions(['', '']);
        setAllowMultipleChoices(false);
        setClosesAt('');
        setIsCreating(false);
        onClose();
    };

    const getMinDate = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() + 1); // Ít nhất 1 phút từ bây giờ
        return now.toISOString().slice(0, 16);
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 border-0 shadow-2xl">
                <DialogHeader className="border-b border-gray-200 dark:border-gray-700 pb-4">
                    <div className="flex items-center justify-between">
                        <DialogTitle className="text-2xl font-bold flex items-center gap-3 text-gray-900 dark:text-white">
                            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                                <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                            </div>
                            Tạo cuộc bình chọn
                        </DialogTitle>
                    </div>
                </DialogHeader>

                <div className="space-y-6 p-6">
                    {/* Question Section */}
                    <div className="space-y-3">
                        <Label htmlFor="question" className="text-lg font-semibold text-gray-900 dark:text-white">
                            Câu hỏi bình chọn *
                        </Label>
                        <Textarea
                            id="question"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder="Nhập câu hỏi bình chọn..."
                            className="min-h-[80px] text-lg border-2 focus:border-purple-500"
                            maxLength={500}
                        />
                        <div className="flex justify-between text-sm text-gray-500">
                            <span>Giới hạn 500 ký tự</span>
                            <span>{question.length}/500</span>
                        </div>
                    </div>

                    {/* Options Section */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label className="text-lg font-semibold text-gray-900 dark:text-white">
                                Các lựa chọn *
                            </Label>
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                {options.filter(opt => opt.trim()).length}/10
                            </Badge>
                        </div>

                        <div className="space-y-3">
                            {options.map((option, index) => (
                                <div key={index} className="flex items-center gap-3">
                                    <div className="flex-1 relative">
                                        <Input
                                            value={option}
                                            onChange={(e) => updateOption(index, e.target.value)}
                                            placeholder={`Lựa chọn ${index + 1}`}
                                            className="border-2 focus:border-purple-500"
                                            maxLength={200}
                                        />
                                        {option.length > 0 && (
                                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">
                                                {option.length}/200
                                            </div>
                                        )}
                                    </div>
                                    {options.length > 2 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeOption(index)}
                                            className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>

                        {options.length < 10 && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={addOption}
                                className="w-full border-dashed border-2 border-purple-300 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Thêm lựa chọn
                            </Button>
                        )}
                    </div>

                    {/* Settings Section */}
                    <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <h4 className="font-semibold text-gray-900 dark:text-white">Cài đặt bình chọn</h4>

                        {/* Multiple Choices */}
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <Label className="text-sm font-medium text-gray-900 dark:text-white">
                                    Cho phép chọn nhiều lựa chọn
                                </Label>
                                <p className="text-xs text-gray-500">
                                    Người dùng có thể chọn nhiều lựa chọn cùng lúc
                                </p>
                            </div>
                            <Switch
                                checked={allowMultipleChoices}
                                onCheckedChange={setAllowMultipleChoices}
                            />
                        </div>

                        {/* Close Date */}
                        <div className="space-y-2">
                            <Label htmlFor="closesAt" className="text-sm font-medium text-gray-900 dark:text-white">
                                Thời gian kết thúc (tùy chọn)
                            </Label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    id="closesAt"
                                    type="datetime-local"
                                    value={closesAt}
                                    onChange={(e) => setClosesAt(e.target.value)}
                                    min={getMinDate()}
                                    className="pl-10 border-2 focus:border-purple-500"
                                />
                            </div>
                            {closesAt && (
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <Clock className="w-3 h-3" />
                                    <span>Bình chọn sẽ kết thúc vào {new Date(closesAt).toLocaleString('vi-VN')}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Validation Warnings */}
                    {question.trim() && options.filter(opt => opt.trim()).length < 2 && (
                        <div className="flex items-center gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                            <AlertCircle className="w-4 h-4 text-yellow-600" />
                            <span className="text-sm text-yellow-800 dark:text-yellow-200">
                                Cần ít nhất 2 lựa chọn để tạo cuộc bình chọn
                            </span>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <Button
                            variant="outline"
                            onClick={handleClose}
                            disabled={isCreating}
                            className="flex-1"
                        >
                            Hủy
                        </Button>
                        <Button
                            onClick={handleCreatePoll}
                            disabled={isCreating || !question.trim() || options.filter(opt => opt.trim()).length < 2}
                            className="flex-1 bg-purple-600 hover:bg-purple-700"
                        >
                            {isCreating ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Đang tạo...
                                </>
                            ) : (
                                <>
                                    <BarChart3 className="w-4 h-4 mr-2" />
                                    Tạo bình chọn
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
