import React from 'react';
import { AppProvider } from './contexts/AppContext';
import KioskMain from './components/KioskMain';
import './App.css';

function App() {
  return (
    <AppProvider>
      <div className="App">
        <KioskMain />
      </div>
    </AppProvider>
  );
}

export default App;
