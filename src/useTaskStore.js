import { create } from 'zustand';

const useTaskStore = create((set) => ({
  tasks: [],
  selectedTask: null,

  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({
    tasks: [...state.tasks, task],
  })),
  deleteTask: (taskId) => set((state) => ({
    tasks: state.tasks.filter(t => t.id !== taskId),
  })),
  updateTask: (taskId, updates) => set((state) => ({
    tasks: state.tasks.map(t => 
      t.id === taskId ? { ...t, ...updates } : t
    ),
  })),
  setSelectedTask: (task) => set({ selectedTask: task }),
}));

export default useTaskStore;
