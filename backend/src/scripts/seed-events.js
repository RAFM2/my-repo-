require('dotenv').config();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.SQLITE_FILE || path.join(__dirname, '..', '..', 'data', 'app.db');
const db = new sqlite3.Database(DB_PATH);

const eventos = [
  {
    title: "Dia da Imaculada Conceição",
    date: "8 de Dezembro de 2025",
    description:
      "Feira de Natal solidária com produtos feitos por membros ou parceiros. Programa: 14h00 abertura da Feira de Natal Solidária, exposição de artesanato e doces; 16h00 momento de oração e reflexão; 17h00 convívio da comunidade; 18h00 encerramento. Atividades adicionais: espaço infantil com pinturas e sessão fotográfica temática.",
    image_path: "imaculada.png",
  },
  {
    title: "Ceia de Natal",
    date: "20 de Dezembro de 2025",
    description:
      "Concerto, jantar, entrega de presentes e baile de Natal. Programa: 19h30 jantar convívio (entradas, lombo de porco no forno com batatinhas e legumes; sobremesas: salada de frutas, doce da casa e mousse de chocolate). 21h00 fados ao vivo com fadistas convidados e guitarristas portugueses.",
    image_path: "natal.png",
  },
  {
    title: "Noite de Fados",
    date: "24 de Janeiro de 2026",
    description:
      "Jantar convívio com fados ao vivo e guitarristas portugueses. Programa: 19h30 jantar convívio (entradas: pão, broa, manteigas; prato principal: lombo de porco no forno com batatinhas douradas e legumes salteados; sobremesas: salada de frutas, doce da casa, mousse de chocolate). 21h00 fados ao vivo.",
    image_path: "noite-fados.png",
  },
  {
    title: "Carnaval na Associação",
    date: "13 de Fevereiro de 2026",
    description:
      "Festa de Carnaval com música, máscaras e diversão. Programa: 22h00 festa de Carnaval; vem mascarado, o melhor disfarce ganha prémio; banda Ritmo do Norte ao vivo; concurso de dança; atividades para crianças; DJ até às 04h00.",
    image_path: "carnaval.png",
  },
  {
    title: "Páscoa",
    date: "6 de Abril de 2026",
    description:
      "Celebração da Páscoa com mensagem especial. Programa: 11h00 Missa de Páscoa; 16h00 Partilha de Ovos da Páscoa com atividades para crianças; 16h00–20h00 momento livre com convívio entre famílias, fotos, reencontros, atividades leves, pinturas simbólicas e exposição de mensagens de Páscoa escritas pela comunidade.",
    image_path: "pascoa.png",
  },
  {
    title: "25 de Abril",
    date: "25 de Abril de 2026",
    description:
      "Almoço convívio e programação cultural. Programa: 12h30 Almoço Convívio da Liberdade (feijoada, bacalhau, arroz doce); 14h30 Concerto/Noite Cultural 'Canções da Liberdade' com temas de Zeca Afonso, Sérgio Godinho e Adriano Correia de Oliveira; 16h00 declamação de poesia; atividades para crianças (cravos de papel, pinturas faciais, jogos tradicionais); ambiente decorado com cravos, música alusiva e pequenas exposições sobre o 25 de Abril.",
    image_path: "vintecinco-abril.png",
  },
];

function copyImageToUploads(imageName) {
  const sourceDir = path.join(__dirname, '..', '..', '..', 'assets', 'images');
  const targetDir = path.join(__dirname, '..', '..', 'uploads');
  
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const sourcePath = path.join(sourceDir, imageName);
  const targetPath = path.join(targetDir, imageName);

  if (fs.existsSync(sourcePath)) {
    fs.copyFileSync(sourcePath, targetPath);
    return `/uploads/${imageName}`;
  }
  return null;
}

(async () => {
  try {
    // Limpar eventos existentes (opcional)
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM events', (err) => (err ? reject(err) : resolve()));
    });

    console.log('✅ Eventos anteriores limpos');

    // Inserir novos eventos
    for (const evento of eventos) {
      const image_url = copyImageToUploads(evento.image_path);
      
      await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO events (title, description, date, image_url) VALUES (?, ?, ?, ?)',
          [evento.title, evento.description, evento.date, image_url],
          function (err) {
            if (err) {
              console.error(`❌ Erro ao inserir "${evento.title}":`, err.message);
              reject(err);
            } else {
              console.log(`✅ Inserido: ${evento.title}`);
              resolve();
            }
          }
        );
      });
    }

    console.log('\n✅ Todos os eventos foram inseridos na base de dados!');
    process.exit(0);
  } catch (e) {
    console.error('❌ Erro ao inserir eventos:', e);
    process.exit(1);
  }
})();
