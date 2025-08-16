"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BirthDatePickerProps {
    value: Date | string;
    onChange: (date: Date) => void;
    disabled?: boolean;
    className?: string;
}

const months = [
    "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4",
    "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8",
    "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
];

const monthsShort = [
    "T1", "T2", "T3", "T4", "T5", "T6",
    "T7", "T8", "T9", "T10", "T11", "T12"
];

export function BirthDatePicker({ value, onChange, disabled, className }: BirthDatePickerProps) {
    const [isOpen, setIsOpen] = useState(false);

    const currentDate = value instanceof Date ? value : new Date(value);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
    const [viewMode, setViewMode] = useState<'days' | 'months' | 'years'>('days');

    // Generate years (from 1930 to current year)
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: currentYear - 1930 + 1 }, (_, i) => currentYear - i);

    const handleDateSelect = (day: number) => {
        const newDate = new Date(selectedYear, selectedMonth, day);
        onChange(newDate);
        setIsOpen(false);
    };

    const handleMonthSelect = (monthIndex: number) => {
        setSelectedMonth(monthIndex);
        setViewMode('days');
    };

    const handleYearSelect = (year: number) => {
        setSelectedYear(year);
        setViewMode('months');
    };

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year: number, month: number) => {
        return new Date(year, month, 1).getDay();
    };

    const renderDaysView = () => {
        const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
        const firstDay = getFirstDayOfMonth(selectedYear, selectedMonth);
        const days = [];

        // Add empty cells for previous month
        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="w-9 h-9"></div>);
        }

        // Add days of current month
        for (let day = 1; day <= daysInMonth; day++) {
            const isSelected = currentDate.getDate() === day &&
                currentDate.getMonth() === selectedMonth &&
                currentDate.getFullYear() === selectedYear;
            const isToday = new Date().getDate() === day &&
                new Date().getMonth() === selectedMonth &&
                new Date().getFullYear() === selectedYear;

            days.push(
                <Button
                    key={day}
                    variant={isSelected ? "default" : "ghost"}
                    size="sm"
                    className={cn(
                        "w-9 h-9 p-0 font-normal",
                        isSelected && "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 shadow-lg",
                        isToday && !isSelected && "bg-gradient-to-r from-blue-100 to-purple-100 text-blue-600 dark:from-blue-900/30 dark:to-purple-900/30 dark:text-blue-400"
                    )}
                    onClick={() => handleDateSelect(day)}
                >
                    {day}
                </Button>
            );
        }

        return (
            <div className="grid grid-cols-7 gap-1">
                {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map(day => (
                    <div key={day} className="w-9 h-9 text-center text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center justify-center">
                        {day}
                    </div>
                ))}
                {days}
            </div>
        );
    };

    const renderMonthsView = () => {
        return (
            <div className="grid grid-cols-3 gap-2">
                {months.map((month, index) => {
                    const isSelected = selectedMonth === index;
                    return (
                        <Button
                            key={index}
                            variant={isSelected ? "default" : "ghost"}
                            size="sm"
                            className={cn(
                                "h-12 text-sm",
                                isSelected && "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 shadow-lg"
                            )}
                            onClick={() => handleMonthSelect(index)}
                        >
                            {monthsShort[index]}
                        </Button>
                    );
                })}
            </div>
        );
    };

    const renderYearsView = () => {
        return (
            <div className="max-h-64 overflow-y-auto">
                <div className="grid grid-cols-4 gap-2 p-2">
                    {years.map((year) => {
                        const isSelected = selectedYear === year;
                        return (
                            <Button
                                key={year}
                                variant={isSelected ? "default" : "ghost"}
                                size="sm"
                                className={cn(
                                    "h-10 text-sm",
                                    isSelected && "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 shadow-lg"
                                )}
                                onClick={() => handleYearSelect(year)}
                            >
                                {year}
                            </Button>
                        );
                    })}
                </div>
            </div>
        );
    };

    const navigateMonth = (direction: 'prev' | 'next') => {
        if (direction === 'prev') {
            if (selectedMonth === 0) {
                setSelectedMonth(11);
                setSelectedYear(selectedYear - 1);
            } else {
                setSelectedMonth(selectedMonth - 1);
            }
        } else {
            if (selectedMonth === 11) {
                setSelectedMonth(0);
                setSelectedYear(selectedYear + 1);
            } else {
                setSelectedMonth(selectedMonth + 1);
            }
        }
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        "w-full justify-start text-left font-normal border-slate-300/50 dark:border-slate-600/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm hover:border-blue-500/50 focus:border-blue-500 focus:ring-blue-500/50 transition-all duration-200",
                        !value && "text-muted-foreground",
                        className
                    )}
                    disabled={disabled}
                >
                    <CalendarIcon className="mr-2 h-4 w-4 text-blue-600 dark:text-blue-400" />
                    {value ? (
                        <span className="text-slate-900 dark:text-slate-100">
                            {new Date(value).toLocaleDateString('vi-VN', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric'
                            })}
                        </span>
                    ) : (
                        <span className="text-slate-500 dark:text-slate-400">Chọn ngày sinh</span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-2xl" align="start">
                <div className="p-3">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3">
                        {viewMode === 'days' && (
                            <>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => navigateMonth('prev')}
                                    className="h-8 w-8 p-0 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                >
                                    <ChevronLeft className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                </Button>

                                <div className="flex gap-2">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setViewMode('months')}
                                        className="text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                    >
                                        {months[selectedMonth]}
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setViewMode('years')}
                                        className="text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                    >
                                        {selectedYear}
                                    </Button>
                                </div>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => navigateMonth('next')}
                                    className="h-8 w-8 p-0 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                >
                                    <ChevronRight className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                </Button>
                            </>
                        )}

                        {viewMode === 'months' && (
                            <div className="flex items-center justify-between w-full">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setViewMode('days')}
                                    className="text-sm text-slate-900 dark:text-slate-100 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                >
                                    ← Quay lại
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setViewMode('years')}
                                    className="text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                >
                                    {selectedYear}
                                </Button>
                            </div>
                        )}

                        {viewMode === 'years' && (
                            <div className="flex items-center justify-between w-full">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setViewMode('months')}
                                    className="text-sm text-slate-900 dark:text-slate-100 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                >
                                    ← Quay lại
                                </Button>
                                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">Chọn năm</span>
                            </div>
                        )}
                    </div>

                    {/* Content */}
                    {viewMode === 'days' && renderDaysView()}
                    {viewMode === 'months' && renderMonthsView()}
                    {viewMode === 'years' && renderYearsView()}

                    {/* Quick Actions */}
                    <div className="mt-3 pt-3 border-t border-slate-200/50 dark:border-slate-700/50">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                const today = new Date();
                                setSelectedYear(today.getFullYear());
                                setSelectedMonth(today.getMonth());
                                onChange(today);
                                setIsOpen(false);
                            }}
                            className="w-full text-xs bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 hover:from-blue-100 hover:to-purple-100 dark:hover:from-blue-900/30 dark:hover:to-purple-900/30 text-blue-600 dark:text-blue-400 transition-all duration-200"
                        >
                            Hôm nay
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
