import { createRoot } from 'react-dom/client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { releases, statuses } from './releases';
import type { Decision, Release, Status } from './releases';
import { currentStatus, recordReview, resetReviews, useReviews } from './reviews';
import maraAvatar from './assets/images/avatar_mara_voss_1798807308077.jpg';
import jonahAvatar from './assets/images/avatar_jonah_park_1798807306600.jpg';
import priyaAvatar from './assets/images/avatar_priya_hale_1798807307277.jpg';
import ellisAvatar from './assets/images/avatar_ellis_reed_1798807307634.jpg';
import tessAvatar from './assets/images/avatar_tess_lin_1798807309008.jpg';
import noahAvatar from './assets/images/avatar_noah_finch_1798807308045.jpg';
import {
  ApprovedIcon,
  ArrowRightIcon,
  BoardViewIcon,
  BrandMark,
  ChangesIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  DraftIcon,
  FilterIcon,
  ListIcon,
  ListViewIcon,
  MenuIcon,
  OverviewIcon,
  PendingIcon,
  ResetIcon,
  SearchIcon,
} from './icons';
import './styles.css';

const avatarMap: Record<string, string> = {
  'Mara Voss': maraAvatar,
  'Jonah Park': jonahAvatar,
  'Priya Hale': priyaAvatar,
  'Ellis Reed': ellisAvatar,
  'Tess Lin': tessAvatar,
  'Noah Finch': noahAvatar,
};

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

const statusSlugMap: Record<Status, string> = {
  'Pending review': 'pending-review',
  'Changes requested': 'changes-requested',
  Draft: 'drafts',
  Approved: 'approved',
};

const statusLabelMap: Record<Status, string> = {
  'Pending review': 'Pending review',
  'Changes requested': 'Changes requested',
  Draft: 'Drafts',
  Approved: 'Approved',
};

const slugToStatus = new Map<string, Status>(
  statuses.map((status) => [statusSlugMap[status], status]),
);

const primaryStatuses: Status[] = ['Pending review', 'Changes requested'];
const secondaryStatuses: Status[] = ['Draft', 'Approved'];
const kpiOrder: Status[] = ['Pending review', 'Changes requested', 'Draft', 'Approved'];
const boardColumns: Status[] = ['Draft', 'Pending review', 'Changes requested', 'Approved'];

const avatarToneCount = 6;

function avatarToneIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash % avatarToneCount;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function statusIcon(status: Status): ReactNode {
  switch (status) {
    case 'Pending review':
      return <PendingIcon className="nav-icon" />;
    case 'Changes requested':
      return <ChangesIcon className="nav-icon" />;
    case 'Draft':
      return <DraftIcon className="nav-icon" />;
    case 'Approved':
      return <ApprovedIcon className="nav-icon" />;
  }
}

function DateLabel({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormatter.format(new Date(date))}</time>;
}

function StatusBadge({ status, showIcon = false }: { status: Status; showIcon?: boolean }) {
  return (
    <span className="status-badge" data-status={status}>
      {showIcon && status === 'Changes requested' && <ChangesIcon size={12} />}
      {showIcon && status === 'Approved' && <ApprovedIcon size={12} />}
      {showIcon && status === 'Pending review' && <PendingIcon size={12} />}
      <span>{status}</span>
    </span>
  );
}

