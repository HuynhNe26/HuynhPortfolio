export interface AutoReplyConfig {
  enabled: boolean;
  senderName: string;
  replyTo: string;
  subject: string;
  greetingVi: string;
  bodyVi: string;
  closingVi: string;
  includeEnglish: boolean;
  greetingEn: string;
  bodyEn: string;
  closingEn: string;
  includeSubmittedInfo: boolean;
  signatureName: string;
  signatureTitle: string;
  footerNoteVi: string;
  footerNoteEn: string;
  accentColor: string;
}

export const DEFAULT_AUTO_REPLY_CONFIG: AutoReplyConfig = {
  enabled: true,
  senderName: 'Nguyễn Hoàng Huynh',
  replyTo: '',
  subject: 'Cảm ơn {name} đã liên hệ | Thank you for reaching out — Nguyen Hoang Huynh',
  greetingVi: 'Xin chào {name},',
  bodyVi:
    'Cảm ơn bạn đã dành thời gian ghé thăm website và gửi yêu cầu tư vấn. Tôi rất trân trọng sự quan tâm của bạn cũng như cơ hội được đồng hành xây dựng sản phẩm cùng bạn.\n\nTôi đã nhận được đầy đủ thông tin của bạn và sẽ phản hồi chi tiết trong thời gian sớm nhất.',
  closingVi: 'Một lần nữa, cảm ơn bạn đã liên hệ. Rất mong sớm được kết nối và trao đổi trực tiếp cùng bạn!',
  includeEnglish: true,
  greetingEn: 'Dear {name},',
  bodyEn:
    'Thank you for visiting my portfolio and reaching out. I truly appreciate your interest and the opportunity to discuss your project.\n\nI have received your message and will get back to you as soon as possible.',
  closingEn: 'Thank you once again for reaching out. I look forward to connecting with you soon!',
  includeSubmittedInfo: true,
  signatureName: 'Nguyễn Hoàng Huynh',
  signatureTitle: 'Full-Stack Web Developer · Thiết kế Website & AI',
  footerNoteVi: 'Đây là email phản hồi tự động từ hệ thống.',
  footerNoteEn: 'This is an automatically generated confirmation email.',
  accentColor: '#2563EB',
};

