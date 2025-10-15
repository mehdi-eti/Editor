import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { Block, Template } from '../types';

const TEMPLATES_STORAGE_KEY = 'editor-block-templates';

interface TemplateStore {
  templates: Template[];
  loadTemplates: () => void;
  addTemplate: (name: string, blocks: Block[]) => void;
  removeTemplate: (templateId: string) => void;
  importTemplates: (newTemplates: Template[]) => void;
}

const getTemplatesFromStorage = (): Template[] => {
  try {
    const storedTemplates = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    return storedTemplates ? JSON.parse(storedTemplates) : [];
  } catch (error) {
    console.error("Failed to parse templates from localStorage", error);
    return [];
  }
};

const saveTemplatesToStorage = (templates: Template[]) => {
  try {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
  } catch (error) {
    console.error("Failed to save templates to localStorage", error);
  }
};

const useTemplateStore = create<TemplateStore>((set, get) => ({
  templates: [],
  loadTemplates: () => {
    set({ templates: getTemplatesFromStorage() });
  },
  addTemplate: (name, blocks) => {
    const newTemplate: Template = {
      id: uuidv4(),
      name,
      blocks,
    };
    const updatedTemplates = [...get().templates, newTemplate];
    saveTemplatesToStorage(updatedTemplates);
    set({ templates: updatedTemplates });
  },
  removeTemplate: (templateId) => {
    const updatedTemplates = get().templates.filter(t => t.id !== templateId);
    saveTemplatesToStorage(updatedTemplates);
    set({ templates: updatedTemplates });
  },
  importTemplates: (newTemplates) => {
    // Basic validation
    const validTemplates = newTemplates.filter(t => t.name && Array.isArray(t.blocks));
    const mergedTemplates = [...get().templates];
    
    validTemplates.forEach(vt => {
        // Add new UUID to prevent collisions if importing the same file twice
        mergedTemplates.push({ ...vt, id: uuidv4() });
    });

    saveTemplatesToStorage(mergedTemplates);
    set({ templates: mergedTemplates });
  }
}));

// Initialize templates on load
useTemplateStore.getState().loadTemplates();

export default useTemplateStore;