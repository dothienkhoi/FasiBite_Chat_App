"use client";

import { useState, useEffect, useCallback } from "react";
import { Group, GroupState, GroupFilters, CreateGroupData } from "@/types/group";

export function useGroup() {
    const [state, setState] = useState<GroupState>({
        groups: [],
        filteredGroups: [],
        isLoading: true,
        error: null,
        filters: {
            searchQuery: "",
            category: "",
            privacy: "all",
            showJoinedOnly: false
        }
    });

    // Fetch groups
    const fetchGroups = useCallback(async () => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            // TODO: Replace with actual API call
            // const response = await groupService.getGroups();
            // setState(prev => ({ ...prev, groups: response.data, isLoading: false }));

            // Temporary empty state
            setState(prev => ({ ...prev, groups: [], isLoading: false }));
        } catch (error) {
            setState(prev => ({
                ...prev,
                error: error instanceof Error ? error.message : 'Failed to fetch groups',
                isLoading: false
            }));
        }
    }, []);

    // Create group
    const createGroup = useCallback(async (groupData: CreateGroupData) => {
        try {
            // TODO: Replace with actual API call
            // const response = await groupService.createGroup(groupData);
            // const newGroup = response.data;

            // Temporary local group
            const newGroup: Group = {
                id: Date.now().toString(),
                name: groupData.name,
                description: groupData.description,
                avatar: groupData.avatar ? URL.createObjectURL(groupData.avatar) : "/groups/default.jpg",
                coverImage: groupData.coverImage ? URL.createObjectURL(groupData.coverImage) : undefined,
                memberCount: 1,
                isJoined: true,
                category: groupData.category,
                lastActivity: "Vừa xong",
                tags: groupData.tags,
                privacy: groupData.privacy,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            setState(prev => ({
                ...prev,
                groups: [newGroup, ...prev.groups]
            }));

            return newGroup;
        } catch (error) {
            setState(prev => ({
                ...prev,
                error: error instanceof Error ? error.message : 'Failed to create group'
            }));
            throw error;
        }
    }, []);

    // Join/Leave group
    const toggleGroupMembership = useCallback(async (groupId: string) => {
        try {
            // TODO: Replace with actual API call
            // await groupService.toggleMembership(groupId);

            setState(prev => ({
                ...prev,
                groups: prev.groups.map(group =>
                    group.id === groupId ? { ...group, isJoined: !group.isJoined } : group
                )
            }));
        } catch (error) {
            setState(prev => ({
                ...prev,
                error: error instanceof Error ? error.message : 'Failed to toggle group membership'
            }));
        }
    }, []);

    // Update filters
    const updateFilters = useCallback((newFilters: Partial<GroupFilters>) => {
        setState(prev => ({
            ...prev,
            filters: { ...prev.filters, ...newFilters }
        }));
    }, []);

    // Filter groups based on current filters
    useEffect(() => {
        const { searchQuery, category, privacy, showJoinedOnly } = state.filters;

        let filtered = state.groups;

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(group =>
                group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                group.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                group.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
            );
        }

        // Category filter
        if (category) {
            filtered = filtered.filter(group => group.category === category);
        }

        // Privacy filter
        if (privacy !== "all") {
            filtered = filtered.filter(group => group.privacy === privacy);
        }

        // Joined only filter
        if (showJoinedOnly) {
            filtered = filtered.filter(group => group.isJoined);
        }

        setState(prev => ({ ...prev, filteredGroups: filtered }));
    }, [state.groups, state.filters]);

    // Initialize
    useEffect(() => {
        fetchGroups();
    }, [fetchGroups]);

    return {
        ...state,
        fetchGroups,
        createGroup,
        toggleGroupMembership,
        updateFilters
    };
}
