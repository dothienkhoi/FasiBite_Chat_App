'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, X } from "lucide-react";

interface SearchDialogProps {
    isOpen: boolean;
    onClose: () => void;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    searchResults: Array<{ author: string; content: string; timestamp: string }>;
}

export function SearchDialog({
    isOpen,
    onClose,
    searchQuery,
    onSearchChange,
    searchResults
}: SearchDialogProps) {
    const handleSearch = (value: string) => {
        onSearchChange(value);
        // Mock search functionality
        console.log('Searching for:', value);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Tìm kiếm tin nhắn</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <Input
                            placeholder="Nhập từ khóa tìm kiếm..."
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="pl-10"
                        />
                        {searchQuery && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleSearch("")}
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>

                    {/* Search Results */}
                    <div className="max-h-60 overflow-y-auto">
                        {searchQuery && searchResults.length === 0 ? (
                            <div className="text-center py-4 text-gray-500">
                                Không tìm thấy kết quả nào
                            </div>
                        ) : searchResults.length > 0 ? (
                            <div className="space-y-2">
                                {searchResults.map((result, index) => (
                                    <div
                                        key={index}
                                        className="p-2 rounded border hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                                    >
                                        <div className="text-sm font-medium">{result.author}</div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">{result.content}</div>
                                        <div className="text-xs text-gray-400">{result.timestamp}</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            searchQuery && (
                                <div className="text-center py-4 text-gray-500">
                                    Đang tìm kiếm...
                                </div>
                            )
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}


