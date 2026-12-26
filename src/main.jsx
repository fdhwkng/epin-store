import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import App from './App.jsx';
import AdminPanel from './admin/AdminPanel.jsx';
import { applyLiveCatalog } from './data/catalog.js';
import { requestStore } from './storeApi.js';
const root=createRoot(document.getElementById('root'));
const admin=window.location.pathname.replace(/\/$/,'')==='/admin';
if(admin) root.render(<StrictMode><AdminPanel /></StrictMode>);
else {
  root.render(<div style={{minHeight:'100vh',display:'grid',placeItems:'center',background:'#10131d',color:'#f0f4fc'}}>PinAz yüklənir...</div>);
  requestStore('catalog',undefined,7000).then(applyLiveCatalog).catch(()=>{}).finally(()=>root.render(<StrictMode><App /></StrictMode>));
}
