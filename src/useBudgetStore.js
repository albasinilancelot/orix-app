import { create } from 'zustand';

const useBudgetStore = create((set) => ({
  expenses: [],
  budgets: [],
  monthlyAnalysis: null,

  setExpenses: (expenses) => set({ expenses }),
  addExpense: (expense) => set((state) => ({
    expenses: [...state.expenses, expense],
  })),
  setBudgets: (budgets) => set({ budgets }),
  setMonthlyAnalysis: (analysis) => set({ monthlyAnalysis: analysis }),
}));

export default useBudgetStore;
