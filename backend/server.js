const express = require('express');
const cors = require('cors');
const ytdlp = require('yt-dlp-exec');
const path = require('path');
const fs = require('fs');

const app = express();

// Configurar CORS para aceitar requisições do frontend
app.use(cors());
app.use(express.json());

const DOWNLOAD_DIR = path.join(__dirname, 'downloads');

// Criar pasta de downloads se não existir
if (!fs.existsSync(DOWNLOAD_DIR)) {
  fs.mkdirSync(DOWNLOAD_DIR);
}

// Rota de teste
app.post('/download', async (req, res) => {
  const { url, format } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL é obrigatória' });
  }

  const timestamp = Date.now();
  const outputPath = path.join(DOWNLOAD_DIR, `${timestamp}`);

  try {
    let options = {
      output: `${outputPath}.%(ext)s`,
    };

    if (format === 'mp3') {
      options = {
        ...options,
        extractAudio: true,
        audioFormat: 'mp3',
        audioQuality: 0,
      };
    } else {
      options = {
        ...options,
        format: 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
      };
    }

    console.log('Baixando:', url, 'Formato:', format);

    // Primeiro, obtém informações do vídeo
    const info = await ytdlp(url, {
      dumpSingleJson: true,
      noWarnings: true,
      noCallHome: true,
      noCheckCertificate: true,
      preferFreeFormats: true,
    });

    // Pega o título do vídeo e limpa caracteres inválidos
    let videoTitle = info.title || 'video';
    videoTitle = videoTitle
      .replace(/[<>:"/\\|?*]/g, '') // Remove caracteres inválidos para nome de arquivo
      .replace(/\s+/g, ' ') // Remove espaços extras
      .trim()
      .substring(0, 100); // Limita o tamanho do nome

    console.log('Título do vídeo:', videoTitle);

    // Agora faz o download
    await ytdlp(url, options);

    const files = fs.readdirSync(DOWNLOAD_DIR)
      .filter(f => f.startsWith(timestamp.toString()));

    if (files.length === 0) {
      return res.status(500).json({ error: 'Arquivo não encontrado após download' });
    }

    const filename = files[0];
    const filepath = path.join(DOWNLOAD_DIR, filename);

    // Define o nome final do arquivo com o título do vídeo
const extension = path.extname(filename);
const finalFilename = `${videoTitle}${extension}`;

console.log('Arquivo baixado:', filename);
console.log('Enviando como:', finalFilename);

// IMPORTANTE: Codifica o nome do arquivo em UTF-8 para o header
const encodedFilename = encodeURIComponent(finalFilename);

res.setHeader('Content-Disposition', `attachment; filename="${encodedFilename}"; filename*=UTF-8''${encodedFilename}`);
res.download(filepath, finalFilename, (err) => {
      if (err) {
        console.error('Erro ao enviar arquivo:', err);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Erro ao enviar arquivo' });
        }
      }
      
      try {
        fs.unlinkSync(filepath);
        console.log('Arquivo deletado:', filename);
      } catch (e) {
        console.error('Erro ao deletar arquivo:', e);
      }
    });

  } catch (error) {
    console.error('Erro no download:', error);
    res.status(500).json({ error: 'Erro ao processar o download: ' + error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});