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

export interface AutoReplyEmailStatus {
  hasEmailKey: boolean;
  sender: string;
  testSender: boolean;
  contactTo: string;
}

export interface AutoReplyAdminPayload {
  config: AutoReplyConfig;
  emailStatus: AutoReplyEmailStatus;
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

export const AUTO_REPLY_PLACEHOLDERS = [
  { token: '{name}', label: 'Tên khách hàng' },
  { token: '{email}', label: 'Email khách hàng' },
  { token: '{phone}', label: 'Số điện thoại' },
  { token: '{message}', label: 'Nội dung tin nhắn' },
  { token: '{time}', label: 'Thời gian gửi (VN)' },
] as const;

export const AUTO_REPLY_ACCENT_PRESETS = [
  { label: 'Xanh dương', color: '#2563EB' },
  { label: 'Xanh ngọc', color: '#059669' },
  { label: 'Tím hiện đại', color: '#7C3AED' },
  { label: 'Đen tối giản', color: '#0F172A' },
  { label: 'Đỏ nổi bật', color: '#DC2626' },
] as const;

export function interpolatePreview(template: string): string {
  return (template || '')
    .replace(/\{name\}/gi, 'Nguyễn Minh Anh')
    .replace(/\{email\}/gi, 'minhanh.client@gmail.com')
    .replace(/\{phone\}/gi, '0909 123 456')
    .replace(
      /\{message\}/gi,
      'Xin chào Nguyễn Hoàng Huynh, tôi quan tâm đến sản phẩm Fashion Nail Morley và muốn được tư vấn xây dựng website tương tự cho cửa hàng của mình.'
    )
    .replace(/\{time\}/gi, '23/12/2026 09:30');
}
