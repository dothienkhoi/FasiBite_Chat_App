# FasiBite Social - Unified Design System

## 🎨 **Thiết kế thống nhất với shadcn/ui**

Dự án đã được tái cấu trúc hoàn toàn để sử dụng [shadcn/ui](https://ui.shadcn.com/) làm nền tảng thiết kế chính, tạo ra một giao diện người dùng hiện đại, nhất quán và chuyên nghiệp.

## ✨ **Tính năng chính**

### 🏠 **Dashboard**
- **Trang chủ**: Hiển thị tổng quan, thống kê và hoạt động gần đây
- **Bài viết**: Hệ thống đăng bài và tương tác
- **Tin nhắn**: Giao diện chat hiện đại với real-time messaging
- **Nhóm**: Quản lý và tham gia các nhóm cộng đồng
- **Hồ sơ**: Cài đặt tài khoản và bảo mật

### 🎯 **Thiết kế thống nhất**
- **Layout duy nhất**: Sử dụng một layout chung cho tất cả trang
- **Component system**: Dựa trên shadcn/ui với customization
- **Theme variables**: CSS variables cho light/dark mode
- **Responsive design**: Tối ưu cho mọi thiết bị

## 🚀 **Công nghệ sử dụng**

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS với shadcn/ui components
- **State Management**: Zustand
- **Icons**: Lucide React
- **Animations**: CSS transitions và custom keyframes

## 📁 **Cấu trúc dự án**

```
src/
├── app/
│   ├── (customer)/
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx          # Layout thống nhất
│   │   │   └── dashboard/
│   │   │       ├── page.tsx        # Trang chủ
│   │   │       ├── posts/          # Bài viết
│   │   │       ├── chat/           # Tin nhắn
│   │   │       ├── groups/         # Nhóm
│   │   │       └── profile/        # Hồ sơ
│   │   └── (auth)/                 # Đăng nhập/đăng ký (giữ nguyên)
│   └── globals.css                 # CSS variables và utilities
├── components/
│   ├── ui/                         # shadcn/ui components
│   ├── features/                   # Feature-specific components
│   │   └── dashboard/
│   │       ├── chat/               # Chat components
│   │       │   ├── components/     # Chat UI components
│   │       │   └── hooks/          # Chat custom hooks
│   │       ├── group/              # Group components
│   │       │   ├── components/     # Group UI components
│   │       │   └── hooks/          # Group custom hooks
│   │       ├── posts/              # Post components
│   │       └── profile/            # Profile components
│   └── layout/                     # Layout components
│       └── DashboardLayout.tsx     # Main dashboard layout
├── types/                          # TypeScript type definitions
│   ├── chat.ts                     # Chat-related types
│   └── group.ts                    # Group-related types
└── lib/
    └── utils.ts                    # Utility functions
```

## 🎨 **Design System**

### **Color Palette**
- **Primary**: Blue (#3B82F6) - Chủ đạo cho buttons và links
- **Secondary**: Gray (#6B7280) - Hỗ trợ và text phụ
- **Accent**: Purple (#8B5CF6) - Nhấn mạnh và highlights
- **Success**: Green (#10B981) - Thành công và positive actions
- **Warning**: Orange (#F59E0B) - Cảnh báo và attention
- **Error**: Red (#EF4444) - Lỗi và destructive actions

### **Typography**
- **Headings**: Inter font với font-weight 600-700
- **Body**: Inter font với font-weight 400-500
- **Monospace**: JetBrains Mono cho code

### **Spacing & Layout**
- **Container**: max-width 1280px với padding responsive
- **Grid**: 12-column grid system
- **Spacing**: 4px base unit (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96)

### **Components**
- **Cards**: Rounded corners (12px), subtle shadows
- **Buttons**: Multiple variants (default, outline, ghost, destructive)
- **Forms**: Consistent input styling với focus states
- **Navigation**: Sidebar với active states và hover effects

## 🔧 **Cài đặt và chạy**

```bash
# Cài đặt dependencies
npm install

# Chạy development server
npm run dev

# Build production
npm run build
```

## 📱 **Responsive Design**

- **Mobile First**: Thiết kế từ mobile lên desktop
- **Breakpoints**: 
  - `sm`: 640px
  - `md`: 768px
  - `lg`: 1024px
  - `xl`: 1280px
  - `2xl`: 1536px

## 🌙 **Dark Mode & Theme System**

- **3 Theme modes**: Sáng, Tối, và Hệ thống
- **System preference**: Tự động theo cài đặt hệ thống
- **Manual toggle**: Icon toggle trong header và sidebar
- **Theme indicator**: Hiển thị theme hiện tại
- **CSS Variables**: Sử dụng CSS custom properties
- **Smooth transitions**: Animation mượt mà khi chuyển đổi
- **Local storage**: Lưu trữ theme preference
- **Theme demo**: Component để test theme switching

## 🎭 **Animations & Effects**

### **Micro-interactions**
- **Hover effects**: Subtle transforms và shadow changes
- **Focus states**: Clear visual feedback
- **Loading states**: Skeleton screens và spinners
- **Transitions**: 150ms duration với easing functions

### **Performance**
- **GPU acceleration**: Transform3d cho animations
- **Will-change**: Optimize cho scroll và animations
- **Lazy loading**: Components load khi cần thiết

## 🔒 **Bảo mật**

- **Authentication**: JWT-based với secure storage
- **Route protection**: Middleware cho protected routes
- **Input validation**: Client và server-side validation
- **XSS protection**: Sanitize user inputs

## 📊 **Performance**

- **Code splitting**: Dynamic imports cho routes
- **Image optimization**: Next.js Image component
- **Bundle analysis**: Webpack bundle analyzer
- **Lighthouse score**: Tối ưu Core Web Vitals

## 🧪 **Testing**

- **Unit tests**: Jest và React Testing Library
- **Integration tests**: API endpoints testing
- **E2E tests**: Playwright cho user flows
- **Accessibility**: ARIA labels và keyboard navigation

## 🚀 **Deployment**

- **Vercel**: Optimized cho Next.js
- **Environment variables**: Secure configuration
- **CI/CD**: Automated testing và deployment
- **Monitoring**: Performance và error tracking

## 🤝 **Contributing**

1. Fork repository
2. Tạo feature branch
3. Commit changes với conventional commits
4. Push và tạo Pull Request
5. Code review và merge

## 📄 **License**

MIT License - Xem file LICENSE để biết thêm chi tiết.

## 🙏 **Acknowledgments**

- [shadcn/ui](https://ui.shadcn.com/) - Component library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [Next.js](https://nextjs.org/) - React framework
- [Lucide](https://lucide.dev/) - Beautiful icons

---

**FasiBite Social** - Kết nối cộng đồng với thiết kế hiện đại ✨