export function mergeAutoReplyConfig(raw?: Partial<AutoReplyConfig> | null): AutoReplyConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_AUTO_REPLY_CONFIG };
  }
  return {
    ...DEFAULT_AUTO_REPLY_CONFIG,
    ...raw,
    enabled: raw.enabled !== undefined ? Boolean(raw.enabled) : DEFAULT_AUTO_REPLY_CONFIG.enabled,
    includeEnglish:
      raw.includeEnglish !== undefined ? Boolean(raw.includeEnglish) : DEFAULT_AUTO_REPLY_CONFIG.includeEnglish,
    includeSubmittedInfo:
      raw.includeSubmittedInfo !== undefined
        ? Boolean(raw.includeSubmittedInfo)
        : DEFAULT_AUTO_REPLY_CONFIG.includeSubmittedInfo,
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface AutoReplyVisitorVars {
  name: string;
  email: string;
  phone?: string;
  message: string;
  sentTime: string;
}

function interpolate(template: string, vars: AutoReplyVisitorVars): string {
  const phoneDisplay = vars.phone?.trim() || 'Không cung cấp / Not provided';
  return template
    .replace(/\{name\}/gi, vars.name)
    .replace(/\{email\}/gi, vars.email)
    .replace(/\{phone\}/gi, phoneDisplay)
    .replace(/\{message\}/gi, vars.message)
    .replace(/\{time\}/gi, vars.sentTime);
}

function sanitizeColor(color?: string): string {
  const trimmed = (color || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : '#2563EB';
}

function paragraphsToHtml(text: string, marginBottom = 14): string {
  const blocks = text
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return blocks
    .map(
      (b) =>
        `<p style="margin: 0 0 ${marginBottom}px; font-size: 14.5px; color: #334155;">${escapeHtml(b).replace(/\r?\n/g, '<br/>')}</p>`
    )
    .join('\n');
}

export function renderAutoReplyEmail(
  rawConfig: Partial<AutoReplyConfig> | null | undefined,
  vars: AutoReplyVisitorVars
): { subject: string; text: string; html: string } {
  const cfg = mergeAutoReplyConfig(rawConfig);
  const accent = sanitizeColor(cfg.accentColor);
  const phoneDisplay = vars.phone?.trim() || 'Không cung cấp / Not provided';

  const subject = interpolate(cfg.subject || DEFAULT_AUTO_REPLY_CONFIG.subject, vars).replace(/[\r\n]+/g, ' ').trim();
  const greetingVi = interpolate(cfg.greetingVi, vars).trim();
  const bodyVi = interpolate(cfg.bodyVi, vars).trim();
  const closingVi = interpolate(cfg.closingVi, vars).trim();
  const greetingEn = interpolate(cfg.greetingEn, vars).trim();
  const bodyEn = interpolate(cfg.bodyEn, vars).trim();
  const closingEn = interpolate(cfg.closingEn, vars).trim();
  const signatureName = interpolate(cfg.signatureName, vars).trim();
  const signatureTitle = interpolate(cfg.signatureTitle, vars).trim();
  const footerNoteVi = interpolate(cfg.footerNoteVi, vars).trim();
  const footerNoteEn = interpolate(cfg.footerNoteEn, vars).trim();

  // Plain-text version
  const textParts: string[] = [];
  if (greetingVi) textParts.push(greetingVi, '');
  if (bodyVi) textParts.push(bodyVi, '');
  if (cfg.includeEnglish) {
    if (greetingEn) textParts.push(greetingEn, '');
    if (bodyEn) textParts.push(bodyEn, '');
  }
  if (cfg.includeSubmittedInfo) {
    textParts.push(
      '---',
      '',
      cfg.includeEnglish ? 'THÔNG TIN LIÊN HỆ | CONTACT INFORMATION' : 'THÔNG TIN BẠN ĐÃ GỬI',
      '',
      `- Họ và tên${cfg.includeEnglish ? ' (Full Name)' : ''}: ${vars.name}`,
      `- Email: ${vars.email}`,
      `- Số điện thoại${cfg.includeEnglish ? ' (Phone)' : ''}: ${phoneDisplay}`,
      `- Thời gian${cfg.includeEnglish ? ' (Time)' : ''}: ${vars.sentTime}`,
      `- Lời nhắn${cfg.includeEnglish ? ' (Message)' : ''}: ${vars.message}`,
      ''
    );
  }
  textParts.push('---', '');
  if (closingVi) textParts.push(closingVi, '');
  if (cfg.includeEnglish && closingEn) textParts.push(closingEn, '');
  textParts.push(cfg.includeEnglish ? 'Trân trọng | Best regards,' : 'Trân trọng,');
  if (signatureName) textParts.push(signatureName);
  if (signatureTitle) textParts.push(signatureTitle);
  if (footerNoteVi || (cfg.includeEnglish && footerNoteEn)) {
    textParts.push('', '---', '');
    if (footerNoteVi) textParts.push(footerNoteVi);
    if (cfg.includeEnglish && footerNoteEn) textParts.push(footerNoteEn);
  }

  const safeName = escapeHtml(vars.name);
  const safeEmail = escapeHtml(vars.email);
  const safePhone = escapeHtml(phoneDisplay);
  const safeTime = escapeHtml(vars.sentTime);
  const safeMsgHtml = escapeHtml(vars.message).replace(/\r?\n/g, '<br/>');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; line-height: 1.65;">
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-top: 4px solid ${accent}; border-radius: 14px; padding: 30px;">
        ${greetingVi ? `<p style="margin: 0 0 12px; font-size: 15.5px; font-weight: 700; color: #0f172a;">${escapeHtml(greetingVi)}</p>` : ''}
        ${bodyVi ? paragraphsToHtml(bodyVi, 14) : ''}

        ${
          cfg.includeEnglish && (greetingEn || bodyEn)
            ? `
              <div style="margin-top: 18px; padding-top: 18px; border-top: 1px dashed #e2e8f0;">
                ${greetingEn ? `<p style="margin: 0 0 10px; font-size: 15px; font-weight: 700; color: #0f172a;">${escapeHtml(greetingEn)}</p>` : ''}
                ${bodyEn ? paragraphsToHtml(bodyEn, 14) : ''}
              </div>
            `
            : ''
        }

        ${
          cfg.includeSubmittedInfo
            ? `
              <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 22px 0;" />
              <p style="margin: 0 0 12px; font-size: 12.5px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: ${accent};">
                ${cfg.includeEnglish ? 'THÔNG TIN LIÊN HỆ | CONTACT INFORMATION' : 'THÔNG TIN BẠN ĐÃ GỬI'}
              </p>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 18px; font-size: 14px; color: #1e293b;">
                <p style="margin: 0 0 8px;"><strong>• Họ và tên${cfg.includeEnglish ? ' (Full Name)' : ''}:</strong> ${safeName}</p>
                <p style="margin: 0 0 8px;"><strong>• Email:</strong> ${safeEmail}</p>
                <p style="margin: 0 0 8px;"><strong>• Số điện thoại${cfg.includeEnglish ? ' (Phone)' : ''}:</strong> ${safePhone}</p>
                <p style="margin: 0 0 8px;"><strong>• Thời gian${cfg.includeEnglish ? ' (Time)' : ''}:</strong> ${safeTime}</p>
                <p style="margin: 0;"><strong>• Lời nhắn${cfg.includeEnglish ? ' (Message)' : ''}:</strong><br/>${safeMsgHtml}</p>
              </div>
            `
            : ''
        }

        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 22px 0;" />

        ${closingVi ? `<p style="margin: 0 0 8px; font-size: 14.5px; color: #334155;">${escapeHtml(closingVi).replace(/\r?\n/g, '<br/>')}</p>` : ''}
        ${cfg.includeEnglish && closingEn ? `<p style="margin: 0 0 18px; font-size: 14.5px; color: #475569;">${escapeHtml(closingEn).replace(/\r?\n/g, '<br/>')}</p>` : '<div style="height: 10px;"></div>'}

        <p style="margin: 0; font-size: 14px; color: #0f172a;">
          ${cfg.includeEnglish ? 'Trân trọng | Best regards,' : 'Trân trọng,'}<br/>
          ${signatureName ? `<strong style="color: #0f172a;">${escapeHtml(signatureName)}</strong><br/>` : ''}
          ${signatureTitle ? `<span style="color: #64748b;">${escapeHtml(signatureTitle)}</span>` : ''}
        </p>

        ${
          footerNoteVi || (cfg.includeEnglish && footerNoteEn)
            ? `
              <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 22px 0 14px;" />
              ${footerNoteVi ? `<p style="margin: 0 0 4px; font-size: 12px; color: #64748b;">${escapeHtml(footerNoteVi)}</p>` : ''}
              ${cfg.includeEnglish && footerNoteEn ? `<p style="margin: 0; font-size: 12px; color: #64748b;">${escapeHtml(footerNoteEn)}</p>` : ''}
            `
            : ''
        }
      </div>
    </div>
  `.trim();

  return {
    subject,
    text: textParts.join('\n'),
    html,
  };
}
