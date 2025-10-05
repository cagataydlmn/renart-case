import React, { useEffect, useState } from 'react';
import './productLisst.css'; 

const LoadingScreen = ({ 
  isLoading = true, 
  message = "Ürünler Yükleniyor",
  subMessage = "Lütfen bekleyin, ürünler listeleniyor",
  hint = "✨ Premium ürünler hazırlanıyor"
}) => {
  const [progress, setProgress] = useState(0);
  const [dots, setDots] = useState('');

  useEffect(() => {
    if (isLoading) {
      // Progress bar animasyonu
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) return 90; // %90'da sabit tut
          return prev + Math.random() * 10;
        });
      }, 300);
      
      // Nokta animasyonu
      const dotsInterval = setInterval(() => {
        setDots(prev => {
          if (prev.length >= 3) return '';
          return prev + '.';
        });
      }, 500);
      
      return () => {
        clearInterval(progressInterval);
        clearInterval(dotsInterval);
      };
    } else {
      // Yükleme tamamlandığında progress'i %100 yap
      setProgress(100);
      setTimeout(() => setProgress(0), 1000);
    }
  }, [isLoading]);

  if (!isLoading && progress === 0) {
    return null;
  }

  return (
    <div className="modern-loading-screen">
      <div className="loading-content">
        <div className="spinner-container">
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-center"></div>
        </div>
        
        <h2 className="loading-title">{message}{dots}</h2>
        <p className="loading-text">{subMessage}</p>
        
        <div className="progress-container">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <span className="progress-text">%{Math.round(progress)}</span>
        </div>
        
        <div className="loading-hint">
          <span>{hint}</span>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;