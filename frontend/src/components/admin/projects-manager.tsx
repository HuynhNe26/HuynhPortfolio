'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getCaseStudyReportUrl, getEditableProjectTranslation, isPublicLiveUrl, isRealWorldProject } from '@/lib/project-translations';
import type { Project } from '@/lib/types';
import styles from './admin-workspace.module.css';

type FilterKind = 'all' | 'real' | 'academic' | 'published' | 'draft' | 'featured';

function hasEnglishTranslation(project: Project): boolean {
  const en = getEditableProjectTranslation(project, 'en');
  return Boolean(en.title?.trim() || en.summary?.trim() || en.problem?.trim() || en.features?.length);
}

export function ProjectsManager({ initialProjects }: { initialProjects: Project[] }) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [filter, setFilter] = useState<FilterKind>('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const realCount = projects.filter((p) => isRealWorldProject(p.slug, p.projectType)).length;
  const academicCount = projects.length - realCount;
  const publishedCount = projects.filter((p) => p.published).length;
  const draftCount = projects.length - publishedCount;
  const featuredCount = projects.filter((p) => p.featured).length;
  const bilingualCount = projects.filter(hasEnglishTranslation).length;

  const normalizedQuery = search.trim().toLowerCase();
  const filtered = projects.filter((project) => {
    const isReal = isRealWorldProject(project.slug, project.projectType);
    if (filter === 'real' && !isReal) return false;
    if (filter === 'academic' && isReal) return false;
    if (filter === 'published' && !project.published) return false;
    if (filter === 'draft' && project.published) return false;
    if (filter === 'featured' && !project.featured) return false;

    if (!normalizedQuery) return true;
    const enTitle = getEditableProjectTranslation(project, 'en').title || '';
    return (
      project.title.toLowerCase().includes(normalizedQuery) ||
      enTitle.toLowerCase().includes(normalizedQuery) ||
      project.slug.toLowerCase().includes(normalizedQuery) ||
      project.category.toLowerCase().includes(normalizedQuery) ||
      project.technologies.some((t) => t.toLowerCase().includes(normalizedQuery))
    );
  });

  async function patchProject(
    project: Project,
    changes: { published?: boolean; featured?: boolean; detailEnabled?: boolean; comingSoon?: boolean; order?: number },
    successMsg: string
  ) {
    if (project._id.startsWith('default-')) {
      setError('Dự án mẫu chưa lưu vào cơ sở dữ liệu. Hãy bấm "Chỉnh sửa" và lưu dự án trước.');
      return;
    }
    setBusyId(project._id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/projects/${encodeURIComponent(project._id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const fields = Object.values((data.fields ?? {}) as Record<string, string[]>).flat();
        throw new Error(fields[0] || data.error || 'Không thể cập nhật trạng thái dự án.');
      }
      setProjects((current) =>
        current.map((item) => (item._id === project._id ? { ...item, ...changes } : item))
      );
      setNotice(successMsg);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setBusyId(null);
    }
  }

  async function moveOrder(indexInFiltered: number, direction: -1 | 1) {
    const targetIdx = indexInFiltered + direction;
    if (targetIdx < 0 || targetIdx >= filtered.length) return;
    const first = filtered[indexInFiltered];
    const second = filtered[targetIdx];
    if (first._id.startsWith('default-') || second._id.startsWith('default-')) return;

    const firstOrder = projects.findIndex((p) => p._id === first._id) + 1;
    const secondOrder = projects.findIndex((p) => p._id === second._id) + 1;

    setBusyId(first._id);
    setError('');
    setNotice('');
    try {
      await Promise.all([
        fetch(`/api/admin/projects/${encodeURIComponent(first._id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: secondOrder }),
        }),
        fetch(`/api/admin/projects/${encodeURIComponent(second._id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: firstOrder }),
        }),
      ]);

      const next = [...projects];
      const idxA = next.findIndex((p) => p._id === first._id);
      const idxB = next.findIndex((p) => p._id === second._id);
      if (idxA >= 0 && idxB >= 0) {
        [next[idxA], next[idxB]] = [next[idxB], next[idxA]];
        setProjects(next.map((item, idx) => ({ ...item, order: idx + 1 })));
      }
      setNotice(`Đã cập nhật vị trí hiển thị của "${first.title}".`);
      router.refresh();
    } catch {
      setError('Không thể đổi thứ tự hiển thị. Vui lòng thử lại.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(project: Project) {
    if (project._id.startsWith('default-')) return;
    if (!window.confirm(`Xóa vĩnh viễn dự án "${project.title}" (cả bản Tiếng Việt & Tiếng Anh)? Thao tác này không thể hoàn tác.`)) {
      return;
    }
    setBusyId(project._id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/projects/${encodeURIComponent(project._id)}`, {
        method: 'DELETE',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Không thể xóa dự án.');
      }
      setProjects((current) => current.filter((item) => item._id !== project._id));
      setNotice(`Đã xóa dự án "${project.title}".`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setBusyId(null);
    }
  }

  const tabs: Array<{ id: FilterKind; label: string; count: number }> = [
    { id: 'all', label: 'Tất cả', count: projects.length },
    { id: 'real', label: 'Dự án thực tế', count: realCount },
    { id: 'academic', label: 'Dự án học tập', count: academicCount },
    { id: 'published', label: 'Đã xuất bản', count: publishedCount },
    { id: 'draft', label: 'Bản nháp', count: draftCount },
    { id: 'featured', label: '★ Nổi bật', count: featuredCount },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>QUẢN LÝ DANH MỤC SẢN PHẨM</p>
          <h1>Dự án Portfolio (VI / EN)</h1>
          <p className={styles.subtitle}>
            Quản lý dự án thực tế &amp; dự án học tập, bật tắt nhanh trạng thái hiển thị và biên tập nội dung song ngữ Việt – Anh.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/#projects" target="_blank" rel="noreferrer" className="button button-outline">
            Xem trên trang chủ ↗
          </Link>
          <Link href="/admin/projects/new" className="button button-dark">
            + Thêm dự án mới
          </Link>
        </div>
      </div>

      <div className={styles.metricsBar}>
        <div className={styles.metricBox}>
          <strong>{projects.length}</strong>
          <span>Tổng số dự án</span>
        </div>
        <div className={styles.metricBox}>
          <strong>{realCount}</strong>
          <span>Dự án thực tế</span>
        </div>
        <div className={styles.metricBox}>
          <strong>{academicCount}</strong>
          <span>Dự án học tập</span>
        </div>
        <div className={styles.metricBox}>
          <strong>{publishedCount}</strong>
          <span>Đang công khai</span>
        </div>
        <div className={styles.metricBox}>
          <strong>{bilingualCount}/{projects.length}</strong>
          <span>Song ngữ VI + EN</span>
        </div>
      </div>

      <div className={styles.controlsBar}>
        <div className={styles.filterTabs} role="group" aria-label="Bộ lọc dự án">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={styles.filterTab}
              aria-pressed={filter === tab.id}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
              <span className={styles.filterCount}>{tab.count}</span>
            </button>
          ))}
        </div>

        <input
          type="search"
          className={styles.searchInput}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên dự án, slug, công nghệ…"
          aria-label="Tìm kiếm dự án"
        />
      </div>

      {error && <p className={styles.alertError} role="alert">{error}</p>}
      {notice && <p className={styles.alertSuccess} role="status">{notice}</p>}

      {filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <h3>Không tìm thấy dự án phù hợp</h3>
          <p>Hãy thử đổi bộ lọc hoặc bấm &ldquo;+ Thêm dự án mới&rdquo; để khởi tạo dự án song ngữ Việt – Anh.</p>
        </div>
      ) : (
        <div className={styles.projectList}>
          {filtered.map((project, index) => {
            const isReal = isRealWorldProject(project.slug, project.projectType);
            const hasEn = hasEnglishTranslation(project);
            const enTitle = getEditableProjectTranslation(project, 'en').title;
            const reportLink = getCaseStudyReportUrl(project.reportUrl);
            const hasLive = isPublicLiveUrl(project.liveUrl, project.slug);
            const hasSource = isPublicLiveUrl(project.sourceUrl);
            const featuresCount = project.features?.length ?? 0;
            const galleryCount = project.gallery?.length ?? 0;
            const isBusy = busyId === project._id;

            return (
              <article
                key={project._id}
                className={`${styles.projectCard} ${!project.published ? styles.projectCardDraft : ''}`}
              >
                {/* TIER 1: Clean Thumbnail + Spacious Title/Meta + Compact Primary Actions */}
                <div className={styles.projectCardMain}>
                  <Link href={`/admin/projects/${project._id}`} className={styles.projectThumbWrap}>
                    {project.coverUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={project.coverUrl} alt={project.title} className={styles.projectThumb} loading="lazy" />
                    ) : (
                      <span className={styles.projectThumbPlaceholder}>Chưa có ảnh bìa</span>
                    )}
                    <span className={styles.orderTag}>#{project.order ?? index + 1}</span>
                    <span className={`${styles.thumbStatusDot} ${project.published ? styles.thumbStatusLive : styles.thumbStatusDraft}`}>
                      {project.published ? 'Công khai' : 'Bản nháp'}
                    </span>
                  </Link>

                  <div className={styles.projectMain}>
                    <div className={styles.badgeRow}>
                      <span className={`${styles.pill} ${isReal ? styles.pillBlue : styles.pillViolet}`}>
                        {isReal ? 'Dự án thực tế' : 'Dự án học tập'}
                      </span>
                      <span className={`${styles.pill} ${project.comingSoon ? styles.pillAmber : project.status === 'Ongoing' ? styles.pillBlue : ''}`}>
                        {project.comingSoon
                          ? 'Sắp ra mắt'
                          : project.status === 'Ongoing'
                            ? 'Đang phát triển'
                            : 'Hoàn thành'}
                      </span>
                      <span className={`${styles.pill} ${hasEn ? styles.pillGreen : ''}`}>
                        {hasEn ? 'VI · EN ✓' : 'Chỉ VI'}
                      </span>
                    </div>

                    <h2 className={styles.projectTitle}>
                      <Link href={`/admin/projects/${project._id}`}>{project.title}</Link>
                    </h2>

                    {enTitle && enTitle !== project.title && (
                      <p className={styles.projectEnTitle}>EN: {enTitle}</p>
                    )}

                    <p className={styles.projectMeta}>
                      <span>{project.category || 'Chưa phân loại'}</span>
                      <span className={styles.metaDot}>·</span>
                      <span>{project.timeline || project.year}</span>
                      <span className={styles.metaDot}>·</span>
                      <span>
                        <span className={styles.metaStrong}>{featuresCount}</span> chức năng
                      </span>
                      <span className={styles.metaDot}>·</span>
                      <span>
                        <span className={styles.metaStrong}>{galleryCount}</span> ảnh
                      </span>
                      {hasLive && (
                        <>
                          <span className={styles.metaDot}>·</span>
                          <span className={styles.inventoryActive}>✓ Link Web</span>
                        </>
                      )}
                      {reportLink && (
                        <>
                          <span className={styles.metaDot}>·</span>
                          <span className={styles.inventoryActive}>✓ Báo cáo</span>
                        </>
                      )}
                      {hasSource && (
                        <>
                          <span className={styles.metaDot}>·</span>
                          <span className={styles.inventoryActive}>✓ GitHub</span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className={styles.projectPrimaryActions}>
                    <div className={styles.reorderPair} role="group" aria-label="Sắp xếp vị trí">
                      <button
                        type="button"
                        className={styles.reorderBtn}
                        title="Đưa dự án lên trên"
                        aria-label={`Đưa ${project.title} lên trên`}
                        disabled={isBusy || index === 0}
                        onClick={() => void moveOrder(index, -1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className={styles.reorderBtn}
                        title="Đưa dự án xuống dưới"
                        aria-label={`Đưa ${project.title} xuống dưới`}
                        disabled={isBusy || index === filtered.length - 1}
                        onClick={() => void moveOrder(index, 1)}
                      >
                        ↓
                      </button>
                    </div>

                    {project.published && project.detailEnabled && !project.comingSoon && (
                      <Link
                        href={`/projects/${project.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.smallBtn}
                        title="Mở trang chi tiết công khai"
                      >
                        Xem ↗
                      </Link>
                    )}

                    <Link
                      href={`/admin/projects/${project._id}`}
                      className={`${styles.smallBtn} ${styles.primarySmallBtn}`}
                    >
                      Chỉnh sửa
                    </Link>

                    <button
                      type="button"
                      className={`${styles.smallBtn} ${styles.dangerSmallBtn}`}
                      disabled={isBusy}
                      onClick={() => void handleDelete(project)}
                    >
                      Xóa
                    </button>
                  </div>
                </div>

                {/* TIER 2: Aligned Quick-Toggle Bar (Zero duplicated pills or cluttered buttons) */}
                <div className={styles.projectControlBar}>
                  <button
                    type="button"
                    className={`${styles.quickToggle} ${project.published ? styles.quickToggleOnGreen : ''}`}
                    disabled={isBusy}
                    aria-pressed={project.published}
                    onClick={() =>
                      void patchProject(
                        project,
                        { published: !project.published },
                        project.published
                          ? `Đã chuyển "${project.title}" về bản nháp.`
                          : `Đã xuất bản công khai "${project.title}".`
                      )
                    }
                  >
                    <span className={styles.quickToggleText}>
                      <span className={styles.quickToggleLabel}>Trạng thái hiển thị</span>
                      <span className={styles.quickToggleState}>{project.published ? 'Đang công khai' : 'Đang ẩn (nháp)'}</span>
                    </span>
                    <span className={styles.toggleTrack} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className={`${styles.quickToggle} ${project.featured ? styles.quickToggleOnAmber : ''}`}
                    disabled={isBusy}
                    aria-pressed={project.featured}
                    onClick={() =>
                      void patchProject(
                        project,
                        { featured: !project.featured },
                        project.featured
                          ? `Đã bỏ đánh dấu nổi bật cho "${project.title}".`
                          : `Đã đánh dấu nổi bật cho "${project.title}".`
                      )
                    }
                  >
                    <span className={styles.quickToggleText}>
                      <span className={styles.quickToggleLabel}>Dự án nổi bật</span>
                      <span className={styles.quickToggleState}>{project.featured ? '★ Đang bật' : 'Không nổi bật'}</span>
                    </span>
                    <span className={styles.toggleTrack} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className={`${styles.quickToggle} ${project.comingSoon ? styles.quickToggleOnAmber : ''}`}
                    disabled={isBusy}
                    aria-pressed={Boolean(project.comingSoon)}
                    onClick={() =>
                      void patchProject(
                        project,
                        { comingSoon: !project.comingSoon },
                        project.comingSoon
                          ? `Đã chuyển "${project.title}" sang Đã ra mắt.`
                          : `Đã bật chế độ Sắp ra mắt cho "${project.title}".`
                      )
                    }
                  >
                    <span className={styles.quickToggleText}>
                      <span className={styles.quickToggleLabel}>Chế độ ra mắt</span>
                      <span className={styles.quickToggleState}>{project.comingSoon ? '⏳ Sắp ra mắt' : '✓ Đã ra mắt'}</span>
                    </span>
                    <span className={styles.toggleTrack} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className={`${styles.quickToggle} ${project.detailEnabled ? styles.quickToggleOnBlue : ''}`}
                    disabled={isBusy}
                    aria-pressed={Boolean(project.detailEnabled)}
                    onClick={() =>
                      void patchProject(
                        project,
                        { detailEnabled: !project.detailEnabled },
                        project.detailEnabled
                          ? `Đã tắt trang chi tiết của "${project.title}".`
                          : `Đã bật trang chi tiết cho "${project.title}".`
                      )
                    }
                  >
                    <span className={styles.quickToggleText}>
                      <span className={styles.quickToggleLabel}>Trang chi tiết</span>
                      <span className={styles.quickToggleState}>{project.detailEnabled ? 'Đang bật' : 'Đang tắt'}</span>
                    </span>
                    <span className={styles.toggleTrack} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
