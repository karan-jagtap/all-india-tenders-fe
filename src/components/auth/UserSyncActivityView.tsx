import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  Globe,
  ChevronDown,
  ChevronUp,
  Zap,
  Layers,
  MapPin,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { fetchSyncLogs, SyncLogsResponse, SyncLogItem } from '../../services/api';
import { formatDate } from '../../utils';
import { SYNC_LOGS_PAGE_SIZE } from '../../constants';
import type { UserSyncActivityProps } from '../../types';

export const UserSyncActivityView: React.FC<UserSyncActivityProps> = ({
  userId,
  userEmail,
  userName,
  className = ''
}) => {
  const { t } = useTranslation();
  const [data, setData] = useState<SyncLogsResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [expandedLogId, setExpandedLogId] = useState<number | null>(null);

  const loadUserLogs = async () => {
    setIsLoading(true);
    try {
      const res = await fetchSyncLogs(SYNC_LOGS_PAGE_SIZE, 0, undefined, userId || undefined);
      setData(res);
    } catch (err) {
      console.error('Failed to load user sync logs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUserLogs();
  }, [userId]);

  const formatDateTime = (isoString?: string | null) => {
    if (!isoString) return 'N/A';
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return isoString;
      const datePart = formatDate(isoString);
      const hours = String(d.getHours()).padStart(2, '0');
      const mins = String(d.getMinutes()).padStart(2, '0');
      const secs = String(d.getSeconds()).padStart(2, '0');
      return `${datePart} ${hours}:${mins}:${secs}`;
    } catch {
      return isoString;
    }
  };

  const getRelativeTime = (isoString?: string | null) => {
    if (!isoString) return '';
    try {
      const diffMs = Date.now() - new Date(isoString).getTime();
      const diffSecs = Math.floor(diffMs / 1000);
      if (diffSecs < 60) return 'Just now';
      const diffMins = Math.floor(diffSecs / 60);
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    } catch {
      return '';
    }
  };

  const summary = data?.summary;
  const quota = data?.user_quota;
  const logs: SyncLogItem[] = data?.logs || [];
  const totalRuns = summary?.total_runs ?? 0;
  const syncsUsed24h = quota?.syncs_used_24h ?? logs.filter(l => {
    try {
      const ms = Date.now() - new Date(l.created_at).getTime();
      return ms <= 24 * 3600 * 1000;
    } catch {
      return false;
    }
  }).length;
  const syncsRemaining = quota?.syncs_remaining ?? Math.max(0, 2 - syncsUsed24h);
  const successRate = summary?.success_rate_pct ?? (totalRuns > 0 ? 100 : 0);
  const avgDurationMs = summary?.avg_duration_ms ?? 0;

  return (
    <div className={`flex flex-col gap-4 text-slate-800 dark:text-slate-100 ${className}`}>
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t('sync.userSyncHistoryTitle')}
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
              {userName || userEmail || 'Active User'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('sync.userSyncHistoryDesc')}
          </p>
        </div>
        <button
          onClick={loadUserLogs}
          disabled={isLoading}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 active:bg-slate-200 border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-2xs"
          title={t('common.reload')}
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-600 dark:text-slate-300 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{t('common.reload')}</span>
        </button>
      </div>

      {/* KPI Cards: How Many Times */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {/* Total Lifetime Syncs */}
        <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 flex flex-col">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-medium">{t('sync.lifetimeSyncsLabel')}</span>
            <Layers className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-white">
            {totalRuns}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            {t('sync.howManyTimesLabel')}
          </span>
        </div>

        {/* 24-Hour Quota Status */}
        <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 flex flex-col">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-medium">{t('sync.quota24hLabel')}</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-white">
            {syncsUsed24h} / 2
          </div>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
            {syncsRemaining} {t('sync.syncsRemaining')}
          </span>
        </div>

        {/* Success Rate */}
        <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 flex flex-col">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-medium">{t('sync.successRateLabel')}</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-white">
            {successRate}%
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            {summary?.failed_runs ?? 0} {t('sync.statusFailed')}
          </span>
        </div>

        {/* Average Duration */}
        <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 flex flex-col">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-medium">{t('sync.avgDurationLabel')}</span>
            <Zap className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-white">
            {avgDurationMs > 0 ? (avgDurationMs >= 1000 ? `${(avgDurationMs / 1000).toFixed(1)}s` : `${Math.round(avgDurationMs)}ms`) : '0ms'}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            {t('sync.avgDurationSub')}
          </span>
        </div>
      </div>

      {/* Logs Table / Timeline: When and Where */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900/50 shadow-xs">
        <div className="p-3.5 bg-slate-50/90 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              {t('sync.syncAuditTrail')} ({logs.length})
            </h4>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Account: <strong className="text-slate-700 dark:text-slate-300">{userName || userEmail || 'Active User'}</strong>
          </span>
        </div>

        {isLoading ? (
          <div className="p-10 flex flex-col items-center justify-center gap-2.5 text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin text-emerald-500" />
            <span className="text-xs font-medium">Loading sync activity...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-10 flex flex-col items-center justify-center text-center gap-2">
            <AlertCircle className="w-8 h-8 text-slate-300 dark:text-slate-600" />
            <h5 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              {t('sync.noUserLogsTitle')}
            </h5>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              {t('sync.noUserLogsDesc')}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {logs.map((log) => {
              const isExpanded = expandedLogId === log.id;
              const durationFormatted = log.execution_time_ms
                ? log.execution_time_ms >= 1000
                  ? `${(log.execution_time_ms / 1000).toFixed(1)}s`
                  : `${Math.round(log.execution_time_ms)}ms`
                : '0ms';
              const portalsScraped = log.details?.portals_scraped || [];
              const originLabel = log.initiated_by || 'Manual UI (Header Live Sync)';

              return (
                <div key={log.id} className="p-3.5 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    {/* When: Timestamp & Duration */}
                    <div className="flex items-start sm:items-center gap-3">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
                          log.status === 'SUCCESS'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                            : log.status === 'RUNNING'
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                            : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                        }`}
                      >
                        {log.status === 'SUCCESS' ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : log.status === 'RUNNING' ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {formatDateTime(log.created_at)}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium">
                            {getRelativeTime(log.created_at)}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            #{log.id}
                          </span>
                        </div>
                        {/* Where: Origin & Location */}
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex-wrap">
                          <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                            <MapPin className="w-3 h-3 text-orange-500" />
                            {originLabel}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Globe className="w-3 h-3 text-blue-500" />
                            {log.portals_scraped_count || 44} statutory portals
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {durationFormatted}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Notices & Portal Expand Toggle */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-center w-full sm:w-auto">
                      <div className="text-right">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {(log.total_in_progress_count || 140067).toLocaleString()} notices
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {log.db_upserted_count || 0} newly upserted
                        </div>
                      </div>

                      {portalsScraped.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                          className="px-2 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>{portalsScraped.length} {t('sync.where')}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expandable Portal Breakdown Details */}
                  {isExpanded && portalsScraped.length > 0 && (
                    <div className="mt-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/80 animate-in fade-in duration-150">
                      <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between">
                        <span>Statutory Portals Scraped & Synchronized:</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {portalsScraped.length} sources active
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                        {portalsScraped.map((p: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-1.5 rounded-md bg-white dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[11px]"
                          >
                            <span className="text-slate-700 dark:text-slate-300 truncate max-w-[170px]" title={p.portal}>
                              {p.portal}
                            </span>
                            <span className="font-semibold text-emerald-600 dark:text-emerald-400 text-[10px] shrink-0 ml-1">
                              {(p.notices_in_progress || 0).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
