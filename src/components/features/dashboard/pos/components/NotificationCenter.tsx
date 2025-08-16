"use client";

import { toast } from "sonner";
import { useNotificationStore } from "@/store/notificationStore";
import { useAuthStore } from "@/store/authStore";

// Hook để sử dụng notifications trong post context
export const usePostNotifications = () => {
    const { addNotification } = useNotificationStore();
    const { user } = useAuthStore();

    return { addNotification, user };
};

export const PostNotifications = {
    postCreated: (hasMedia: boolean, groupName?: string) => {
        const baseMessage = "✅ Đã đăng bài viết thành công!";
        const mediaText = hasMedia ? "với ảnh/video" : "";
        const groupText = groupName ? ` đến nhóm "${groupName}"` : "";

        // Primary success toast
        toast.success(baseMessage, {
            duration: 4000,
            description: `📢 Bài viết của bạn đã được thông báo${groupText} ${mediaText}`.trim()
        });

        // Add detailed notification with author rights info
        const { addNotification } = useNotificationStore.getState();
        addNotification({
            title: "🎉 Bài viết đã được tạo thành công!",
            message: `Bài viết của bạn${groupText} đã được đăng${mediaText ? ` ${mediaText}` : ''}. Bạn có quyền chỉnh sửa và xóa bài viết này bất cứ lúc nào.`,
            type: "success",
            icon: "📝",
        });

        // Author rights notification
        setTimeout(() => {
            addNotification({
                title: "👤 Quyền tác giả của bạn",
                message: "Với tư cách là tác giả, bạn có thể: ✏️ Chỉnh sửa nội dung, 🗑️ Xóa bài viết, 📊 Xem thống kê tương tác",
                type: "info",
                icon: "🔑",
            });
        }, 2000);

        // Community interaction tip
        setTimeout(() => {
            addNotification({
                title: "💡 Gợi ý tương tác",
                message: "Mọi người có thể thích (❤️) và bình luận (💬) bài viết của bạn. Hãy tích cực phản hồi để tăng sự tương tác!",
                type: "info",
                icon: "🌟",
            });
        }, 5000);
    },
    postCreateError: () => {
        toast.error("Không thể đăng bài viết", {
            duration: 4000,
            description: "Đã có lỗi xảy ra. Vui lòng thử lại sau"
        });
    },
    postUpdated: (groupName?: string) => {
        const groupText = groupName ? ` trong nhóm "${groupName}"` : "";

        // Primary success toast
        toast.success("✅ Đã cập nhật bài viết thành công!", {
            duration: 3000,
            description: `📢 Những thay đổi của bạn đã được lưu${groupText}`
        });

        // Detailed notification
        const { addNotification } = useNotificationStore.getState();
        addNotification({
            title: "✏️ Bài viết đã được cập nhật",
            message: `Bạn đã cập nhật thành công bài viết${groupText}. Những thay đổi hiện đã hiển thị với mọi người.`,
            type: "success",
            icon: "📝",
        });

        // Author control reminder
        setTimeout(() => {
            addNotification({
                title: "👤 Quyền kiểm soát",
                message: "Với tư cách là tác giả, bạn có thể tiếp tục chỉnh sửa hoặc xóa bài viết này bất cứ lúc nào.",
                type: "info",
                icon: "🔧",
            });
        }, 2000);
    },
    postUpdateError: () => {
        toast.error("Không thể cập nhật bài viết", {
            duration: 4000,
            description: "Đã có lỗi xảy ra. Vui lòng thử lại sau"
        });
    },
    postDeleted: () => {
        // Primary success toast
        toast.success("🗑️ Đã xóa bài viết thành công", {
            duration: 3000,
            description: "Bài viết đã được xóa khỏi bảng tin"
        });

        // Detailed notification
        const { addNotification } = useNotificationStore.getState();
        addNotification({
            title: "🗑️ Bài viết đã được xóa",
            message: "Bài viết của bạn đã được xóa hoàn toàn khỏi hệ thống. Hành động này không thể hoàn tác.",
            type: "success",
            icon: "✅",
        });

        // Encouraging message
        setTimeout(() => {
            addNotification({
                title: "💡 Tạo nội dung mới",
                message: "Hãy tiếp tục chia sẻ những câu chuyện thú vị và kết nối với cộng đồng!",
                type: "info",
                icon: "✨",
            });
        }, 2000);
    },
    postLiked: () => {
        toast.success("Đã thích bài viết", {
            duration: 2000,
        });
    },
    postUnliked: () => {
        toast.success("Đã bỏ thích bài viết", {
            duration: 2000,
        });
    },
    commentAdded: () => {
        toast.success("Đã thêm bình luận thành công", {
            duration: 2000,
        });
    },
    commentAddError: () => {
        toast.error("Không thể thêm bình luận. Vui lòng thử lại.", {
            duration: 3000,
        });
    },
    commentLiked: () => {
        toast.success("Đã thích bình luận", {
            duration: 1500,
        });
    },
    commentUnliked: () => {
        toast.success("Đã bỏ thích bình luận", {
            duration: 1500,
        });
    },
    commentDeleted: () => {
        toast.success("Đã xóa bình luận thành công", {
            duration: 2000,
        });
    },
    mediaDownloaded: (type: 'image' | 'video', title?: string) => {
        toast.success(`Đang tải xuống ${type === 'image' ? 'ảnh' : 'video'}`, {
            duration: 3000,
            description: `${title || (type === 'image' ? 'Ảnh' : 'Video')} sẽ được lưu vào máy của bạn`
        });
    },
    mediaDownloadError: () => {
        toast.error("Không thể tải xuống", {
            duration: 4000,
            description: "Đã có lỗi xảy ra. Vui lòng thử lại sau"
        });
    },
    fileUploadSuccess: (fileName: string) => {
        toast.success(`Đã tải lên ${fileName} thành công!`, {
            duration: 2000,
        });
    },
    fileUploadLimitExceeded: (type: 'image' | 'video' | 'file', max: number) => {
        toast.error(`Vượt quá giới hạn ${type === 'image' ? 'ảnh' : type === 'video' ? 'video' : 'file'}`, {
            description: `Bạn chỉ có thể tải lên tối đa ${max} ${type === 'image' ? 'ảnh' : type === 'video' ? 'video' : 'file'}.`,
            duration: 3000,
        });
    },
    fileTooLarge: (fileName: string) => {
        toast.error(`File ${fileName} quá lớn`, {
            description: "Kích thước file tối đa là 50MB.",
            duration: 3000,
        });
    },
    fileUploadError: (fileName: string) => {
        toast.error(`Không thể tải lên file ${fileName}`, {
            description: "Đã có lỗi xảy ra trong quá trình tải lên.",
            duration: 3000,
        });
    },
    fileUploaded: (fileName: string, fileType: 'image' | 'video' | 'file') => {
        const typeText = fileType === 'image' ? 'ảnh' : fileType === 'video' ? 'video' : 'file';
        const emoji = fileType === 'image' ? '🖼️' : fileType === 'video' ? '📹' : '📄';
        toast.success(`${emoji} Đã tải lên ${typeText} thành công`, {
            duration: 2000,
            description: fileName,
        });
    },
    fileUploadErrorGeneral: (reason?: string) => {
        toast.error("❌ Không thể tải lên file", {
            duration: 5000,
            description: reason || "Đã có lỗi xảy ra. Vui lòng thử lại",
            style: {
                maxWidth: '500px',
            },
        });
    },
    fileLimitExceeded: (fileType: string, limit: number, currentCount: number = 0) => {
        const limitText = fileType === 'ảnh' ?
            `chỉ được dưới ${limit + 1} ảnh (tối đa ${limit} ảnh)` :
            fileType === 'video' ?
                `chỉ được dưới ${limit + 1} video (tối đa ${limit} video)` :
                `chỉ được dưới ${limit + 1} file (tối đa ${limit} file)`;

        toast.error(`🚫 Vượt quá giới hạn ${fileType}`, {
            duration: 5000,
            description: `Bạn ${limitText}. Hiện tại đã có ${currentCount}/${limit}. Vui lòng xóa bớt ${fileType} hiện tại hoặc chọn ít ${fileType} hơn.`,
        });
    },
    fileLimitWarning: (fileType: string, limit: number, currentCount: number) => {
        toast.warning(`⚠️ Sắp đạt giới hạn ${fileType}`, {
            duration: 3000,
            description: `Bạn đã tải lên ${currentCount}/${limit} ${fileType}. Chỉ còn ${limit - currentCount} ${fileType} nữa.`,
        });
    },
    tooManyFilesAtOnce: (fileType: string, attemptedCount: number, maxAllowed: number) => {
        toast.error(`🚫 Quá nhiều ${fileType} một lúc`, {
            duration: 4000,
            description: `Bạn đang cố tải lên ${attemptedCount} ${fileType} cùng lúc, nhưng chỉ được phép tối đa ${maxAllowed} ${fileType}. Vui lòng chọn ít ${fileType} hơn.`,
        });
    },
    fileSizeExceeded: (maxSize: string) => {
        toast.error("📁 File quá lớn", {
            duration: 4000,
            description: `Kích thước file không được vượt quá ${maxSize}. Vui lòng chọn file nhỏ hơn hoặc nén file trước khi tải lên.`,
        });
    },
};








