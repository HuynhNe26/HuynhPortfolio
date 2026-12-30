import { z } from 'zod';
import { query } from './database.ts';
import { HttpError } from './errors.ts';
import { safeUrl } from './validation.ts';

const metadata = z.object({
  altText: z.string().trim().max(300).default(''),
  filename: z.string().trim().min(1).max(255).default('image'),
});
const mediaInput = z.union([
  metadata.extend({ url: safeUrl.refine(Boolean) }).strict(),
  metadata.extend({ data: z.string().max(3_500_000).base64() }).strict(),
]);

function imageFormat(data: Buffer) {
  if (data.length > 2_621_440 || data.length < 12) throw new HttpError(400, 'Tệp không hợp lệ hoặc vượt quá 2,5 MB.');
  if (data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png';
  if (data.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return 'jpeg';
  if (['GIF87a', 'GIF89a'].includes(data.toString('ascii', 0, 6))) return 'gif';
  if (data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (data.toString('ascii', 0, 5) === '%PDF-') return 'pdf';
  throw new HttpError(415, 'Vui lòng chọn ảnh PNG, JPG, GIF, WebP hoặc tệp PDF.');
}

const projection = `id::text AS "_id", COALESCE(NULLIF(url, ''), '/api/media/' || id) AS url,
  filename, format, bytes, COALESCE(alt, '') AS "altText", created_at AS "createdAt"`;

export async function listMediaAssets() {
  return (await query(`SELECT ${projection} FROM media_assets ORDER BY created_at DESC`)).rows;
}

export async function saveMediaAsset(body: unknown) {
  const input = mediaInput.parse(body);
  const data = 'data' in input ? Buffer.from(input.data, 'base64') : null;
  const format = data ? imageFormat(data) : null;
  const result = await query(
    `INSERT INTO media_assets (url, filename, format, bytes, alt, image_data)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${projection}`,
    ['url' in input ? input.url : '', input.filename, format, data?.length ?? null, input.altText, data]
  );
  return result.rows[0];
}

export async function getImage(id: string) {
  const { rows } = await query<{ image_data: Buffer; format: string }>(
    'SELECT image_data, format FROM media_assets WHERE id = $1 AND image_data IS NOT NULL', [id]
  );
  const image = rows[0];
  if (!image) throw new HttpError(404, 'Không tìm thấy ảnh.');
  return image;
}

export async function editMediaAsset(id: string, body: unknown) {
  const input = metadata.required().strict().parse(body);
  const { rows } = await query(
    `UPDATE media_assets SET filename = $1, alt = $2 WHERE id = $3 RETURNING ${projection}`,
    [input.filename, input.altText, id]
  );
  if (!rows.length) throw new HttpError(404, 'Không tìm thấy ảnh.');
  return rows[0];
}

export async function deleteMediaAsset(id: string) {
  const url = '/api/media/' + id;
  const referenced = await query(
    `SELECT 1 FROM projects p WHERE strpos(to_jsonb(p)::text, $1) > 0
     UNION ALL SELECT 1 FROM profiles p WHERE strpos(to_jsonb(p)::text, $1) > 0
     UNION ALL SELECT 1 FROM site_settings s WHERE strpos(to_jsonb(s)::text, $1) > 0
     UNION ALL SELECT 1 FROM media_assets WHERE url = $2 LIMIT 1`,
    [JSON.stringify(url), url]
  );
  if (referenced.rows.length) throw new HttpError(409, 'Ảnh đang được sử dụng. Hãy thay ảnh ở nội dung liên quan trước.');
  const result = await query('DELETE FROM media_assets WHERE id = $1', [id]);
  if (!result.rowCount) throw new HttpError(404, 'Không tìm thấy ảnh.');
  return { message: 'Đã xóa ảnh.' };
}
