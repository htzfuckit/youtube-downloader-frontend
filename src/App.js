import React, { useState } from 'react';
import './App.css';

function App() {
  const [url, setUrl] = useState('');
  const [format, setFormat] = useState('mp3');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3001' 
    : 'https://seu-backend.up.railway.app';

  const handleDownload = async () => {
    if (!url.trim()) {
      setStatus({ type: 'error', message: 'Por favor, insira uma URL válida' });
      return;
    }

    if (!url.includes('youtube.com') && !url.includes('youtu.be')) {
      setStatus({ type: 'error', message: 'URL inválida do YouTube' });
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const response = await fetch(`${API_URL}/download`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url, format }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro no download');
      }

      const contentDisposition = response.headers.get('content-disposition');
      let filename = `video.${format}`;
      
      if (contentDisposition) {
        const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(contentDisposition);
        if (matches != null && matches[1]) {
          filename = matches[1].replace(/['"]/g, '');
          filename = decodeURIComponent(filename);
        }
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);

      setStatus({ 
        type: 'success', 
        message: `✨ ${filename} baixado com sucesso!` 
      });
      
      setTimeout(() => setStatus(null), 5000);
    } catch (error) {
      console.error('Erro:', error);
      setStatus({ 
        type: 'error', 
        message: error.message || 'Erro ao baixar. Tente novamente.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="bg-effect bg-effect-1"></div>
      <div className="bg-effect bg-effect-2"></div>

      <div className="container">
        <div className="card">
          <div className="header">
            <div className="icon-wrapper">
              <div className="icon-glow"></div>
              <div className="icon">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
              </div>
            </div>
            <h1>
              <span className="title-gradient">YouTube</span>
              <span className="title-red">Downloader</span>
            </h1>
            <p className="subtitle">Download de vídeos e áudios em alta qualidade</p>
          </div>

          <div className="body">
            <div className="input-group">
              <label>URL DO VÍDEO</label>
              <input 
                type="text" 
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleDownload()}
                placeholder="Cole a URL do YouTube aqui..." 
              />
            </div>

            <div className="input-group">
              <label>FORMATO</label>
              <div className="format-grid">
                <div 
                  className={`format-btn ${format === 'mp3' ? 'active' : ''}`}
                  onClick={() => setFormat('mp3')}
                >
                  <div className="format-content">
                    <svg className="format-icon" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                    </svg>
                    <div className="format-title">MP3</div>
                    <div className="format-subtitle">Apenas Áudio</div>
                  </div>
                </div>

                <div 
                  className={`format-btn ${format === 'mp4' ? 'active' : ''}`}
                  onClick={() => setFormat('mp4')}
                >
                  <div className="format-content">
                    <svg className="format-icon" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                    </svg>
                    <div className="format-title">MP4</div>
                    <div className="format-subtitle">Vídeo Completo</div>
                  </div>
                </div>
              </div>
            </div>

            <button 
              className="download-btn" 
              onClick={handleDownload}
              disabled={loading}
            >
              <div className="download-btn-inner">
                {loading ? (
                  <>
                    <div className="spinner"></div>
                    <span className="download-btn-text">Processando...</span>
                  </>
                ) : (
                  <>
                    <svg className="bounce" style={{width: '24px', height: '24px', color: 'white'}} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                    </svg>
                    <span className="download-btn-text">BAIXAR {format.toUpperCase()}</span>
                  </>
                )}
              </div>
            </button>

            {status && (
              <div className={`status ${status.type}`}>
                <svg className="status-icon" fill="currentColor" viewBox="0 0 20 20">
                  {status.type === 'success' ? (
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  ) : (
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  )}
                </svg>
                <span className="status-text">{status.message}</span>
              </div>
            )}
          </div>

          <div className="footer">
            <div className="footer-content">
              <div className="footer-item">
                <div className="dot dot-green"></div>
                <span>MP3 320kbps</span>
              </div>
              <div className="divider"></div>
              <div className="footer-item">
                <div className="dot dot-blue"></div>
                <span>MP4 1080p</span>
              </div>
              <div className="divider"></div>
              <div className="footer-item">
                <div className="dot dot-purple"></div>
                <span>Download Rápido</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;