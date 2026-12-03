import React from 'react';
import { useTranslation } from 'react-i18next';
import { LogIn, UserCheck, RefreshCw } from 'lucide-react';
import { UserButton, SignInButton } from '@clerk/react';
import { dark } from '@clerk/themes';
import { useAuthContext } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { UserSyncActivityView } from './UserSyncActivityView';
import type { AuthHeaderControlsProps } from '../../types';

export type { AuthHeaderControlsProps };

export const AuthHeaderControls: React.FC<AuthHeaderControlsProps> = ({
  onNavigateToSignIn,
  onOpenSyncHistory
}) => {
  const { t } = useTranslation();
  const { isSignedIn, isConfigured, openSignIn, user } = useAuthContext();
  const { isDark } = useTheme();

  // If user is signed in with Clerk
  if (isSignedIn) {
    return (
      <div className="flex items-center gap-2">
        {/* User Name Badge (clickable to view sync history) */}
        {user && (
          <button
            type="button"
            onClick={onOpenSyncHistory}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 active:bg-slate-600/80 border border-slate-700/80 text-[11px] text-slate-300 transition-colors cursor-pointer group"
            title={t('sync.mySyncActivity')}
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-semibold text-white truncate max-w-[120px]">
              {user.firstName || user.username || user.primaryEmailAddress?.emailAddress?.split('@')[0] || 'User'}
            </span>
            <RefreshCw className="w-3 h-3 text-slate-500 group-hover:text-emerald-400 transition-colors ml-0.5" />
          </button>
        )}

        {/* Native Clerk UserButton with Avatar & Popover Custom Tabs */}
        <div className="flex items-center">
          <UserButton
            appearance={{
              theme: isDark ? (dark as any) : undefined,
              elements: {
                userButtonAvatarBox: 'w-8 h-8 rounded-lg ring-2 ring-orange-500/30',
              },
            }}
          >
            {onOpenSyncHistory && (
              <UserButton.MenuItems>
                <UserButton.Action
                  label={t('sync.mySyncActivity')}
                  labelIcon={<RefreshCw className="w-4 h-4 text-emerald-400" />}
                  onClick={onOpenSyncHistory}
                />
              </UserButton.MenuItems>
            )}

            <UserButton.UserProfilePage
              label={t('sync.mySyncActivity')}
              url="sync-activity"
              labelIcon={<RefreshCw className="w-4 h-4 text-emerald-400" />}
            >
              <div className="p-4 sm:p-6 w-full max-h-[80vh] overflow-y-auto">
                <UserSyncActivityView
                  userId={user?.id}
                  userEmail={user?.primaryEmailAddress?.emailAddress}
                  userName={user?.fullName || user?.firstName}
                />
              </div>
            </UserButton.UserProfilePage>
          </UserButton>
        </div>
      </div>
    );
  }

  // If signed out and Clerk is configured
  if (isConfigured) {
    return (
      <SignInButton mode="modal">
        <button
          type="button"
          className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 active:bg-orange-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer ring-1 ring-orange-400/30"
          title={t('nav.signIn')}
        >
          <LogIn className="w-3.5 h-3.5 shrink-0" />
          <span>{t('nav.signIn')}</span>
        </button>
      </SignInButton>
    );
  }

  // Fallback when Clerk publishable key is not yet configured
  return (
    <button
      type="button"
      onClick={onNavigateToSignIn || openSignIn}
      className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 active:bg-orange-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer ring-1 ring-orange-400/30"
      title={t('nav.signIn')}
    >
      <LogIn className="w-3.5 h-3.5 shrink-0" />
      <span>{t('nav.signIn')}</span>
    </button>
  );
};
