import { create } from 'zustand';

const useMealStore = create((set) => ({
  meals: [],
  shoppingList: [],

  setMeals: (meals) => set({ meals }),
  addMeal: (meal) => set((state) => ({
    meals: [...state.meals, meal],
  })),
  setShoppingList: (list) => set({ shoppingList: list }),
  toggleShoppingItem: (itemId) => set((state) => ({
    shoppingList: state.shoppingList.map(item =>
      item.id === itemId ? { ...item, purchased: !item.purchased } : item
    ),
  })),
}));

export default useMealStore;
