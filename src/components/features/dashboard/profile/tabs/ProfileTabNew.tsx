"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BirthDatePicker } from "../components/BirthDatePicker";
import { Progress } from "@/components/ui/progress";
import {
    User,
    Save,
    Camera,
    Calendar as CalendarIcon,
    Mail,
    CheckCircle2,
    AlertCircle,
    Edit3,
    FileText
} from "lucide-react";

import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";
import { updateUserProfile, uploadUserAvatar } from "@/lib/api-client";
import axios from "axios";
import { useMutation } from "@tanstack/react-query";


interface ProfileData {
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth: Date | string;
    bio: string;
    avatarUrl: string;
    twoFactorEnabled: boolean;
}

export function ProfileTabNew() {
    const { user, updateUser } = useAuthStore();
    const { addNotification } = useNotificationStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [profileData, setProfileData] = useState<ProfileData>({
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        email: user?.email || "",
        dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth) : new Date(),
        bio: user?.bio || "",
        avatarUrl: user?.avatarUrl || "",
        twoFactorEnabled: user?.twoFactorEnabled || false
    });

    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    // Function to fetch latest user data
    const fetchUserData = async () => {
        try {
            const response = await axios.get("https://localhost:7007/api/User/me", {
                headers: {
                    "Authorization": `Bearer ${useAuthStore.getState().accessToken}`,
                    "Content-Type": "application/json"
                }
            });

            if ((response.data as any)?.success && (response.data as any)?.data) {
                const userData = (response.data as any).data;
                console.log('Fetched latest user data:', userData);

                // Update auth store
                updateUser(userData);

                // Update local profile data
                setProfileData(prev => ({
                    ...prev,
                    firstName: userData.firstName || "",
                    lastName: userData.lastName || "",
                    email: userData.email || "",
                    dateOfBirth: userData.dateOfBirth ? new Date(userData.dateOfBirth) : new Date(),
                    bio: userData.bio || "",
                    avatarUrl: userData.avatarUrl || "",
                    twoFactorEnabled: userData.twoFactorEnabled || false
                }));

                return userData;
            }
        } catch (error) {
            console.error('Failed to fetch user data:', error);
        }
        return null;
    };

    // Sync with user changes
    useEffect(() => {
        if (user) {
            setProfileData(prev => ({
                ...prev,
                firstName: user.firstName || "",
                lastName: user.lastName || "",
                email: user.email || "",
                dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : new Date(),
                bio: user.bio || "",
                avatarUrl: user.avatarUrl || "",
                twoFactorEnabled: user.twoFactorEnabled || false
            }));
        }
    }, [user]);

    // Avatar upload mutation
    const uploadAvatarMutation = useMutation({
        mutationFn: uploadUserAvatar,
        onMutate: () => {
            toast.info("📸 Đang tải lên ảnh đại diện...", {
                description: "Vui lòng đợi trong giây lát"
            });
        },
        onSuccess: (response: any) => {
            console.log('=== AVATAR UPLOAD SUCCESS IN UI ===');
            console.log('Full response:', response);
            console.log('Response success:', response.success);
            console.log('Response data:', response.data);
            console.log('New avatar URL:', response.data?.avatarUrl);

            if (response.success) {
                // Handle case where API returns user data with new avatar
                if (response.data?.avatarUrl) {
                    const newAvatarUrl = response.data.avatarUrl;
                    console.log('Setting new avatar URL from response:', newAvatarUrl);

                    setProfileData(prev => ({ ...prev, avatarUrl: newAvatarUrl }));
                    setAvatarPreview(null);

                    // Update auth store with delay to prevent race condition
                    setTimeout(() => {
                        console.log('Updating auth store with new avatar URL:', newAvatarUrl);
                        updateUser({ avatarUrl: newAvatarUrl });
                    }, 100);

                    toast.success("✅ Đã cập nhật ảnh đại diện!", {
                        description: "Ảnh mới đã được lưu thành công vào database"
                    });

                    addNotification({
                        title: "📸 Ảnh đại diện mới",
                        message: "Ảnh đại diện của bạn đã được cập nhật và lưu vào database. Mọi người sẽ thấy ảnh mới này!",
                        type: "success",
                        icon: "🎉",
                    });
                }
                // Handle case where API succeeds but returns no avatar URL
                else {
                    console.log('Avatar upload successful but no avatar URL returned');
                    setAvatarPreview(null);

                    toast.success("✅ Đã tải lên ảnh đại diện!", {
                        description: "Ảnh đã được lưu thành công. Làm mới trang để xem thay đổi."
                    });

                    addNotification({
                        title: "📸 Upload thành công",
                        message: "Ảnh đại diện đã được tải lên server. Làm mới trang để xem ảnh mới.",
                        type: "success",
                        icon: "✅",
                    });

                    // Fetch updated user data after upload
                    setTimeout(async () => {
                        const updatedUser = await fetchUserData();
                        if (updatedUser?.avatarUrl) {
                            toast.info("🔄 Đã cập nhật ảnh đại diện!", {
                                description: "Ảnh mới đã được hiển thị"
                            });
                        }
                    }, 1000);
                }
            } else {
                console.error('Avatar upload response invalid:', response);
                toast.error("❌ Phản hồi server không hợp lệ", {
                    description: "Upload thành công nhưng server trả về lỗi"
                });
            }
        },
        onError: (error: any) => {
            console.error('Avatar upload error:', error);
            setAvatarPreview(null);

            toast.error("❌ Không thể tải lên ảnh", {
                description: error.message || "Vui lòng thử lại với ảnh khác"
            });
        }
    });

    // Profile update mutation
    const updateProfileMutation = useMutation({
        mutationFn: updateUserProfile,
        onMutate: () => {
            toast.info("💾 Đang lưu thông tin...", {
                description: "Vui lòng đợi trong giây lát"
            });
        },
        onSuccess: (response) => {
            console.log('=== PROFILE UPDATE SUCCESS IN UI ===');
            console.log('Full response:', response);
            console.log('Response success:', response.success);
            console.log('Response data:', response.data);

            if (response.success && response.data) {
                // Keep current avatar in profileData
                const updatedUser = {
                    ...response.data,
                    avatarUrl: profileData.avatarUrl // Preserve current avatar
                };

                console.log('Updating user in auth store:', updatedUser);
                updateUser(updatedUser);
                setIsEditing(false);
                setErrors({});
                setTouched({});

                toast.success("✅ Đã lưu thông tin vào database!", {
                    description: "Hồ sơ của bạn đã được cập nhật thành công"
                });

                addNotification({
                    title: "📝 Hồ sơ đã cập nhật",
                    message: "Thông tin cá nhân của bạn đã được lưu vào database. Các thay đổi sẽ hiển thị ngay lập tức.",
                    type: "success",
                    icon: "✨",
                });
            } else {
                console.error('Profile update response invalid:', response);
                toast.error("❌ Phản hồi server không hợp lệ", {
                    description: "Cập nhật thành công nhưng không nhận được dữ liệu mới"
                });
            }
        },
        onError: (error: any) => {
            console.error('Profile update error:', error);

            toast.error("❌ Không thể lưu thông tin", {
                description: error.message || "Vui lòng kiểm tra lại và thử lại"
            });
        }
    });

    // Validation
    const validateField = (field: string, value: any): string => {
        switch (field) {
            case 'firstName':
                if (!value?.trim()) return "Vui lòng nhập họ";
                if (value.trim().length < 2) return "Họ phải có ít nhất 2 ký tự";
                return "";

            case 'lastName':
                if (!value?.trim()) return "Vui lòng nhập tên";
                if (value.trim().length < 2) return "Tên phải có ít nhất 2 ký tự";
                return "";

            case 'bio':
                if (value && value.length > 500) return "Giới thiệu không được quá 500 ký tự";
                return "";

            default:
                return "";
        }
    };

    const handleInputChange = (field: string, value: any) => {
        setProfileData(prev => ({ ...prev, [field]: value }));

        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: "" }));
        }
    };

    const handleBlur = (field: string) => {
        setTouched(prev => ({ ...prev, [field]: true }));
        const error = validateField(field, profileData[field as keyof ProfileData]);
        setErrors(prev => ({ ...prev, [field]: error }));
    };

    const handleAvatarSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validate file
        if (!file.type.startsWith('image/')) {
            toast.error("Vui lòng chọn file ảnh hợp lệ");
            return;
        }

        if (file.size > 10 * 1024 * 1024) { // 10MB
            toast.error("Ảnh không được lớn hơn 10MB");
            return;
        }

        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setAvatarPreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);

        // Upload immediately
        uploadAvatarMutation.mutate(file);
    };

    const handleSave = () => {
        // Validate all fields
        const newErrors: Record<string, string> = {};
        Object.keys(profileData).forEach(field => {
            if (field !== 'email' && field !== 'avatarUrl' && field !== 'twoFactorEnabled') {
                const error = validateField(field, profileData[field as keyof ProfileData]);
                if (error) newErrors[field] = error;
            }
        });

        setErrors(newErrors);
        setTouched({
            firstName: true,
            lastName: true,
            bio: true
        });

        if (Object.keys(newErrors).length === 0) {
            updateProfileMutation.mutate({
                firstName: profileData.firstName,
                lastName: profileData.lastName,
                dateOfBirth: profileData.dateOfBirth instanceof Date
                    ? profileData.dateOfBirth.toISOString()
                    : profileData.dateOfBirth,
                bio: profileData.bio,
                twoFactorEnabled: profileData.twoFactorEnabled
            });
        } else {
            toast.error("Vui lòng kiểm tra lại thông tin", {
                description: "Có lỗi trong form, vui lòng sửa và thử lại"
            });
        }
    };

    const currentAvatar = avatarPreview || profileData.avatarUrl || user?.avatarUrl;
    const fullName = `${profileData.firstName} ${profileData.lastName}`.trim() || "Chưa có tên";

    return (
        <div className="space-y-8 transform-gpu">
            {/* Enhanced Profile Header */}
            <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-3xl blur-lg opacity-50" />
                <Card className="relative overflow-hidden transform-gpu border-slate-200/50 dark:border-slate-700/50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl shadow-2xl rounded-2xl">
                    <div className="h-40 md:h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 relative">
                        <div className="absolute inset-0 bg-black/20"></div>
                        <div className="absolute bottom-4 left-4 right-4 md:left-6 md:right-6">
                            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
                                {/* Avatar */}
                                <div className="relative flex-shrink-0">
                                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-full border-4 border-white shadow-2xl overflow-hidden bg-gray-100">
                                        {currentAvatar ? (
                                            <img
                                                src={currentAvatar}
                                                alt="Avatar"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                <User className="h-8 w-8 md:h-10 md:w-10" />
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={uploadAvatarMutation.isPending}
                                        className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-lg transition-colors disabled:opacity-50"
                                        title="Thay đổi ảnh đại diện"
                                    >
                                        {uploadAvatarMutation.isPending ? (
                                            <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin"></div>
                                        ) : (
                                            <Camera className="h-3 w-3" />
                                        )}
                                    </button>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleAvatarSelect}
                                        className="hidden"
                                    />
                                </div>

                                {/* Name & Info */}
                                <div className="flex-1 text-white">
                                    <h2 className="text-2xl font-bold mb-1">{fullName}</h2>
                                    <div className="flex items-center gap-4 text-sm text-white/80">
                                        <div className="flex items-center gap-1">
                                            <Mail className="h-3 w-3" />
                                            <span>{profileData.email}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Edit Button - Fixed Width */}
                                <Button
                                    variant={isEditing ? "secondary" : "default"}
                                    onClick={() => setIsEditing(!isEditing)}
                                    className="mb-2 w-32 h-10"
                                >
                                    <Edit3 className="h-4 w-4 mr-2" />
                                    {isEditing ? "Hủy" : "Chỉnh sửa"}
                                </Button>
                            </div>
                        </div>
                    </div>


                </Card>
            </div>

            {/* Enhanced Profile Form */}
            <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-3xl blur-lg opacity-50" />
                <Card className="relative transform-gpu border-slate-200/50 dark:border-slate-700/50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl shadow-2xl rounded-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-green-50/40 dark:from-slate-800/40 dark:to-green-950/40" />
                    <CardHeader className="relative space-y-4 pb-8 border-b border-slate-200/50 dark:border-slate-700/50">
                        <CardTitle className="flex items-center gap-4 text-2xl font-bold">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl blur-md opacity-30" />
                                <div className="relative p-3 rounded-2xl bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg">
                                    <FileText className="h-6 w-6" />
                                </div>
                            </div>
                            <span className="bg-gradient-to-r from-green-600 to-blue-600 dark:from-green-400 dark:to-blue-400 bg-clip-text text-transparent">
                                Thông tin cá nhân
                            </span>
                        </CardTitle>
                        <CardDescription className="text-lg text-muted-foreground ml-16">
                            Cập nhật thông tin để mọi người hiểu rõ hơn về bạn và tạo profile hoàn thiện
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="relative p-6 md:p-8 space-y-8">
                        {/* Name Fields */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                            <div className="space-y-2">
                                <Label htmlFor="firstName" className="flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Họ *
                                </Label>
                                <Input
                                    id="firstName"
                                    value={profileData.firstName}
                                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                                    onBlur={() => handleBlur('firstName')}
                                    disabled={!isEditing}
                                    className={cn(
                                        errors.firstName && touched.firstName && "border-red-500 focus:border-red-500"
                                    )}
                                    placeholder="Nhập họ của bạn"
                                />
                                {errors.firstName && touched.firstName && (
                                    <p className="text-sm text-red-600 flex items-center gap-1">
                                        <AlertCircle className="h-3 w-3" />
                                        {errors.firstName}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="lastName" className="flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Tên *
                                </Label>
                                <Input
                                    id="lastName"
                                    value={profileData.lastName}
                                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                                    onBlur={() => handleBlur('lastName')}
                                    disabled={!isEditing}
                                    className={cn(
                                        errors.lastName && touched.lastName && "border-red-500 focus:border-red-500"
                                    )}
                                    placeholder="Nhập tên của bạn"
                                />
                                {errors.lastName && touched.lastName && (
                                    <p className="text-sm text-red-600 flex items-center gap-1">
                                        <AlertCircle className="h-3 w-3" />
                                        {errors.lastName}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Email (Read-only) */}
                        <div className="space-y-2">
                            <Label htmlFor="email" className="flex items-center gap-2">
                                <Mail className="h-4 w-4" />
                                Email
                            </Label>
                            <div className="relative">
                                <Input
                                    id="email"
                                    value={profileData.email}
                                    disabled
                                    className="bg-gray-50 dark:bg-gray-800 pr-20"
                                />
                                <Badge variant="secondary" className="absolute right-2 top-1/2 -translate-y-1/2 text-xs">
                                    Không thể thay đổi
                                </Badge>
                            </div>
                            <p className="text-xs text-gray-500">
                                Email là duy nhất và không thể thay đổi sau khi tạo tài khoản
                            </p>
                        </div>

                        {/* Birth Date */}
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <CalendarIcon className="h-4 w-4" />
                                Ngày sinh
                            </Label>
                            <BirthDatePicker
                                value={profileData.dateOfBirth}
                                onChange={(date) => handleInputChange('dateOfBirth', date)}
                                disabled={!isEditing}
                            />
                            {errors.dateOfBirth && touched.dateOfBirth && (
                                <p className="text-sm text-red-600 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {errors.dateOfBirth}
                                </p>
                            )}
                        </div>

                        {/* Bio */}
                        <div className="space-y-2">
                            <Label htmlFor="bio" className="flex items-center gap-2">
                                <FileText className="h-4 w-4" />
                                Giới thiệu bản thân
                            </Label>
                            <Textarea
                                id="bio"
                                value={profileData.bio}
                                onChange={(e) => handleInputChange('bio', e.target.value)}
                                onBlur={() => handleBlur('bio')}
                                disabled={!isEditing}
                                className={cn(
                                    "min-h-[100px] resize-none",
                                    errors.bio && touched.bio && "border-red-500 focus:border-red-500"
                                )}
                                placeholder="Viết vài dòng về bản thân bạn..."
                                maxLength={500}
                            />
                            <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>
                                    {errors.bio && touched.bio && (
                                        <span className="text-red-600 flex items-center gap-1">
                                            <AlertCircle className="h-3 w-3" />
                                            {errors.bio}
                                        </span>
                                    )}
                                </span>
                                <span>{profileData.bio.length}/500</span>
                            </div>
                        </div>

                        {/* Enhanced Save Button */}
                        <div className="pt-8 border-t border-slate-200/50 dark:border-slate-700/50">
                            {isEditing ? (
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <div className="relative flex-1">
                                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl blur-lg opacity-0 hover:opacity-100 transition-opacity duration-300" />
                                        <Button
                                            onClick={handleSave}
                                            disabled={updateProfileMutation.isPending}
                                            className="relative w-full h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-xl hover:shadow-2xl transition-all duration-300 rounded-xl font-semibold text-lg transform hover:scale-[1.02]"
                                        >
                                            {updateProfileMutation.isPending ? (
                                                <div className="flex items-center gap-3">
                                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                    <span>Đang lưu...</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-3">
                                                    <Save className="h-5 w-5" />
                                                    <span>Lưu thay đổi</span>
                                                </div>
                                            )}
                                        </Button>
                                    </div>
                                    <Button
                                        variant="outline"
                                        onClick={() => setIsEditing(false)}
                                        disabled={updateProfileMutation.isPending}
                                        className="h-14 px-8 text-lg font-medium border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl"
                                    >
                                        Hủy
                                    </Button>
                                </div>
                            ) : (
                                <div className="h-14 flex items-center justify-center text-muted-foreground">
                                    <span className="text-sm">Nhấn "Chỉnh sửa" để cập nhật thông tin</span>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
