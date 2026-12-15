import { useRef, useState, type ReactNode } from 'react';
import { MediaField, uploadImage } from '@/components/admin/media-field';
import { chapter, feature, photo, validUrl, type Chapter, type Feature, type Language, type Photo } from './project-editor-data';
import { EditorField, localizedFields } from './project-language-fields';
import styles from './project-editor.module.css';

type ListProps<T> = {
  items: T[];
  onChange: (items: T[]) => void;
  language: Language;
  onBusyChange: (busy: boolean) => void;
};

function ItemList<T extends { id: string }>({
  items, onChange, label, add, render, actions, empty,
}: Pick<ListProps<T>, 'items' | 'onChange'> & {
  label: string;
  add: () => T;
  render: (item: T, update: (item: T) => void) => ReactNode;
  actions?: ReactNode;
  empty: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  function move(index: number, target: number) {
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }
  function append() {
    onChange([...items, add()]);
    requestAnimationFrame(() => list.current?.lastElementChild?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  }
  const addButton = <button type="button" className="button button-outline" onClick={append}>+ Thêm {label.toLowerCase()}</button>;

  return (
    <div className="form-stack">
      <div className={styles.row}>
        <h2>{label} <span className={styles.count}>{items.length}</span></h2>
        <div className={styles.actions}>
          {actions}
          {addButton}
        </div>
      </div>
      {!items.length && <div className={styles.empty}>{empty}</div>}
      <div className={styles.list} ref={list}>
        {items.map((item, i) => (
          <section key={item.id} className={styles.item}>
            <div className={styles.row}>
              <h3>{label} {String(i + 1).padStart(2, '0')}</h3>
              <div className={styles.sort}>
                <button type="button" disabled={i === 0} aria-label={'Đưa ' + label + ' ' + (i + 1) + ' lên'}
                  onClick={() => move(i, i - 1)}>↑</button>
                <button type="button" disabled={i === items.length - 1} aria-label={'Đưa ' + label + ' ' + (i + 1) + ' xuống'}
                  onClick={() => move(i, i + 1)}>↓</button>
                <button type="button" className={styles.remove} aria-label={'Xóa ' + label + ' ' + (i + 1)}
                  onClick={() => {
                    if (window.confirm('Xóa ' + label.toLowerCase() + ' ' + (i + 1) + ' (cả bản Tiếng Việt & Tiếng Anh) khỏi dự án?')) {
                      onChange(items.filter((_, index) => i !== index));
                    }
                  }}>Xóa</button>
              </div>
            </div>
            {render(item, (next) => onChange(items.map((entry, index) => index === i ? next : entry)))}
          </section>
        ))}
      </div>
      {items.length > 1 && <div>{addButton}</div>}
    </div>
  );
}

export function Features({ items, onChange, language, onBusyChange }: ListProps<Feature>) {
  return (
    <ItemList
      items={items}
      onChange={onChange}
      label="Chức năng"
      add={() => feature()}
      empty="Chưa có chức năng nào. Hãy bấm '+ Thêm chức năng' để mô tả từng tính năng cốt lõi kèm hình ảnh minh họa và chú thích."
      render={(item, update) => {
        const field = localizedFields(item, language, (text) => update({ ...item, [language]: text }));
        return (
          <>
            <div className="form-grid">
              {field('title', 'Tên chức năng *', 200, undefined, 'Ví dụ: Sơ đồ chọn ghế thời gian thực')}
              {field('category', 'Nhãn / Nhóm chức năng (tùy chọn)', 100, undefined, 'Ví dụ: Đặt vé Realtime')}
            </div>

            {field('description', 'Mô tả chi tiết chức năng *', 10000, 3, 'Giải thích rõ chức năng này hoạt động ra sao và mang lại tiện ích gì cho người dùng')}

            <div
              style={{
                padding: '14px 16px',
                borderRadius: '12px',
                border: '1px solid var(--a-border)',
                background: 'var(--a-bg)',
                display: 'grid',
                gap: '14px',
              }}
            >
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={item.showImage}
                  onChange={(e) =>
                    update({
                      ...item,
                      showImage: e.target.checked,
                      url: e.target.checked ? item.url : '',
                    })
                  }
                />
                <span>
                  Đính kèm hình ảnh minh họa &amp; chú thích cho chức năng này
                  <small style={{ display: 'block', fontWeight: 400, marginTop: '2px' }}>
                    Bỏ chọn nếu chức năng này chỉ hiển thị mô tả chữ, không cần ảnh chụp màn hình.
                  </small>
                </span>
              </label>

              {item.showImage && (
                <>
                  <MediaField
                    label="Hình ảnh giao diện của chức năng"
                    value={item.url}
                    onBusyChange={onBusyChange}
                    alt={item.vi.screenshotAlt || item.vi.screenshotCaption || item.vi.title}
                    onChange={(url) => update({ ...item, url, showImage: true })}
                  />
                  <div className="form-grid">
                    {field(
                      'screenshotCaption',
                      'Chú thích hiển thị dưới hình ảnh chức năng',
                      300,
                      undefined,
                      'Ví dụ: Màn hình chọn khu vực ghế VIP cập nhật tức thì qua Socket.IO'
                    )}
                    {field(
                      'screenshotAlt',
                      'Mô tả thay thế ảnh (Alt SEO)',
                      200,
                      undefined,
                      'Mô tả ngắn gọn nội dung bức ảnh'
                    )}
                  </div>
                </>
              )}
            </div>
          </>
        );
      }}
    />
  );
}

function BatchPhotos({ items, onChange, onBusyChange }: Omit<ListProps<Photo>, 'language'>) {
  const input = useRef<HTMLInputElement>(null);
  const [showLinks, setShowLinks] = useState(false);
  const [links, setLinks] = useState('');
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');

  async function upload(files: File[]) {
    if (!files.length) return;
    onBusyChange(true);
    setError('');
    const added: Photo[] = [];
    const failed: string[] = [];
    try {
      for (const [index, file] of files.entries()) {
        setProgress('Đang tải ' + (index + 1) + '/' + files.length + '…');
        try {
          added.push(photo(await uploadImage(file)));
        } catch (err) {
          failed.push(file.name + ' • ' + (err instanceof Error ? err.message : 'Tải lên thất bại.'));
        }
      }
      if (added.length) onChange([...items, ...added]);
      setError(failed.join('\n'));
    } finally {
      setProgress('');
      onBusyChange(false);
    }
  }

  function addLinks() {
    const urls = links.split(/\r?\n/).map((url) => url.trim()).filter(Boolean);
    const invalid = urls.findIndex((url) => !validUrl(url));
    if (invalid >= 0) {
      setError('Kiểm tra dòng ' + (invalid + 1) + '. Dùng liên kết HTTPS hoặc đường dẫn bắt đầu bằng /.');
      return;
    }
    onChange([...items, ...urls.map((url) => photo(url))]);
    setLinks('');
    setError('');
    setShowLinks(false);
  }

  return (
    <>
      <input hidden type="file" multiple ref={input} accept="image/png,image/jpeg,image/webp,image/gif"
        aria-label="Chọn nhiều ảnh từ máy" onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = '';
          void upload(files);
        }} />
      <button type="button" className="button button-outline" onClick={() => input.current?.click()}>
        <span role="status">{progress || 'Tải nhiều ảnh cùng lúc'}</span>
      </button>
      <button type="button" className="button button-outline" aria-expanded={showLinks}
        onClick={() => { setShowLinks(!showLinks); setError(''); }}>Dán danh sách link</button>
      {showLinks && (
        <div className={styles.batch}>
          <EditorField label="Mỗi dòng một đường dẫn ảnh" rows={4} value={links} onChange={setLinks}
            placeholder={'https://example.com/anh-1.webp\n/projects/anh-2.png'} />
          <button type="button" className="button button-dark" disabled={!links.trim()} onClick={addLinks}>Thêm tất cả ảnh</button>
        </div>
      )}
      {error && <div className={styles.feedback} role="alert">{error}</div>}
    </>
  );
}

