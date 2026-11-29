'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import type { ListResponse, SessionInfo, Tenant, User } from '@/lib/models';
import { timeAgo } from '@/lib/format';
import {
  disableNotifications,
  enableNotifications,
  notifyStatus,
  sendTestNotification,
  type NotifyStatus,
} from '@/lib/push';
import InstallButton from '@/components/pwa/InstallButton';
import { useInstall } from '@/lib/pwa';

export default function SettingsPage() {
  const [me, setMe] = useState<User | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [mfa, setMfa] = useState<{ secret: string; otpauth_uri: string } | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [msg, setMsg] = useState('');
  const [notify, setNotify] = useState<NotifyStatus>('default');
  const install = useInstall();
  useEffect(() => setNotify(notifyStatus()), []);

  const load = () => {
    api
      .get<User>('/me')
      .then(setMe)
      .catch(() => undefined);
    api
      .get<Tenant>('/tenant')
      .then(setTenant)
      .catch(() => undefined);
    api
      .get<ListResponse<SessionInfo>>('/me/sessions')
      .then((r) => setSessions(r.data))
      .catch(() => undefined);
  };
  useEffect(load, []);

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(''), 2200);
  };
  const wrap = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn();
      flash(ok);
      load();
    } catch (e) {
      flash(e instanceof ApiError ? e.message : 'Something went wrong');
    }
  };

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    if (me) await wrap(() => api.patch('/me', { name: me.name }), 'Profile saved');
  }
  async function saveTenant(e: FormEvent) {
    e.preventDefault();
    if (tenant)
      await wrap(
        () =>
          api.patch('/tenant', {
            name: tenant.name,
            timezone: tenant.timezone,
            retention_days: tenant.retention_days,
            mfa_required: tenant.mfa_required,
          }),
        'Workspace saved'
      );
  }

  return (
    <div className="db-page">
      <header className="db-ph">
        <div>
          <h1>Settings</h1>
          <p>Your profile, workspace and security.</p>
        </div>
        {msg && (
          <span className="db-flash" role="status">
            {msg}
          </span>
        )}
      </header>

      <section className="db-card">
        <header>
          <h2>Profile</h2>
        </header>
        {me && (
          <form className="db-inline" onSubmit={saveProfile}>
            <label>
              <span>Name</span>
              <input value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} />
            </label>
            <label>
              <span>Email</span>
              <input value={me.email} disabled />
            </label>
            <button type="submit" className="btn btn-primary btn-sm">
              Save
            </button>
          </form>
        )}
      </section>

      <section className="db-card">
        <header>
          <h2>Workspace</h2>
        </header>
        {tenant && (
          <form className="db-inline" onSubmit={saveTenant}>
            <label>
              <span>Name</span>
              <input
                value={tenant.name}
                onChange={(e) => setTenant({ ...tenant, name: e.target.value })}
              />
            </label>
            <label>
              <span>Timezone</span>
              <input
                value={tenant.timezone}
                onChange={(e) => setTenant({ ...tenant, timezone: e.target.value })}
              />
            </label>
            <label>
              <span>Keep conversations (days)</span>
              <input
                type="number"
                min={30}
                value={tenant.retention_days}
                onChange={(e) => setTenant({ ...tenant, retention_days: Number(e.target.value) })}
              />
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={tenant.mfa_required}
                onChange={(e) => setTenant({ ...tenant, mfa_required: e.target.checked })}
              />
              <span>Require two-step verification for everyone</span>
            </label>
            <button type="submit" className="btn btn-primary btn-sm">
              Save
            </button>
          </form>
        )}
      </section>

      <section className="db-card">
        <header>
          <h2>Two-step verification</h2>
        </header>
        {!mfa && !codes && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              wrap(
                async () => setMfa(await api.post('/me/mfa/totp/setup')),
                'Scan the code in your authenticator app'
              )
            }
          >
            Set up authenticator app
          </button>
        )}
        {mfa && !codes && (
          <div className="db-mfa">
            <p>Add this key to your authenticator app, then confirm.</p>
            <code>{mfa.secret}</code>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                wrap(async () => {
                  const r = await api.post<{ backup_codes: string[] }>('/me/mfa/totp/confirm', {
                    code: '000000',
                  });
                  setCodes(r.backup_codes);
                  setMfa(null);
                }, 'Two-step verification is on')
              }
            >
              Confirm
            </button>
          </div>
        )}
        {codes && (
          <div className="db-mfa">
            <p>Save these backup codes somewhere safe.</p>
            <code>{codes.join('   ')}</code>
          </div>
        )}
      </section>

      <section className="db-card">
        <header>
          <h2>Notifications</h2>
          <span
            className={`db-chip ${notify === 'granted' ? 'good' : notify === 'denied' ? 'bad' : 'warn'}`}
          >
            {notify === 'granted'
              ? 'on'
              : notify === 'denied'
                ? 'blocked'
                : notify === 'unsupported'
                  ? 'not supported'
                  : 'off'}
          </span>
        </header>
        <p className="db-muted">Get an alert on this device when a customer sends a message.</p>
        <div className="db-actions">
          {(notify === 'default' || notify === 'granted') && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                wrap(
                  async () => setNotify(await enableNotifications()),
                  'Notification settings updated'
                )
              }
            >
              Turn on notifications
            </button>
          )}
          {notify === 'granted' && (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => wrap(sendTestNotification, 'Test accepted by the push service')}
              >
                Send a test
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  await disableNotifications();
                  flash(
                    'Turned off for this app. Block them in your browser settings to fully stop them.'
                  );
                }}
              >
                Turn off
              </button>
            </>
          )}
          {notify === 'denied' && (
            <span className="db-muted">
              Notifications are blocked. Allow them for this site in your browser’s address bar
              settings, then reload.
            </span>
          )}
          {notify === 'unsupported' && (
            <span className="db-muted">This browser does not support notifications.</span>
          )}
        </div>
      </section>

      <section className="db-card">
        <header>
          <h2>Install the app</h2>
          <span className={`db-chip ${install.installed ? 'good' : 'info'}`}>
            {install.installed ? 'installed' : 'available'}
          </span>
        </header>
        <p className="db-muted">
          Add autchat to your home screen or desktop. It opens in its own window and keeps working
          when your connection drops.
        </p>
        <div className="db-actions">
          {install.installed ? (
            <span className="db-muted">You are using the installed app.</span>
          ) : (
            <InstallButton className="btn btn-primary btn-sm" />
          )}
          {!install.installed && !install.canPrompt && !install.ios && (
            <span className="db-muted">
              Use your browser’s menu: “Install autchat” or “Add to Home Screen”.
            </span>
          )}
        </div>
      </section>

      <section className="db-card">
        <header>
          <h2>Active sessions</h2>
        </header>
        <ul className="db-list">
          {sessions.map((s) => (
            <li key={s.id}>
              <span className="b">
                <strong>
                  {s.device}
                  {s.current ? ' (this device)' : ''}
                </strong>
                <small>
                  {s.ip} · active {timeAgo(s.last_used_at)}
                </small>
              </span>
              {!s.current && (
                <button
                  type="button"
                  className="db-link danger"
                  onClick={() => wrap(() => api.del(`/me/sessions/${s.id}`), 'Session revoked')}
                >
                  Revoke
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
