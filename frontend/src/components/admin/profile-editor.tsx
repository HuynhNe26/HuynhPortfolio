'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Profile } from '@/lib/types';
import { MediaField } from './media-field';
import { ProfileSectionForm } from './profile-section-form';
import styles from './admin-workspace.module.css';

type EditableProfileFields = Pick<
  Profile,
  | 'name'
  | 'title'
  | 'headline'
  | 'introduction'
  | 'biography'
  | 'dateOfBirth'
  | 'hometown'
  | 'location'
  | 'email'
  | 'phone'
  | 'availability'
  | 'avatarUrl'
  | 'resumeUrl'
  | 'githubUrl'
  | 'linkedinUrl'
>;

function extractFields(profile: Profile): EditableProfileFields {
  return {
    name: profile.name || '',
    title: profile.title || '',
    headline: profile.headline || '',
    introduction: profile.introduction || '',
    biography: profile.biography || '',
    dateOfBirth: profile.dateOfBirth || '',
    hometown: profile.hometown || '',
    location: profile.location || '',
    email: profile.email || '',
    phone: profile.phone || '',
    availability: profile.availability || '',
    avatarUrl: profile.avatarUrl || '',
    resumeUrl: profile.resumeUrl || '',
    githubUrl: profile.githubUrl || '',
    linkedinUrl: profile.linkedinUrl || '',
  };
}

