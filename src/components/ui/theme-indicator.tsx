"use client";

import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";
import { Badge } from "./badge";

export function ThemeIndicator() {
    const { theme } = useTheme();

    const getThemeIcon = () => {
        switch (theme) {
            case "light":
                return <Sun className="h-3 w-3" />;
            case "dark":
                return <Moon className="h-3 w-3" />;
            case "system":
                return <Monitor className="h-3 w-3" />;
            default:
                return <Monitor className="h-3 w-3" />;
        }
    };

    const getThemeLabel = () => {
        switch (theme) {
            case "light":
                return "Sáng";
            case "dark":
                return "Tối";
            case "system":
                return "Hệ thống";
            default:
                return "Hệ thống";
        }
    };

    const getThemeColor = () => {
        switch (theme) {
            case "light":
                return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800/30";
            case "dark":
                return "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-900/20 dark:text-slate-300 dark:border-slate-800/30";
            case "system":
                return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800/30";
            default:
                return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800/30";
        }
    };

    return (
        <Badge
            variant="outline"
            className={`flex items-center gap-1 text-xs font-medium px-2 py-1 ${getThemeColor()}`}
        >
            {getThemeIcon()}
            {getThemeLabel()}
        </Badge>
    );
}
