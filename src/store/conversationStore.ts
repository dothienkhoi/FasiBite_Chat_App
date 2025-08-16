// store/conversationStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ConversationState {
    groupConversationMap: { [groupId: string]: number };
    setGroupConversation: (groupId: string, conversationId: number) => void;
    getGroupConversation: (groupId: string) => number | undefined;
    resetMapping: () => void;
    getAllMappings: () => { [groupId: string]: number };
}

export const useConversationStore = create<ConversationState>()(
    persist(
        (set, get) => ({
            groupConversationMap: {},

            setGroupConversation: (groupId: string, conversationId: number) => {
                set((state) => ({
                    groupConversationMap: {
                        ...state.groupConversationMap,
                        [groupId]: conversationId,
                    },
                }));
            },

            getGroupConversation: (groupId: string) => {
                return get().groupConversationMap[groupId];
            },

            resetMapping: () => {
                set({ groupConversationMap: {} });
            },

            getAllMappings: () => {
                return get().groupConversationMap;
            },
        }),
        {
            name: "conversation-storage",
        }
    )
);

