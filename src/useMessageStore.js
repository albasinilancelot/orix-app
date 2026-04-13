import { create } from 'zustand';

const useMessageStore = create((set) => ({
  messages: [],
  taskComments: {},

  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message],
  })),
  addTaskComment: (taskId, comment) => set((state) => ({
    taskComments: {
      ...state.taskComments,
      [taskId]: [...(state.taskComments[taskId] || []), comment],
    },
  })),
}));

export default useMessageStore;
