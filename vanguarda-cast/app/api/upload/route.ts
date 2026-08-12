import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Allowed MIME types and extensions
const ALLOWED_IMAGES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_VIDEOS = ['video/mp4', 'video/webm', 'video/ogg'];

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'Nenhum ficheiro enviado' }, { status: 400 });
    }

    // Validate MIME type
    const mimeType = file.type.toLowerCase();
    const isImage = ALLOWED_IMAGES.includes(mimeType);
    const isVideo = ALLOWED_VIDEOS.includes(mimeType);

    if (!isImage && !isVideo) {
      return NextResponse.json({ 
        success: false, 
        error: 'Formato inválido. Imagens: JPG, PNG, WEBP. Vídeos: MP4, WebM, Ogg.' 
      }, { status: 400 });
    }

    // Get extension safely from file name or mime type
    let ext = path.extname(file.name).toLowerCase();
    if (!ext) {
      if (mimeType === 'image/jpeg') ext = '.jpg';
      else if (mimeType === 'image/png') ext = '.png';
      else if (mimeType === 'image/webp') ext = '.webp';
      else if (mimeType === 'video/mp4') ext = '.mp4';
      else if (mimeType === 'video/webm') ext = '.webm';
      else if (mimeType === 'video/ogg') ext = '.ogg';
    }

    // Sanitize extension
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.mp4', '.webm', '.ogg'];
    if (!allowedExtensions.includes(ext)) {
      return NextResponse.json({ success: false, error: 'Extensão de ficheiro não permitida.' }, { status: 400 });
    }

    // Define storage directories
    const publicDir = path.join(process.cwd(), 'public');
    const uploadsDir = path.join(publicDir, 'uploads');

    // Ensure directory structure exists
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir);
    }
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir);
    }

    // Generate a unique, secure filename
    const uniqueId = `${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
    const sanitizedFilename = `upload_${uniqueId}${ext}`;
    const destinationPath = path.join(uploadsDir, sanitizedFilename);

    // Convert file to arrayBuffer and then to buffer to write it
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    fs.writeFileSync(destinationPath, buffer);

    const relativeUrl = `/uploads/${sanitizedFilename}`;
    const mediaType = isVideo ? 'video' : 'image';

    return NextResponse.json({
      success: true,
      url: relativeUrl,
      mediaType: mediaType,
      filename: sanitizedFilename
    });

  } catch (err: any) {
    console.error('Upload handler error:', err);
    return NextResponse.json({ success: false, error: 'Erro ao processar o upload do ficheiro.' }, { status: 500 });
  }
}