export function ProfileEditor({ initialProfile }: { initialProfile: Profile }) {
  const [form, setForm] = useState<EditableProfileFields>(() => extractFields(initialProfile));

  const set = <K extends keyof EditableProfileFields>(key: K) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <ProfileSectionForm
      title="Hồ sơ & Giới thiệu cá nhân"
      subtitle="Cập nhật thông tin cá nhân, ảnh chân dung, câu chuyện nghề nghiệp và liên kết CV hiển thị trên Trang chủ & trang Về tôi."
      changes={form}
      onReset={(snapshot) => setForm(snapshot)}
    >
      <div className={styles.sectionGrid}>
        <div className="form-stack">
          <section className="admin-card form-stack">
            <div>
              <h2 className={styles.cardTitle}>Định vị &amp; Câu chuyện nghề nghiệp</h2>
              <p className={styles.cardHint}>
                Nội dung chính giới thiệu bản thân với nhà tuyển dụng và khách hàng.
              </p>
            </div>

            <div className="field">
              <label>
                Tiêu đề định vị (Headline) *
                <input
                  required
                  minLength={5}
                  maxLength={200}
                  value={form.headline}
                  onChange={(e) => set('headline')(e.target.value)}
                  placeholder="Đam mê Công nghệ, Tư duy Đúng Quy trình & Trách nhiệm Cao với Sản phẩm"
                />
              </label>
            </div>

            <div className="field">
              <label>
                Đoạn giới thiệu ngắn (Trang chủ &amp; mở đầu trang Về tôi) *
                <textarea
                  required
                  rows={4}
                  minLength={10}
                  maxLength={1000}
                  value={form.introduction}
                  onChange={(e) => set('introduction')(e.target.value)}
                />
              </label>
            </div>

            <div className="field">
              <label>
                Tiểu sử chi tiết (Trang Về tôi) *
                <textarea
                  required
                  rows={8}
                  minLength={20}
                  maxLength={6000}
                  value={form.biography}
                  onChange={(e) => set('biography')(e.target.value)}
                />
              </label>
            </div>
          </section>

          <section className="admin-card form-stack">
            <div>
              <h2 className={styles.cardTitle}>Các mục hồ sơ liên quan</h2>
              <p className={styles.cardHint}>
                Kỹ năng, Học vấn và Chứng chỉ được tách thành từng khu vực chuyên biệt để bạn dễ sắp xếp thứ tự và ẩn/hiện trực quan.
              </p>
            </div>
            <div className={styles.quickLinksRow}>
              <Link href="/admin/skills" className="button button-outline">
                Quản lý Kỹ năng &amp; Icon →
              </Link>
              <Link href="/admin/education" className="button button-outline">
                Quản lý Học vấn →
              </Link>
              <Link href="/admin/certificates" className="button button-outline">
                Quản lý Chứng chỉ →
              </Link>
            </div>
          </section>
        </div>

        <div className="form-stack">
          <section className="admin-card form-stack">
            <div>
              <h2 className={styles.cardTitle}>Ảnh chân dung &amp; Thông tin cơ bản</h2>
              <p className={styles.cardHint}>
                Hiển thị trên thẻ Hồ sơ cá nhân ở trang Về tôi và thông tin liên hệ toàn trang.
              </p>
            </div>

            <MediaField
              label="Ảnh đại diện (Avatar)"
              alt={form.name}
              value={form.avatarUrl || ''}
              placeholder="/avatar.jpg hoặc https://..."
              onChange={set('avatarUrl')}
            />

            <div className="form-grid">
              <div className="field">
                <label>
                  Họ và tên *
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.name}
                    onChange={(e) => set('name')(e.target.value)}
                  />
                </label>
              </div>
              <div className="field">
                <label>
                  Chức danh chuyên môn *
                  <input
                    required
                    minLength={2}
                    maxLength={120}
                    value={form.title || ''}
                    onChange={(e) => set('title')(e.target.value)}
                  />
                </label>
              </div>
              <div className="field">
                <label>
                  Ngày sinh
                  <input
                    maxLength={50}
                    value={form.dateOfBirth || ''}
                    onChange={(e) => set('dateOfBirth')(e.target.value)}
                    placeholder="26/08/2005"
                  />
                </label>
              </div>
              <div className="field">
                <label>
                  Quê quán
                  <input
                    maxLength={100}
                    value={form.hometown || ''}
                    onChange={(e) => set('hometown')(e.target.value)}
                    placeholder="Đồng Nai, Việt Nam"
                  />
                </label>
              </div>
              <div className="field">
                <label>
                  Email liên hệ
                  <input
                    type="email"
                    maxLength={254}
                    value={form.email || ''}
                    onChange={(e) => set('email')(e.target.value)}
                  />
                </label>
              </div>
              <div className="field">
                <label>
                  Số điện thoại
                  <input
                    maxLength={50}
                    value={form.phone || ''}
                    onChange={(e) => set('phone')(e.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className="field">
              <label>
                Khu vực sinh sống / làm việc
                <input
                  maxLength={100}
                  value={form.location}
                  onChange={(e) => set('location')(e.target.value)}
                  placeholder="Đồng Nai & TP. Hồ Chí Minh, Việt Nam"
                />
              </label>
            </div>

            <div className="field">
              <label>
                Ghi chú trạng thái (để trống nếu muốn ẩn trên website)
                <input
                  maxLength={150}
                  value={form.availability}
                  onChange={(e) => set('availability')(e.target.value)}
                  placeholder="Để trống để ẩn huy hiệu trạng thái"
                />
              </label>
            </div>
          </section>

          <section className="admin-card form-stack">
            <div>
              <h2 className={styles.cardTitle}>Hồ sơ CV &amp; Liên kết mạng xã hội</h2>
              <p className={styles.cardHint}>
                Dùng đường dẫn nội bộ (ví dụ <code>/cv/...</code>) hoặc liên kết <code>https://</code>.
              </p>
            </div>

            <div className="field">
              <label>
                Đường dẫn CV (PDF)
                <input
                  maxLength={2048}
                  value={form.resumeUrl || ''}
                  onChange={(e) => set('resumeUrl')(e.target.value)}
                  placeholder="/cv/Nguyen-Hoang-Huynh-CV.pdf"
                />
              </label>
            </div>

            <div className="field">
              <label>
                GitHub URL
                <input
                  maxLength={2048}
                  value={form.githubUrl || ''}
                  onChange={(e) => set('githubUrl')(e.target.value)}
                  placeholder="https://github.com/HuynhNe26"
                />
              </label>
            </div>

            <div className="field">
              <label>
                LinkedIn URL (tùy chọn)
                <input
                  maxLength={2048}
                  value={form.linkedinUrl || ''}
                  onChange={(e) => set('linkedinUrl')(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                />
              </label>
            </div>
          </section>
        </div>
      </div>
    </ProfileSectionForm>
  );
}
