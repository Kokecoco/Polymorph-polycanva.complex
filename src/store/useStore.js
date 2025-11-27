import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

const createDefaultSlide = () => ({
  id: uuidv4(),
  elements: [],
  backgroundColor: '#ffffff',
});

const createDefaultElement = (type = 'rectangle') => ({
  id: uuidv4(),
  type,
  x: 100,
  y: 100,
  width: 200,
  height: 150,
  rotation: 0,
  borderRadius: 0,
  borderWidth: 1,
  borderColor: '#000000',
  backgroundColor: '#3b82f6',
  opacity: 1,
  shadowOffsetX: 0,
  shadowOffsetY: 4,
  shadowBlur: 8,
  shadowColor: 'rgba(0,0,0,0.2)',
  content: type === 'text' ? 'テキストを入力' : '',
  fontSize: 16,
  fontFamily: 'sans-serif',
  fontWeight: 'normal',
  textAlign: 'left',
  color: '#000000',
  customCss: '',
  customHtml: '',
  // Animation properties
  animation: {
    enabled: false,
    duration: 1,
    delay: 0,
    easing: 'easeInOut',
    type: 'none', // 'none', 'fadeIn', 'slideIn', 'function'
    functionX: '', // e.g., 'sin(t) * 100'
    functionY: '', // e.g., 'cos(t) * 100'
  },
  // Image properties
  imageSrc: '', // Base64 encoded image
});

export const useStore = create(
  persist(
    (set, get) => ({
      // Slides
      slides: [createDefaultSlide()],
      currentSlideIndex: 0,
      selectedElementId: null,
      isCodeMode: false,
      isPresentationMode: false,

      // Slide actions
      addSlide: () => {
        const newSlide = createDefaultSlide();
        set((state) => ({
          slides: [...state.slides, newSlide],
          currentSlideIndex: state.slides.length,
        }));
      },

      deleteSlide: (index) => {
        set((state) => {
          if (state.slides.length <= 1) return state;
          const newSlides = state.slides.filter((_, i) => i !== index);
          return {
            slides: newSlides,
            currentSlideIndex: Math.min(state.currentSlideIndex, newSlides.length - 1),
          };
        });
      },

      setCurrentSlideIndex: (index) => {
        set({ currentSlideIndex: index, selectedElementId: null });
      },

      updateSlide: (index, updates) => {
        set((state) => ({
          slides: state.slides.map((slide, i) =>
            i === index ? { ...slide, ...updates } : slide
          ),
        }));
      },

      // Element actions
      addElement: (type = 'rectangle') => {
        const element = createDefaultElement(type);
        set((state) => ({
          slides: state.slides.map((slide, i) =>
            i === state.currentSlideIndex
              ? { ...slide, elements: [...slide.elements, element] }
              : slide
          ),
          selectedElementId: element.id,
        }));
        return element.id;
      },

      deleteElement: (elementId) => {
        set((state) => ({
          slides: state.slides.map((slide, i) =>
            i === state.currentSlideIndex
              ? { ...slide, elements: slide.elements.filter((el) => el.id !== elementId) }
              : slide
          ),
          selectedElementId: state.selectedElementId === elementId ? null : state.selectedElementId,
        }));
      },

      updateElement: (elementId, updates) => {
        set((state) => ({
          slides: state.slides.map((slide, i) =>
            i === state.currentSlideIndex
              ? {
                  ...slide,
                  elements: slide.elements.map((el) =>
                    el.id === elementId ? { ...el, ...updates } : el
                  ),
                }
              : slide
          ),
        }));
      },

      selectElement: (elementId) => {
        set({ selectedElementId: elementId });
      },

      deselectElement: () => {
        set({ selectedElementId: null });
      },

      getSelectedElement: () => {
        const state = get();
        const currentSlide = state.slides[state.currentSlideIndex];
        if (!currentSlide || !state.selectedElementId) return null;
        return currentSlide.elements.find((el) => el.id === state.selectedElementId);
      },

      getCurrentSlide: () => {
        const state = get();
        return state.slides[state.currentSlideIndex];
      },

      // Mode toggles
      toggleCodeMode: () => {
        set((state) => ({ isCodeMode: !state.isCodeMode }));
      },

      setCodeMode: (value) => {
        set({ isCodeMode: value });
      },

      togglePresentationMode: () => {
        set((state) => ({ isPresentationMode: !state.isPresentationMode }));
      },

      setPresentationMode: (value) => {
        set({ isPresentationMode: value });
      },

      // Import/Export
      exportToJson: () => {
        const state = get();
        return JSON.stringify({
          slides: state.slides,
          currentSlideIndex: state.currentSlideIndex,
        }, null, 2);
      },

      importFromJson: (jsonString) => {
        try {
          const data = JSON.parse(jsonString);
          if (data.slides && Array.isArray(data.slides)) {
            set({
              slides: data.slides,
              currentSlideIndex: data.currentSlideIndex || 0,
              selectedElementId: null,
            });
            return true;
          }
          return false;
        } catch {
          return false;
        }
      },

      // Reset to default
      reset: () => {
        set({
          slides: [createDefaultSlide()],
          currentSlideIndex: 0,
          selectedElementId: null,
          isCodeMode: false,
          isPresentationMode: false,
        });
      },
    }),
    {
      name: 'polymorph-storage',
      partialize: (state) => ({
        slides: state.slides,
        currentSlideIndex: state.currentSlideIndex,
      }),
    }
  )
);

export { createDefaultElement, createDefaultSlide };
