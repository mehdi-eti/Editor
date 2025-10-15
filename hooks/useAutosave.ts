
import { useEffect, useState } from 'react';
import useEditorStore from '../store/editorStore';
import { savePage } from '../services/api';

// Debounce hook
function useDebounce<T,>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}


const useAutosave = (delay = 2000) => {
  const blocks = useEditorStore(state => state.present.blocks);
  const debouncedBlocks = useDebounce(blocks, delay);

  useEffect(() => {
    // Save to localStorage on every debounced change
    localStorage.setItem('editor-content', JSON.stringify(debouncedBlocks));
    
    // Also save to mock API
    savePage(debouncedBlocks).then(() => {
        // console.log('Autosaved to API');
    }).catch(err => {
        console.error('Autosave to API failed:', err);
    });

  }, [debouncedBlocks]);

};

export default useAutosave;
