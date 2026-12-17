import './styles/tokens.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/blockly.css';
import { startApp } from './app/app';

const app = startApp();

// Solo en desarrollo: permite que las pruebas automáticas inspeccionen el editor desde el navegador.
if (import.meta.env.DEV) {
  (window as unknown as { __psb: typeof app }).__psb = app;
}
