import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ success: false, error: 'URL do ficheiro inválido' }, { status: 400 });
    }

    // Only allow files stored in /uploads
    if (!url.startsWith('/uploads/')) {
      return NextResponse.json({ success: false, error: 'Operação não permitida. Apenas ficheiros de uploads podem ser eliminados.' }, { status: 403 });
    }

    // Extract basename to prevent path traversal
    const filename = path.basename(url);
    if (!filename) {
      return NextResponse.json({ success: false, error: 'Nome de ficheiro inválido.' }, { status: 400 });
    }

    const publicDir = path.join(process.cwd(), 'public');
    const uploadsDir = path.join(publicDir, 'uploads');
    const filePath = path.join(uploadsDir, filename);

    // Double check that the resolved path is indeed within uploadsDir
    if (!filePath.startsWith(uploadsDir)) {
      return NextResponse.json({ success: false, error: 'Acesso negado.' }, { status: 403 });
    }

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return NextResponse.json({ success: true, message: 'Ficheiro físico eliminado com sucesso.' });
    }

    return NextResponse.json({ success: false, error: 'Ficheiro não encontrado no servidor.' }, { status: 404 });

  } catch (err: any) {
    console.error('Delete file handler error:', err);
    return NextResponse.json({ success: false, error: 'Erro ao eliminar o ficheiro físico.' }, { status: 500 });
  }
}
