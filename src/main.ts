import './theme.css';
import { mount } from 'svelte';
import App from './ui/page/App.svelte';

const target = document.body;
if (!target) {
  throw new Error('Could not find #app element');
}

const app = mount(App, { target });

export default app;
