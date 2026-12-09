import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import '@livekit/components-styles';
import './styles.css';
import Home from './pages/Home';
import Meeting from './pages/Meeting';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/:code" element={<Meeting />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