function Avatar({ name, size = 'md' }: { name: string; size?: 'xs' | 'sm' | 'md' | 'lg' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = avatarMap[name];

  if (src && !imgFailed) {
    return (
      <span className={`avatar avatar-${size} avatar-photo`} aria-hidden="true">
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  return (
    <span
      className={`avatar avatar-${size}`}
      data-tone={avatarToneIndex(name)}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}

function useRoute() {
  const [route, setRoute] = useState(window.location.hash);

  useEffect(() => {
    const update = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return route;
}

interface StatusFilterControlProps {
  value: string;
  onChange: (next: string) => void;
  id?: string;
}

function StatusFilterControl({ value, onChange, id = 'status-filter' }: StatusFilterControlProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div ref={containerRef} className="status-filter-wrap">
      <div className="select-control desktop-only-filter">
        <label className="sr-only" htmlFor={id}>
          Filter by status
        </label>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="select-chevron" size={14} />
      </div>

      <div className="mobile-filter-control">
        <button
          type="button"
          className={`filter-icon-btn${value !== '' ? ' has-active' : ''}`}
          aria-label={value ? `Filter by status: ${value}` : 'Filter by status'}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <FilterIcon size={16} />
          {value !== '' && <span className="filter-active-dot" aria-hidden="true" />}
        </button>

        {menuOpen && (
          <div className="filter-popover" role="menu" aria-label="Filter by status">
            <button
              type="button"
              role="menuitemradio"
              aria-checked={value === ''}
              className={`filter-popover-item${value === '' ? ' is-selected' : ''}`}
              onClick={() => {
                onChange('');
                setMenuOpen(false);
              }}
            >
              <span>All statuses</span>
              {value === '' && <CheckIcon size={14} />}
            </button>
            {statuses.map((status) => (
              <button
                key={status}
                type="button"
                role="menuitemradio"
                aria-checked={value === status}
                className={`filter-popover-item${value === status ? ' is-selected' : ''}`}
                onClick={() => {
                  onChange(status);
                  setMenuOpen(false);
                }}
              >
                <span>{status}</span>
                {value === status && <CheckIcon size={14} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface SidebarContentProps {
  isOverview: boolean;
  isAllReleases: boolean;
  activeStatus: Status | null;
  detailStatus: Status | null;
  totalCount: number;
  counts: Record<Status, number>;
  confirmingReset: boolean;
  onRequestReset: () => void;
  onCancelReset: () => void;
  onConfirmReset: () => void;
  onNavigate?: () => void;
}

function SidebarContent({
  isOverview,
  isAllReleases,
  activeStatus,
  detailStatus,
  totalCount,
  counts,
  confirmingReset,
  onRequestReset,
  onCancelReset,
  onConfirmReset,
  onNavigate,
}: SidebarContentProps) {
  const renderStatusLink = (status: Status) => {
    const isCurrent = activeStatus === status;
    const isContext = !activeStatus && detailStatus === status;
    return (
      <a
        key={status}
        href={`#/status/${statusSlugMap[status]}`}
        className={`nav-link${isContext ? ' is-context' : ''}`}
        aria-current={isCurrent ? 'page' : undefined}
        onClick={onNavigate}
      >
        {statusIcon(status)}
        <span className="nav-label">{statusLabelMap[status]}</span>
        <span className="nav-count">{counts[status]}</span>
      </a>
    );
  };

  return (
    <>
      <nav className="sidebar-nav" aria-label="Primary">
        <div className="nav-group">
          <a
            href="#/"
            className="nav-link"
            aria-current={isOverview ? 'page' : undefined}
            onClick={onNavigate}
          >
            <OverviewIcon className="nav-icon" />
            <span className="nav-label">Overview</span>
          </a>
          <a
            href="#/all"
            className="nav-link"
            aria-current={isAllReleases ? 'page' : undefined}
            onClick={onNavigate}
          >
            <ListIcon className="nav-icon" />
            <span className="nav-label">All releases</span>
            <span className="nav-count">{totalCount}</span>
          </a>
          {primaryStatuses.map(renderStatusLink)}
        </div>

        <div className="nav-divider" role="separator" />

        <div className="nav-group nav-group-secondary">
          {secondaryStatuses.map(renderStatusLink)}
        </div>
      </nav>

      <div className="sidebar-footer">
        {confirmingReset ? (
          <div className="reset-confirm" role="region" aria-label="Confirm reset">
            <p>Reset all saved reviews?</p>
            <div className="reset-confirm-actions">
              <button type="button" className="btn btn-secondary btn-compact" onClick={onCancelReset}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger btn-compact" onClick={onConfirmReset}>
                Reset
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="reset-button" onClick={onRequestReset}>
            <ResetIcon />
            <span>Reset demo data</span>
          </button>
        )}
      </div>
    </>
  );
}

interface ReleaseRowCardProps {
  item: Release;
  status: Status;
}

function ReleaseRowCard({ item, status }: ReleaseRowCardProps) {
  return (
    <li className="list-row-item">
      <a className="list-row-link" href={`#/releases/${item.id}`}>
        <Avatar name={item.owner} size="md" />
        <div className="list-row-main">
          <div className="list-row-title">{item.title}</div>
          <div className="list-row-meta">
            <span>{item.area}</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span>{item.owner}</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span className="release-code">{item.id}</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span><DateLabel date={item.reviewDate} /></span>
          </div>
        </div>
        <div className="list-row-aside">
          <StatusBadge status={status} showIcon={status === 'Changes requested'} />
          <span className="row-action-chip" aria-hidden="true">
            Review
            <ChevronRightIcon size={13} />
          </span>
        </div>
      </a>
    </li>
  );
}

interface KanbanBoardProps {
  items: Release[];
  reviews: ReturnType<typeof useReviews>;
  statusFilter: string;
}

function KanbanBoard({ items, reviews, statusFilter }: KanbanBoardProps) {
  const columnsToShow = statusFilter
    ? boardColumns.filter((col) => col === statusFilter)
    : boardColumns;

  return (
    <div
      className={`kanban-board${columnsToShow.length === 1 ? ' is-single' : ''}`}
      role="region"
      aria-label="Releases Kanban board"
    >
      {columnsToShow.map((columnStatus) => {
        const columnItems = items.filter(
          (item) => currentStatus(item, reviews) === columnStatus,
        );
        return (
          <section
            key={columnStatus}
            className="kanban-column"
            data-status={columnStatus}
            aria-label={`${statusLabelMap[columnStatus]} column`}
          >
            <header className="kanban-column-header">
              <div className="kanban-column-title-group">
                <span className="kanban-column-dot" data-status={columnStatus} aria-hidden="true" />
                <h2 className="kanban-column-title">{statusLabelMap[columnStatus]}</h2>
              </div>
              <span className="count-pill kanban-count" data-status={columnStatus}>
                {columnItems.length}
              </span>
            </header>

            <div className="kanban-cards">
              {columnItems.length > 0 ? (
                columnItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#/releases/${item.id}`}
                    className="kanban-card"
                  >
                    <div className="kanban-card-top">
                      <span className="release-code">{item.id}</span>
                      <span className="priority-text kanban-priority" data-priority={item.priority}>
                        {item.priority}
                      </span>
                    </div>
                    <h3 className="kanban-card-title">{item.title}</h3>
                    <p className="kanban-card-description">{item.description}</p>
                    <div className="kanban-card-area">{item.area}</div>
                    <div className="kanban-card-footer">
                      <div className="kanban-card-owner">
                        <Avatar name={item.owner} size="xs" />
                        <span>{item.owner}</span>
                      </div>
                      <span className="kanban-card-date">
                        <DateLabel date={item.reviewDate} />
                      </span>
                    </div>
                  </a>
                ))
              ) : (
                <div className="kanban-empty">No releases</div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function App() {
  const route = useRoute();
  const reviews = useReviews();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [resetNotice, setResetNotice] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeDrawerRef = useRef<HTMLButtonElement>(null);

  const isOverview = route === '' || route === '#/';
  const isAllReleases = route === '#/all';
  const statusMatch = route.startsWith('#/status/')
    ? slugToStatus.get(route.slice('#/status/'.length)) ?? null
    : null;
  const release = releases.find(({ id }) => route === `#/releases/${id}`) ?? null;
  const isListView = isAllReleases || statusMatch !== null;
  const detailStatus = release ? currentStatus(release, reviews) : null;

  const counts = useMemo(
    () =>
      statuses.reduce<Record<Status, number>>(
        (acc, status) => {
          acc[status] = releases.filter((item) => currentStatus(item, reviews) === status).length;
          return acc;
        },
        { 'Pending review': 0, Approved: 0, Draft: 0, 'Changes requested': 0 },
      ),
    [reviews],
  );

  const teamMembers = useMemo(() => {
    const map = new Map<string, { name: string; count: number; needsAction: number }>();
    for (const item of releases) {
      const st = currentStatus(item, reviews);
      const existing = map.get(item.owner) ?? { name: item.owner, count: 0, needsAction: 0 };
      existing.count += 1;
      if (st === 'Changes requested' || st === 'Pending review') {
        existing.needsAction += 1;
      }
      map.set(item.owner, existing);
    }
    return Array.from(map.values());
  }, [reviews]);

  const effectiveStatusFilter = statusMatch ?? filter;
  const query = search.trim().toLowerCase();
  const hasActiveFilter = query.length > 0 || (!statusMatch && filter !== '');

  const visibleReleases = releases.filter((item) => {
    const matchesStatus =
      effectiveStatusFilter === '' || currentStatus(item, reviews) === effectiveStatusFilter;
    const text = [item.title, item.id, item.owner, item.area, item.description]
      .join(' ')
      .toLowerCase();
    return matchesStatus && text.includes(query);
  });

  const needsAttentionReleases = releases.filter((item) => {
    const st = currentStatus(item, reviews);
    return st === 'Changes requested' || st === 'Pending review';
  });

  const otherReleases = releases.filter((item) => {
    const st = currentStatus(item, reviews);
    return st === 'Draft' || st === 'Approved';
  });

  useEffect(() => {
    if (release) {
      document.title = `${release.title} · Release Desk`;
    } else if (statusMatch) {
      document.title = `${statusLabelMap[statusMatch]} · Release Desk`;
    } else if (isAllReleases) {
      document.title = 'All releases · Release Desk';
    } else {
      document.title = 'Release Desk';
    }
    window.scrollTo(0, 0);
    if (route) {
      mainRef.current?.querySelector('h1')?.focus({ preventScroll: true });
    }
  }, [route, release, statusMatch, isAllReleases]);

  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeDrawerRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  function closeDrawer() {
    setDrawerOpen(false);
    menuButtonRef.current?.focus();
  }

  function handleConfirmReset() {
    resetReviews();
    setSearch('');
    setFilter('');
    setConfirmingReset(false);
    setDrawerOpen(false);
    setResetNotice('Demo data reset to seeded state.');
    if (!isOverview) {
      window.location.hash = '#/';
    }
  }

  function clearFilters() {
    setSearch('');
    setFilter('');
  }

  function focusSearch() {
    searchInputRef.current?.focus();
    searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const pageTitle = statusMatch
    ? statusLabelMap[statusMatch]
    : isAllReleases
      ? 'All releases'
      : 'Overview';

  const pageHeading = statusMatch
    ? statusLabelMap[statusMatch]
    : isAllReleases
      ? 'All releases'
      : 'Good morning, Piyush.';

  const pageSubtitle = statusMatch
    ? statusMatch === 'Pending review'
      ? `${counts['Pending review']} awaiting a reviewer decision.`
      : statusMatch === 'Changes requested'
        ? `${counts['Changes requested']} waiting on updates from their owner.`
        : statusMatch === 'Draft'
          ? `${counts.Draft} early proposals not yet ready for review.`
          : `${counts.Approved} proposals cleared to ship.`
    : isAllReleases
      ? `${releases.length} proposals across your product workspace`
      : 'Here’s where upcoming product releases stand today.';

  const sidebarProps: SidebarContentProps = {
    isOverview,
    isAllReleases,
    activeStatus: statusMatch,
    detailStatus,
    totalCount: releases.length,
    counts,
    confirmingReset,
    onRequestReset: () => setConfirmingReset(true),
    onCancelReset: () => setConfirmingReset(false),
    onConfirmReset: handleConfirmReset,
  };

  const showingKanban = isAllReleases && viewMode === 'board';

  return (
    <div className="app-shell">
      <header className="mobile-header">
        <button
          ref={menuButtonRef}
          type="button"
          className="icon-button"
          aria-label="Open navigation"
          aria-expanded={drawerOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setDrawerOpen(true)}
        >
          <MenuIcon />
        </button>
        <a className="brand-inline" href="#/">
          <BrandMark size={24} />
          <span className="brand-name">Release Desk</span>
        </a>
        <span className="mobile-header-spacer" aria-hidden="true" />
      </header>

      <aside className="sidebar" aria-label="Workspace navigation">
        <div className="sidebar-header">
          <a className="brand" href="#/">
            <BrandMark size={28} />
            <span className="brand-copy">
              <span className="brand-name">Release Desk</span>
              <span className="brand-sub">Product workspace</span>
            </span>
          </a>
        </div>
        <SidebarContent {...sidebarProps} />
      </aside>

      {drawerOpen && (
        <div
          className="drawer-backdrop"
          onClick={closeDrawer}
          role="presentation"
        >
          <div
            id="mobile-nav-drawer"
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-header">
              <a className="brand" href="#/" onClick={() => setDrawerOpen(false)}>
                <BrandMark size={26} />
                <span className="brand-copy">
                  <span className="brand-name">Release Desk</span>
                  <span className="brand-sub">Product workspace</span>
                </span>
              </a>
              <button
                ref={closeDrawerRef}
                type="button"
                className="icon-button"
                aria-label="Close navigation"
                onClick={closeDrawer}
              >
                <CloseIcon />
              </button>
            </div>
            <SidebarContent
              {...sidebarProps}
              onNavigate={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="workspace-pane">
        <header className={`topbar${release && detailStatus ? ' has-breadcrumbs' : ''}`}>
          {release && detailStatus ? (
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <ol>
                <li>
                  <a href="#/">Overview</a>
                </li>
                <li aria-hidden="true" className="breadcrumb-sep">/</li>
                <li>
                  <a href={`#/status/${statusSlugMap[detailStatus]}`}>
                    {statusLabelMap[detailStatus]}
                  </a>
                </li>
                <li aria-hidden="true" className="breadcrumb-sep">/</li>
                <li aria-current="page" className="breadcrumb-current">
                  {release.id}
                </li>
              </ol>
            </nav>
          ) : (
            <span className="topbar-title">{release ? 'Release' : pageTitle}</span>
          )}

          {(isOverview || isListView) && (
            <button
              type="button"
              className="icon-button topbar-search-btn"
              aria-label="Focus search"
              onClick={focusSearch}
            >
              <SearchIcon size={16} />
            </button>
          )}
        </header>

        <main ref={mainRef} className="main">
          <div className={`content-container${showingKanban ? ' is-wide' : ''}`}>
            {resetNotice && (
              <div className="toast-banner" role="status">
                <span>{resetNotice}</span>
                <button
                  type="button"
                  className="toast-dismiss"
                  aria-label="Dismiss notification"
                  onClick={() => setResetNotice('')}
                >
                  <CloseIcon size={14} />
                </button>
              </div>
            )}

            {isOverview && (
              <>
                <header className="page-header overview-header">
                  <h1 tabIndex={-1}>{pageHeading}</h1>
                  <p className="inline-kpis" aria-label="Release counts">
                    <a className="inline-kpi" data-status="Changes requested" href="#/status/changes-requested">
                      <span className="inline-kpi-num">{counts['Changes requested']}</span>{' '}
                      need changes
                    </a>
                    <span className="inline-kpi-sep" aria-hidden="true">·</span>
                    <a className="inline-kpi" data-status="Pending review" href="#/status/pending-review">
                      <span className="inline-kpi-num">{counts['Pending review']}</span>{' '}
                      pending review
                    </a>
                    <span className="inline-kpi-sep" aria-hidden="true">·</span>
                    <a className="inline-kpi" data-status="Draft" href="#/status/drafts">
                      <span className="inline-kpi-num">{counts.Draft}</span>{' '}
                      {counts.Draft === 1 ? 'draft' : 'drafts'}
                    </a>
                    <span className="inline-kpi-sep" aria-hidden="true">·</span>
                    <a className="inline-kpi" data-status="Approved" href="#/status/approved">
                      <span className="inline-kpi-num">{counts.Approved}</span>{' '}
                      approved
                    </a>
                  </p>
                </header>

                <div className="overview-grid">
                  <div className="overview-primary">
                    <section className="card composer-card" aria-label="Search and filter releases">
                      <div className="composer-row">
                        <div className="composer-input-wrap">
                          <SearchIcon className="search-icon" size={16} />
                          <label className="sr-only" htmlFor="release-search">
                            Search releases
                          </label>
                          <input
                            ref={searchInputRef}
                            id="release-search"
                            type="search"
                            placeholder="Search proposals by title, owner, area, or ID…"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                          />
                          {search && (
                            <button
                              type="button"
                              className="search-clear"
                              aria-label="Clear search"
                              onClick={() => setSearch('')}
                            >
                              <CloseIcon size={14} />
                            </button>
                          )}
                        </div>

                        <StatusFilterControl
                          id="status-filter"
                          value={filter}
                          onChange={setFilter}
                        />
                      </div>

                      {hasActiveFilter && (
                        <div className="composer-active-bar">
                          <span className="quiet-label tabular">
                            Showing {visibleReleases.length} of {releases.length} releases
                          </span>
                          <button
                            type="button"
                            className="clear-link-btn"
                            onClick={clearFilters}
                          >
                            Clear filters
                          </button>
                        </div>
                      )}
                    </section>

                    {hasActiveFilter ? (
                      <section className="feed-section" aria-label="Filtered releases">
                        <div className="section-heading-row">
                          <div className="section-heading-left">
                            <h2>Results</h2>
                            <span className="count-pill">{visibleReleases.length}</span>
                          </div>
                          <span className="quiet-label tabular">
                            {visibleReleases.length} of {releases.length}
                          </span>
                        </div>

                        {visibleReleases.length > 0 ? (
                          <ul className="card list-card">
                            {visibleReleases.map((item) => (
                              <ReleaseRowCard
                                key={item.id}
                                item={item}
                                status={currentStatus(item, reviews)}
                              />
                            ))}
                          </ul>
                        ) : (
                          <div className="card empty-state">
                            <p className="empty-title">No matching releases</p>
                            <p className="empty-subtitle">
                              Try adjusting your search query or switching status filters.
                            </p>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={clearFilters}
                            >
                              Clear filters
                            </button>
                          </div>
                        )}
                      </section>
                    ) : (
                      <>
                        <section className="feed-section" aria-label="Needs review">
                          <div className="section-heading-row">
                            <div className="section-heading-left">
                              <ChangesIcon size={16} className="section-icon-amber" />
                              <h2>Needs attention</h2>
                              <span className="count-pill count-pill-amber">
                                {needsAttentionReleases.length}
                              </span>
                            </div>
                            <a className="section-link" href="#/status/pending-review">
                              <span>Open queue</span>
                              <ArrowRightIcon size={13} />
                            </a>
                          </div>

                          {needsAttentionReleases.length > 0 ? (
                            <ul className="card list-card">
                              {needsAttentionReleases.map((item) => (
                                <ReleaseRowCard
                                  key={item.id}
                                  item={item}
                                  status={currentStatus(item, reviews)}
                                />
                              ))}
                            </ul>
                          ) : (
                            <div className="card empty-state compact-empty">
                              <p className="empty-title">All caught up</p>
                              <p className="empty-subtitle">
                                No proposals are waiting for review or changes right now.
                              </p>
                            </div>
                          )}
                        </section>

                        <section className="feed-section" aria-label="Drafts and approved releases">
                          <div className="section-heading-row">
                            <div className="section-heading-left">
                              <ApprovedIcon size={16} className="section-icon-green" />
                              <h2>Drafts &amp; approved</h2>
                              <span className="count-pill">{otherReleases.length}</span>
                            </div>
                            <a className="section-link" href="#/all">
                              <span>Open board</span>
                              <ArrowRightIcon size={13} />
                            </a>
                          </div>

                          {otherReleases.length > 0 && (
                            <ul className="card list-card">
                              {otherReleases.map((item) => (
                                <ReleaseRowCard
                                  key={item.id}
                                  item={item}
                                  status={currentStatus(item, reviews)}
                                />
                              ))}
                            </ul>
                          )}
                        </section>
                      </>
                    )}
                  </div>

                  <aside className="overview-aside" aria-label="Release summary">
                    <section className="card side-card">
                      <div className="section-heading-row side-card-heading">
                        <div className="section-heading-left">
                          <PendingIcon size={15} className="section-icon-muted" />
                          <h2>Ready to review</h2>
                          <span className="count-pill">
                            {counts['Pending review'] + counts['Changes requested']}
                          </span>
                        </div>
                      </div>

                      <ul className="summary-links">
                        {kpiOrder.map((status) => (
                          <li key={status}>
                            <a
                              className="summary-link-row"
                              href={`#/status/${statusSlugMap[status]}`}
                            >
                              <span className="summary-link-label">
                                {statusLabelMap[status]}
                              </span>
                              <span className="summary-link-count" data-status={status}>
                                {counts[status]}
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>

                      <a className="side-card-footer-link" href="#/all">
                        <span>Open Kanban board</span>
                        <ArrowRightIcon size={13} />
                      </a>
                    </section>

                    <section className="card side-card">
                      <div className="section-heading-row side-card-heading">
                        <h2>Product team</h2>
                      </div>

                      <ul className="team-list">
                        {teamMembers.map((member) => (
                          <li key={member.name}>
                            <button
                              type="button"
                              className="team-row"
                              onClick={() => {
                                setSearch(member.name);
                                setFilter('');
                              }}
                            >
                              <Avatar name={member.name} size="sm" />
                              <span className="team-name">{member.name}</span>
                              <span
                                className="team-status"
                                data-active={member.needsAction > 0 ? 'true' : undefined}
                              >
                                {member.needsAction > 0
                                  ? `${member.needsAction} in review`
                                  : `${member.count} ${member.count === 1 ? 'release' : 'releases'}`}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </aside>
                </div>
              </>
            )}

            {isListView && (
              <>
                <header className="page-header">
                  <h1 tabIndex={-1}>{pageHeading}</h1>
                  <p className="page-subtitle">{pageSubtitle}</p>
                </header>

                <section className="list-view-section" aria-label="Releases">
                  <div className="toolbar">
                    <div className="toolbar-search-group">
                      <div className="search-field">
                        <SearchIcon className="search-icon" />
                        <label className="sr-only" htmlFor="release-search">
                          Search releases
                        </label>
                        <input
                          ref={searchInputRef}
                          id="release-search"
                          type="search"
                          placeholder="Search releases…"
                          value={search}
                          onChange={(event) => setSearch(event.target.value)}
                        />
                        {search && (
                          <button
                            type="button"
                            className="search-clear"
                            aria-label="Clear search"
                            onClick={() => setSearch('')}
                          >
                            <CloseIcon size={14} />
                          </button>
                        )}
                      </div>

                      {!statusMatch && (
                        <StatusFilterControl
                          id="status-filter"
                          value={filter}
                          onChange={setFilter}
                        />
                      )}
                    </div>

                    {isAllReleases && (
                      <div className="toolbar-right">
                        <div className="view-toggle" role="group" aria-label="Layout view">
                          <button
                            type="button"
                            className={`view-toggle-btn${viewMode === 'board' ? ' is-active' : ''}`}
                            aria-label="Board view"
                            aria-pressed={viewMode === 'board'}
                            onClick={() => setViewMode('board')}
                          >
                            <BoardViewIcon />
                          </button>
                          <button
                            type="button"
                            className={`view-toggle-btn${viewMode === 'list' ? ' is-active' : ''}`}
                            aria-label="List view"
                            aria-pressed={viewMode === 'list'}
                            onClick={() => setViewMode('list')}
                          >
                            <ListViewIcon />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {visibleReleases.length > 0 ? (
                    showingKanban ? (
                      <KanbanBoard
                        items={visibleReleases}
                        reviews={reviews}
                        statusFilter={filter}
                      />
                    ) : (
                      <ul className="card list-card">
                        {visibleReleases.map((item) => (
                          <ReleaseRowCard
                            key={item.id}
                            item={item}
                            status={currentStatus(item, reviews)}
                          />
                        ))}
                      </ul>
                    )
                  ) : (
                    <div className="card empty-state">
                      <p className="empty-title">No matching releases</p>
                      <p className="empty-subtitle">
                        Try adjusting your search query or switching status filters.
                      </p>
                      {(search || (!statusMatch && filter)) && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={clearFilters}
                        >
                          Clear filters
                        </button>
                      )}
                      {statusMatch && !search && (
                        <a className="btn btn-secondary" href="#/all">
                          Browse all releases
                        </a>
                      )}
                    </div>
                  )}
                </section>
              </>
            )}

            {release && <ReleaseDetail key={release.id} release={release} />}

            {!isOverview && !isListView && !release && (
              <div className="card empty-state">
                <h1 tabIndex={-1} className="empty-title">Release unavailable</h1>
                <p className="empty-subtitle">
                  This release link doesn&apos;t match any active proposal in the workspace.
                </p>
                <a className="btn btn-secondary" href="#/">Back to overview</a>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function ReleaseDetail({ release }: { release: Release }) {
  const reviews = useReviews();
  const reviewHistory = reviews[release.id] ?? [];
  const activeStatus = currentStatus(release, reviews);
  const allComments = [...release.comments, ...reviewHistory];

  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<{ text: string; tone: Decision } | null>(null);
  const commentInput = useRef<HTMLTextAreaElement>(null);

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (!(button instanceof HTMLButtonElement)) return;

    const decision = button.value as Decision;
    const text = comment.trim();
    if (decision === 'Changes requested' && !text) {
      setError('Enter a comment explaining what needs to change.');
      setNotice(null);
      commentInput.current?.focus();
      return;
    }

    recordReview(release.id, decision, text);
    setComment('');
    setError('');
    setNotice({
      text: decision === 'Approved' ? 'Release approved.' : 'Changes requested.',
      tone: decision,
    });
  }

  return (
    <>
      <header className="detail-header">
        <div className="detail-meta-top">
          <span className="release-code">{release.id}</span>
          <StatusBadge status={activeStatus} showIcon={activeStatus === 'Changes requested'} />
          <span className="priority-text" data-priority={release.priority}>
            {release.priority} priority
          </span>
        </div>
        <h1 tabIndex={-1}>{release.title}</h1>
        <p className="detail-description">{release.description}</p>
      </header>

      <div className="detail-grid">
        <div className="detail-column">
          <section className="card detail-card">
            <h2>Release context</h2>
            <p className="detail-prose">{release.context}</p>
            <dl className="metadata-grid">
              <div>
                <dt>Owner</dt>
                <dd className="metadata-owner">
                  <Avatar name={release.owner} size="sm" />
                  <span>{release.owner}</span>
                </dd>
              </div>
              <div>
                <dt>Product area</dt>
                <dd>{release.area}</dd>
              </div>
              <div>
                <dt>Review date</dt>
                <dd><DateLabel date={release.reviewDate} /></dd>
              </div>
              <div>
                <dt>Priority</dt>
                <dd className="priority-text" data-priority={release.priority}>
                  {release.priority}
                </dd>
              </div>
            </dl>
          </section>

          <section className="card detail-card">
            <div className="card-heading-row">
              <h2>Proposed change preview</h2>
              <span className="quiet-label">Static mockup</span>
            </div>
            <figure className="preview-frame">
              <figcaption className="preview-header">{release.preview.title}</figcaption>
              <dl className="preview-rows">
                {release.preview.rows.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="preview-footer">
                <span className="preview-action">{release.preview.action}</span>
              </div>
            </figure>
          </section>
        </div>

        <div className="detail-column">
          <section className="card detail-card">
            <h2>Review release</h2>
            <form className="review-form" onSubmit={submitReview}>
              <label htmlFor="review-comment">Review comment</label>
              <textarea
                id="review-comment"
                ref={commentInput}
                rows={4}
                maxLength={1000}
                placeholder="Share feedback or note what looks ready to ship…"
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                  if (event.target.value.trim()) setError('');
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'comment-hint comment-error' : 'comment-hint'}
              />
              <div className="textarea-meta">
                <p id="comment-hint" className="field-hint">
                  A comment is required when requesting changes.
                </p>
                <span className="char-count">{comment.length} / 1000</span>
              </div>
              {error && (
                <p id="comment-error" className="field-error" role="alert">
                  {error}
                </p>
              )}
              <div className="review-actions">
                <button className="btn btn-primary" type="submit" value="Approved">
                  Approve
                </button>
                <button className="btn btn-secondary" type="submit" value="Changes requested">
                  Request changes
                </button>
              </div>
              {notice && (
                <p className="review-notice" data-tone={notice.tone} role="status">
                  {notice.text}
                </p>
              )}
            </form>
          </section>

          <section className="card detail-card">
            <div className="card-heading-row">
              <h2>Review comments</h2>
              <span className="count-pill">{allComments.length}</span>
            </div>
            <ol className="comment-list">
              {allComments.map((entry, index) => (
                <li key={index} className="comment-item">
                  <Avatar name={entry.author} size="sm" />
                  <div className="comment-body">
                    <div className="comment-header">
                      <span className="comment-author">{entry.author}</span>
                      <span className="comment-date">
                        <DateLabel date={entry.date} />
                      </span>
                    </div>
                    {entry.decision && (
                      <div className="comment-decision">
                        <StatusBadge status={entry.decision} showIcon />
                      </div>
                    )}
                    {entry.text && <p className="comment-text">{entry.text}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
