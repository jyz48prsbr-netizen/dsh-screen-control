window.__ModuleLoader__.load({
  id: 'dsh-screen-control',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback, useRef } = React

    const NS = 'dsh-screen-control'
    const RPC_ENDPOINT = 'screen-control-screen-control'
    const RPC_CHANNEL = 'screen-control'

    const DICT = {
      zh: {
        nav: '屏幕状态控制',
        title: '屏幕状态控制',
        desc: '任务运行期间控制屏幕状态，绝不挂起进程、不让系统睡眠或关机。任务结束后按宽限期释放唤醒锁，系统按自身设置自然睡眠。仅 macOS 生效。',
        modeLabel: '运行期间模式',
        modeAwake: '常亮（屏幕不熄）',
        modeDark: '黑屏保活（屏灭、进程继续跑）',
        autoLabel: '任务期间自动生效',
        graceLabel: '释放宽限期（秒）',
        statusTitle: '实时状态',
        statusMode: '当前模式',
        statusLock: '唤醒锁',
        statusTasks: '活动任务',
        statusPid: '宿主进程',
        statusPlatform: '平台支持',
        locked: '已锁定',
        unlocked: '未锁定',
        supported: '支持',
        unsupported: '不支持',
        modeAwakeShort: '常亮',
        modeDarkShort: '黑屏保活',
        hold: '立即锁定',
        release: '立即释放',
        refresh: '刷新状态',
        saving: '处理中…',
        note: '面板操作与 /screen 指令、screen_control 工具等效。',
        errPrefix: '操作失败：',
      },
      en: {
        nav: 'Screen state control',
        title: 'Screen state control',
        desc: 'Controls the screen state while tasks run, never suspending processes or sleeping/shutting down the machine. After the last task it releases the wake lock after a grace period. macOS only.',
        modeLabel: 'Mode while tasks run',
        modeAwake: 'Keep awake (display stays on)',
        modeDark: 'Display off (screen dark, processes keep running)',
        autoLabel: 'Automatic during tasks',
        graceLabel: 'Release grace period (seconds)',
        statusTitle: 'Live status',
        statusMode: 'Current mode',
        statusLock: 'Wake lock',
        statusTasks: 'Active tasks',
        statusPid: 'Host pid',
        statusPlatform: 'Platform',
        locked: 'Held',
        unlocked: 'Not held',
        supported: 'Supported',
        unsupported: 'Unsupported',
        modeAwakeShort: 'Keep awake',
        modeDarkShort: 'Display off',
        hold: 'Hold now',
        release: 'Release now',
        refresh: 'Refresh',
        saving: 'Working…',
        note: 'Same operations as the /screen command and the screen_control tool.',
        errPrefix: 'Failed: ',
      },
    }

    // ---- Presentation helpers (visual only; no logic) ----
    const BRAND = 'var(--dsw-alias-brand-primary, #3370ff)'
    const BORDER = 'var(--dsw-alias-border-l2, rgba(128,128,128,.28))'
    const LABEL = 'var(--dsw-alias-label-primary, inherit)'

    function Icon({ name, size = 16, color }) {
      const paths = {
        sun: [
          h('circle', { key: 'c', cx: 12, cy: 12, r: 4 }),
          h('path', { key: 'r', d: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' }),
        ],
        moon: [h('path', { key: 'm', d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' })],
        bolt: [h('path', { key: 'b', d: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z' })],
        clock: [h('circle', { key: 'c', cx: 12, cy: 12, r: 9 }), h('polyline', { key: 'p', points: '12 7 12 12 15 14' })],
        lock: [h('rect', { key: 'r', x: 4, y: 11, width: 16, height: 10, rx: 2 }), h('path', { key: 'p', d: 'M8 11V7a4 4 0 0 1 8 0v4' })],
        unlock: [h('rect', { key: 'r', x: 4, y: 11, width: 16, height: 10, rx: 2 }), h('path', { key: 'p', d: 'M8 11V7a4 4 0 0 1 7-2' })],
        refresh: [h('path', { key: 'p', d: 'M21 12a9 9 0 1 1-3-6.7L21 8' }), h('polyline', { key: 'l', points: '21 3 21 8 16 8' })],
        shield: [h('path', { key: 's', d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' })],
        activity: [h('path', { key: 'a', d: 'M22 12h-4l-3 9L9 3l-3 9H2' })],
        info: [h('circle', { key: 'c', cx: 12, cy: 12, r: 9 }), h('line', { key: 'l', x1: 12, y1: 11, x2: 12, y2: 16 }), h('circle', { key: 'd', cx: 12, cy: 8, r: 1 })],
      }
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: color || 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round',
        style: { flexShrink: 0 },
      }, ...(paths[name] || []))
    }

    function cardStyle(extra) {
      return Object.assign({
        border: '1px solid ' + BORDER, borderRadius: 12,
        background: 'var(--dsw-alias-bg-layer-1, transparent)', padding: '14px 16px',
      }, extra || {})
    }
    function pillBtn(active) {
      return {
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '7px 14px', borderRadius: 999, fontSize: 13,
        border: '1px solid ' + (active ? BRAND : BORDER),
        background: active ? 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12))' : 'transparent',
        color: active ? BRAND : LABEL, cursor: 'pointer',
      }
    }

    function Switch({ on, onClick, label }) {
      return h('div', {
        role: 'switch', 'aria-checked': on ? 'true' : 'false', 'aria-label': label,
        onClick: onClick,
        style: {
          display: 'inline-flex', alignItems: 'center', width: 44, height: 24,
          borderRadius: 999, padding: 3, boxSizing: 'border-box', flexShrink: 0,
          cursor: 'pointer',
          background: on ? BRAND : 'var(--dsw-alias-border-l3, #888)',
          transition: 'background .18s',
        },
      },
        h('span', {
          style: {
            width: 18, height: 18, borderRadius: '50%', background: '#fff',
            transform: on ? 'translateX(20px)' : 'translateX(0)',
            transition: 'transform .18s', boxShadow: '0 1px 3px rgba(0,0,0,.3)',
          },
        })
      )
    }

    function Panel({ t, rpc, initial }) {
      const [status, setStatus] = useState(initial || null)
      const [graceInput, setGraceInput] = useState(String(initial?.graceSeconds ?? 60))
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const alive = useRef(true)
      useEffect(function () { alive.current = true; return function () { alive.current = false } }, [])
      // Keep the input in sync when status is refreshed from the Host.
      useEffect(function () {
        if (status && typeof status.graceSeconds === 'number') setGraceInput(String(status.graceSeconds))
      }, [status?.graceSeconds])

      const call = useCallback(async function (method, payload) {
        setBusy(true); setError('')
        try {
          const result = await rpc(method, payload || {})
          if (!result || result.ok !== true) {
            setError(t('errPrefix') + (result?.error?.message || 'unknown'))
            return null
          }
          const value = result.value
          if (value && alive.current) setStatus(value)
          return value
        } catch (e) {
          if (alive.current) setError(t('errPrefix') + String(e?.message ?? e))
          return null
        } finally {
          if (alive.current) setBusy(false)
        }
      }, [rpc, t])

      // Poll status every 3s so task-driven lock changes show up live.
      useEffect(function () {
        const id = setInterval(function () { call('status') }, 3000)
        return function () { clearInterval(id) }
      }, [call])

      const mode = status?.mode || 'keep-awake'
      return h('div', { style: { padding: '4px 2px', color: LABEL, display: 'flex', flexDirection: 'column', gap: 12 } },
        // Header
        h('div', { style: cardStyle({ display: 'flex', alignItems: 'flex-start', gap: 12 }) },
          h('div', { style: { width: 38, height: 38, borderRadius: 10, background: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,.08))', border: '1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.18))', color: BRAND, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } },
            h(Icon, { name: status?.lockHeld ? 'lock' : 'shield', size: 20 })),
          h('div', { style: { flex: 1 } },
            h('h3', { style: { margin: 0, fontSize: 16, fontWeight: 600 } }, t('title')),
            h('p', { style: { margin: '4px 0 0', opacity: 0.72, fontSize: 12.5, lineHeight: 1.55 } }, t('desc')),
          )
        ),

        // Mode radios (card style, keeps original onChange behavior)
        h('div', { style: cardStyle() },
          h('div', { style: { fontSize: 12, opacity: 0.75, marginBottom: 10, letterSpacing: '.3px' } }, t('modeLabel')),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
            [['keep-awake', 'modeAwake', 'sun'], ['display-off', 'modeDark', 'moon']].map(function (trio) {
              const key = trio[0], labelKey = trio[1], iconName = trio[2]
              const active = mode === key
              return h('label', { key: key, style: Object.assign(cardStyle({ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '10px 12px' }), active ? { border: '1px solid ' + BRAND, background: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,.10))' } : {}) },
                h('input', { type: 'radio', name: 'dsh-sc-mode', value: key, checked: active, onChange: function () { call('mode', { mode: key }) }, style: { accentColor: BRAND } }),
                h(Icon, { name: iconName, size: 17, color: active ? BRAND : LABEL }),
                h('span', { style: { fontSize: 13.5, fontWeight: active ? 600 : 400 } }, t(labelKey))
              )
            })
          )
        ),

        // Auto toggle + grace period
        h('div', { style: cardStyle() },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '2px 0 12px' } },
            h(Icon, { name: 'bolt', size: 17, color: BRAND }),
            h('span', { style: { flex: 1, fontSize: 13.5 } }, t('autoLabel')),
            h(Switch, { on: status?.auto !== false, label: t('autoLabel'), onClick: function () { call('auto', { value: !(status?.auto !== false) }) } })
          ),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, borderTop: '1px solid ' + BORDER, paddingTop: 12 } },
            h(Icon, { name: 'clock', size: 17, color: BRAND }),
            h('span', { style: { flex: 1, fontSize: 13.5 } }, t('graceLabel')),
            h('input', {
              type: 'number', min: 0, max: 3600, step: 1,
              value: graceInput,
              onChange: function (ev) { setGraceInput(ev.target.value) },
              onBlur: function () { call('config', { graceSeconds: Number(graceInput) }) },
              onKeyDown: function (ev) { if (ev.key === 'Enter') ev.target.blur() },
              style: { width: 78, padding: '5px 8px', borderRadius: 8, border: '1px solid ' + BORDER, background: 'transparent', color: LABEL, fontSize: 13 },
            })
          )
        ),

        // Live status (two-column grid)
        h('div', { style: cardStyle() },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 } },
            h(Icon, { name: 'activity', size: 17, color: BRAND }),
            h('span', { style: { fontSize: 12, opacity: 0.75, letterSpacing: '.3px' } }, t('statusTitle'))
          ),
          h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 16px' } },
            [
              [t('statusMode'), mode === 'keep-awake' ? t('modeAwakeShort') : t('modeDarkShort')],
              [t('statusLock'), status?.lockHeld ? t('locked') : t('unlocked')],
              [t('statusTasks'), String(status?.activeTasks ?? 0)],
              [t('statusPid'), String(status?.hostPid ?? '-')],
              [t('statusPlatform'), status?.supported ? t('supported') : t('unsupported')],
            ].map(function (pair) {
              const highlight = pair[0] === t('statusLock') && status?.lockHeld
              return h('div', { key: pair[0], style: { display: 'flex', flexDirection: 'column', gap: 3 } },
                h('span', { style: { fontSize: 11.5, opacity: 0.7 } }, pair[0]),
                h('span', { style: { fontSize: 14, fontWeight: 600, color: highlight ? BRAND : LABEL } }, pair[1])
              )
            })
          )
        ),

        // Action buttons
        h('div', { style: cardStyle({ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }) },
          h('button', { type: 'button', disabled: busy, style: Object.assign(pillBtn(true), { opacity: busy ? 0.55 : 1 }), onClick: function () { call('hold') } }, h(Icon, { name: 'lock', size: 15 }), t('hold')),
          h('button', { type: 'button', disabled: busy, style: Object.assign(pillBtn(false), { opacity: busy ? 0.55 : 1 }), onClick: function () { call('release') } }, h(Icon, { name: 'unlock', size: 15 }), t('release')),
          h('button', { type: 'button', disabled: busy, style: Object.assign(pillBtn(false), { opacity: busy ? 0.55 : 1 }), onClick: function () { call('status') } }, h(Icon, { name: 'refresh', size: 15 }), t('refresh')),
          busy ? h('span', { style: { opacity: 0.6, fontSize: 12 } }, t('saving')) : null
        ),

        error ? h('div', { style: { color: 'var(--dsw-alias-state-error-primary, #f53f3f)', fontSize: 12, padding: '8px 12px', border: '1px solid var(--dsw-alias-state-error-primary, #f53f3f)', background: 'var(--dsw-alias-bg-layer-2, rgba(245,63,63,.08))', borderRadius: 8 } }, error) : null,
        h('div', { style: { display: 'flex', alignItems: 'flex-start', gap: 6, opacity: 0.55, fontSize: 12, lineHeight: 1.5 } },
          h(Icon, { name: 'info', size: 14 }),
          h('span', {}, t('note'))
        )
      )
    }

    // Minimal initial state before the first RPC round-trip.
    function initialStatus() {
      return {
        mode: 'keep-awake', auto: true, lockHeld: false, activeTasks: 0,
        hostPid: '-', supported: true, graceSeconds: 60,
      }
    }

    return {
      inject: ['slots', 'locale', 'connection'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICT), 'dsh-screen-control: dictionaries')

        const rpc = async function (method, payload) {
          return await ctx.connection.rpc.call('/api', RPC_ENDPOINT, { method, payload: payload || {} })
        }

        // Fetch the real status once on mount via a tiny wrapper that loads it
        // before rendering the panel.
        let stopSettings = null
        const mount = function () {
          stopSettings = ctx.slots.inject('settings.section', () => ctx.slots.register({
            name: 'settings.section',
            id: 'dsh-screen-control',
            order: 88,
            label: function () { return ctx.locale.bind(NS)('nav') },
            locale: NS,
            inject: function () {
              return { t: ctx.locale.bind(NS), rpc: rpc, initial: initialStatus() }
            },
          }, Panel))
        }
        mount()

        ctx.effect(() => function () {
          if (typeof stopSettings === 'function') stopSettings()
        }, 'dsh-screen-control: settings section')
      },
    }
  },
})
