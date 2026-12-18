'use client';

import { useRef, useState } from 'react';
import type { CertificateItem, EducationItem } from '@/lib/types';
import { MediaField } from './media-field';
import { moveItem, ProfileSectionForm, RowActions } from './profile-section-form';
import styles from './profile-sections.module.css';

type Credential = EducationItem | CertificateItem;
type Props =
  | { kind: 'education'; items: EducationItem[] }
  | { kind: 'certificates'; items: CertificateItem[] };

function Input({ label, value, onChange, limit, required, placeholder }: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  limit: number;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="field">
      <label>
        {label}{required && ' *'}
        <input value={value ?? ''} maxLength={limit} minLength={required ? 2 : undefined}
          placeholder={placeholder} required={required} onChange={event => onChange(event.target.value)} />
      </label>
    </div>
  );
}

function EducationFields({ item, update }: { item: EducationItem; update: (item: EducationItem) => void }) {
  const change = (name: keyof EducationItem) => (value: string) => update({ ...item, [name]: value });
  return (
    <div className="form-stack">
      <Input label="Trường hoặc cơ sở đào tạo" required value={item.institution} onChange={change('institution')} limit={150} />
      <div className="form-grid">
        <Input label="Chuyên ngành" value={item.major} onChange={change('major')} limit={100} />
        <Input label="Bằng cấp" value={item.degree} onChange={change('degree')} limit={150} />
        <Input label="Thời gian học" placeholder="2023 – 2027" value={item.period} onChange={change('period')} limit={50} />
        <Input label="Điểm trung bình (GPA)" placeholder="3.1 / 4.0" value={item.gpa} onChange={change('gpa')} limit={20} />
      </div>
      <div className="field">
        <label>
          Ghi chú
          <textarea rows={3} maxLength={300} value={item.note ?? ''} onChange={event => change('note')(event.target.value)} />
        </label>
      </div>
      <Input label="Liên kết chứng nhận" placeholder="https://…" value={item.verificationUrl} onChange={change('verificationUrl')} limit={2048} />
      <MediaField
        label="Ảnh bằng cấp / chứng nhận tốt nghiệp (tùy chọn)"
        alt={item.institution}
        value={item.imageUrl ?? ''}
        onChange={change('imageUrl')}
      />
      <MediaField
        label="Tệp PDF bằng cấp / bảng điểm (tùy chọn)"
        alt={item.institution}
        accept="application/pdf"
        placeholder="/certificates/... hoặc https://... (.pdf)"
        value={item.pdfUrl ?? ''}
        onChange={change('pdfUrl')}
      />
    </div>
  );
}

function CertificateFields({ item, update }: { item: CertificateItem; update: (item: CertificateItem) => void }) {
  const change = (name: keyof CertificateItem) => (value: string) => update({ ...item, [name]: value });
  return (
    <div className="form-stack">
      <div className="form-grid">
        <Input label="Tên chứng chỉ" required value={item.name} onChange={change('name')} limit={150} />
        <Input label="Đơn vị cấp" value={item.issuer} onChange={change('issuer')} limit={100} />
        <Input label="Ngày cấp" placeholder="10/2025" value={item.issueDate} onChange={change('issueDate')} limit={50} />
        <Input label="Điểm hoặc xếp loại" value={item.score} onChange={change('score')} limit={50} />
        <Input label="Liên kết xác thực" placeholder="https://…" value={item.verificationUrl} onChange={change('verificationUrl')} limit={2048} />
      </div>
      <MediaField label="Ảnh chứng chỉ" alt={item.name} value={item.imageUrl ?? ''} onChange={change('imageUrl')} />
      <MediaField
        label="Tệp PDF chứng chỉ (tùy chọn)"
        alt={item.name}
        accept="application/pdf"
        placeholder="/certificates/… hoặc https://…"
        value={item.pdfUrl ?? ''}
        onChange={change('pdfUrl')}
      />
    </div>
  );
}

function rowsOf(items: Credential[]) {
  return items.map((item, id) => ({ id, item }));
}

export function CredentialsEditor({ kind, items }: Props) {
  const [rows, setRows] = useState(() => rowsOf(items));
  const nextId = useRef(rows.length);
  const isSchool = kind === 'education';
  const title = isSchool ? 'Học vấn' : 'Chứng chỉ';
  const changes = isSchool
    ? { education: rows.map(row => row.item as EducationItem) }
    : { certificates: rows.map(row => row.item as CertificateItem) };

  function addItem() {
    const item = isSchool
      ? { institution: '', major: '', degree: '', period: '', gpa: '' }
      : { name: '', issuer: '', issueDate: '', score: '' };
    const id = nextId.current++;
    setRows([...rows, { id, item }]);
    requestAnimationFrame(() => document.getElementById(`record-${id}`)?.querySelector('input')?.focus());
  }

  return (
    <ProfileSectionForm
      title={title}
      subtitle="Các mục xuất hiện theo thứ tự này trên trang chủ và trang giới thiệu."
      changes={changes}
      onReset={saved => setRows(rowsOf(saved.education ?? saved.certificates ?? []))}
    >
      <div className={styles.records}>
        {rows.map(({ id, item }, index) => {
          const name = ('institution' in item ? item.institution : item.name) || `${title} mới`;
          const update = (next: Credential) => setRows(rows.map(row => row.id === id ? { id, item: next } : row));
          return (
            <section key={id} id={`record-${id}`} className="admin-card">
              <div className={styles.recordHeader}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h2>{name}</h2>
                <RowActions name={name} index={index} count={rows.length}
                  onMove={offset => setRows(moveItem(rows, index, offset))}
                  onRemove={() => setRows(rows.filter(row => row.id !== id))} />
              </div>
              {'institution' in item
                ? <EducationFields item={item} update={update} />
                : <CertificateFields item={item} update={update} />}
            </section>
          );
        })}
        <button type="button" className={styles.add} onClick={addItem}>
          <span aria-hidden="true">+</span>
          {isSchool ? 'Thêm quá trình học' : 'Thêm chứng chỉ'}
        </button>
      </div>
    </ProfileSectionForm>
  );
}
