import * as React from "react"
import { cn } from "@/lib/utils"
import { Bell, X, Check, AlertTriangle, Info } from "lucide-react"

export interface NotificationProps extends React.HTMLAttributes<HTMLDivElement> {
    type?: "success" | "error" | "warning" | "info"
    title?: string
    description?: string
    icon?: React.ReactNode
    onClose?: () => void
    autoClose?: boolean
    duration?: number
}

const Notification = React.forwardRef<HTMLDivElement, NotificationProps>(
    ({
        className,
        type = "info",
        title,
        description,
        icon,
        onClose,
        autoClose = false,
        duration = 5000,
        ...props
    }, ref) => {
        React.useEffect(() => {
            if (autoClose && onClose) {
                const timer = setTimeout(onClose, duration)
                return () => clearTimeout(timer)
            }
        }, [autoClose, onClose, duration])

        const getTypeStyles = () => {
            switch (type) {
                case "success":
                    return "border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400"
                case "error":
                    return "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400"
                case "warning":
                    return "border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
                default:
                    return "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
            }
        }

        const getDefaultIcon = () => {
            switch (type) {
                case "success":
                    return <Check className="h-5 w-5" />
                case "error":
                    return <X className="h-5 w-5" />
                case "warning":
                    return <AlertTriangle className="h-5 w-5" />
                default:
                    return <Info className="h-5 w-5" />
            }
        }

        return (
            <div
                ref={ref}
                className={cn(
                    "relative rounded-lg border p-4",
                    getTypeStyles(),
                    className
                )}
                {...props}
            >
                <div className="flex">
                    <div className="flex-shrink-0">
                        {icon || getDefaultIcon()}
                    </div>
                    <div className="ml-3 flex-1">
                        {title && (
                            <h3 className="text-sm font-medium">
                                {title}
                            </h3>
                        )}
                        {description && (
                            <div className="mt-1 text-sm opacity-80">
                                {description}
                            </div>
                        )}
                    </div>
                    {onClose && (
                        <div className="ml-auto flex-shrink-0">
                            <button
                                type="button"
                                className="inline-flex rounded-md p-1.5 hover:bg-black/5 dark:hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-offset-2"
                                onClick={onClose}
                            >
                                <span className="sr-only">Dismiss</span>
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )
    }
)
Notification.displayName = "Notification"

export { Notification }






