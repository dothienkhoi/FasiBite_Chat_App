"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Card components removed - using container from parent
import { BirthDatePicker } from "../components/BirthDatePicker";
import {
    User,
    Camera,
    CalendarIcon,
    Save,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";
import { ProfileData } from "../hooks/useProfileData";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { updateUserProfile, uploadUserAvatar } from "@/lib/api-client";
import { useMutation } from "@tanstack/react-query";

interface ProfileTabProps {
    profileData: ProfileData;
    setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
    syncAvatarFromUser: () => void;
}

interface ValidationErrors {
    firstName?: string;
    lastName?: string;
}

export function ProfileTab({ profileData, setProfileData, syncAvatarFromUser }: ProfileTabProps) {
    const { user, updateUserAvatar, updateUser } = useAuthStore();
    const { addNotification } = useNotificationStore();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

    const [errors, setErrors] = useState<ValidationErrors>({});
    const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());

    // Initial avatar sync on component mount
    useEffect(() => {
        if (!profileData.avatarUrl && user?.avatarUrl) {
            console.log('=== INITIAL AVATAR SYNC IN PROFILE TAB ===');
            console.log('Syncing avatar from user on mount:', user.avatarUrl);
            syncAvatarFromUser();
        }
    }, []); // Only run once on mount

    // API mutation for updating profile
    const updateProfileMutation = useMutation({
        mutationFn: updateUserProfile,
        onSuccess: (response) => {
            if (response.success && response.data) {
                // Update user in auth store with new data
                updateUser(response.data);

                // Update local profile data to reflect changes immediately
                // BUT preserve current avatar to avoid revert
                setProfileData(prev => ({
                    ...prev,
                    firstName: response.data.firstName,
                    lastName: response.data.lastName,
                    bio: response.data.bio,
                    twoFactorEnabled: response.data.twoFactorEnabled,
                    dateOfBirth: response.data.dateOfBirth ? new Date(response.data.dateOfBirth) : prev.dateOfBirth,
                    // Keep current avatar - don't override from save profile response
                    avatarUrl: prev.avatarUrl,
                    avatar: prev.avatar
                }));

                // Add success notification
                addNotification({
                    title: "Thông tin cá nhân đã được cập nhật! ✅",
                    message: "Các thay đổi về thông tin cá nhân của bạn đã được lưu thành công trên server",
                    type: "success",
                    icon: "👤",
                    avatar: response.data.avatarUrl || undefined,
                });

                toast.success("Thông tin cá nhân đã được cập nhật!");
            } else {
                throw new Error(response.message || "Cập nhật thất bại");
            }
        },
        onError: (error: unknown) => {
            console.error("=== API UPDATE ERROR ===");
            console.error("Full error object:", error);
            console.error("Error response:", (error as any)?.response);
            console.error("Error response data:", (error as any)?.response?.data);
            console.error("Error status:", (error as any)?.response?.status);
            console.error("Error message:", (error as any)?.message);

            let errorMessage = "Có lỗi xảy ra khi cập nhật";

            if ((error as any)?.response?.status === 401) {
                errorMessage = "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
            } else if ((error as any)?.response?.status === 400) {
                errorMessage = (error as any)?.response?.data?.message || "Dữ liệu không hợp lệ";
            } else if ((error as any)?.response?.status === 500) {
                errorMessage = "Lỗi server. Vui lòng thử lại sau.";
            } else if ((error as any)?.code === 'NETWORK_ERROR') {
                errorMessage = "Không thể kết nối tới server. Kiểm tra kết nối mạng.";
            } else {
                errorMessage = (error as any)?.response?.data?.message || (error as any)?.message || errorMessage;
            }

            addNotification({
                title: "Lỗi cập nhật thông tin ❌",
                message: errorMessage,
                type: "error",
                icon: "⚠️",
            });

            toast.error(`Cập nhật thất bại: ${errorMessage}`);
        }
    });

    // API mutation for uploading avatar
    const uploadAvatarMutation = useMutation({
        mutationFn: uploadUserAvatar,
        onMutate: () => {
            // Set uploading flag to prevent external updates
            setIsUploadingAvatar(true);
            console.log('=== AVATAR UPLOAD STARTED ===');
        },
        onSuccess: (response) => {
            if (response.success && response.data) {
                console.log('=== AVATAR UPLOAD SUCCESS ===');
                console.log('Server response avatar URL:', response.data.avatarUrl);
                console.log('Server response avatar field:', response.data.avatar);

                // IMPORTANT: Update local profile data with server avatar URL FIRST
                console.log('=== UPDATING LOCAL PROFILE DATA WITH SERVER AVATAR ===');
                const serverAvatarUrl = response.data.avatarUrl;
                console.log('Server avatar URL:', serverAvatarUrl);

                setProfileData((prev: ProfileData) => ({
                    ...prev,
                    avatarUrl: serverAvatarUrl,
                    avatar: response.data.avatar
                }));

                // Clear preview first to prevent conflicts
                setAvatarPreview(null);
                setIsUploadingAvatar(false);

                // Update auth store with slight delay to ensure local state is set first
                setTimeout(() => {
                    console.log('=== UPDATING AUTH STORE (DELAYED) ===');
                    updateUser(response.data);
                    // Also specifically update avatar in auth store to trigger header refresh
                    updateUserAvatar(serverAvatarUrl);
                }, 100);

                // Add success notification
                addNotification({
                    title: "Ảnh đại diện đã được cập nhật! 📸",
                    message: "Ảnh đại diện mới của bạn đã được lưu thành công",
                    type: "success",
                    icon: "🖼️",
                    avatar: response.data.avatarUrl || undefined,
                });

                toast.success("Ảnh đại diện đã được cập nhật!");
            } else {
                throw new Error(response.message || "Upload ảnh thất bại");
            }
        },
        onError: (error: unknown) => {
            console.error("=== AVATAR UPLOAD ERROR ===");
            console.error("Full error object:", error);

            let errorMessage = "Có lỗi xảy ra khi upload ảnh";
            let detailMessage = "";

            const response = (error as any)?.response;

            if (response?.status === 400) {
                errorMessage = "Yêu cầu không hợp lệ";

                if (response.data?.message) {
                    detailMessage = response.data.message;
                } else if (response.data?.errors) {
                    detailMessage = Array.isArray(response.data.errors)
                        ? response.data.errors.join(", ")
                        : JSON.stringify(response.data.errors);
                } else {
                    detailMessage = "File ảnh không đúng định dạng hoặc server không chấp nhận field name 'file'. Đang thử các tên field khác...";
                }
            } else if (response?.status === 401) {
                errorMessage = "Phiên đăng nhập đã hết hạn";
                detailMessage = "Vui lòng đăng nhập lại";
            } else if (response?.status === 413) {
                errorMessage = "File quá lớn";
                detailMessage = "Vui lòng chọn file nhỏ hơn 10MB";
            } else if (response?.status === 415) {
                errorMessage = "Định dạng file không được hỗ trợ";
                detailMessage = "Chỉ chấp nhận file PNG, JPG, JPEG";
            } else if (response?.data?.message) {
                errorMessage = response.data.message;
            } else if ((error as any)?.code === 'NETWORK_ERROR') {
                errorMessage = "Lỗi kết nối mạng";
                detailMessage = "Kiểm tra kết nối internet và thử lại";
            }

            // Clear preview and uploading flag on error
            setAvatarPreview(null);
            setIsUploadingAvatar(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            addNotification({
                title: "Lỗi upload ảnh ❌",
                message: detailMessage || errorMessage,
                type: "error",
                icon: "⚠️",
            });

            toast.error(`Upload ảnh thất bại: ${errorMessage}`);
        }
    });



    // Remove useEffect - handle via render logic instead

    const validateField = (field: string, value: string): string | undefined => {
        switch (field) {
            case 'firstName':
                if (!value.trim()) return "Tên không được để trống";
                if (value.trim().length < 2) return "Tên phải có ít nhất 2 ký tự";
                if (/\d/.test(value)) return "Tên không được chứa chữ số";
                break;

            case 'lastName':
                if (!value.trim()) return "Họ không được để trống";
                if (value.trim().length < 2) return "Họ phải có ít nhất 2 ký tự";
                if (/\d/.test(value)) return "Họ không được chứa chữ số";
                break;




        }
        return undefined;
    };

    const validateAllFields = (): boolean => {
        const newErrors: ValidationErrors = {};

        newErrors.firstName = validateField('firstName', profileData.firstName);
        newErrors.lastName = validateField('lastName', profileData.lastName);

        // Remove undefined errors
        Object.keys(newErrors).forEach(key => {
            if (!newErrors[key as keyof ValidationErrors]) {
                delete newErrors[key as keyof ValidationErrors];
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleFieldChange = (field: keyof ProfileData, value: string | Date) => {
        // Update the field
        setProfileData({ ...profileData, [field]: value });

        // Real-time validation - only validate if field was touched or already has error
        if (typeof value === 'string' && (touchedFields.has(field as string) || errors[field as keyof ValidationErrors])) {
            const error = validateField(field as string, value);
            setErrors({ ...errors, [field]: error });
        }
    };

    const handleFieldBlur = (field: string, value: string) => {
        // Mark field as touched
        setTouchedFields(prev => new Set(prev).add(field));

        // Validate on blur
        const error = validateField(field, value);
        setErrors({ ...errors, [field]: error });
    };

    const handleSaveProfile = () => {
        console.log('=== STARTING PROFILE SAVE ===');
        console.log('Current profile data:', profileData);
        console.log('Current user:', user);

        const validationResult = validateAllFields();
        console.log('Validation result:', validationResult);
        console.log('Current errors:', errors);

        if (validationResult) {
            // Prepare API request data - gửi chuỗi rỗng thay vì null
            let dateOfBirthISO;
            try {
                dateOfBirthISO = profileData.dateOfBirth.toISOString();
                console.log('Date conversion successful:', dateOfBirthISO);
            } catch (dateError) {
                console.error('Date conversion error:', dateError);
                toast.error("Ngày sinh không hợp lệ!");
                return;
            }

            // SIMPLIFIED UPDATE DATA - remove problematic avatar fields
            const updateData = {
                firstName: profileData.firstName.trim(),
                lastName: profileData.lastName.trim(),
                dateOfBirth: dateOfBirthISO,
                bio: profileData.bio.trim(),
                twoFactorEnabled: profileData.twoFactorEnabled
            };

            console.log('=== SENDING API REQUEST ===');
            console.log('Update data being sent:', updateData);
            console.log('API URL:', 'https://localhost:7007/api/User/me');
            console.log('Auth store state:', {
                isAuthenticated: useAuthStore.getState().isAuthenticated,
                accessToken: useAuthStore.getState().accessToken ? 'exists' : 'missing',
                refreshToken: useAuthStore.getState().refreshToken ? 'exists' : 'missing',
                user: useAuthStore.getState().user ? 'exists' : 'missing'
            });

            // Show loading toast
            toast.info("Đang lưu thông tin...");

            // Call API mutation
            updateProfileMutation.mutate(updateData);
        } else {
            console.log('=== VALIDATION FAILED ===');
            console.log('Validation errors:', errors);

            toast.error("Vui lòng kiểm tra lại thông tin đã nhập!");

            // Add error notification
            addNotification({
                title: "Lỗi cập nhật thông tin ❌",
                message: "Vui lòng kiểm tra lại các thông tin đã nhập và thử lại",
                type: "error",
                icon: "⚠️",
            });
        }
    };

    const handleAvatarUpload = () => {
        console.log("Avatar upload clicked");
        if (fileInputRef.current) {
            console.log("File input ref exists, triggering click");
            fileInputRef.current.click();
        } else {
            console.error("File input ref is null!");
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        console.log("File selected:", file.name, file.size, file.type);

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error("Vui lòng chọn file ảnh (PNG, JPG, JPEG)");
            return;
        }

        // Validate file size (10MB limit)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            toast.error("File ảnh quá lớn. Vui lòng chọn file nhỏ hơn 10MB");
            return;
        }

        // Create preview and immediately update profileData to prevent revert
        const reader = new FileReader();
        reader.onload = (e) => {
            const previewUrl = e.target?.result as string;
            setAvatarPreview(previewUrl);

            // IMMEDIATELY update profileData with preview to prevent useEffect override
            console.log('=== UPDATING PROFILE DATA WITH PREVIEW ===');
            setProfileData((prev: ProfileData) => ({
                ...prev,
                avatarUrl: previewUrl // Temporarily use preview as avatarUrl
            }));
        };
        reader.readAsDataURL(file);

        // Show upload confirmation toast
        toast.info("Đang upload ảnh đại diện...");

        // Upload file using API
        uploadAvatarMutation.mutate(file);
    };

    const handleRemoveAvatar = () => {
        // Remove avatar from global store first
        updateUserAvatar(null);

        // Update local profile data
        setProfileData((prev: ProfileData) => ({
            ...prev,
            avatarUrl: null,
            avatar: null
        }));

        // Clear local state
        setAvatarPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

        // Add to global notification store
        addNotification({
            title: "Ảnh đại diện đã được xóa! 🗑️",
            message: "Ảnh đại diện của bạn đã được xóa và sẽ hiển thị ảnh mặc định",
            type: "info",
            icon: "👤",
        });

        toast.success("Ảnh đã được xóa!");
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="pb-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Thông tin cá nhân
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Cập nhật thông tin cá nhân và hồ sơ của bạn
                </p>

            </div>

            {/* Content Section */}
            <div className="space-y-6">
                {/* Avatar - Fixed positioning to prevent shifting */}
                <div className="flex items-start gap-6 p-4 bg-gray-50 dark:bg-gray-800/30 rounded-lg border border-gray-200 dark:border-gray-700 sticky top-0 z-10">
                    <div className="relative flex-shrink-0">
                        {(() => {
                            console.log('=== AVATAR RENDER DEBUG ===');
                            console.log('avatarPreview:', avatarPreview);
                            console.log('profileData.avatarUrl:', profileData.avatarUrl);
                            console.log('user?.avatarUrl:', user?.avatarUrl);
                            console.log('Selected source:', avatarPreview ? 'preview' : (profileData.avatarUrl || user?.avatarUrl) ? 'avatar' : 'default');

                            if (avatarPreview) {
                                console.log('Rendering preview:', avatarPreview.substring(0, 10) + '...');
                                return (
                                    <img
                                        src={avatarPreview}
                                        alt="Avatar preview"
                                        className="w-24 h-24 rounded-full object-cover border-4 border-white/30 shadow-xl"
                                    />
                                );
                            } else if (profileData.avatarUrl) {
                                console.log('Rendering avatar from profileData:', profileData.avatarUrl);
                                return (
                                    <img
                                        src={profileData.avatarUrl}
                                        alt="Current avatar"
                                        className="w-24 h-24 rounded-full object-cover border-4 border-white/30 shadow-xl"
                                    />
                                );
                            } else if (user?.avatarUrl) {
                                console.log('Rendering avatar from user store:', user.avatarUrl);
                                return (
                                    <img
                                        src={user.avatarUrl}
                                        alt="Current avatar"
                                        className="w-24 h-24 rounded-full object-cover border-4 border-white/30 shadow-xl"
                                    />
                                );
                            } else {
                                console.log('Rendering default UserAvatar');
                                return (
                                    <UserAvatar
                                        size="xl"
                                        className="border-4 border-white/30 shadow-xl"
                                    />
                                );
                            }
                        })()}
                        <Button
                            size="icon"
                            onClick={handleAvatarUpload}
                            className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            <Camera className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        </Button>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                            Ảnh đại diện
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                            PNG, JPG tối đa 10MB
                        </p>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={handleAvatarUpload}>
                                Tải lên
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-gray-900 dark:text-white"
                                onClick={handleRemoveAvatar}
                                disabled={!user?.avatarUrl && !avatarPreview}
                            >
                                Xóa
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Hidden file input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                />

                {/* Personal Info */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="firstName">Tên *</Label>
                        <Input
                            id="firstName"
                            value={profileData.firstName}
                            onChange={(e) => handleFieldChange('firstName', e.target.value)}
                            onBlur={(e) => handleFieldBlur('firstName', e.target.value)}
                            className={errors.firstName ? "border-red-500 focus:border-red-500" : ""}
                        />
                        {errors.firstName && (
                            <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                                ⚠️ {errors.firstName}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="lastName">Họ *</Label>
                        <Input
                            id="lastName"
                            value={profileData.lastName}
                            onChange={(e) => handleFieldChange('lastName', e.target.value)}
                            onBlur={(e) => handleFieldBlur('lastName', e.target.value)}
                            className={errors.lastName ? "border-red-500 focus:border-red-500" : ""}
                        />
                        {errors.lastName && (
                            <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                                ⚠️ {errors.lastName}
                            </p>
                        )}
                    </div>





                    <div className="space-y-2">
                        <Label>Ngày sinh</Label>
                        <BirthDatePicker
                            value={profileData.dateOfBirth}
                            onChange={(date) => handleFieldChange('dateOfBirth', date)}
                        />
                    </div>


                </div>

                <div className="space-y-2">
                    <Label htmlFor="bio">Giới thiệu bản thân</Label>
                    <textarea
                        id="bio"
                        value={profileData.bio}
                        onChange={(e) => handleFieldChange('bio', e.target.value)}
                        placeholder="Viết vài dòng về bản thân..."
                        className="w-full min-h-[100px] px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                    />
                </div>



                <Button
                    onClick={handleSaveProfile}
                    disabled={updateProfileMutation.isPending}
                    className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 disabled:opacity-50"
                >
                    <Save className="h-4 w-4 mr-2" />
                    {updateProfileMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
                </Button>
            </div>
        </div>
    );
}