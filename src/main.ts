import './theme.css';
import './form.css';
import { mount } from 'svelte';
// import App from './ui/page/App.svelte';
import App from './ui/page/Understudy.svelte';

const target = document.body;
if (!target) {
  throw new Error('Could not find #app element');
}

const app = mount(App, { target });

export default app;
