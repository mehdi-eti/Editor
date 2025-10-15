
import { Block } from '../types';

// Mock API using localStorage to simulate a backend

// Simulates saving the page content to a server.
export const savePage = (blocks: Block[]): Promise<{ success: boolean }> => {
  return new Promise((resolve) => {
    console.log('API: Saving page content...', blocks);
    setTimeout(() => {
      localStorage.setItem('mock-api-page-content', JSON.stringify(blocks));
      console.log('API: Page content saved.');
      resolve({ success: true });
    }, 500); // Simulate network latency
  });
};

// Simulates loading the page content from a server.
export const loadPage = (): Promise<Block[] | null> => {
  return new Promise((resolve) => {
    console.log('API: Loading page content...');
    setTimeout(() => {
      const content = localStorage.getItem('mock-api-page-content');
      console.log('API: Page content loaded.');
      resolve(content ? JSON.parse(content) : null);
    }, 500);
  });
};
