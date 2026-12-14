'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/language-context';

type LoadingScope = 'site' | 'project';

const loadingCopy = {
  vi: {
    tagSite: 'HỒ SƠ NĂNG LỰC',
    tagProject: 'HỒ SƠ DỰ ÁN',
    name: 'Nguyễn Hoàng Huynh',
    site: 'Đang đồng bộ giao diện',
    project: 'Đang mở thông tin chi tiết dự án',
  },
  en: {
    tagSite: 'PORTFOLIO',
    tagProject: 'PROJECT SHOWCASE',
    name: 'Nguyen Hoang Huynh',
    site: 'Preparing interface',
    project: 'Loading project overview',
  },
  zh: {
    tagSite: '个人作品集',
    tagProject: '项目详情',
    name: '阮黄兄',
    site: '正在准备页面',
    project: '正在载入项目概览',
  },
} as const;

export function ProjectLoadingView({
  scope,
  transition = false,
}: {
  scope: LoadingScope;
  transition?: boolean;
}) {
  const { lang } = useLanguage();
  const copy = loadingCopy[lang];
  const Container = transition ? 'div' : 'main';

  return (
    <Container
      id={transition ? undefined : 'main-content'}
      className="hh-route-loading"
      data-loading-scope={scope}
      data-loading-variant={transition ? 'transition' : 'page'}
      lang={lang === 'zh' ? 'zh-CN' : lang}
    >
      {/* Top viewport precision progress line */}
      <div className="hh-route-topbar" aria-hidden="true">
        <span className="hh-route-topbar-bar" />
      </div>

      <div className="hh-route-loading-panel">
        <div className="hh-route-loading-header">
          <span className="hh-route-loading-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 7V25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M6 16H16" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M16 7V25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M16 16H26" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M26 7V25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          </span>
          <div className="hh-route-loading-meta">
            <span className="hh-route-loading-tag">
              {scope === 'project' ? copy.tagProject : copy.tagSite}
            </span>
            <p className="hh-route-loading-name" data-script={lang}>
              {copy.name}
            </p>
          </div>
          <span className="hh-route-loading-spinner" aria-hidden="true" />
        </div>

        <div className="hh-route-loading-footer">
          <p role="status" aria-live="polite" className="hh-route-loading-message">
            {copy[scope]}
          </p>
          <div className="hh-route-loading-progress" aria-hidden="true">
            <span />
          </div>
        </div>
      </div>
    </Container>
  );
}

const ProjectLoadingContext = createContext(() => {});

export function useProjectLoading() {
  return useContext(ProjectLoadingContext);
}

export function ProjectLoadingProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [pendingState, setPendingState] = useState<{ from: string; scope: LoadingScope } | null>(null);
  const safetyTimer = useRef<number | undefined>(undefined);

  const hide = useCallback(() => {
    window.clearTimeout(safetyTimer.current);
    setPendingState(null);
  }, []);

  const show = useCallback(
    (scope: LoadingScope = 'project') => {
      window.clearTimeout(safetyTimer.current);
      setPendingState({ from: pathname, scope });
      safetyTimer.current = window.setTimeout(hide, 6000);
    },
    [hide, pathname]
  );

  const showProject = useCallback(() => {
    show('project');
  }, [show]);

  useEffect(() => {
    if (pendingState !== null && pendingState.from !== pathname) {
      hide();
    }
  }, [hide, pathname, pendingState]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (
        !(link instanceof HTMLAnchorElement) ||
        (link.target && link.target !== '_self') ||
        link.hasAttribute('download')
      ) {
        return;
      }
      if (link.origin !== window.location.origin) return;
      // Ignore same-page hash jumps
      if (link.pathname === pathname) return;

      if (/^\/projects\/[^/]+\/?$/.test(link.pathname)) {
        show('project');
      } else if (/^\/(about|projects|contact)?\/?$/.test(link.pathname)) {
        show('site');
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };

    document.addEventListener('click', handleClick, true);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [hide, pathname, show]);

  useEffect(() => () => window.clearTimeout(safetyTimer.current), []);

  return (
    <ProjectLoadingContext.Provider value={showProject}>
      {children}
      {pendingState !== null && pendingState.from === pathname && (
        <ProjectLoadingView scope={pendingState.scope} transition />
      )}
    </ProjectLoadingContext.Provider>
  );
}