export function Photos({ items, onChange, language, onBusyChange }: ListProps<Photo>) {
  return (
    <ItemList items={items} onChange={onChange} label="Ảnh giao diện" add={() => photo()}
      actions={<BatchPhotos items={items} onChange={onChange} onBusyChange={onBusyChange} />}
      empty="Chưa có ảnh trong thư viện dự án. Bạn có thể tải từ máy, chọn từ thư viện hoặc dán đường dẫn ảnh."
      render={(item, update) => {
        const field = localizedFields(item, language, (text) => update({ ...item, [language]: text }));
        return (
          <>
            <MediaField label="Hình ảnh màn hình" value={item.url} onBusyChange={onBusyChange}
              alt={item.vi.alt || item.vi.caption} onChange={(url) => update({ ...item, url })} />
            <div className="form-grid">
              {field('caption', 'Chú thích hiển thị dưới ảnh', 300, undefined, 'Ví dụ: Trang chủ đặt lịch hẹn trực tuyến')}
              {field('alt', 'Mô tả thay thế (Alt SEO)', 200, undefined, 'Mô tả ngắn gọn nội dung ảnh')}
            </div>
            {field('description', 'Thuyết minh chi tiết khi phóng to ảnh (tùy chọn)', 1000, 2)}
          </>
        );
      }} />
  );
}

export function Chapters({ items, onChange, language, onBusyChange }: ListProps<Chapter>) {
  return (
    <ItemList items={items} onChange={onChange} label="Chương chi tiết" add={() => chapter(items.length)}
      empty="Mục nâng cao (tùy chọn): Thêm các chương phân tích kiến trúc hoặc quy trình kỹ thuật chuyên sâu."
      render={(item, update) => {
        const field = localizedFields(item, language, (text) => update({ ...item, [language]: text }));
        return (
          <>
            <div className={styles.chapterTitle}>
              <EditorField label="Số thứ tự" value={item.number} maxLength={20} onChange={(number) => update({ ...item, number })} />
              {field('title', 'Tiêu đề chương', 200)}
            </div>
            {field('content', 'Nội dung thuyết minh', 100000, 4)}
            {field('technicalNotes', 'Điểm nhấn kỹ thuật (mỗi dòng một ý)', 100000, 3)}
            <Photos items={item.photos} language={language} onBusyChange={onBusyChange}
              onChange={(photos) => update({ ...item, photos })} />
          </>
        );
      }} />
  );
}
