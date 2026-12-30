'use client';

import { useState } from 'react';
import { TechIcon } from '@/components/tech-icon';
import { skillGroups } from '@/lib/profile-content';
import { skillIcons } from '@/lib/skill-icons';
import type { CategorizedSkills } from '@/lib/types';
import { moveItem, ProfileSectionForm, RowActions } from './profile-section-form';
import styles from './profile-sections.module.css';

type Group = keyof CategorizedSkills;
const allIcons = Object.values(skillIcons).flat();

export function SkillsEditor({ groups, hidden }: { groups: CategorizedSkills; hidden: string[] }) {
  const [categories, setCategories] = useState(groups);
  const [hiddenSkills, setHidden] = useState(hidden);
  const [active, setActive] = useState<Group>('frontend');
  const [query, setQuery] = useState('');
  const current = categories[active];
  const selected = skillGroups.find((group) => group.id === active)!;
  const allNames = skillGroups.flatMap(({ id }) => categories[id]);
  const visible = allNames.filter((name) => !hiddenSkills.includes(name));
  const term = query.trim().toLowerCase();
  const existing = (value: string) => allNames.find((name) => name.toLowerCase() === value.toLowerCase());
  const library = term ? allIcons.filter((name) => name.toLowerCase().includes(term)) : skillIcons[active];
  const exact = library.find((name) => name.toLowerCase() === term);
  const newName = exact ?? query.trim();
  const canAdd = newName && !existing(newName) && allNames.length < 300;

  function update(names: string[]) {
    setCategories({ ...categories, [active]: names });
  }

  function add(name: string) {
    if (!name || existing(name) || allNames.length >= 300) return;
    update([...current, name]);
    setQuery('');
  }

  function toggle(name: string) {
    setHidden(
      hiddenSkills.includes(name)
        ? hiddenSkills.filter((item) => item !== name)
        : [...hiddenSkills, name]
    );
  }

  function showAllInGroup() {
    const groupSet = new Set(current);
    setHidden(hiddenSkills.filter((item) => !groupSet.has(item)));
  }

  function hideAllInGroup() {
    const merged = new Set([...hiddenSkills, ...current]);
    setHidden(Array.from(merged));
  }

  return (
    <ProfileSectionForm
      title="Kỹ năng & Biểu tượng Công nghệ"
      subtitle={`${visible.length} kỹ năng đang hiển thị · ${allNames.length - visible.length} kỹ năng đang ẩn trên Trang chủ và trang Về tôi`}
      changes={{ skillsCategorized: categories, skills: visible, hiddenSkills }}
      onReset={(saved) => {
        if (saved.skillsCategorized) setCategories(saved.skillsCategorized);
        if (saved.hiddenSkills) setHidden(saved.hiddenSkills);
      }}
    >
      <div className={styles.tabs} role="group" aria-label="Nhóm kỹ năng">
        {skillGroups.map(({ id, vi }) => (
          <button
            type="button"
            key={id}
            aria-pressed={id === active}
            onClick={() => {
              setActive(id);
              setQuery('');
            }}
          >
            {vi} <span>{categories[id].length}</span>
          </button>
        ))}
      </div>

      <div className={styles.columns}>
        <section className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <h2>{selected.vi}</h2>
            {current.length > 0 && (
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="button button-outline"
                  style={{ padding: '5px 10px', fontSize: '12px', minHeight: '30px' }}
                  onClick={showAllInGroup}
                >
                  Hiện tất cả
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  style={{ padding: '5px 10px', fontSize: '12px', minHeight: '30px' }}
                  onClick={hideAllInGroup}
                >
                  Ẩn nhóm này
                </button>
              </div>
            )}
          </div>
          <p className={styles.hint}>
            Gạt công tắc để <strong>Hiện / Ẩn</strong> kỹ năng mà không cần xóa, hoặc dùng mũi tên để đổi thứ tự hiển thị.
          </p>
          {current.length === 0 && (
            <p className={styles.empty}>Nhóm này chưa có kỹ năng nào. Bấm chọn một biểu tượng ở khung bên phải để thêm.</p>
          )}
          <ul className={styles.list}>
            {current.map((name, index) => {
              const enabled = !hiddenSkills.includes(name);
              return (
                <li key={name} className={styles.skill} data-visible={enabled}>
                  <span className={styles.skillIcon} aria-hidden="true">
                    <TechIcon name={name} />
                  </span>
                  <span className={styles.skillName}>
                    {name}
                    <small style={{ display: 'block', fontSize: '11.5px', fontWeight: 500, color: enabled ? '#059669' : 'var(--a-muted)' }}>
                      {enabled ? '● Đang hiển thị' : '○ Đang ẩn khỏi website'}
                    </small>
                  </span>
                  <button
                    className={styles.toggle}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={`Hiển thị ${name}`}
                    title={enabled ? 'Bấm để ẩn khỏi portfolio' : 'Bấm để hiển thị trên portfolio'}
                    onClick={() => toggle(name)}
                  >
                    <span />
                  </button>
                  <RowActions
                    name={name}
                    index={index}
                    count={current.length}
                    onMove={(offset) => update(moveItem(current, index, offset))}
                    onRemove={() => {
                      update(current.filter((_, position) => position !== index));
                      setHidden(hiddenSkills.filter((item) => item !== name));
                    }}
                  />
                </li>
              );
            })}
          </ul>
        </section>

        <section className="admin-card">
          <h2>Kho Icon Công nghệ có sẵn</h2>
          <p className={styles.hint}>
            Bấm vào icon để <strong>Thêm</strong> vào {selected.vi}, hoặc bấm lại vào icon đã có để <strong>Ẩn / Hiện</strong> nhanh.
          </p>
          <div className={styles.search}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              type="search"
              value={query}
              maxLength={50}
              placeholder="Tìm icon có sẵn hoặc gõ tên kỹ năng mới…"
              aria-label="Tìm biểu tượng hoặc nhập tên kỹ năng"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
                event.preventDefault();
                if (canAdd) add(newName);
              }}
            />
          </div>
          {allNames.length >= 300 && <p className={styles.hint}>Đã đạt giới hạn 300 kỹ năng.</p>}
          {canAdd && !exact && (
            <button type="button" className={styles.custom} onClick={() => add(newName)}>
              <TechIcon name={newName} /> + Thêm kỹ năng mới &ldquo;{newName}&rdquo;
            </button>
          )}
          <div className={styles.library}>
            {library.map((name) => {
              const present = existing(name);
              const isHidden = present && hiddenSkills.includes(present);
              const action = isHidden ? 'Hiện lại' : present ? 'Ẩn kỹ năng' : 'Thêm';
              return (
                <button
                  type="button"
                  key={name}
                  disabled={!present && allNames.length >= 300}
                  title={`${action}: ${name}`}
                  aria-label={`${action} ${name}`}
                  data-added={Boolean(present && !isHidden)}
                  style={isHidden ? { opacity: 0.58, borderStyle: 'dashed' } : undefined}
                  onClick={() => (present ? toggle(present) : add(name))}
                >
                  <span className={styles.indicator} aria-hidden="true">
                    {isHidden ? 'Ẩn' : present ? '✓' : '+'}
                  </span>
                  <TechIcon name={name} />
                  <span>{name}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </ProfileSectionForm>
  );
}
