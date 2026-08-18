// Vercel Serverless Function: Proxy de Progresso do Usuário
// Endpoint: GET/POST /api/progress

// Armazenamento em memória (em produção serverless sincroniza com Firestore ou envia payload formatado)
const memoryStorage = new Map();

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const uid = req.query.uid || req.body?.uid || "guest_user";

  if (req.method === "GET") {
    const userProgress = memoryStorage.get(uid) || {
      uid,
      obtained: [],
      mastered: [],
      updatedAt: new Date().toISOString()
    };

    return res.status(200).json({
      status: "success",
      data: userProgress
    });
  }

  if (req.method === "POST") {
    const { obtained = [], mastered = [] } = req.body || {};

    const updatedData = {
      uid,
      obtained: Array.isArray(obtained) ? obtained : [],
      mastered: Array.isArray(mastered) ? mastered : [],
      updatedAt: new Date().toISOString()
    };

    memoryStorage.set(uid, updatedData);

    return res.status(200).json({
      status: "success",
      message: "Progresso salvo com sucesso!",
      data: updatedData
    });
  }

  return res.status(405).json({ status: "error", message: "Método não permitido." });
}
