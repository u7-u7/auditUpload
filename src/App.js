import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import AuditUploadPage from './pages/AuditUploadPage';
import AuditFormPage from './pages/AuditFormPage';
import { fetchRestToken } from './services/api';
import './App.css';

function App() {
  useEffect(() => {
    // 项目启动时获取token
    const initializeToken = async () => {
      try {
        const token = await fetchRestToken();
        console.log('Token获取成功:', token);
        // 可以将token存储到localStorage或全局状态中
        localStorage.setItem('authToken', token);
      } catch (error) {
        console.error('Token获取失败:', error);
      }
    };

    initializeToken();
  }, []);

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<AuditUploadPage />} />
        <Route path="/upload-form" element={<AuditFormPage />} />
      </Routes>
    </div>
  );
}

export default App;

