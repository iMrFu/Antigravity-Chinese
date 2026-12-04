"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WCV_HUB_PROBE_POINT_RESPONSE_CHANNEL = exports.WCV_HUB_PROBE_POINT_CHANNEL = exports.WCV_HUB_CURSOR_HOLE_STATE_CHANNEL = exports.WCV_THREE_LAYER_STACK_ARG = void 0;
exports.isBareBrowserHoleAtDip = isBareBrowserHoleAtDip;
exports.installWcvThreeLayerHoleReporter = installWcvThreeLayerHoleReporter;
/**
 * Preload script — runs in every BrowserWindow before the page loads.
 * Exposes a minimal, secure API via contextBridge so the renderer can
 * communicate with the main-process auto-updater without nodeIntegration.
 */
const electron_1 = require("electron");
let __agyTranslateText = null;
const updaterAPI = {
    onStateChanged: (callback) => {
        const handler = (_event, state) => {
            callback(state);
        };
        electron_1.ipcRenderer.on('updater:state-changed', handler);
        // Return unsubscribe function
        return () => {
            electron_1.ipcRenderer.removeListener('updater:state-changed', handler);
        };
    },
    applyUpdate: () => electron_1.ipcRenderer.invoke('updater:apply'),
    quitAndInstall: () => electron_1.ipcRenderer.invoke('updater:quit-and-install'),
    checkForUpdates: () => electron_1.ipcRenderer.invoke('updater:check-for-updates'),
    getState: () => electron_1.ipcRenderer.invoke('updater:get-state'),
};
let deviceChooserSubscriberCount = 0;
const dialogAPI = {
    showOpenDialog: () => electron_1.ipcRenderer.invoke('dialog:open-workspace'),
    showOpenMultipleFolderDialog: () => electron_1.ipcRenderer.invoke('dialog:open-workspaces'),
};
const notificationAPI = {
    send: (options) => {
        if (options) {
            if (typeof options.title === 'string' && typeof __agyTranslateText === 'function') {
                const t = __agyTranslateText(options.title);
                if (t) options.title = t;
            }
            if (typeof options.body === 'string') {
                options.body = options.body
                    .replace(/Requesting\s+(?:your\s+)?permission\s+in\s+(?:the\s+)?Terminal[:：]?\s*/gi, '正在终端中请求您的权限：\n')
                    .replace(/Requesting\s+(?:your\s+)?permission\s+(?:in|from)\s+(?:the\s+)?[Bb]rowser[:：]?\s*/gi, '正在请求浏览器权限：\n')
                    .replace(/Requesting\s+(?:your\s+)?permission\s+to\s+open\s+URL[:：]?\s*/gi, '正在请求打开网址的权限：\n')
                    .replace(/Requesting\s+(?:your\s+)?permission\s+to\s+execute\s+JavaScript[:：]?\s*/gi, '正在请求执行 JavaScript 的权限：\n')
                    .replace(/Requesting\s+(?:your\s+)?permission[:：]?\s*/gi, '正在请求您的权限：\n')
                    .replace(/^Command[:：]?\s*/gim, '命令：')
                    .replace(/\bCommand[:：]?\s*/gi, '命令：')
                    .replace(/^URL[:：]?\s*/gim, '网址：')
                    .replace(/\bURL[:：]?\s*/gi, '网址：');
            }
        }
        return electron_1.ipcRenderer.invoke('notification:send', options);
    },
    openSystemPreferences: () => electron_1.ipcRenderer.invoke('notification:open-system-preferences'),
    onClicked: (callback) => {
        const handler = (_event, payload) => {
            callback(payload);
        };
        electron_1.ipcRenderer.on('notification:clicked', handler);
        return () => {
            electron_1.ipcRenderer.removeListener('notification:clicked', handler);
        };
    },
};
const storageAPI = {
    getItems: () => electron_1.ipcRenderer.invoke('storage:get-items'),
    updateItems: (changes) => electron_1.ipcRenderer.invoke('storage:update-items', changes),
    onChanged: (callback) => {
        const handler = (_event, changes) => {
            callback(changes);
        };
        electron_1.ipcRenderer.on('storage:changed', handler);
        return () => {
            electron_1.ipcRenderer.removeListener('storage:changed', handler);
        };
    },
};
const logsAPI = {
    getElectronLogs: () => electron_1.ipcRenderer.invoke('logs:electron'),
};
const extensionsAPI = {
    sendAuthorities: (authoritiesMap) => electron_1.ipcRenderer.invoke('extensions:send-authorities', authoritiesMap),
};
const deepLinkAPI = {
    onDeepLink: (callback) => {
        const handler = (_event, url) => {
            callback(url);
        };
        electron_1.ipcRenderer.on('deep-link', handler);
        return () => {
            electron_1.ipcRenderer.removeListener('deep-link', handler);
        };
    },
    getStoredDeepLink: () => electron_1.ipcRenderer.invoke('deep-link:get-stored'),
};
const agentAPI = {
    updateActiveAgentCount: (count) => electron_1.ipcRenderer.invoke('agent:update-active-count', count),
};
// Native API
// Mirrors utils.ts's WCV_THREE_LAYER_STACK_ARG: a sandboxed preload can't
// import it. Declared before `wcvBrowserAPI`, which reads it at load time.
exports.WCV_THREE_LAYER_STACK_ARG = '--agy-wcv-three-layer-stack=1';
// Repeats customWindowControls.ts (a sandboxed preload can't import it).
const CUSTOM_WINDOW_CONTROLS_ARG = '--agy-custom-window-controls=1';
const MAXIMIZED_CHANGED_CHANNEL = 'window:maximized-changed';
const hasCustomWindowControls = Array.isArray(process.argv) &&
    process.argv.includes(CUSTOM_WINDOW_CONTROLS_ARG);
// Repeats mcpAppViews.ts (a sandboxed preload can't import it).
const MCP_APP_VIEWS_ARG = '--agy-mcp-app-views=1';
const MCP_APP_VIEW_CREATE_CHANNEL = 'mcp-app-view:create';
const hasMcpAppViews = Array.isArray(process.argv) && process.argv.includes(MCP_APP_VIEWS_ARG);
function subscribeIpcChannel(channel, callback) {
    const handler = (_event, payload) => {
        callback(payload);
    };
    electron_1.ipcRenderer.on(channel, handler);
    return () => {
        electron_1.ipcRenderer.removeListener(channel, handler);
    };
}
const wcvBrowserAPI = {
    isThreeLayerStack: Array.isArray(process.argv) &&
        process.argv.includes(exports.WCV_THREE_LAYER_STACK_ARG),
    acquire: (req) => electron_1.ipcRenderer.invoke('wcv:acquire', req),
    show: (tabKey, boundsCss, options) => options !== undefined
        ? electron_1.ipcRenderer.invoke('wcv:show', tabKey, boundsCss, options)
        : electron_1.ipcRenderer.invoke('wcv:show', tabKey, boundsCss),
    hide: (tabKey) => electron_1.ipcRenderer.invoke('wcv:hide', tabKey),
    setBounds: (tabKey, boundsCss, options) => {
        if (options !== undefined) {
            electron_1.ipcRenderer.send('wcv:set-bounds-sync', tabKey, boundsCss, options);
        }
        else {
            electron_1.ipcRenderer.send('wcv:set-bounds-sync', tabKey, boundsCss);
        }
        return Promise.resolve();
    },
    setThemeColor: (color) => electron_1.ipcRenderer.invoke('wcv:set-theme-color', color),
    setPinned: (tabKey, pinned) => electron_1.ipcRenderer.invoke('wcv:set-pinned', tabKey, pinned),
    setAgentControlling: (tabKey, active) => electron_1.ipcRenderer.invoke('wcv:set-agent-controlling', tabKey, active),
    setOverlayActive: (tabKey, active) => electron_1.ipcRenderer.invoke('wcv:set-overlay-active', tabKey, active),
    setPortalOverlayOpen: (open) => electron_1.ipcRenderer.invoke('wcv:set-portal-overlay-open', open),
    elevate: (tabKey, reason, focusBrowser) => electron_1.ipcRenderer.invoke('wcv:elevate', tabKey, reason, focusBrowser),
    setDragOver: (tabKey, active) => electron_1.ipcRenderer.invoke('wcv:set-drag-over', tabKey, active),
    demote: (tabKey, reason) => electron_1.ipcRenderer.invoke('wcv:demote', tabKey, reason),
    find: (tabKey, text, options, token) => electron_1.ipcRenderer.invoke('wcv:find', tabKey, text, options, token),
    stopFind: (tabKey, action) => electron_1.ipcRenderer.invoke('wcv:stop-find', tabKey, action),
    focusHub: (tabKey) => electron_1.ipcRenderer.invoke('wcv:focus-hub', tabKey),
    navigate: (tabKey, url) => electron_1.ipcRenderer.invoke('wcv:navigate', tabKey, url),
    control: (tabKey, action) => electron_1.ipcRenderer.invoke('wcv:control', tabKey, action),
    sendMouse: (tabKey, params, coordSpace) => coordSpace !== undefined
        ? electron_1.ipcRenderer.invoke('wcv:send-mouse', tabKey, params, coordSpace)
        : electron_1.ipcRenderer.invoke('wcv:send-mouse', tabKey, params),
    sendKey: (tabKey, params) => electron_1.ipcRenderer.invoke('wcv:send-key', tabKey, params),
    insertText: (tabKey, text) => electron_1.ipcRenderer.invoke('wcv:insert-text', tabKey, text),
    setViewportSize: (tabKey, size) => electron_1.ipcRenderer.invoke('wcv:set-viewport-size', tabKey, size),
    capturePage: (tabKey) => electron_1.ipcRenderer.invoke('wcv:capture-page', tabKey),
    dispose: (tabKey) => electron_1.ipcRenderer.invoke('wcv:dispose', tabKey),
    onGuestEvent: (cb) => subscribeIpcChannel('wcv:guest-event', cb),
    onZOrderChanged: (cb) => subscribeIpcChannel('wcv:z-order-changed', cb),
    onShortcutForwarded: (cb) => subscribeIpcChannel('wcv:shortcut-forwarded', cb),
    onCursorChanged: (cb) => subscribeIpcChannel('wcv:cursor-changed', cb),
    pushCursorState: (k, s) => electron_1.ipcRenderer.invoke('wcv:push-cursor-state', k, s),
    onRemoteControlCommand: (cb) => subscribeIpcChannel('wcv:remote-control-command', cb),
    ackRemoteControlCommand: (a) => electron_1.ipcRenderer.invoke('wcv:remote-control-command-ack', a),
    reclaimRemoteControl: (k, opts) => opts !== undefined
        ? electron_1.ipcRenderer.invoke('wcv:reclaim-remote-control', k, opts)
        : electron_1.ipcRenderer.invoke('wcv:reclaim-remote-control', k),
};
let promptRequestSubscriberCount = 0;
const electronNativeAPI = {
    getZoomLevel: () => electron_1.webFrame.getZoomFactor(),
    getPathForFile: (file) => electron_1.webUtils.getPathForFile(file),
    setTitleBarOverlay: (options) => electron_1.ipcRenderer.invoke('window:set-title-bar-overlay', options),
    minimize: () => electron_1.ipcRenderer.invoke('window:minimize'),
    maximize: () => electron_1.ipcRenderer.invoke('window:maximize'),
    unmaximize: () => electron_1.ipcRenderer.invoke('window:unmaximize'),
    isMaximized: () => electron_1.ipcRenderer.invoke('window:is-maximized'),
    ...(hasCustomWindowControls ? { customWindowControls: true } : {}),
    ...(hasMcpAppViews
        ? {
            mcpAppViews: {
                create: (request) => electron_1.ipcRenderer.invoke(MCP_APP_VIEW_CREATE_CHANNEL, request),
            },
        }
        : {}),
    onMaximizedChange: (callback) => subscribeIpcChannel(MAXIMIZED_CHANGED_CHANNEL, (isMaximized) => callback(isMaximized === true)),
    close: () => electron_1.ipcRenderer.invoke('window:close'),
    toggleDevTools: () => electron_1.ipcRenderer.invoke('window:toggle-devtools'),
    zoomIn: () => {
        void electron_1.ipcRenderer.invoke('window:zoom-in');
    },
    zoomOut: () => {
        void electron_1.ipcRenderer.invoke('window:zoom-out');
    },
    resetZoom: () => {
        void electron_1.ipcRenderer.invoke('window:reset-zoom');
    },
    openExternal: (url) => electron_1.ipcRenderer.invoke('shell:open-external', url),
    revealInFilePicker: (path) => electron_1.ipcRenderer.invoke('shell:reveal-in-file-picker', path),
    onWebviewDeviceChooserEvent: (callback) => {
        if (++deviceChooserSubscriberCount === 1) {
            electron_1.ipcRenderer.send('webview:device-chooser-subscriber-state', true);
        }
        const unsubscribe = subscribeIpcChannel('webview:device-chooser-event', callback);
        let active = true;
        return () => {
            if (!active) {
                return;
            }
            active = false;
            unsubscribe();
            if (--deviceChooserSubscriberCount === 0) {
                electron_1.ipcRenderer.send('webview:device-chooser-subscriber-state', false);
            }
        };
    },
    respondWebviewDeviceChooser: (requestId, resolution) => electron_1.ipcRenderer.invoke('webview:device-chooser-response', requestId, resolution),
    getWebviewMemoryUsage: (webContentsIds) => electron_1.ipcRenderer.invoke('webview:get-memory-usage', webContentsIds),
    getDefaultDownloadDirectory: () => electron_1.ipcRenderer.invoke('dialog:get-default-download-dir'),
    showContextMenu: (items) => {
        function translateContextMenuItems(list) {
            if (!Array.isArray(list)) return list;
            return list.map(item => {
                if (!item) return item;
                const res = { ...item };
                if (typeof res.label === 'string' && typeof __agyTranslateText === 'function') {
                    const tr = __agyTranslateText(res.label);
                    if (tr) res.label = tr;
                }
                if (Array.isArray(res.submenu)) {
                    res.submenu = translateContextMenuItems(res.submenu);
                }
                return res;
            });
        }
        return electron_1.ipcRenderer.invoke('window:show-context-menu', translateContextMenuItems(items));
    },
    closeContextMenu: () => electron_1.ipcRenderer.invoke('window:close-context-menu'),
    executeJavaScriptInIsolatedWorld: (wcId, worldId, code) => electron_1.ipcRenderer.invoke('webview:execute-js-isolated-world', wcId, worldId, code),
    scriptJailProtocol: 2,
    listWebviewFrames: (wcId, options) => electron_1.ipcRenderer.invoke('webview:list-frames', wcId, options),
    executeJavaScriptInFrameIsolatedWorld: (wcId, frameId, code, expectedOrigin, options) => electron_1.ipcRenderer.invoke('webview:execute-js-frame-isolated-world', wcId, frameId, code, expectedOrigin, options),
    runScriptInJail: (req) => electron_1.ipcRenderer.invoke('script-jail:run', req),
    abortScriptJail: (jailId) => electron_1.ipcRenderer.invoke('script-jail:abort', jailId),
    warmScriptJail: () => electron_1.ipcRenderer.invoke('script-jail:warm'),
    subscribeWebviewSecurityState: (webContentsId, callback) => {
        // The push channel and the initial fetch can race; `seq` orders them.
        let latestSeq = 0;
        let subscribed = true;
        const deliver = (state) => {
            if (!subscribed ||
                !state ||
                state.webContentsId !== webContentsId ||
                state.seq <= latestSeq) {
                return;
            }
            latestSeq = state.seq;
            callback(state);
        };
        const handler = (_event, state) => {
            deliver(state);
        };
        electron_1.ipcRenderer.on('webview:security-state-changed', handler);
        void electron_1.ipcRenderer
            .invoke('webview:get-security-state', webContentsId)
            .then(deliver, () => undefined);
        return () => {
            subscribed = false;
            electron_1.ipcRenderer.removeListener('webview:security-state-changed', handler);
        };
    },
    allowWebviewCertificate: (webContentsId, url) => electron_1.ipcRenderer.invoke('webview:allow-certificate', webContentsId, url),
    clearWebviewSiteData: (webContentsId, origin) => electron_1.ipcRenderer.invoke('webview:clear-site-data', webContentsId, origin),
    listChromeProfiles: () => electron_1.ipcRenderer.invoke('list-chrome-profiles'),
    listChromeCookieSites: (profileId) => electron_1.ipcRenderer.invoke('list-chrome-cookie-sites', profileId),
    importChromeCookiesForSite: (partition, profileId, site) => electron_1.ipcRenderer.invoke('import-chrome-cookies-for-site', partition, profileId, site),
    listWebviewCookieSites: (partition) => electron_1.ipcRenderer.invoke('webview:list-cookie-sites', partition),
    clearWebviewCookiesForSite: (partition, site) => electron_1.ipcRenderer.invoke('webview:clear-cookies-for-site', partition, site),
    clearAllWebviewData: (partition) => electron_1.ipcRenderer.invoke('webview:clear-all-data', partition),
    onWebviewOpenNewTab: (callback) => {
        const handler = (_event, url, webContentsId) => {
            callback(url, webContentsId);
        };
        electron_1.ipcRenderer.on('webview:open-new-tab', handler);
        return () => {
            electron_1.ipcRenderer.removeListener('webview:open-new-tab', handler);
        };
    },
    setWebviewDownloadDirectory: (webContentsId, downloadDir) => electron_1.ipcRenderer.invoke('webview:set-download-dir', webContentsId, downloadDir),
    setWebviewAgentControlled: (webContentsId, active) => electron_1.ipcRenderer.invoke('webview:set-agent-controlled', webContentsId, active),
    openWebviewDownload: (downloadId) => electron_1.ipcRenderer.invoke('webview:open-download', downloadId),
    showWebviewDownloadInFolder: (downloadId) => electron_1.ipcRenderer.invoke('webview:show-download-in-folder', downloadId),
    cancelWebviewDownload: (downloadId) => electron_1.ipcRenderer.invoke('webview:cancel-download', downloadId),
    resolveWebviewDownload: (downloadId, approve) => electron_1.ipcRenderer.invoke('webview:resolve-download', downloadId, approve),
    selectDownloadDirectory: (defaultPath) => electron_1.ipcRenderer.invoke('dialog:select-download-dir', defaultPath),
    onWebviewFaviconUpdated: (callback) => {
        const handler = (_event, payload) => {
            callback(payload);
        };
        electron_1.ipcRenderer.on('webview:favicon-updated', handler);
        return () => {
            electron_1.ipcRenderer.removeListener('webview:favicon-updated', handler);
        };
    },
    onWebviewDownloadProgress: (callback) => {
        const handler = (_event, payload) => {
            callback(payload);
        };
        electron_1.ipcRenderer.on('webview:download-progress', handler);
        return () => {
            electron_1.ipcRenderer.removeListener('webview:download-progress', handler);
        };
    },
    setWebviewDialogPolicy: (webContentsId, policy) => electron_1.ipcRenderer.invoke('webview:set-dialog-policy', webContentsId, policy),
    handleWebviewDialog: (webContentsId, decision) => electron_1.ipcRenderer.invoke('webview:handle-javascript-dialog', webContentsId, decision),
    onWebviewDialogOpening: (callback) => subscribeIpcChannel('webview:javascript-dialog-opening', callback),
    getWebviewNetworkRequests: (webContentsId) => electron_1.ipcRenderer.invoke('webview:get-network-requests', webContentsId),
    clearWebviewNetworkRequests: (webContentsId) => electron_1.ipcRenderer.invoke('webview:clear-network-requests', webContentsId),
    onWebviewNetworkRequest: (callback) => subscribeIpcChannel('webview:network-request-updated', callback),
    onWebviewPromptRequest: (callback) => {
        promptRequestSubscriberCount += 1;
        if (promptRequestSubscriberCount === 1) {
            electron_1.ipcRenderer.send('webview:prompt-subscriber-state', true);
        }
        const unsubscribe = subscribeIpcChannel('webview:prompt-request', callback);
        let active = true;
        return () => {
            if (!active) {
                return;
            }
            active = false;
            unsubscribe();
            promptRequestSubscriberCount = Math.max(0, promptRequestSubscriberCount - 1);
            if (promptRequestSubscriberCount === 0) {
                electron_1.ipcRenderer.send('webview:prompt-subscriber-state', false);
            }
        };
    },
    respondWebviewPrompt: (promptId, value) => electron_1.ipcRenderer.invoke('webview:prompt-response', promptId, value),
    setWebviewFileChooserPolicy: (webContentsId, policy) => electron_1.ipcRenderer.invoke('webview:set-file-chooser-policy', webContentsId, policy),
    handleWebviewFileChooser: (webContentsId, decision) => electron_1.ipcRenderer.invoke('webview:handle-file-chooser', webContentsId, decision),
    setWebviewInputFiles: (webContentsId, request) => electron_1.ipcRenderer.invoke('webview:set-input-files', webContentsId, request),
    resolveWebviewUploadFiles: (request) => electron_1.ipcRenderer.invoke('webview:resolve-upload-files', request),
    onWebviewFileChooserOpened: (callback) => subscribeIpcChannel('webview:file-chooser-opened', callback),
    setWebviewWebMcpEnabled: (enabled) => electron_1.ipcRenderer.invoke('webview:webmcp-set-enabled', enabled),
    listWebviewWebMcpTools: (webContentsId, origin) => electron_1.ipcRenderer.invoke('webview:webmcp-list-tools', webContentsId, origin),
    callWebviewWebMcpTool: (webContentsId, origin, params) => electron_1.ipcRenderer.invoke('webview:webmcp-call-tool', webContentsId, origin, params),
    cancelWebviewWebMcpToolCall: (webContentsId, callId) => electron_1.ipcRenderer.invoke('webview:webmcp-cancel-tool-call', webContentsId, callId),
    wcvBrowser: wcvBrowserAPI,
};
// SSH windows (a switch in additionalArguments): the LS and its paths are
// remote, so laptop file APIs are hidden and the toolkit uses remote ones.
const BACKEND_SWITCH = '--agy-backend=';
const isRemoteWindow = process.argv
    .find((a) => a.startsWith(BACKEND_SWITCH))
    ?.slice(BACKEND_SWITCH.length) === 'ssh';
// SSH windows have no script jail.
if (!isRemoteWindow) {
    electron_1.ipcRenderer.on('agy-script-jail:port', (event, payload) => {
        window.postMessage({
            type: 'agy-script-jail-port',
            jailId: payload?.jailId,
        }, '*', event.ports);
    });
}
const ideAPI = {
    isInstalled: () => electron_1.ipcRenderer.invoke('ide:is-installed'),
};
const wslAPI = {
    getState: () => electron_1.ipcRenderer.invoke('wsl:get-state'),
    connect: (distro) => electron_1.ipcRenderer.invoke('wsl:connect', distro),
};
const desktopMicAPI = {
    getAccessStatus: () => electron_1.ipcRenderer.invoke('mic:get-access-status'),
    requestAccess: () => electron_1.ipcRenderer.invoke('mic:request-access'),
    openSystemPreferences: () => electron_1.ipcRenderer.invoke('mic:open-system-preferences'),
};
function createLocalSshRemoteAPI() {
    const progressCallbacks = new Map();
    // A random start: a connect from before a reload can't match a new call.
    let lastRequestId = Math.floor(Math.random() * 2 ** 30);
    electron_1.ipcRenderer.on('ssh:progress', (_event, progress) => {
        const callback = typeof progress?.requestId === 'number'
            ? progressCallbacks.get(progress.requestId)
            : undefined;
        if (callback && typeof progress?.message === 'string') {
            try {
                callback(progress.message);
            }
            catch {
                // The page's callback failed; the connect goes on.
            }
        }
    });
    return {
        kind: 'local',
        getState: () => electron_1.ipcRenderer.invoke('ssh:get-state'),
        listHosts: (options) => electron_1.ipcRenderer.invoke('ssh:list-hosts', { configFile: options?.configFile }),
        chooseConfigFile: () => electron_1.ipcRenderer.invoke('ssh:choose-config-file'),
        // Only these fields cross, as plain values.
        forgetRecentHost: (entry) => electron_1.ipcRenderer.invoke('ssh:forget-recent-host', {
            host: entry?.host,
            configFile: entry?.configFile,
        }),
        connect: async (host, options) => {
            const requestId = ++lastRequestId;
            const onProgress = options?.onProgress;
            if (typeof onProgress === 'function') {
                progressCallbacks.set(requestId, onProgress);
            }
            try {
                return await electron_1.ipcRenderer.invoke('ssh:connect', host, {
                    requestId,
                    intent: options?.intent,
                    configFile: options?.configFile,
                });
            }
            catch {
                // The main process refused the call: still a result, not a rejection.
                return {
                    ok: false,
                    code: 'UNKNOWN',
                    message: "Couldn't connect to the SSH host. See the app log.",
                };
            }
            finally {
                progressCallbacks.delete(requestId);
            }
        },
    };
}
function createRemoteSshRemoteAPI() {
    const intentCallbacks = new Set();
    const takeIntent = async () => {
        let intent;
        try {
            intent = await electron_1.ipcRenderer.invoke('ssh:take-intent');
        }
        catch {
            // The page is going away, or its window is no longer an SSH window.
            return;
        }
        if (intent !== 'newProject') {
            return;
        }
        for (const callback of [...intentCallbacks]) {
            try {
                callback(intent);
            }
            catch {
                // The page's callback failed.
            }
        }
    };
    electron_1.ipcRenderer.on('ssh:intent', () => {
        if (intentCallbacks.size > 0) {
            void takeIntent();
        }
    });
    return {
        kind: 'ssh',
        getState: () => electron_1.ipcRenderer.invoke('ssh:get-state'),
        stopServer: () => electron_1.ipcRenderer.invoke('ssh:stop-server'),
        onIntent: (callback) => {
            if (typeof callback !== 'function') {
                return () => { };
            }
            intentCallbacks.add(callback);
            void takeIntent();
            return () => {
                intentCallbacks.delete(callback);
            };
        },
        openLocalWindow: async () => {
            try {
                await electron_1.ipcRenderer.invoke('ssh:open-local-window');
            }
            catch {
                // Refused, e.g. while this window isn't focused.
            }
        },
    };
}
const STOP_ALL_SOURCES = ['tray', 'shortcut', 'viewer', 'pane'];
function stopAllEventOf(v) {
    if (!v || typeof v !== 'object') {
        return undefined;
    }
    const o = v;
    const n = o['stoppedAgents'];
    const src = STOP_ALL_SOURCES.find((s) => s === o['source']);
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || !src) {
        return undefined;
    }
    return { stoppedAgents: n, source: src };
}
function actorIdsOf(v) {
    return Array.isArray(v)
        ? v.filter((x) => typeof x === 'string').slice(0, 32)
        : [];
}
function activeAgentScopesOf(v) {
    if (!Array.isArray(v)) {
        return [];
    }
    const out = [];
    for (const item of v) {
        if (out.length >= 32) {
            break;
        }
        if (!item || typeof item !== 'object') {
            continue;
        }
        const { actorId, rootConversationId } = item;
        if (typeof actorId === 'string' && typeof rootConversationId === 'string') {
            out.push({ actorId, rootConversationId });
        }
    }
    return out;
}
function permissionsOf(v) {
    const o = (v && typeof v === 'object' ? v : {});
    return {
        accessibility: o['accessibility'] === true,
        screenRecording: o['screenRecording'] === true,
        screenRecordingNeedsRelaunch: o['screenRecordingNeedsRelaunch'] === true,
        // One of the two known names; anything else reads as the old one.
        accessibilityPaneName: o['accessibilityPaneName'] === 'Device Control and Data Access'
            ? 'Device Control and Data Access'
            : 'Accessibility',
    };
}
const PANE_REGISTRATIONS = [
    'prompted',
    'already-granted',
    'skipped',
    'failed',
];
function openSettingsResultOf(v) {
    const o = (v && typeof v === 'object' ? v : {});
    const r = PANE_REGISTRATIONS.find((x) => x === o['registered']);
    const name = o['appName'];
    return {
        registered: r ?? 'failed',
        promptedThisSession: o['promptedThisSession'] === true,
        guide: o['guide'] === 'shown' ? 'shown' : 'unavailable',
        appName: typeof name === 'string' ? name.slice(0, 256) : '',
    };
}
/** P0-1B: a parked confirmation from main, only its known fields. */
function parkedConfirmationOf(v) {
    if (!v || typeof v !== 'object') {
        return null;
    }
    const o = v;
    const s = (k, max = 500) => typeof k === 'string' ? k.slice(0, max) : '';
    const sn = (k, max = 500) => typeof k === 'string' && k ? k.slice(0, max) : null;
    const el = (o['element'] && typeof o['element'] === 'object' ? o['element'] : {});
    const crop = o['cropDataUrl'];
    return {
        category: s(o['category'], 16),
        source: o['source'] === 'layer2' ? 'layer2' : 'layer1',
        ruleId: s(o['ruleId'], 64),
        appName: s(o['appName'], 120),
        bundleId: s(o['bundleId'], 255),
        windowTitle: s(o['windowTitle'], 120),
        element: {
            role: s(el['role'], 40),
            subrole: s(el['subrole'], 40),
            label: s(el['label'], 120),
        },
        method: s(o['method'], 64),
        textToSend: sn(o['textToSend']),
        recipient: sn(o['recipient'], 120),
        host: sn(o['host'], 120),
        secureField: o['secureField'] === true,
        agentSays: null,
        expiresAtMs: typeof o['expiresAtMs'] === 'number' ? o['expiresAtMs'] : 0,
        canApprove: o['canApprove'] === true && o['secureField'] !== true,
        cropDataUrl: typeof crop === 'string' && crop.startsWith('data:image/png;base64,')
            ? crop
            : null,
    };
}
const CONFIRM_REFUSALS = [
    'unavailable',
    'not_shown',
    'too_soon',
    'not_focused',
    'no_user_activation',
    'cannot_approve',
    'already_decided',
];
/** P0-1B: main's answer to confirmParkedOp. */
function confirmResultOf(v) {
    const o = (v && typeof v === 'object' ? v : {});
    if (o['ok'] === true) {
        return { ok: true };
    }
    const r = CONFIRM_REFUSALS.find((x) => x === o['reason']);
    return { ok: false, reason: r ?? 'unavailable' };
}
/** A real user gesture in this frame (transient user activation). */
function userActivated() {
    const a = globalThis.navigator?.userActivation;
    return a?.isActive === true;
}
const OK_REASONS = [
    'invalid',
    'denied',
    'never_always',
    'unavailable',
    'full',
    'not_focused',
    'no_user_activation',
    'cannot_always',
];
const CONSENT_REFUSALS = [
    'unavailable',
    'not_shown',
    'too_soon',
    'not_focused',
    'no_user_activation',
    'cannot_always',
    'denied',
];
/** P0-1A H2: main's consent card view, only its known fields. */
function appConsentOf(v) {
    if (!v || typeof v !== 'object') {
        return null;
    }
    const o = v;
    const tiers = ['denied', 'never_always', 'normal'];
    const tier = tiers.find((t) => t === o['tier']);
    if (typeof o['token'] !== 'string' ||
        !/^[A-Za-z0-9_-]{22}$/.test(o['token']) ||
        typeof o['bundleId'] !== 'string' ||
        !tier) {
        return null;
    }
    const icon = o['iconDataUrl'];
    return {
        token: o['token'],
        bundleId: o['bundleId'].slice(0, 255),
        name: typeof o['name'] === 'string' ? o['name'].slice(0, 256) : '',
        iconDataUrl: typeof icon === 'string' && icon.startsWith('data:image/png;base64,')
            ? icon
            : null,
        tier,
        canAlways: o['canAlways'] === true && tier === 'normal',
        identityVerified: o['identityVerified'] === true,
    };
}
/** Main's {ok} answer, only its known fields. */
function okOf(v) {
    const o = (v && typeof v === 'object' ? v : {});
    if (o['ok'] === true) {
        return { ok: true };
    }
    const r = OK_REASONS.find((x) => x === o['reason']);
    return { ok: false, reason: r ?? 'unavailable' };
}
/** P0-1A: main's app policies, only their known fields. */
function appPoliciesOf(v) {
    const o = (v && typeof v === 'object' ? v : {});
    const statuses = ['none', 'ok', 'tampered', 'unavailable'];
    const tiers = ['denied', 'never_always', 'normal'];
    const status = statuses.find((s) => s === o['status']) ?? 'none';
    const apps = Array.isArray(o['apps']) ? o['apps'].slice(0, 64) : [];
    return {
        status,
        apps: apps.flatMap((a) => {
            const x = (a && typeof a === 'object' ? a : {});
            const policy = x['policy'] === 'always' || x['policy'] === 'never'
                ? x['policy']
                : undefined;
            if (typeof x['bundleId'] !== 'string' || !policy) {
                return [];
            }
            return [
                {
                    bundleId: x['bundleId'].slice(0, 255),
                    name: typeof x['name'] === 'string' ? x['name'].slice(0, 256) : '',
                    iconDataUrl: typeof x['iconDataUrl'] === 'string' &&
                        x['iconDataUrl'].startsWith('data:image/png;base64,')
                        ? x['iconDataUrl']
                        : null,
                    policy,
                    tier: tiers.find((t) => t === x['tier']) ?? 'normal',
                    identityVerified: x['identityVerified'] === true,
                    lastUsedAt: typeof x['lastUsedAt'] === 'number' ? x['lastUsedAt'] : null,
                },
            ];
        }),
    };
}
const computerPreviewAPI = {
    open: async () => {
        const r = await electron_1.ipcRenderer.invoke('computer-preview:open');
        // previewIpc.ts's PreviewOpenResult: a failure rejects as before, now
        // with a stable code first ("SIDECAR_MISSING: ...") the pane can show.
        if (r?.ok === false) {
            throw new Error(`${r.error?.code}: ${r.error?.message}`);
        }
        return { sessionId: r.sessionId, type: r.type, sdp: r.sdp };
    },
    answer: (sessionId, sdp) => electron_1.ipcRenderer.invoke('computer-preview:answer', sessionId, sdp),
    renew: (sessionId) => electron_1.ipcRenderer.invoke('computer-preview:renew', sessionId),
    close: (sessionId) => electron_1.ipcRenderer.invoke('computer-preview:close', sessionId),
    getActive: () => electron_1.ipcRenderer.invoke('computer-preview:get-active'),
    onActive: (callback) => {
        const handler = (_event, active) => {
            callback(active === true);
        };
        electron_1.ipcRenderer.on('computer-preview:active', handler);
        return () => {
            electron_1.ipcRenderer.removeListener('computer-preview:active', handler);
        };
    },
    getActiveAgents: async () => actorIdsOf(await electron_1.ipcRenderer.invoke('computer-preview:get-active-agents')),
    onActiveAgents: (callback) => {
        const handler = (_event, ids) => {
            callback(actorIdsOf(ids));
        };
        electron_1.ipcRenderer.on('computer-preview:active-agents', handler);
        return () => {
            electron_1.ipcRenderer.removeListener('computer-preview:active-agents', handler);
        };
    },
    getActiveAgentScopes: async () => activeAgentScopesOf(await electron_1.ipcRenderer.invoke('computer-preview:get-active-agent-scopes')),
    onActiveAgentScopes: (callback) => {
        const handler = (_event, scopes) => {
            callback(activeAgentScopesOf(scopes));
        };
        electron_1.ipcRenderer.on('computer-preview:active-agent-scopes', handler);
        return () => {
            electron_1.ipcRenderer.removeListener('computer-preview:active-agent-scopes', handler);
        };
    },
    getPermissions: async () => permissionsOf(await electron_1.ipcRenderer.invoke('computer-permissions:get')),
    openPermissionSettings: async (pane) => {
        if (pane !== 'accessibility' && pane !== 'screenRecording') {
            throw new Error('openPermissionSettings: unknown pane');
        }
        return openSettingsResultOf(await electron_1.ipcRenderer.invoke('computer-permissions:open-settings', pane));
    },
    closePermissionGuide: async () => {
        await electron_1.ipcRenderer.invoke('computer-permissions:close-guide');
    },
    relaunchApp: async () => {
        await electron_1.ipcRenderer.invoke('computer-permissions:relaunch');
    },
    syncAgentAttention: async (state) => {
        try {
            await electron_1.ipcRenderer.invoke('computer-permissions:sync-attention', state);
        }
        catch (_e) {
            // Computer use is off (no handler) or the snapshot was refused.
        }
    },
    getParkedConfirmation: async (displayId) => {
        if (typeof displayId !== 'string' ||
            !/^[A-Za-z0-9_-]{22}$/.test(displayId)) {
            return null;
        }
        try {
            return parkedConfirmationOf(await electron_1.ipcRenderer.invoke('computer-permissions:get-parked-confirmation', displayId));
        }
        catch (_e) {
            return null; // computer use is off
        }
    },
    confirmParkedOp: async (displayId, choice) => {
        if (!userActivated()) {
            return { ok: false, reason: 'no_user_activation' };
        }
        try {
            return confirmResultOf(await electron_1.ipcRenderer.invoke('computer-permissions:confirm-parked-op', displayId, choice));
        }
        catch (_e) {
            return { ok: false, reason: 'unavailable' };
        }
    },
    getAppPolicies: async (opts) => {
        try {
            return appPoliciesOf(await electron_1.ipcRenderer.invoke('computer-permissions:get-app-policies', opts?.icons === true ? { icons: true } : {}));
        }
        catch (_e) {
            return { status: 'none', apps: [] };
        }
    },
    setAppPolicy: async (bundleId, choice, name) => {
        if (!userActivated()) {
            return { ok: false, reason: 'no_user_activation' };
        }
        try {
            return okOf(await electron_1.ipcRenderer.invoke('computer-permissions:set-app-policy', bundleId, choice, name));
        }
        catch (_e) {
            return { ok: false, reason: 'unavailable' };
        }
    },
    getAppConsent: async (appKey) => {
        if (typeof appKey !== 'string' ||
            appKey.length === 0 ||
            appKey.length > 255) {
            return null;
        }
        try {
            return appConsentOf(await electron_1.ipcRenderer.invoke('computer-permissions:get-app-consent', appKey));
        }
        catch (_e) {
            return null; // computer use is off
        }
    },
    setAppPolicyFromCard: async (token, choice) => {
        if (!userActivated()) {
            return { ok: false, reason: 'no_user_activation' };
        }
        const v = await electron_1.ipcRenderer
            .invoke('computer-permissions:set-app-policy-from-card', token, choice)
            .catch(() => undefined);
        const o = (v && typeof v === 'object' ? v : {});
        if (o['ok'] === true) {
            return { ok: true };
        }
        return {
            ok: false,
            reason: CONSENT_REFUSALS.find((x) => x === o['reason']) ?? 'unavailable',
        };
    },
    revokeAllAlways: async () => {
        if (!userActivated()) {
            return { ok: false, reason: 'no_user_activation' };
        }
        try {
            return okOf(await electron_1.ipcRenderer.invoke('computer-permissions:revoke-all-always'));
        }
        catch (_e) {
            return { ok: false, reason: 'unavailable' };
        }
    },
    stopAll: async () => {
        await electron_1.ipcRenderer.invoke('computer-preview:stop-all');
    },
    onStopAll: (callback) => {
        const handler = (_event, raw) => {
            const e = stopAllEventOf(raw);
            if (e) {
                callback(e);
            }
        };
        electron_1.ipcRenderer.on('computer-preview:stopped-all', handler);
        return () => {
            electron_1.ipcRenderer.removeListener('computer-preview:stopped-all', handler);
        };
    },
    stopAgent: async (actorId) => {
        await electron_1.ipcRenderer.invoke('computer-preview:stop-agent', actorId);
    },
};
electron_1.contextBridge.exposeInMainWorld('nativeNotifications', notificationAPI);
electron_1.contextBridge.exposeInMainWorld('nativeStorage', storageAPI);
electron_1.contextBridge.exposeInMainWorld('agent', agentAPI);
// Sidecar UIs: the toolkit maps them to plugin:// only where this exists. A
// local window's send sets the laptop's map; an SSH window's only refreshes
// its host's, which main builds from the host's server (remoteSidecars.ts).
electron_1.contextBridge.exposeInMainWorld('extensions', extensionsAPI);
if (isRemoteWindow) {
    // No laptop-only APIs (updater, logs, deep links with auth codes; main
    // refuses them too). Of electronNative, no built-in browser,
    // script jail or getPathForFile: dropped files get uploaded
    // instead of passing laptop paths to the remote agent. Remote paths can't
    // be shown in Finder either.
    // The toolkit uses window.sshRemote only where window.electronNative exists.
    const remoteNative = {
        getZoomLevel: electronNativeAPI.getZoomLevel,
        setTitleBarOverlay: electronNativeAPI.setTitleBarOverlay,
        minimize: electronNativeAPI.minimize,
        maximize: electronNativeAPI.maximize,
        unmaximize: electronNativeAPI.unmaximize,
        isMaximized: electronNativeAPI.isMaximized,
        ...(hasCustomWindowControls ? { customWindowControls: true } : {}),
        onMaximizedChange: electronNativeAPI.onMaximizedChange,
        close: electronNativeAPI.close,
        toggleDevTools: electronNativeAPI.toggleDevTools,
        zoomIn: electronNativeAPI.zoomIn,
        zoomOut: electronNativeAPI.zoomOut,
        resetZoom: electronNativeAPI.resetZoom,
        openExternal: electronNativeAPI.openExternal,
        showContextMenu: electronNativeAPI.showContextMenu,
        closeContextMenu: electronNativeAPI.closeContextMenu,
        revealInFilePicker: () => Promise.resolve(),
    };
    electron_1.contextBridge.exposeInMainWorld('electronNative', remoteNative);
    electron_1.contextBridge.exposeInMainWorld('sshRemote', createRemoteSshRemoteAPI());
    // Read-only, so a mic blocked in the OS settings says so here too: the
    // toolkit takes the bridge only with all three methods. requestAccess reads
    // the status (main refuses mic:request-access): getUserMedia shows the OS
    // prompt once the user allows this host the mic.
    // The toolkit's contract (useVoiceBridge.ts's hostMayAsk): in an SSH window
    // desktopMic means the Hub asks once per host before the mic opens, so
    // voice waits on getUserMedia with no timeout until it first opens. The
    // mic permission reads granted until the user says Don't Allow, and denied
    // after; a refusal that still reads granted is "no answer" (an unfocused
    // window, an answer within the arming time, a closed window or dropped
    // host), which voice offers to try again. The question may also wait for
    // another sheet on the window. Change these and voice in SSH windows breaks.
    // TODO(nathanjuan): An explicit sshRemote.getMicAnswer?() instead.
    const remoteDesktopMic = {
        getAccessStatus: desktopMicAPI.getAccessStatus,
        requestAccess: desktopMicAPI.getAccessStatus,
        openSystemPreferences: desktopMicAPI.openSystemPreferences,
    };
    electron_1.contextBridge.exposeInMainWorld('desktopMic', remoteDesktopMic);
}
else {
    electron_1.contextBridge.exposeInMainWorld('electronUpdater', updaterAPI);
    electron_1.contextBridge.exposeInMainWorld('dialog', dialogAPI);
    electron_1.contextBridge.exposeInMainWorld('logs', logsAPI);
    electron_1.contextBridge.exposeInMainWorld('deepLink', deepLinkAPI);
    electron_1.contextBridge.exposeInMainWorld('electronNative', electronNativeAPI);
    electron_1.contextBridge.exposeInMainWorld('ide', ideAPI);
    electron_1.contextBridge.exposeInMainWorld('wsl', wslAPI);
    electron_1.contextBridge.exposeInMainWorld('desktopMic', desktopMicAPI);
    electron_1.contextBridge.exposeInMainWorld('sshRemote', createLocalSshRemoteAPI());
    // Computer pane live preview: this computer's desktop host, local only.
    electron_1.contextBridge.exposeInMainWorld('agyComputerPreview', computerPreviewAPI);
}
const HEX6_RE = /^#[0-9a-fA-F]{6}$/;
const HEX3_RE = /^#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])$/;
const RGB_RE = /^rgba?\(\s*(\d{1,3})\s*(?:,|\s)\s*(\d{1,3})\s*(?:,|\s)\s*(\d{1,3})(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i;
const CSS_VAR_RE = /^var\(\s*(--[^,\s)]+)(?:\s*,\s*(.+))?\)$/;
function parseCssColorToHex6(raw) {
    const s = raw.trim();
    if (!s) {
        return undefined;
    }
    if (HEX6_RE.test(s)) {
        return s.toUpperCase();
    }
    const h3 = HEX3_RE.exec(s);
    if (h3) {
        return `#${h3[1]}${h3[1]}${h3[2]}${h3[2]}${h3[3]}${h3[3]}`.toUpperCase();
    }
    const rgb = RGB_RE.exec(s);
    if (!rgb) {
        return undefined;
    }
    if (rgb[4] !== undefined) {
        const a = rgb[4].endsWith('%')
            ? Number(rgb[4].slice(0, -1)) / 100
            : Number(rgb[4]);
        if (!Number.isFinite(a) || a < 1) {
            return undefined;
        }
    }
    const h2 = (v) => Math.max(0, Math.min(255, Math.round(Number(v))))
        .toString(16)
        .padStart(2, '0');
    return `#${h2(rgb[1])}${h2(rgb[2])}${h2(rgb[3])}`.toUpperCase();
}
// TODO(yushis): Push `wcvBrowser.setThemeColor` directly from toolkit `themeProvider`
// and remove this interim `:root` `--background` MutationObserver bridge.
function installHubSurfaceThemeAutoSync() {
    const g = globalThis;
    if (!g.document ||
        typeof g.getComputedStyle !== 'function' ||
        (g.top && g.self && g.top !== g.self)) {
        return;
    }
    let lastSyncedHex = '';
    let observedRoot = null;
    const syncNow = () => {
        const rootEl = g.document?.documentElement;
        if (!rootEl) {
            return;
        }
        if (observedRoot !== rootEl && typeof g.MutationObserver === 'function') {
            observedRoot = rootEl;
            new g.MutationObserver(syncNow).observe(rootEl, {
                attributes: true,
                attributeFilter: ['style', 'class', 'data-theme'],
            });
        }
        const style = g.getComputedStyle?.(rootEl);
        let cur = style?.getPropertyValue?.('--background')?.trim() ?? '';
        for (let depth = 0; depth < 3 && cur; depth++) {
            const hex = parseCssColorToHex6(cur);
            if (hex) {
                cur = hex;
                break;
            }
            const m = CSS_VAR_RE.exec(cur);
            if (!m) {
                break;
            }
            cur = style?.getPropertyValue?.(m[1])?.trim() || m[2]?.trim() || '';
        }
        const hex = parseCssColorToHex6(cur);
        if (hex && hex !== lastSyncedHex) {
            lastSyncedHex = hex;
            void Promise.resolve(electron_1.ipcRenderer.invoke('wcv:set-theme-color', hex)).catch(() => undefined);
        }
    };
    syncNow();
    g.document.addEventListener?.('DOMContentLoaded', syncNow);
    g.addEventListener?.('load', syncNow);
}
const FLAG_KEY = 'jetski.developer.customFlagOverrides';
const MIG_KEY = `${FLAG_KEY}.migrated`;
const WRITE_EV = 'agy-flag-overrides-write';
const parseFlags = (v) => {
    try {
        const p = typeof v === 'string' ? JSON.parse(v) : null;
        return p && typeof p === 'object' && !Array.isArray(p) ? String(v) : null;
    }
    catch {
        return null;
    }
};
/** Hydrates and mirrors `jetski.developer.customFlagOverrides` via `app_storage.json` across ephemeral LS ports. */
function installCustomFlagOverridesSync() {
    const g = globalThis;
    const h = g.location?.hostname;
    const okHost = !g.location ||
        (/^https?:$/.test(g.location.protocol ?? '') &&
            (h === '127.0.0.1' || h === 'localhost'));
    if (!okHost || (g.top && g.self && g.top !== g.self)) {
        return;
    }
    // Own writes not yet acknowledged; their broadcasts are echoed back before
    // the reply, so any broadcast seen meanwhile is superseded by our write.
    let pending = 0;
    const persist = (v) => {
        pending++;
        void Promise.resolve(electron_1.ipcRenderer.invoke('storage:update-items', {
            [FLAG_KEY]: v,
            [MIG_KEY]: 'true',
        }))
            .catch(() => { })
            .finally(() => pending--);
    };
    const runMain = (js) => void Promise.resolve(electron_1.webFrame.executeJavaScript?.(js)).catch(() => { });
    let s;
    let last = null;
    let suppress = false;
    try {
        if (!g.localStorage?.getItem || !g.localStorage.setItem) {
            return;
        }
        s = g.localStorage;
        const m = electron_1.ipcRenderer.sendSync?.('storage:get-items-sync');
        if (!m || typeof m !== 'object') {
            // Untrusted sender or IPC failure: never treat as a fresh install.
            return;
        }
        const kv = m;
        const migrated = MIG_KEY in kv || FLAG_KEY in kv;
        const disk = parseFlags(kv[FLAG_KEY]);
        const localRaw = s.getItem(FLAG_KEY);
        const local = parseFlags(localRaw);
        last = migrated ? disk : local;
        if (disk !== null && localRaw !== disk) {
            s.setItem(FLAG_KEY, disk);
        }
        else if (!migrated && local !== null) {
            persist(local);
        }
        else if (migrated && disk === null && localRaw !== null) {
            s.removeItem?.(FLAG_KEY);
        }
    }
    catch {
        return;
    }
    const syncOut = () => {
        try {
            const raw = suppress ? undefined : s.getItem(FLAG_KEY);
            const next = raw ? parseFlags(raw) : null;
            const valid = raw === null || next !== null;
            if (raw !== undefined && valid && next !== last) {
                last = next;
                persist(next);
            }
        }
        catch {
            // Ignore storage access errors during unload.
        }
    };
    // Not `storage`: that fires when another window on the same origin wrote
    // the shared localStorage, and that window persists its own change.
    [WRITE_EV, 'pagehide', 'beforeunload'].forEach((ev) => g.addEventListener?.(ev, syncOut));
    g.addEventListener?.('visibilitychange', syncOut);
    const kJson = JSON.stringify(FLAG_KEY);
    runMain(`(()=>{const P=window.Storage?.prototype,L=window.localStorage,K=${kJson},E=${JSON.stringify(WRITE_EV)};if(!P||!L||P.__agyFlagHook)return;Object.defineProperty(P,'__agyFlagHook',{value:1});const n=()=>{window.dispatchEvent(new Event(E))},si=P.setItem,ri=P.removeItem,cl=P.clear;P.setItem=function(k,v){si.call(this,k,v);if(this===L&&String(k)===K)n()};P.removeItem=function(k){ri.call(this,k);if(this===L&&String(k)===K)n()};P.clear=function(){cl.call(this);if(this===L)n()}})()`);
    electron_1.ipcRenderer.on('storage:changed', (_e, changes) => {
        const raw = changes && FLAG_KEY in changes ? changes[FLAG_KEY] : undefined;
        const next = raw === null ? null : parseFlags(raw);
        if (raw === undefined || (raw !== null && next === null)) {
            return;
        }
        try {
            const cur = s.getItem(FLAG_KEY);
            if (cur === next) {
                last = next;
                return;
            }
            // A local value not yet persisted (or a newer write from another window
            // sharing this origin) wins over a possibly stale broadcast.
            if (pending > 0 || cur !== last) {
                return;
            }
            last = next;
            suppress = true;
            if (next === null) {
                s.removeItem?.(FLAG_KEY);
            }
            else {
                s.setItem(FLAG_KEY, next);
            }
            runMain(`window.dispatchEvent(new StorageEvent('storage',{key:${kJson},newValue:${JSON.stringify(next)},storageArea:window.localStorage}))`);
        }
        catch {
            // Ignore teardown write failures.
        }
        finally {
            suppress = false;
        }
    });
}
// wcvZOrderController.ts's WCV_HUB_*: a sandboxed preload can't import them.
exports.WCV_HUB_CURSOR_HOLE_STATE_CHANNEL = 'wcv:hub-cursor-hole-state';
exports.WCV_HUB_PROBE_POINT_CHANNEL = 'wcv:hub-probe-point';
exports.WCV_HUB_PROBE_POINT_RESPONSE_CHANNEL = 'wcv:hub-probe-point-response';
const ACTIVE_HOLE_SEL = '[data-browser-hole]:not([data-browser-hole="false"])';
const CAP_PASSIVE = { capture: true, passive: true };
const OBS_OPTS = { childList: true, subtree: true, attributes: true };
const isFin = (v) => typeof v === 'number' && isFinite(v);
const isPosInt = (v) => isFin(v) && v > 0 && v % 1 === 0;
const normZoom = (z) => (isFin(z) && z > 0 ? z : 1);
/** Returns `true` iff window DIP `(dipX, dipY)` hits a leaf `[data-browser-hole]` placeholder. */
function isBareBrowserHoleAtDip(dipX, dipY, doc, rawZoom) {
    const [efp, qs] = [doc?.elementFromPoint, doc?.querySelector];
    const okArgs = isFin(dipX) && isFin(dipY) && typeof efp === 'function';
    if (!okArgs || (typeof qs === 'function' && !qs.call(doc, ACTIVE_HOLE_SEL))) {
        return false;
    }
    const z = normZoom(rawZoom);
    const [cx, cy] = [dipX / z, dipY / z];
    const el = isFin(cx) && isFin(cy) ? efp.call(doc, cx, cy) : null;
    const attr = el?.hasAttribute?.('data-browser-hole')
        ? (el.getAttribute?.('data-browser-hole') ?? 'false')
        : 'false';
    return attr !== 'false' && attr !== '';
}
/** Installs top-frame bare-hole cursor reporting and point-probe responses in flag-on Hub windows. */
function installWcvThreeLayerHoleReporter(deps) {
    const glob = globalThis;
    const isMain = deps?.isMainFrame ?? process.isMainFrame;
    const argv = deps?.argv ?? process.argv;
    const g = deps && 'win' in deps ? deps.win : (glob.window ?? glob);
    const topOk = g && (g.top === undefined || g.top === (g.self ?? g));
    const hasArg = Array.isArray(argv) && argv.includes(exports.WCV_THREE_LAYER_STACK_ARG);
    const canListen = topOk && typeof g?.addEventListener === 'function';
    if (isMain === false || !hasArg || !canListen) {
        return () => { };
    }
    const ipc = deps?.ipc ?? electron_1.ipcRenderer;
    const readZoom = deps?.getZoomFactor ?? (() => electron_1.webFrame.getZoomFactor?.());
    const getZoom = () => normZoom(readZoom());
    const getDoc = () => (deps && 'doc' in deps ? deps.doc : g.document);
    const Obs = g.MutationObserver ?? glob.MutationObserver;
    const hitAt = (x, y) => isBareBrowserHoleAtDip(x, y, getDoc(), getZoom());
    let [disposed, lastSent, rafId] = [false, false, null];
    let lastDip = null;
    let pending = null;
    let [obs, domTarget] = [null, null];
    const flush = () => {
        const [reason, cur] = [pending, lastDip];
        rafId = pending = null;
        if (!disposed && reason && cur) {
            const isHole = hitAt(cur.dipX, cur.dipY);
            const changed = isHole !== lastSent;
            lastSent = isHole;
            if (changed || (reason !== 'stationary-overlay' && isHole)) {
                ipc.send(exports.WCV_HUB_CURSOR_HOLE_STATE_CHANNEL, { ...cur, isHole, reason });
            }
        }
    };
    const schedule = (reason) => {
        if (!disposed && lastDip) {
            pending = reason !== 'stationary-overlay' ? reason : (pending ?? reason);
            const anim = g.requestAnimationFrame ? g : glob;
            if (rafId === null) {
                rafId = anim.requestAnimationFrame?.(flush) ?? null;
            }
        }
    };
    const updateCursor = (ev, reason) => {
        if (!disposed && isFin(ev?.clientX) && isFin(ev?.clientY)) {
            const z = getZoom();
            const [dipX, dipY] = [ev.clientX * z, ev.clientY * z];
            if (isFin(dipX) && isFin(dipY)) {
                lastDip = { dipX, dipY };
                schedule(reason);
            }
        }
    };
    const onMove = (ev) => updateCursor(ev, 'pointermove');
    const onDrag = (ev) => {
        if (ev?.isTrusted !== false) {
            updateCursor(ev, 'dragover');
        }
    };
    const onStationary = () => schedule('stationary-overlay');
    const onProbe = (_ev, req) => {
        const r = !Array.isArray(req) && typeof req === 'object' ? req : null;
        const [id, x, y] = [r?.requestId, r?.dipX, r?.dipY];
        if (!disposed && isPosInt(id) && isFin(x) && isFin(y)) {
            const isHole = hitAt(x, y);
            [lastDip, lastSent] = [{ dipX: x, dipY: y }, isHole];
            ipc.send(exports.WCV_HUB_PROBE_POINT_RESPONSE_CHANNEL, { requestId: id, isHole });
        }
    };
    const attachObs = () => {
        const root = !disposed && !obs ? getDoc()?.documentElement : null;
        if (root && typeof Obs === 'function') {
            (obs = new Obs(onStationary)).observe(root, OBS_OPTS);
        }
        return Boolean(obs);
    };
    const onReady = () => {
        domTarget?.removeEventListener?.('DOMContentLoaded', onReady);
        domTarget = null;
        attachObs();
    };
    const passive = { passive: true };
    g.addEventListener?.('pointermove', onMove, CAP_PASSIVE);
    g.addEventListener?.('dragenter', onDrag, CAP_PASSIVE);
    g.addEventListener?.('dragover', onDrag, CAP_PASSIVE);
    g.addEventListener?.('resize', onStationary, passive);
    g.addEventListener?.('scroll', onStationary, CAP_PASSIVE);
    ipc.on?.(exports.WCV_HUB_PROBE_POINT_CHANNEL, onProbe);
    if (!attachObs() && typeof Obs === 'function') {
        const curDoc = getDoc();
        domTarget = typeof curDoc?.addEventListener === 'function' ? curDoc : g;
        domTarget.addEventListener?.('DOMContentLoaded', onReady);
    }
    return () => {
        if (!disposed) {
            disposed = true;
            domTarget?.removeEventListener?.('DOMContentLoaded', onReady);
            obs?.disconnect();
            if (rafId !== null) {
                (g.cancelAnimationFrame ? g : glob).cancelAnimationFrame?.(rafId);
            }
            domTarget = obs = rafId = pending = null;
            g.removeEventListener?.('pointermove', onMove, CAP_PASSIVE);
            g.removeEventListener?.('dragenter', onDrag, CAP_PASSIVE);
            g.removeEventListener?.('dragover', onDrag, CAP_PASSIVE);
            g.removeEventListener?.('resize', onStationary, passive);
            g.removeEventListener?.('scroll', onStationary, CAP_PASSIVE);
            const off = ipc.removeListener ?? ipc.off;
            off?.call(ipc, exports.WCV_HUB_PROBE_POINT_CHANNEL, onProbe);
        }
    };
}
// Not SSH windows: no built-in browser tabs; flag overrides are the laptop's.
if (!isRemoteWindow) {
    installHubSurfaceThemeAutoSync();
    installCustomFlagOverridesSync();
    installWcvThreeLayerHoleReporter();
}

// DOM Translation Injector to localize the embedded React frontend settings and labels to Chinese.
(() => {
    const translationMap = {
        "System UI": "系统 UI",
        "system ui": "系统 UI",
        "Appears larger on mobile": "在移动设备上显示更大",
        "appears larger on mobile": "在移动设备上显示更大",
        "Seasonal touches": "节日氛围装饰",
        "Seasonal Touches": "节日氛围装饰",
        "seasonal touches": "节日氛围装饰",
        "Small holiday details through Jan 1": "在 1 月 1 日前展示节日小彩蛋细节",
        "Small holiday details through Jan 1.": "在 1 月 1 日前展示节日小彩蛋细节。",
        "Legacy Light": "经典浅色",
        "legacy light": "经典浅色",
        "Legacy Dark": "经典深色",
        "legacy dark": "经典深色",
        "Reset to preset": "重置为预设",
        "Reset to Preset": "重置为预设",
        "reset to preset": "重置为预设",
        "From a plugin": "来自插件",
        "from a plugin": "来自插件",
        ", from a plugin": "，来自插件",
        "Background color picker": "背景颜色选择器",
        "background color picker": "背景颜色选择器",
        "Foreground color picker": "前景颜色选择器",
        "foreground color picker": "前景颜色选择器",
        "Accent color picker": "强调色选择器",
        "accent color picker": "强调色选择器",
        "Code Preview": "代码预览",
        "Code preview": "代码预览",
        "code preview": "代码预览",
        "Chat Layout": "对话布局",
        "Chat layout": "对话布局",
        "chat layout": "对话布局",
        "Markdown artifact width": "Markdown 生成物宽度",
        "Markdown Artifact Width": "Markdown 生成物宽度",
        "markdown artifact width": "Markdown 生成物宽度",
        "Configure the default width of markdown artifacts.": "配置 Markdown 生成物的默认宽度。",
        "Configure the default width of markdown artifacts": "配置 Markdown 生成物的默认宽度",
        "Show how full the context window is next to the send button. Click it for a breakdown and to see your model quota.": "在发送按钮旁显示上下文窗口的占用比例。点击可查看详细构成及您的模型配额。",
        "Show how full the context window is next to the send button. Click it for a breakdown and to see your model quota": "在发送按钮旁显示上下文窗口的占用比例。点击可查看详细构成及您的模型配额",
        "Terminal placement": "终端显示位置",
        "Terminal Placement": "终端显示位置",
        "terminal placement": "终端显示位置",
        "Choose where terminal sessions appear.": "选择终端会话显示的位置。",
        "Choose where terminal sessions appear": "选择终端会话显示的位置",
        "Bottom Panel": "底部面板",
        "Bottom panel": "底部面板",
        "bottom panel": "底部面板",
        "Custom context menus": "自定义右键菜单",
        "Custom Context Menus": "自定义右键菜单",
        "custom context menus": "自定义右键菜单",
        "Replace the default browser right-click menu with quick actions.": "使用快捷操作菜单替代浏览器默认右键菜单。",
        "Replace the default browser right-click menu with quick actions": "使用快捷操作菜单替代浏览器默认右键菜单",
        "Pick one of these themes under Preset in Settings > Appearance.": "请在 设置 > 外观 的“预设”中选择以下主题之一。",
        "Pick one of these themes under Preset in Settings > Appearance": "请在 设置 > 外观 的“预设”中选择以下主题之一",
        "Open Appearance": "打开外观设置",
        "Open appearance": "打开外观设置",
        "Clear search": "清除搜索",
        "Clear Search": "清除搜索",
        "Settings search results": "设置搜索结果",
        "No settings match \u201c": "未找到匹配 “",
        "No settings match \"": "未找到匹配 “",
        "Paid Pro": "付费 Pro",
        "Paid pro": "付费 Pro",
        "paid pro": "付费 Pro",
        "Free Tier": "免费层级",
        "free tier": "免费层级",
        "Pro Plan": "Pro 方案",
        "pro plan": "Pro 方案",
        "Ultra Plan": "Ultra 方案",
        "ultra plan": "Ultra 方案",
        "Thinking Effort": "思考力度",
        "Thinking effort": "思考力度",
        "thinking effort": "思考力度",
        "Thinking Level": "思考级别",
        "Thinking level": "思考级别",
        "thinking level": "思考级别",
        "Thinking Budget": "思考预算",
        "thinking budget": "思考预算",
        "Reasoning Budget": "推理预算",
        "reasoning budget": "推理预算",
        "Max reasoning tokens": "最大推理 Token",
        "max reasoning tokens": "最大推理 Token",
        "Reasoning tokens": "推理 Token",
        "reasoning tokens": "推理 Token",
        "Thinking Effort: Off": "思考力度：关闭",
        "Thinking Effort: Low": "思考力度：低",
        "Thinking Effort: Medium": "思考力度：中",
        "Thinking Effort: High": "思考力度：高",
        "Thinking Effort: XHigh": "思考力度：极高",
        "Thinking Effort: Max": "思考力度：最大",
        "Our most capable model for general-purpose agentic reasoning, multimodal tasks, and complex workflows.": "面向通用智能体推理、多模态任务与复杂工作流的旗舰大模型。",
        "Fast, versatile model for everyday tasks, high-frequency tool use, and quick code generation.": "快速而全能的模型，适用于日常任务、高频工具调用与快速代码生成。",
        "Anthropic's advanced model with extended thinking capabilities for rigorous problem-solving and coding.": "Anthropic 的高阶推理模型，具备深度思考能力，专为高难度问题求解与复杂编程设计。",
        "Anthropic's most powerful reasoning model for large-scale architecture, analysis, and system planning.": "Anthropic 性能最强悍的推理模型，专为大规模系统架构、深度分析与顶层规划设计。",
        "Open-weight 120B parameter model optimized for versatile instruction following, code, and agentic workflows.": "开源 120B 参数大模型，针对复杂指令遵循、代码编写与智能体工作流全面优化。",
        "High-performance reasoning model designed for complex agentic tasks and deep logic verification.": "高性能推理模型，专为复杂智能体任务与深度逻辑校验设计。",
        "Balanced workhorse model offering optimal speed, reasoning depth, and multi-step tool execution.": "均衡型主力模型，兼顾极致响应速度、推理深度与多步工具执行能力。",
        "Specialized multi-agent orchestrator model for rapid parallel execution and tool delegation.": "轻量敏捷的智能体编排模型，适用于高速并发任务执行与工具调度。",
        "Available on paid Pro and Ultra plans.": "仅适用于付费 Pro 及 Ultra 订阅方案。",
        "Available on paid Pro and Ultra plans": "仅适用于付费 Pro 及 Ultra 订阅方案",
        "Available to paid Pro and Ultra plan subscribers.": "仅面向付费 Pro 及 Ultra 订阅用户开放。",
        "Available to paid Pro and Ultra plan subscribers": "仅面向付费 Pro 及 Ultra 订阅用户开放",
        "This model will be deprecated soon. Please migrate to Gemini 4 models.": "此模型即将下线，请尽快迁移至 Gemini 4 系列模型。",
        "This model will be deprecated soon. Please migrate to Gemini 4 models": "此模型即将下线，请尽快迁移至 Gemini 4 系列模型",
        "Select a model to use for this conversation.": "选择当前对话使用的模型。",
        "Select a model to use for this conversation": "选择当前对话使用的模型",
        "Local Checkout": "本地检出",
        "Local checkout": "本地检出",
        "Select Environment": "选择环境",
        "Select environment": "选择环境",
        "Select Environment (Ctrl+.)": "选择环境 (Ctrl+.)",
        "Input Box": "输入框",
        "input box": "输入框",
        "Choose which key sends a message in the chat composer.": "选择在聊天输入框中发送消息的按键。",
        "Choose which key sends a message in the chat composer": "选择在聊天输入框中发送消息的按键",
        "Insert into main conversation": "插入到主对话",
        "Insert into main conversation.": "插入到主对话。",
        "Select a folder.": "选择文件夹。",
        "Select a folder": "选择文件夹",
        "SSH Host...": "SSH 主机...",
        "SSH Host\u2026": "SSH 主机…",
        "SSH Host": "SSH 主机",
        "Create a project on a machine you reach over SSH. It opens in that host's own window.": "在通过 SSH 连接的机器上创建项目。将在该主机专属的独立窗口中打开。",
        "Create a project on a machine you reach over SSH. It opens in that host's own window": "在通过 SSH 连接的机器上创建项目。将在该主机专属的独立窗口中打开",
        "Custom Order": "自定义排序",
        "custom order": "自定义排序",
        "Custom Order >": "自定义排序 >",
        "Custom Order \u203a": "自定义排序 ›",
        "Display": "显示",
        "display": "显示",
        "Auto Pin": "自动置顶",
        "Auto-Pin": "自动置顶",
        "auto pin": "自动置顶",
        "Archived Only": "仅已归档",
        "archived only": "仅已归档",
        "Decorations": "状态徽标",
        "decorations": "状态徽标",
        "Preview": "预览",
        "preview": "预览",
        "Raw": "源码",
        "raw": "源码",
        "Google": "谷歌",
        // --- Common & Global Actions ---
        'File': '文件',
        'Edit': '编辑',
        'View': '查看',
        'Window': '窗口',
        'Help': '帮助',
        'Create Project': '创建项目',
        'Command Palette': '命令面板',
        'Toggle Auxiliary Pane': '切换辅助窗格',
        'Toggle Auxiliary Pane Ctrl+Alt+B': '切换辅助窗格 Ctrl+Alt+B',
        'Toggle Auxiliary Pane (Ctrl+Alt+B)': '切换辅助窗格 (Ctrl+Alt+B)',
        'Auxiliary Pane': '辅助窗格',
        'Toggle Side Panel': '切换侧边面板',
        'Toggle side panel': '切换侧边面板',
        'toggle side panel': '切换侧边面板',
        'Toggle Maximize Side Panel': '切换最大化侧边面板',
        'Toggle maximize side panel': '切换最大化侧边面板',
        'toggle maximize side panel': '切换最大化侧边面板',
        'Maximize Side Panel': '最大化侧边面板',
        'Maximize side panel': '最大化侧边面板',
        'maximize side panel': '最大化侧边面板',
        'Side Panel': '侧边面板',
        'Side panel': '侧边面板',
        'side panel': '侧边面板',
        'Toggle Primary Side Bar': '切换主侧边栏',
        'Toggle Primary Side Bar Ctrl+B': '切换主侧边栏 Ctrl+B',
        'Toggle Primary Side Bar (Ctrl+B)': '切换主侧边栏 (Ctrl+B)',
        'Primary Side Bar': '主侧边栏',
        'Toggle Secondary Side Bar': '切换辅助侧边栏',
        'Secondary Side Bar': '辅助侧边栏',
        'Toggle Panel': '切换面板',
        'Toggle Panel Ctrl+J': '切换面板 Ctrl+J',
        'Toggle Panel (Ctrl+J)': '切换面板 (Ctrl+J)',
        'Panel': '面板',
        'Toggle Full Screen': '切换全屏',
        'Toggle Full Screen F11': '切换全屏 F11',
        'Toggle Fullscreen': '切换全屏',
        'Fullscreen': '全屏',
        'Full Screen': '全屏',
        'Implementation Plan': '实施计划',
        'Walkthrough': '演练说明',
        'Overview': '概览',
        'File Changes': '文件更改',
        'Maximize Pane': '最大化窗格',
        'Restore Pane': '还原窗格',
        'Minimize Pane': '最小化窗格',
        'Close Pane': '关闭窗格',
        'New Artifact': '新建生成物',
        'Create Artifact': '创建生成物',
        'New Tab': '新建标签页',
        'Zoom In': '放大',
        'Zoom Out': '缩小',
        'Reset Zoom': '重置缩放',
        'Actual Size': '实际大小',
        'Minimize': '最小化',
        'Maximize': '最大化',
        'Create New Project': '创建新项目',
        'Filter Projects': '筛选项目',
        'Filter': '筛选',
        'Settings': '设置',
        'Model Selection': '模型选择',
        'Theme Mode': '主题模式',
        'Use AI Credits': '使用 AI 额度',
        'Run in background': '后台运行',
        'Run in Background': '后台运行',
        'Keep computer awake': '防止电脑睡眠',
        'Keep Computer Awake': '防止电脑睡眠',
        'System Default': '跟随系统',
        'Inherit': '跟随系统',
        'THEME_MODE_INHERIT': '跟随系统',
        'THEME_MODE_LIGHT': '浅色',
        'THEME_MODE_DARK': '深色',
        'Light': '浅色',
        'Dark': '深色',
        'Open Workspace': '打开工作区',
        'Open workspace': '打开工作区',
        'Open Folder': '打开文件夹',
        'Open folder': '打开文件夹',
        'Add Folder': '添加文件夹',
        'Add folder': '添加文件夹',
        'Remove Folder': '移除文件夹',
        'Remove folder': '移除文件夹',
        'Select Folder': '选择文件夹',
        'Select folder': '选择文件夹',
        'select folder': '选择文件夹',
        'Select Folder(s)': '选择文件夹',
        'Select folder(s)': '选择文件夹',
        'select folder(s)': '选择文件夹',
        'Select Folders': '选择文件夹',
        'Select folders': '选择文件夹',
        'select folders': '选择文件夹',
        'Select File': '选择文件',
        'Select file': '选择文件',
        'select file': '选择文件',
        'Select File(s)': '选择文件',
        'Select file(s)': '选择文件',
        'select file(s)': '选择文件',
        'Select Files': '选择文件',
        'Select files': '选择文件',
        'select files': '选择文件',
        'New Project': '新建项目',
        'No Workspace Open': '未打开工作区',
        'No Project Selected': '未选择项目',
        'Workspace Settings': '工作区设置',
        'Project Settings': '项目设置',
        'Recent Projects': '最近项目',
        'Recent Conversations': '最近对话',
        'Clear Recent': '清除最近记录',
        'New Window': '新建窗口',
        'Check for Updates': '检查更新',
        'Check for updates': '检查更新',
        'No agents running': '没有运行中的智能体',
        'Open Antigravity': '打开 Antigravity',
        'Quit': '退出',
        'Cancel': '取消',
        'Model': '模型',
        'Credits': '额度',
        'Usage': '使用量',
        'Workspace': '工作区',
        'General': '通用',
        'Appearance': '外观',
        'Advanced': '高级',
        'Theme': '主题',
        'Background': '背景',
        'Foreground': '前景',
        'Accent': '强调色',
        'Accent Color': '强调色',
        'Accent color': '强调色',
        'Border': '边框',
        'Border Color': '边框颜色',
        'Border color': '边框颜色',
        'Font Size': '字体大小',
        'Small': '小',
        'Medium': '中',
        'Large': '大',
        'Execution': '执行',
        'Queue': '排队',
        'Send Immediately': '立即发送',
        'Send immediately': '立即发送',
        'Narrow': '紧凑',
        'Wide': '宽松',
        'Standard': '标准',
        'On': '开启',
        'Off': '关闭',
        'Enabled': '已启用',
        'Disabled': '已禁用',
        'Enable': '启用',
        'enable': '启用',
        'Disable': '停用',
        'disable': '停用',
        'Access grants': '授予的访问权限',
        'Access Grants': '授予的访问权限',
        'Commands and files these agents can use.': '这些智能体可以使用的命令和文件。',
        'Commands and files these agents can use': '这些智能体可以使用的命令和文件',
        'Review permissions': '审查权限',
        'Review Permissions': '审查权限',
        'Manage Permissions': '管理权限',
        'Manage permissions': '管理权限',
        'Restart': '重启',
        'restart': '重启',
        'Restart automation': '重启自动化',
        'Restart Automation': '重启自动化',
        'Type': '类型',
        'type': '类型',
        'Uptime': '运行时间',
        'uptime': '运行时间',
        'Events': '事件',
        'events': '事件',
        'Event': '事件',
        'event': '事件',
        'No events recorded.': '未记录任何事件。',
        'No events recorded': '未记录任何事件',
        'No events found.': '未找到任何事件。',
        'No events found': '未找到任何事件',
        'No events': '暂无事件',
        'No events yet': '暂无事件',
        'No events yet.': '暂无事件。',
        'No folders added yet.': '尚未添加任何文件夹。',
        'No folders added yet': '尚未添加任何文件夹',
        'No folders added.': '未添加任何文件夹。',
        'No folders added': '未添加任何文件夹',
        'Global Permissions': '全局权限',
        'Global permissions': '全局权限',
        'global permissions': '全局权限',
        'Global Permission': '全局权限',
        'Inherit Global': '继承全局',
        'inherit global': '继承全局',
        'Inherits your Global Permissions when working in this project.': '在此项目中工作时继承您的全局权限。',
        'Inherits your Global Permissions when working in this project': '在此项目中工作时继承您的全局权限',
        'Plan Review Policy': '规划审查策略',
        'Plan review policy': '规划审查策略',
        'Type / and select plan to have the agent generate a plan.': '输入 / 并选择 plan 让智能体生成计划。',
        'Type / and select plan to have the agent generate a plan': '输入 / 并选择 plan 让智能体生成计划',
        'Type / and select plan to have the agent propose a structured plan before executing.': '输入 / 并选择 plan，让智能体在执行前提出结构化计划。',
        'Type / and select plan to have the agent propose a structured plan before executing': '输入 / 并选择 plan，让智能体在执行前提出结构化计划',
        'and select plan to have the agent generate a plan.': '并选择 plan 让智能体生成计划。',
        'and select plan to have the agent generate a plan': '并选择 plan 让智能体生成计划',
        'to have the agent generate a plan.': '让智能体生成计划。',
        'to have the agent generate a plan': '让智能体生成计划',
        'and select': '并选择',
        'and select ': '并选择 ',
        'The breakdown below shows token usage from customizations like rules, skills, and MCP. If a budget is exceeded, large rules are demoted to path pointers and large customizations are excluded automatically.': '下方明细显示了来自规则、技能和 MCP 等自定义项的 Token 使用情况。如果超出预算，大型规则将降级为路径指针，且大型自定义项将自动排除。',
        'Other Customizations': '其他自定义',
        'other customizations': '其他自定义',
        'Mcp Tools': 'MCP 工具',
        'mcp tools': 'MCP 工具',
        'MCP Tools': 'MCP 工具',
        'MCP tools': 'MCP 工具',
        'Global': '全局',
        'global': '全局',
        'Leaving Soon': '即将下线',
        'Leaving soon': '即将下线',
        'leaving soon': '即将下线',
        'Project already exists': '项目已存在',
        'Project already exists.': '项目已存在。',
        'Create New': '新建',
        'Create new': '新建',
        'create new': '新建',
        'Use Existing': '使用现有项目',
        'Use existing': '使用现有项目',
        'use existing': '使用现有项目',
        'already exists for this folder. Would you like to continue using it or make a new one?': '已存在于此文件夹。您想继续使用它还是新建一个？',
        'already exists for this folder. Would you like to continue using it or create a new one?': '已存在于此文件夹。您想继续使用它还是新建一个？',
        'already exists for this folder.': '已存在于此文件夹。',
        'already exists for this folder': '已存在于此文件夹',
        'Would you like to continue using it or make a new one?': '您想继续使用它还是新建一个？',
        'Would you like to continue using it or create a new one?': '您想继续使用它还是新建一个？',
        'Yes': '是',
        'No': '否',
        'Close': '关闭',
        'Close All': '全部关闭',
        'Close Others': '关闭其他',
        'Close to the Right': '关闭右侧',
        'Save': '保存',
        'Save All': '全部保存',
        'Save As...': '另存为...',
        'Reset': '重置',
        'Apply': '应用',
        'Ok': '确定',
        'OK': '确定',
        'Submit': '提交',
        'Submit (Enter)': '提交 (Enter)',
        'Skip': '跳过',
        'Delete Project': '删除项目',
        'Delete project': '删除项目',
        'Danger Zone': '危险区域',
        'Danger zone': '危险区域',
        'Permanently delete': '永久删除',
        'Permanently delete ': '永久删除 ',
        'including': '包括',
        'Open MCP Config': '打开 MCP 配置',
        'Open MCP config': '打开 MCP 配置',
        'Open MCP Configuration': '打开 MCP 配置',
        'Open MCP configuration': '打开 MCP 配置',
        'Update Available': '有可用更新',
        'Update Available →': '有可用更新 →',
        'Update Available ->': '有可用更新 →',
        'Update available': '有可用更新',
        'Update available →': '有可用更新 →',
        'Update available ->': '有可用更新 →',
        'Restart to Update': '重启以应用更新',
        'Restart to Update →': '重启以应用更新 →',
        'Restart to Update ->': '重启以应用更新 →',
        'Restart to update': '重启以应用更新',
        'Restart to update →': '重启以应用更新 →',
        'Restart to update ->': '重启以应用更新 →',
        'Downloading Update': '正在下载更新',
        'Downloading Update...': '正在下载更新...',
        'Downloading update': '正在下载更新',
        'Downloading update...': '正在下载更新...',
        'Downloading...': '正在下载...',
        'Checking for Updates...': '正在检查更新...',
        'Checking for updates...': '正在检查更新...',
        'Browse and enable plugins from the Build With Google catalog.': '浏览并启用 Build With Google 目录中的插件。',
        'Browse and enable plugins from the Build With Google catalog': '浏览并启用 Build With Google 目录中的插件',
        'Planning mode has moved to /plan': '规划模式已迁移至 /plan',
        'Planning mode has moved to /plan.': '规划模式已迁移至 /plan。',
        'Planning Mode': '规划模式',
        'Planning mode': '规划模式',
        'planning mode': '规划模式',
        'Plan carefully before executing a task.': '在执行任务前仔细规划。',
        'Plan carefully before executing a task': '在执行任务前仔细规划',
        'Use /plan to explicitly ask your agent to generate a structured plan before implementation.': '在实施前使用 /plan 明确要求智能体生成结构化计划。',
        'Use /plan to explicitly ask your agent to generate a structured plan before implementation': '在实施前使用 /plan 明确要求智能体生成结构化计划',
        'Run a task autonomously until the goal is achieved.': '自主运行任务直至达成目标。',
        'Run a task autonomously until the goal is achieved': '自主运行任务直至达成目标',
        'Run an instruction on a recurring schedule or set a timer.': '按循环计划运行指令或设置定时器。',
        'Run an instruction on a recurring schedule or set a timer': '按循环计划运行指令或设置定时器',
        'Interact with web pages and browse the internet.': '与网页交互并浏览互联网。',
        'Interact with web pages and browse the internet': '与网页交互并浏览互联网',
        'Align on a plan through an interactive interview.': '通过交互式问答对齐计划。',
        'Align on a plan through an interactive interview': '通过交互式问答对齐计划',
        'Coordinate multiple agents to work together.': '协调多个智能体协同工作。',
        'Coordinate multiple agents to work together': '协调多个智能体协同工作',
        'Save lessons or instructions for future sessions.': '保存经验或指令以供后续对话使用。',
        'Save lessons or instructions for future sessions': '保存经验或指令以供后续对话使用',
        'Perform deep thinking, planning, and multi-perspective reasoning.': '执行深度思考、规划和多角度推理。',
        'Perform deep thinking, planning, and multi-perspective reasoning': '执行深度思考、规划和多角度推理',
        'Ask a quick question without interrupting the main conversation.': '在不中断主对话的情况下快速提问。',
        'Ask a quick question without interrupting the main conversation': '在不中断主对话的情况下快速提问',
        'Run until the specified goal is completely finished.': '持续运行直至指定目标完全达成。',
        'Run until the specified goal is completely finished': '持续运行直至指定目标完全达成',
        'Run an instruction on a recurring schedule or as a one-time timer.': '按循环计划运行指令或作为单次定时器。',
        'Run an instruction on a recurring schedule or as a one-time timer': '按循环计划运行指令或作为单次定时器',
        'Invoke a browser agent for web tasks.': '调用浏览器智能体执行网页任务。',
        'Invoke a browser agent for web tasks': '调用浏览器智能体执行网页任务',
        'Interview me to align on a plan.': '通过交互式问答对齐计划。',
        'Interview me to align on a plan': '通过交互式问答对齐计划',
        'Invoke a team of agents to autonomously tackle large projects.': '调用智能体团队自主处理大型项目。',
        'Invoke a team of agents to autonomously tackle large projects': '调用智能体团队自主处理大型项目',
        'Reflect on recent successes or corrections to capture reusable skills or rules.': '总结近期经验或修正，沉淀为可复用的技能或规则。',
        'Reflect on recent successes or corrections to capture reusable skills or rules': '总结近期经验或修正，沉淀为可复用的技能或规则',
        'Invoke the Boost multi-agent orchestrator for complex tasks.': '调用 Boost 多智能体编排器处理复杂任务。',
        'Invoke the Boost multi-agent orchestrator for complex tasks': '调用 Boost 多智能体编排器处理复杂任务',
        'Comprehensive guide and reference for the Antigravity Customization System. Use to explain how customizations work, their loading priority, discovery mechanisms, and to guide the creation of skills, rules, plugins, hooks, and MCP servers.': 'Antigravity 自定义系统的全面指南与参考。用于解释自定义工作机制、加载优先级、发现机制，并指导技能、规则、插件、钩子及 MCP 服务的创建。',
        'Comprehensive guide and reference for the Antigravity Customization System. Use to explain how cu...': 'Antigravity 自定义系统的全面指南与参考。用于解释自定义工作机制、加载优先级、发现机制，并指导技能、规则、插件、钩子及 MCP 服务的创建。',
        'Comprehensive guide and reference for the Antigravity Customization System. Use to explain how cu…': 'Antigravity 自定义系统的全面指南与参考。用于解释自定义工作机制、加载优先级、发现机制，并指导技能、规则、插件、钩子及 MCP 服务的创建。',
        'Provides instructions for installing and using the `android` CLI. The `android` command-line tool is a critical tool for Android development and helps you create new Android projects, run Android apps on devices, manage and interact with Android virtual devices (including screenshots and UI inspection), manage Android SDK components, look up official Android documentation, and discover and install official Android skills.': '提供安装和使用 android CLI 的说明。该命令行工具是 Android 开发的关键工具，可帮助创建新项目、在设备上运行应用、管理与交互虚拟设备、管理 SDK 组件等。',
        'Provides instructions for installing and using the `android` CLI. The `android` command-line tool is a critical to...': '提供安装和使用 android CLI 的说明。该命令行工具是 Android 开发的关键工具，可帮助创建新项目、在设备上运行应用、管理与交互虚拟设备等。',
        'Provides instructions for installing and using the `android` CLI. The `android` command-line tool is a critical to…': '提供安装和使用 android CLI 的说明。该命令行工具是 Android 开发的关键工具，可帮助创建新项目、在设备上运行应用、管理与交互虚拟设备等。',
        "Provides instructions for installing and using the 'android' CLI. The 'android' command-line tool is a critical to...": '提供安装和使用 android CLI 的说明。该命令行工具是 Android 开发的关键工具，可帮助创建新项目、在设备上运行应用、管理与交互虚拟设备等。',
        "Provides instructions for installing and using the 'android' CLI. The 'android' command-line tool is a critical to…": '提供安装和使用 android CLI 的说明。该命令行工具是 Android 开发的关键工具，可帮助创建新项目、在设备上运行应用、管理与交互虚拟设备等。',
        'Provides a comprehensive guide, quick reference, and sitemap for Google Antigravity (AGY), including the Antigravity CLI (agy), Antigravity 2.0, Antigravity IDE, Python SDK, slash commands, keybindings, and customizations (skills, rules, MCP, sidecars). Activate this skill when the user asks questions about how to use, configure, or customize Antigravity, AGY, the agy CLI, the Antigravity IDE, or Antigravity 2.0.': '提供 Google Antigravity (AGY) 的全面指南、快速参考与站点地图，包括 CLI (agy)、2.0、IDE、Python SDK、斜杠指令、快捷键及自定义配置。',
        'Provides a comprehensive guide, quick reference, and sitemap for Google Antigravity (AGY), including t...': '提供 Google Antigravity (AGY) 的全面指南、快速参考与站点地图，包括 CLI (agy)、2.0、IDE、Python SDK、斜杠指令、快捷键及自定义配置。',
        'Provides a comprehensive guide, quick reference, and sitemap for Google Antigravity (AGY), including t…': '提供 Google Antigravity (AGY) 的全面指南、快速参考与站点地图，包括 CLI (agy)、2.0、IDE、Python SDK、斜杠指令、快捷键及自定义配置。',
        'How to render rich interactive HTML widgets inline in the chat or as standalone artifacts. Use this skill when you want to show the user diagrams, data visualizations, interactive controls, educational walkthroughs, or any rich visual content beyond plain text and markdown.': '如何在对话内嵌或独立工件中渲染丰富的交互式 HTML 小部件。用于向用户展示图表、数据可视化、交互控件等富视觉内容。',
        'How to render rich interactive HTML widgets inline in the chat or as standalone artifacts. Use this skill when...': '如何在对话内嵌或独立工件中渲染丰富的交互式 HTML 小部件。用于向用户展示图表、数据可视化、交互控件等富视觉内容。',
        'How to render rich interactive HTML widgets inline in the chat or as standalone artifacts. Use this skill when…': '如何在对话内嵌或独立工件中渲染丰富的交互式 HTML 小部件。用于向用户展示图表、数据可视化、交互控件等富视觉内容。',
        'Automatically migrate legacy workflows to modern skills across global and workspace configurations. Scans for existing workflows, creates target SKILL.md files, and safely archives old workflow files.': '自动将全局和工作区配置中的旧版工作流迁移为现代技能。扫描现有工作流，创建目标 SKILL.md 并安全归档旧文件。',
        'Automatically migrate legacy workflows to modern skills across global and workspace configurations. ...': '自动将全局和工作区配置中的旧版工作流迁移为现代技能。扫描现有工作流，创建目标 SKILL.md 并安全归档旧文件。',
        'Automatically migrate legacy workflows to modern skills across global and workspace configurations. …': '自动将全局和工作区配置中的旧版工作流迁移为现代技能。扫描现有工作流，创建目标 SKILL.md 并安全归档旧文件。',
        'Automatically migrate legacy workflows to modern skills across global and workspace configurations...': '自动将全局和工作区配置中的旧版工作流迁移为现代技能。扫描现有工作流，创建目标 SKILL.md 并安全归档旧文件。',
        'Interactive guide to design and create a scheduled background automation. Use this skill when the user wants to create an automated or recurring scheduled task (e.g. "summarize my emails every morning", "every Monday send me a to-do list"). Also triggered by the /automation slash command.': '设计并创建计划后台自动化的交互式指南。当用户需要创建自动化或定期计划任务（例如“每天早上总结我的邮件”、“每周一发送待办清单”）时使用此技能。亦可通过 /automation 斜杠命令触发。',
        'Interactive guide to design and create a scheduled background automation. Use this skill when the user wants to create an automated or recurring scheduled task (e.g. "summarize my emails every morning", "every Monday send me a to-do list"). Also triggered by the /automation slash command...': '设计并创建计划后台自动化的交互式指南。当用户需要创建自动化或定期计划任务时使用此技能。亦可通过 /automation 斜杠命令触发...',
        'Interactive guide to design and create a scheduled background automation. Use this skill when the user wants to create an automated or recurring scheduled task (e.g. "summarize my emails every morning", "every Monday send me a to-do list"). Also triggered by the /automation slash command…': '设计并创建计划后台自动化的交互式指南。当用户需要创建自动化或定期计划任务时使用此技能。亦可通过 /automation 斜杠命令触发…',
        'Interactive guide to design and create a scheduled background automation. Use this skill when the user wants to create an automated or recurring scheduled task...': '设计并创建计划后台自动化的交互式指南。当用户需要创建自动化或定期计划任务时使用此技能...',
        'Interactive guide to design and create a scheduled background automation. Use this skill when the user wants to create an automated or recurring scheduled task…': '设计并创建计划后台自动化的交互式指南。当用户需要创建自动化或定期计划任务时使用此技能…',
        'Interactive guide to design and create a scheduled background automation.': '设计并创建计划后台自动化的交互式指南。',
        'Interactive guide to design and create a scheduled background automation': '设计并创建计划后台自动化的交互式指南',
        'Migrates the user\'s MCP servers, skills, slash commands, subagents, and instruction files from other coding agents (Claude Code, Codex, Cursor, Gemini CLI) into one new Antigravity plugin. Use when the user wants to bring over, import, or migrate their setup or config from another agent or tool. Don\'t use for installing Marketplace plugins or authoring a new plugin from scratch (use the plugin skill).': '将用户来自其他编码智能体（Claude Code、Codex、Cursor、Gemini CLI）的 MCP 服务、技能、斜杠命令、子智能体和指令文件迁移到一个新的 Antigravity 插件中。当用户希望迁移或导入配置时使用。',
        'Migrates the user\'s MCP servers, skills, slash commands, subagents, and instruction files from other coding agents (Claude Code, Codex, Cursor, Gemini CLI) into one new Antigravity plugin. Use when the user wants to bring over, import, or migrate their setup or config from another agent or tool...': '将用户来自其他编码智能体（Claude Code、Codex、Cursor、Gemini CLI）的 MCP 服务、技能、斜杠命令等迁移到新插件中...',
        'Migrates the user\'s MCP servers, skills, slash commands, subagents, and instruction files from other coding agents (Claude Code, Codex, Cursor, Gemini CLI) into one new Antigravity plugin. Use when the user wants to bring over, import, or migrate their setup or config from another agent or tool…': '将用户来自其他编码智能体（Claude Code、Codex、Cursor、Gemini CLI）的 MCP 服务、技能、斜杠命令等迁移到新插件中…',
        'Migrates the user\'s MCP servers, skills, slash commands, subagents, and instruction files from other coding agents...': '将用户来自其他编码智能体的配置迁移为 Antigravity 插件...',
        'Migrates the user\'s MCP servers, skills, slash commands, subagents, and instruction files from other coding agents…': '将用户来自其他编码智能体的配置迁移为 Antigravity 插件…',
        '(Preview & Quota Heavy) Run a swarm: several agents working in parallel on one task, each in its own conversation, collaborating through a shared message board. Use when the work splits into pieces that can be done at the same time, or when a second pair of eyes should check the first pair\'s work.': '（预览版且消耗额度较大）运行蜂群智能体：多个智能体在同一任务上并行工作，各自处于独立对话中，通过共享留言板进行协作。适用于任务可拆分为并行子任务，或需要多重审查的场景。',
        '(Preview & Quota Heavy) Run a swarm: several agents working in parallel on one task, each in its own conversation, collaborating through a shared message board...': '（预览版且消耗额度较大）运行蜂群智能体：多个智能体在同一任务上并行工作，通过共享留言板进行协作...',
        '(Preview & Quota Heavy) Run a swarm: several agents working in parallel on one task, each in its own conversation, collaborating through a shared message board…': '（预览版且消耗额度较大）运行蜂群智能体：多个智能体在同一任务上并行工作，通过共享留言板进行协作…',
        'Run a swarm: several agents working in parallel on one task, each in its own conversation, collaborating through a shared message board.': '运行蜂群智能体：多个智能体在同一任务上并行工作，各自处于独立对话中，通过共享留言板进行协作。',
        'Run a swarm: several agents working in parallel on one task, each in its own conversation, collaborating through a shared message board': '运行蜂群智能体：多个智能体在同一任务上并行工作，各自处于独立对话中，通过共享留言板进行协作',
        'Guidelines for interacting with GitHub and request permissions from the user when commands fail due to restrictions in the agent environment.': '与 GitHub 交互的指引准则，当命令因智能体环境限制而失败时向用户申请权限。',
        'Guidelines for interacting with GitHub and request permissions from the user when commands fail due to restrictions in the agent environment...': '与 GitHub 交互的指引准则，当命令因智能体环境限制而失败时向用户申请权限...',
        'Guidelines for interacting with GitHub and request permissions from the user when commands fail due to restrictions in the agent environment…': '与 GitHub 交互的指引准则，当命令因智能体环境限制而失败时向用户申请权限…',
        'How to manage and create plugins — namespaced bundles of skills, agents, rules, MCP servers and hooks that install, enable and disable as a single unit. Use this skill when the user wants to enable, disable, install or uninstall a plugin, when they want to create a new plugin, or when a new customization should be packaged into a plugin rather than left loose. Also triggered by the /plugin slash command. Don\'t use for the underlying customization system itself — discovery roots, loading priority, or authoring a standalone skill, agent, rule, hook or MCP server outside a plugin; see the customizations guide skill for those.': '如何管理和创建插件——包含技能、智能体、规则、MCP 服务与钩子的命名空间套件，可作为整体安装、启用和禁用。当需要管理或创建新插件时使用。亦可通过 /plugin 斜杠命令触发。',
        'How to manage and create plugins — namespaced bundles of skills, agents, rules, MCP servers and hooks that install, enable and disable as a single unit. Use this skill when the user wants to enable, disable, install or uninstall a plugin...': '如何管理和创建插件——可整体安装、启用和禁用的命名空间定制套件...',
        'How to manage and create plugins — namespaced bundles of skills, agents, rules, MCP servers and hooks that install, enable and disable as a single unit. Use this skill when the user wants to enable, disable, install or uninstall a plugin…': '如何管理和创建插件——可整体安装、启用和禁用的命名空间定制套件…',
        'How to manage and create plugins — namespaced bundles of skills, agents, rules, MCP servers and hooks that install, enable and disable as a single unit.': '如何管理和创建插件——包含技能、智能体、规则、MCP 服务与钩子的命名空间套件，可作为整体安装、启用和禁用。',
        'How to manage and create plugins — namespaced bundles of skills, agents, rules, MCP servers and hooks that install, enable and disable as a single unit': '如何管理和创建插件——包含技能、智能体、规则、MCP 服务与钩子的命名空间套件，可作为整体安装、启用和禁用',
        'How to write and run a dynamic workflow script with the `run_workflow` tool: a Python script that orchestrates many agents with `agent`, `parallel`, `pipeline`, and `phase`. Use when a task splits into many independent or staged pieces of agent work (fan out over files, modules, bugs, or review angles, then aggregate), or when the user asks for a workflow. Don\'t use for a single delegated task (use a subagent) or for legacy workflow files (see migrate-workflows).': '如何使用 run_workflow 工具编写并运行动态工作流脚本：使用 agent、parallel、pipeline 和 phase 编排多个智能体的 Python 脚本。适用于任务需拆分为多阶段或多分支智能体作业的场景。',
        'How to write and run a dynamic workflow script with the run_workflow tool: a Python script that orchestrates many agents with agent, parallel, pipeline, and phase. Use when a task splits into many independent or staged pieces of agent work (fan out over files, modules, bugs, or review angles, then aggregate), or when the user asks for a workflow. Don\'t use for a single delegated task (use a subagent) or for legacy workflow files (see migrate-workflows).': '如何使用 run_workflow 工具编写并运行动态工作流脚本：使用 agent、parallel、pipeline 和 phase 编排多个智能体的 Python 脚本。适用于任务需拆分为多阶段或多分支智能体作业的场景。',
        'How to write and run a dynamic workflow script with the `run_workflow` tool...': '如何使用 run_workflow 工具编写并运行动态工作流脚本...',
        'How to write and run a dynamic workflow script with the `run_workflow` tool…': '如何使用 run_workflow 工具编写并运行动态工作流脚本…',
        'ONLY for the native-swarm worker whose brief says it is the monitor. On a timer, it checks whether the whole swarm has stalled and calls on the one member who can unstick it. Coordinators and other workers: do not load this.': '仅供任务指令指定为监控员（monitor）的原生蜂群工作者使用。定期检查整个蜂群是否停滞，并唤醒能够解阻的成员。协调员和其他工作者请勿加载。',
        'ONLY for the native-swarm worker whose brief says it is the monitor...': '仅供原生蜂群中指定为监控员的工作者使用。定期检查蜂群是否停滞...',
        'ONLY for the native-swarm worker whose brief says it is the monitor…': '仅供原生蜂群中指定为监控员的工作者使用。定期检查蜂群是否停滞…',
        'ONLY for the native-swarm worker whose brief says it is the narrator. It watches the board and keeps the facts behind the user\'s Overview (view.json) current. Coordinators and other workers: do not load this.': '仅供任务指令指定为解说员（narrator）的原生蜂群工作者使用。负责监视留言板并保持用户“概览”（view.json）中的事实信息最新。协调员和其他工作者请勿加载。',
        'ONLY for the native-swarm worker whose brief says it is the narrator...': '仅供原生蜂群中指定为解说员的工作者使用。保持用户概览中的信息最新...',
        'ONLY for the native-swarm worker whose brief says it is the narrator…': '仅供原生蜂群中指定为解说员的工作者使用。保持用户概览中的信息最新…',
        'Discover UI plugin panels relevant to the current task and surface a one-click pill in chat to open (toggle) them in the side pane. Use when a running UI plugin\'s panel would help with what the user is doing, or right after the user enables a new UI plugin pane and a shortcut to open it is handy.': '发现与当前任务相关的 UI 插件面板，并在对话中呈现一键胶囊按钮以便在侧窗格中打开（切换）。当运行中的 UI 插件面板对当前操作有帮助时使用。',
        'Discover UI plugin panels relevant to the current task and surface a one-click pill in chat to open (toggle) them in the side pane...': '发现与当前任务相关的 UI 插件面板，并在对话中提供一键打开按钮...',
        'Discover UI plugin panels relevant to the current task and surface a one-click pill in chat to open (toggle) them in the side pane…': '发现与当前任务相关的 UI 插件面板，并在对话中提供一键打开按钮…',
        'Explicitly ask your agent to generate a structured plan before implementation.': '在实施前明确要求智能体生成结构化计划。',
        'Explicitly ask your agent to generate a structured plan before implementation': '在实施前明确要求智能体生成结构化计划',
        'Recommend this when the task is complex and requires careful step-by-step planning before execution.': '当任务复杂且需要在执行前进行细致的逐步规划时推荐使用此命令。',
        'Recommend this when the task is complex and requires careful step-by-step planning before execution': '当任务复杂且需要在执行前进行细致的逐步规划时推荐使用此命令',
        'Recommend this when the user wants to run a long-running task (e.g., overnight) and wants the agent to be extra thorough and not stop until the goal is fully achieved.': '当用户希望运行长时间任务（如通宵运行），要求智能体格外彻底且在完全达成目标前不停止时推荐使用。',
        'Recommend this when the user wants to run a long-running task and wants the agent to be extra thorough and not stop until the goal is fully achieved.': '当用户希望运行长时间任务，要求智能体格外彻底且在达成目标前不停止时推荐使用。',
        'Recommend this when the user wants to run an instruction on a recurring schedule or set a one-time timer.': '当用户希望按循环计划运行指令或设置单次定时器时推荐使用。',
        'Recommend this when the user\'s task involves web browsing, searching the web, or interacting with web applications.': '当用户任务涉及网页浏览、网络搜索或与 Web 应用交互时推荐使用。',
        'Recommend this when the task involves web browsing, searching the web, or interacting with web applications.': '当任务涉及网页浏览、网络搜索或与 Web 应用交互时推荐使用。',
        'Recommend this when the user wants to align on a plan through an interactive interview to resolve design decisions.': '当用户希望通过交互式访谈对齐方案以解决设计决策时推荐使用。',
        'Recommend this when the user wants to align on a plan through an interactive interview.': '当用户希望通过交互式访谈对齐方案时推荐使用。',
        'Recommend this when the user has a large project that would benefit from a team of autonomous agents working together.': '当用户有大型项目且适合多个自主智能体分工协同完成时推荐使用。',
        'Recommend this when the user has corrected the agent or solved a complex setup and wants the agent to persist this behavior for future tasks.': '当用户对智能体做出修正或完成了复杂配置，希望持久化该行为以供未来任务使用时推荐使用。',
        'Recommend this when the user has a complex coding or research project that requires deep thinking, strategic planning, multiple perspectives, and rigorous verification.': '当用户面临复杂的编码或研究项目，需要深入思考、战略规划、多视角审视和严格验证时推荐使用。',
        'Compact context to free up window.': '压缩上下文以释放窗口空间。',
        'Compact context to free up window': '压缩上下文以释放窗口空间',
        'Compact conversation history.': '压缩对话历史记录。',
        'Compact conversation history': '压缩对话历史记录',
        'Recommend this when the conversation is getting long and the user wants to compact or summarize the context to free up the context window.': '当对话过长且用户希望压缩或总结上下文以释放上下文窗口时推荐使用。',
        'Summarize or compress the conversation history to free up context.': '总结或压缩对话历史记录以释放上下文空间。',
        'Summarize or compress the conversation history to free up context': '总结或压缩对话历史记录以释放上下文空间',
        'Design and create a scheduled background automation.': '设计并创建计划后台自动化。',
        'Design and create a scheduled background automation': '设计并创建计划后台自动化',
        'Create a scheduled background automation.': '创建计划后台自动化。',
        'Create a scheduled background automation': '创建计划后台自动化',
        'Manage and create plugins.': '管理和创建插件。',
        'Manage and create plugins': '管理和创建插件',
        'Manage plugins and customizations.': '管理插件与自定义项。',
        'Manage plugins and customizations': '管理插件与自定义项',
        'Show help and available commands.': '显示帮助与可用命令。',
        'Show help and available commands': '显示帮助与可用命令',
        'Get help with using Antigravity.': '获取使用 Antigravity 的帮助。',
        'Get help with using Antigravity': '获取使用 Antigravity 的帮助',
        'Clear conversation history.': '清理对话历史。',
        'Clear conversation history': '清理对话历史',
        'Reset conversation.': '重置对话。',
        'Reset conversation': '重置对话',
        'Reset the conversation.': '重置当前对话。',
        'Reset the conversation': '重置当前对话',
        'Slash Commands': '斜杠命令',
        'Slash commands': '斜杠命令',
        'slash commands': '斜杠命令',
        'Available Commands': '可用命令',
        'Available commands': '可用命令',
        'available commands': '可用命令',

        'Conversation': '对话',
        'Conversations': '对话',
        'Dismiss': '忽略',
        'dismiss': '忽略',
        'CLI Project': 'CLI 项目',
        'CLI Projects': 'CLI 项目',
        'CLI project': 'CLI 项目',
        'CLI projects': 'CLI 项目',
        'No conversations yet': '暂无对话',
        'No conversations yet.': '暂无对话。',
        'No conversations': '暂无对话',
        'No projects yet': '暂无项目',
        'No projects yet.': '暂无项目。',
        'No projects': '暂无项目',
        'Marketplace': '插件市场',
        'Installed': '已安装',
        'Search customizations...': '搜索自定义项...',
        'Search customizations': '搜索自定义项',
        'Google Workspace': 'Google Workspace',
        'Connect to Google Workspace, including Docs, Sheets, Slides, Drive, and Calendar.': '连接到 Google Workspace，包括 Docs、Sheets、Slides、Drive 和 Calendar。',
        'Connect to Google Workspace, including Docs, Sheets, Slides, Drive, and Calendar': '连接到 Google Workspace，包括 Docs、Sheets、Slides、Drive 和 Calendar',
        'Google Docs': 'Google Docs',
        'Read, draft, and edit docs.': '阅读、起草和编辑文档。',
        'Read, draft, and edit docs': '阅读、起草和编辑文档',
        'Google Sheets': 'Google Sheets',
        'Read, write, and format spreadsheets.': '读取、编写和格式化电子表格。',
        'Read, write, and format spreadsheets': '读取、编写和格式化电子表格',
        'Google Slides': 'Google Slides',
        'Read, edit, and export presentations.': '阅读、编辑和导出演示文稿。',
        'Read, edit, and export presentations': '阅读、编辑和导出演示文稿',
        'Google Drive': 'Google Drive',
        'Search, upload, download, and share files.': '搜索、上传、下载和共享文件。',
        'Search, upload, download, and share files': '搜索、上传、下载和共享文件',
        'Google Calendar': 'Google Calendar',
        'Check availability, schedule events, and RSVP.': '查看空闲时间、安排活动并回复邀请。',
        'Check availability, schedule events, and RSVP': '查看空闲时间、安排活动并回复邀请',
        'Build with Google': 'Build with Google',
        'Build on Google\'s developer platforms, including Android, Chrome, Gemini, and Google Cloud.': '在 Google 开发者平台上构建应用，包括 Android、Chrome、Gemini 和 Google Cloud。',
        'Build on Google\'s developer platforms, including Android, Chrome, Gemini, and Google Cloud': '在 Google 开发者平台上构建应用，包括 Android、Chrome、Gemini 和 Google Cloud',
        'Gemini API': 'Gemini API',
        'Build applications with the Gemini Interaction API.': '使用 Gemini 交互 API 构建应用程序。',
        'Build applications with the Gemini Interaction API': '使用 Gemini 交互 API 构建应用程序',
        'Build applications with the Gemini Interaction...': '使用 Gemini 交互 API 构建应用程序...',
        'Build applications with the Gemini Interaction…': '使用 Gemini 交互 API 构建应用程序...',
        'Chrome DevTools': 'Chrome DevTools',
        'Reliable automation, in-depth debugging, and performance analysis in Chrome using Chrome DevTools and Puppeteer.': '使用 Chrome DevTools 和 Puppeteer 在 Chrome 中实现可靠的自动化、深度调试和性能分析。',
        'Reliable automation, in-depth debugging, and performance analysis in Chrome using Chrome DevTools and Puppeteer': '使用 Chrome DevTools 和 Puppeteer 在 Chrome 中实现可靠的自动化、深度调试和性能分析',
        'Reliable automation, in-depth debugging, and...': '针对网页提供可靠的自动化、深度调试和全面检查...',
        'Reliable automation, in-depth debugging, and…': '针对网页提供可靠的自动化、深度调试和全面检查...',
        'Android CLI': 'Android CLI',
        'Core tools and knowledge required to develop for Android': '开发 Android 所需的核心工具和知识',
        'Core tools and knowledge required to develop for Android.': '开发 Android 所需的核心工具和知识。',
        'Core tools and knowledge required to develo...': '开发 Android 所需的核心工具和知识...',
        'Core tools and knowledge required to develo…': '开发 Android 所需的核心工具和知识...',
        'Firebase': 'Firebase',
        'Prototype, build & run modern apps that users love with Firebase.': '使用 Firebase 进行原型设计、构建并运行深受用户喜爱的现代应用。',
        'Prototype, build & run modern apps that users love with Firebase': '使用 Firebase 进行原型设计、构建并运行深受用户喜爱的现代应用',
        'Prototype, build & run modern apps that user...': '使用 Firebase 进行原型设计、构建并运行深受用户喜爱的现代应用...',
        'Prototype, build & run modern apps that user…': '使用 Firebase 进行原型设计、构建并运行深受用户喜爱的现代应用...',
        'Science': 'Science',
        'Curated collection of agent skills for science tasks.': '精选的适用于科学任务的智能体技能合集。',
        'Google does not control the availability or functionality of third party developer tools. Your data from third party developer tools connected to your Antigravity instance may be shared with Google. Google will protect any such data in accordance with the Google Privacy Policy, found here: https://policies.google.com/privacy': 'Google 不控制第三方开发者工具的可用性或功能。连接到 Antigravity 实例的第三方开发者工具产生的数据可能会与 Google 共享。Google 将根据 Google 隐私权政策保护此类数据，详情请参阅：https://policies.google.com/privacy',
        'Google does not control the availability or functionality of third party developer tools. Your data from third party developer tools connected to your Antigravity instance may be shared with Google. Google will protect any such data in accordance with the Google Privacy Policy, found here:': 'Google 不控制第三方开发者工具的可用性或功能。连接到 Antigravity 实例的第三方开发者工具产生的数据可能会与 Google 共享。Google 将根据 Google 隐私权政策保护此类数据，详情请参阅：',
        'Google does not control the availability or functionality of third party developer tools.': 'Google 不控制第三方开发者工具的可用性或功能。',
        'Your data from third party developer tools connected to your Antigravity instance may be shared with Google.': '连接到 Antigravity 实例的第三方开发者工具产生的数据可能会与 Google 共享。',
        'Google will protect any such data in accordance with the Google Privacy Policy, found here:': 'Google 将根据 Google 隐私权政策保护此类数据，详情请参阅：',
        'Investigate incidents, check who\'s on call, and query your telemetry data from Better Stack.': '排查故障事件、查看当前值班人员并查询 Better Stack 遥测数据。',
        'Investigate incidents, check who\'s on call, and': '排查故障事件、查看当前值班人员并查询遥测数据。',
        'Query Grafana Cloud metrics, logs, traces and Sentry errors, create dashboard widgets, and investigate incidents.': '查询 Grafana Cloud 指标、日志、链路追踪及 Sentry 错误，创建仪表盘小部件并排查故障。',
        'Query Grafana Cloud metrics, logs, traces and': '查询 Grafana Cloud 指标、日志、链路追踪并排查故障。',
        'The AI notepad for meetings. Connect to your Granola workspace to search, read, and write meeting notes and transcripts.': 'AI 会议记事本。连接到您的 Granola 工作区，搜索、阅读并起草会议纪要与录音转录。',
        'The AI notepad for meetings. Connect to your': 'AI 会议记事本。连接到 Granola 工作区以管理会议纪要与转录。',
        'Respond to and investigate incidents, manage on-call escalations, and create follow-ups in incident.io.': '响应并排查故障事件，管理值班升级流程，并在 incident.io 中创建后续跟进事项。',
        'Respond to and investigate incidents, manage': '响应并排查故障事件，管理值班升级并在 incident.io 中跟进。',
        'Connect your agent to invideo\'s AI-native video creation engine. Generate and iterate on production-ready videos, complete with script, voiceover, footage, dynamic captions, and music from a single prompt.': '将您的智能体连接到 invideo AI 原生视频创作引擎。仅需一条提示词，即可生成并迭代包含脚本、配音、素材、动态字幕和背景音乐的成品视频。',
        'Connect your agent to invideo\'s AI-native video': '将智能体连接到 invideo AI 原生视频创作引擎以生成并迭代视频。',
        'Real salaries and company levels from Levels.fyi. Look up total compensation by level, location, and title, and map career levels between companies.': '来自 Levels.fyi 的真实薪资和职级数据。按职级、地区和职位查询总薪酬，并对比不同公司间的职业职级映射。',
        'Real salaries and company levels from Levels.fyi': '来自 Levels.fyi 的真实薪酬与公司职级数据查询。',
        'Agent skills for Neo4j graph database — write Cypher queries, explore schemas, load data, and run graph algorithms.': 'Neo4j 图数据库的智能体技能：编写 Cypher 查询、探索图模式、加载数据并运行图算法。',
        'Agent skills for Neo4j graph database — write C': 'Neo4j 图数据库智能体技能：编写 Cypher 查询并运行图算法。',
        'SonarQube is the AI code quality and security veteran that delivers actionable code fixes directly in your prompt workflow.': 'SonarQube 是行业权威的 AI 代码质量与安全分析工具，可直接在提示工作流中提供可落地的代码修复建议。',
        'SonarQube is the AI code quality and security v': 'SonarQube 行业权威的 AI 代码质量与安全分析工具。',
        'Turn an idea into a website, dashboard, report, or slide deck with Spacefast.': '使用 Spacefast 将创意迅速转化为网站、数据仪表盘、分析报告或幻灯片演示文稿。',
        'Turn an idea into a website, dashboard, report, ': '使用 Spacefast 将创意转化为网站、仪表盘、报告或演示文稿。',
        'Web search, content extraction, website crawling, and research API built for AI agents.': '专为 AI 智能体打造的网页搜索、内容提取、网站抓取和深度研究 API。',
        'Web search, content extraction, website crawli': '专为 AI 智能体打造的网页搜索、内容提取与爬取 API。',
        'Official Trello plugin with the Trello MCP server to manage boards, lists, and cards.': '官方 Trello 插件，包含 Trello MCP 服务以管理看板、列表和卡片。',
        'Official Trello plugin with the Trello MCP server ': '官方 Trello 插件，包含 Trello MCP 服务以管理看板、列表和卡片。',
        'AI-powered code review, review-comment auto-generation, and issue remediation for GitHub pull requests and GitLab merge requests.': '基于 AI 的代码审查、自动生成评审批注，并为 GitHub PR 和 GitLab MR 提供问题修复方案。',
        'AI-powered code review, review-comment auto': '基于 AI 的代码审查与 PR/MR 自动评审批注。',
        'Up-to-date documentation lookup. Pull version-specific reference docs and copy-pasteable code examples for modern software libraries into your prompt context.': '最新的开发文档检索。将现代软件库特定版本的参考文档和即插即用的代码示例引入提示词上下文中。',
        'Up-to-date documentation lookup. Pull version-': '最新的开发文档检索与版本专属代码示例引入。',
        'Use the official CrowdStrike-hosted MCP server to investigate detections, search and query events, and retrieve device details.': '使用 CrowdStrike 官方托管的 MCP 服务排查安全威胁检测、搜索与查询安全事件并获取设备详情。',
        'Use the official CrowdStrike-hosted MCP server': '使用 CrowdStrike 官方 MCP 服务排查威胁、查询安全事件与设备详情。',
        'Use Datadog directly in Antigravity through a prompt-ready CLI with pre-configured observability tools and workflows.': '通过预置可观测性工具和工作流的命令行界面，直接在 Antigravity 中使用 Datadog。',
        'Use Datadog directly in Antigravity through a pr': '在 Antigravity 中直接使用 Datadog 监控与可观测性工作流。',
        'Investigate production issues with real Dynatrace data: logs, traces, errors, and performance metrics.': '借助真实 Dynatrace 数据排查生产环境故障：分析日志、链路追踪、错误及性能指标。',
        'Investigate production issues with real Dynatra': '借助 Dynatrace 真实数据排查生产环境日志、链路与性能指标。',
        'Packaged workflows for SCA remediation, AI SAST triage, and open source risk analysis with Endor Labs.': '利用 Endor Labs 提供的打包工作流进行软件依赖（SCA）修复、AI SAST 静态分析分流与开源组件风险评估。',
        'Packaged workflows for SCA remediation, AI SA': '用于依赖安全修复、SAST 分流与开源风险评估的打包工作流。',
        'Triage Exabeam New-Scale alerts and cases enriched with automated threat intelligence and query raw event logs in Context Management.': '分流处理富集自动化威胁情报的 Exabeam New-Scale 警报与安全案例，并在上下文管理中查询原始事件日志。',
        'Triage Exabeam New-Scale alerts and cases en': '分流处理 Exabeam 安全警报并查询原始日志事件。',
        'Build and debug pipelines, manage deployment environments, and audit execution logs across the Harness platform.': '在 Harness 平台上构建与调试流水线、管理部署环境并审计执行日志。',
        'Build and debug pipelines, manage deployment': '在 Harness 平台上构建与调试流水线并管理部署环境。',
        'Search the web and read any page as clean markdown. Free, fast search and scrape built for AI agents.': '搜索网络并将任意网页读取为清爽干净的 Markdown 格式。专为 AI 智能体打造的极速免费检索与抓取工具。',
        'Search the web and read any page as clean mar': '搜索网络并将任意网页读取为干净的 Markdown 格式。',
        'Ask a question of the live web and get a table back. Powered by Keenable SELECT.': '向实时网络提出问题并直接获取结构化数据表格，由 Keenable SELECT 强力驱动。',
        'Ask a question of the live web and get a table b': '向实时网络提问并直接获取结构化数据表格。',
        'Create, run and debug Leapwork Play tests and visual test workflows directly from Antigravity.': '直接在 Antigravity 中创建、运行和调试 Leapwork Play 可视化自动化测试工作流。',
        'Create, run and debug Leapwork Play tests and': '在 Antigravity 中创建、运行和调试 Leapwork Play 可视化测试。',
        'Official Antigravity plugin for MongoDB Atlas (hosted MCP server) to manage clusters, databases, collections, and run database queries with natural language.': 'MongoDB Atlas 官方 Antigravity 插件（托管 MCP 服务），支持使用自然语言管理集群、数据库、集合并执行数据库查询。',
        'Official Antigravity plugin for MongoDB Atlas (h': 'MongoDB Atlas 官方托管 MCP 插件，使用自然语言管理集群与查询数据库。',
        'Search the live web and fetch page content with Parallel Search and Extract APIs built for AI agents.': '使用专为 AI 智能体打造的 Parallel 搜索与提取 API 检索实时网络并提取网页内容。',
        'Search the live web and fetch page content wit': '使用 Parallel API 搜索实时网络并高效提取网页内容。',
        'Agent plugin for PingOne multi-tenant. Includes CLI tools for tenant onboarding, environment configuration, and SSO policy administration.': 'PingOne 多租户智能体插件，包含用于租户引导、环境配置和单点登录（SSO）策略管理的命令行工具。',
        'Agent plugin for PingOne multi-tenant. Include': 'PingOne 多租户智能体插件，包含环境配置与 SSO 策略管理工具。',
        'Equip Antigravity with specialized Postman skills to inspect, run, mock, and monitor APIs across workspaces.': '为 Antigravity 配备专业的 Postman 技能，跨工作区检查、运行、模拟（Mock）和监控各类 API。',
        'Equip Antigravity with specialized Postman skill': '为智能体赋予 Postman 技能以检查、运行、模拟和监控 API。',
        'Set up Qodo, explore code and repository history, run test-driven workflows, and review pull requests.': '配置 Qodo、探索代码库历史、运行测试驱动（TDD）开发工作流并审查拉取请求（PR）。',
        'Set up Qodo, explore code and repository histo': '配置 Qodo、探索代码仓库历史并审查代码拉取请求。',
        'Query your SentinelOne Singularity Console from Antigravity: search threats, inspect alerts, and get analyst-ready summaries.': '在 Antigravity 中查询 SentinelOne Singularity 控制台：搜索安全威胁、检查警报并获取分析师级别的汇总报告。',
        'Query your SentinelOne Singularity Console fro': '在 Antigravity 中查询 SentinelOne 安全威胁并检查警报。',
        'Set up Sentry monitoring, investigate production errors and performance issues, and triage unresolved issues in Sentry.': '配置 Sentry 监控、排查生产环境错误和性能瓶颈，并在 Sentry 中对未解决问题进行分流排查。',
        'Set up Sentry monitoring, investigate productio': '配置 Sentry 监控并排查生产环境错误与性能问题。',
        'Official Supabase plugin for Antigravity with Supabase CLI skills, database migration workflows, and the official Supabase MCP server.': 'Supabase 官方 Antigravity 插件，包含 Supabase CLI 技能、数据库迁移工作流和官方 Supabase MCP 服务。',
        'Official Supabase plugin for Antigravity with Su': 'Supabase 官方插件，提供 CLI 技能、数据库迁移与官方 MCP 服务。',
        'Make your coding agent a better engineer': '让您的编程智能体成为更卓越的软件工程师',
        'Make your coding agent a better engineer.': '让您的编程智能体成为更卓越的软件工程师。',
        'Search Intercom conversations, contacts, and companies, send replies, and manage customer tickets through the official Intercom MCP server.': '通过官方 Intercom MCP 服务搜索客户对话、联系人和企业信息，发送回复并管理支持工单。',
        'Search Intercom conversations, contacts, and c': '通过 Intercom 官方 MCP 服务搜索客户对话、联系人并管理工单。',
        'SEO workflows on live Semrush data: keyword research, domain analytics, backlink audits, site audit reports, and on-page optimization.': '基于实时 Semrush 数据的 SEO 工作流：关键词挖掘、域名竞争分析、反向链接审计、网站审计报告和页面优化。',
        'SEO workflows on live Semrush data: keyword r': '基于实时 Semrush 数据的 SEO 工作流：关键词挖掘与域名网站审计。',
        'Google does not control the availability or functionality of third party developer tools': 'Google 不控制第三方开发者工具的可用性或功能',
        'Your data from third party developer tools connected to your Antigravity instance may be shared with Google': '连接到 Antigravity 实例的第三方开发者工具产生的数据可能会与 Google 共享',
        'Investigate incidents, check who\'s on call, and query your telemetry data from Better Stack': '排查故障事件、查看当前值班人员并查询 Better Stack 遥测数据',
        'Query Grafana Cloud metrics, logs, traces and Sentry errors, create dashboard widgets, and investigate incidents': '查询 Grafana Cloud 指标、日志、链路追踪及 Sentry 错误，创建仪表盘小部件并排查故障',
        'The AI notepad for meetings. Connect to your Granola workspace to search, read, and write meeting notes and transcripts': 'AI 会议记事本。连接到您的 Granola 工作区，搜索、阅读并起草会议纪要与录音转录',
        'Respond to and investigate incidents, manage on-call escalations, and create follow-ups in incident.io': '响应并排查故障事件，管理值班升级流程，并在 incident.io 中创建后续跟进事项',
        'Connect your agent to invideo\'s AI-native video creation engine. Generate and iterate on production-ready videos, complete with script, voiceover, footage, dynamic captions, and music from a single prompt': '将您的智能体连接到 invideo AI 原生视频创作引擎。仅需一条提示词，即可生成并迭代包含脚本、配音、素材、动态字幕和背景音乐的成品视频',
        'Real salaries and company levels from Levels.fyi. Look up total compensation by level, location, and title, and map career levels between companies': '来自 Levels.fyi 的真实薪资和职级数据。按职级、地区和职位查询总薪酬，并对比不同公司间的职业职级映射',
        'Agent skills for Neo4j graph database — write Cypher queries, explore schemas, load data, and run graph algorithms': 'Neo4j 图数据库的智能体技能：编写 Cypher 查询、探索图模式、加载数据并运行图算法',
        'SonarQube is the AI code quality and security veteran that delivers actionable code fixes directly in your prompt workflow': 'SonarQube 是行业权威的 AI 代码质量与安全分析工具，可直接在提示工作流中提供可落地的代码修复建议',
        'Turn an idea into a website, dashboard, report, or slide deck with Spacefast': '使用 Spacefast 将创意迅速转化为网站、数据仪表盘、分析报告或幻灯片演示文稿',
        'Web search, content extraction, website crawling, and research API built for AI agents': '专为 AI 智能体打造的网页搜索、内容提取、网站抓取和深度研究 API',
        'Official Trello plugin with the Trello MCP server to manage boards, lists, and cards': '官方 Trello 插件，包含 Trello MCP 服务以管理看板、列表和卡片',
        'AI-powered code review, review-comment auto-generation, and issue remediation for GitHub pull requests and GitLab merge requests': '基于 AI 的代码审查、自动生成评审批注，并为 GitHub PR 和 GitLab MR 提供问题修复方案',
        'Up-to-date documentation lookup. Pull version-specific reference docs and copy-pasteable code examples for modern software libraries into your prompt context': '最新的开发文档检索。将现代软件库特定版本的参考文档和即插即用的代码示例引入提示词上下文中',
        'Use the official CrowdStrike-hosted MCP server to investigate detections, search and query events, and retrieve device details': '使用 CrowdStrike 官方托管的 MCP 服务排查安全威胁检测、搜索与查询安全事件并获取设备详情',
        'Use Datadog directly in Antigravity through a prompt-ready CLI with pre-configured observability tools and workflows': '通过预置可观测性工具和工作流的命令行界面，直接在 Antigravity 中使用 Datadog',
        'Investigate production issues with real Dynatrace data: logs, traces, errors, and performance metrics': '借助真实 Dynatrace 数据排查生产环境故障：分析日志、链路追踪、错误及性能指标',
        'Packaged workflows for SCA remediation, AI SAST triage, and open source risk analysis with Endor Labs': '利用 Endor Labs 提供的打包工作流进行软件依赖（SCA）修复、AI SAST 静态分析分流与开源组件风险评估',
        'Triage Exabeam New-Scale alerts and cases enriched with automated threat intelligence and query raw event logs in Context Management': '分流处理富集自动化威胁情报的 Exabeam New-Scale 警报与安全案例，并在上下文管理中查询原始事件日志',
        'Build and debug pipelines, manage deployment environments, and audit execution logs across the Harness platform': '在 Harness 平台上构建与调试流水线、管理部署环境并审计执行日志',
        'Search the web and read any page as clean markdown. Free, fast search and scrape built for AI agents': '搜索网络并将任意网页读取为清爽干净的 Markdown 格式。专为 AI 智能体打造的极速免费检索与抓取工具',
        'Ask a question of the live web and get a table back. Powered by Keenable SELECT': '向实时网络提出问题并直接获取结构化数据表格，由 Keenable SELECT 强力驱动',
        'Create, run and debug Leapwork Play tests and visual test workflows directly from Antigravity': '直接在 Antigravity 中创建、运行和调试 Leapwork Play 可视化自动化测试工作流',
        'Official Antigravity plugin for MongoDB Atlas (hosted MCP server) to manage clusters, databases, collections, and run database queries with natural language': 'MongoDB Atlas 官方 Antigravity 插件（托管 MCP 服务），支持使用自然语言管理集群、数据库、集合并执行数据库查询',
        'Search the live web and fetch page content with Parallel Search and Extract APIs built for AI agents': '使用专为 AI 智能体打造的 Parallel 搜索与提取 API 检索实时网络并提取网页内容',
        'Agent plugin for PingOne multi-tenant. Includes CLI tools for tenant onboarding, environment configuration, and SSO policy administration': 'PingOne 多租户智能体插件，包含用于租户引导、环境配置和单点登录（SSO）策略管理的命令行工具',
        'Equip Antigravity with specialized Postman skills to inspect, run, mock, and monitor APIs across workspaces': '为 Antigravity 配备专业的 Postman 技能，跨工作区检查、运行、模拟（Mock）和监控各类 API',
        'Set up Qodo, explore code and repository history, run test-driven workflows, and review pull requests': '配置 Qodo、探索代码库历史、运行测试驱动（TDD）开发工作流并审查拉取请求（PR）',
        'Query your SentinelOne Singularity Console from Antigravity: search threats, inspect alerts, and get analyst-ready summaries': '在 Antigravity 中查询 SentinelOne Singularity 控制台：搜索安全威胁、检查警报并获取分析师级别的汇总报告',
        'Set up Sentry monitoring, investigate production errors and performance issues, and triage unresolved issues in Sentry': '配置 Sentry 监控、排查生产环境错误和性能瓶颈，并在 Sentry 中对未解决问题进行分流排查',
        'Official Supabase plugin for Antigravity with Supabase CLI skills, database migration workflows, and the official Supabase MCP server': 'Supabase 官方 Antigravity 插件，包含 Supabase CLI 技能、数据库迁移工作流和官方 Supabase MCP 服务',
        'Search Intercom conversations, contacts, and companies, send replies, and manage customer tickets through the official Intercom MCP server': '通过官方 Intercom MCP 服务搜索客户对话、联系人和企业信息，发送回复并管理支持工单',
        'SEO workflows on live Semrush data: keyword research, domain analytics, backlink audits, site audit reports, and on-page optimization': '基于实时 Semrush 数据的 SEO 工作流：关键词挖掘、域名竞争分析、反向链接审计、网站审计报告和页面优化',

        'Productivity & Project Management': '生产力与项目管理',
        'productivity & project management': '生产力与项目管理',
        'Plan work, track issues, sign documents, and manage your notes and files.': '规划工作、跟踪事务、签署文档并管理笔记与文件。',
        'Plan work, track issues, sign documents, and manage your notes and files': '规划工作、跟踪事务、签署文档并管理笔记与文件',
        'Cloud Hosting & Deployment': '云托管与部署',
        'cloud hosting & deployment': '云托管与部署',
        'Deploy and host your apps, sites, and their backends.': '部署并托管应用、网站及其后端。',
        'Deploy and host your apps, sites, and their backends': '部署并托管应用、网站及其后端',
        'Developer Tools': '开发者工具',
        'developer tools': '开发者工具',
        'APIs, services, and tools to build, test, secure, and run your apps.': '用于构建、测试、保障安全和运行应用的 API、服务与工具。',
        'APIs, services, and tools to build, test, secure, and run your apps': '用于构建、测试、保障安全和运行应用的 API、服务与工具',
        'Design, Creative & Media': '设计、创意与媒体',
        'design, creative & media': '设计、创意与媒体',
        'Design, creative, and media tools.': '设计、创意与媒体工具。',
        'Design, creative, and media tools': '设计、创意与媒体工具',
        'Business': '商业与业务管理',
        'business': '商业与业务管理',
        'Payments, CRM, accounting, data, identity, customer support, marketing, and workflow automation.': '支付、客户关系管理（CRM）、财务会计、数据、身份认证、客户支持、营销及工作流自动化。',
        'Payments, CRM, accounting, data, identity, customer support, marketing, and workflow automation': '支付、客户关系管理（CRM）、财务会计、数据、身份认证、客户支持、营销及工作流自动化',
        'Google Workspace': 'Google Workspace',
        'Connect to Google Workspace, including Docs, Sheets, Slides, Drive, Calendar, and Gmail.': '连接到 Google Workspace，包括 Docs、Sheets、Slides、Drive、Calendar 和 Gmail。',
        'Connect to Google Workspace, including Docs, Sheets, Slides, Drive, Calendar, and Gmail': '连接到 Google Workspace，包括 Docs、Sheets、Slides、Drive、Calendar 和 Gmail',
        'Build with Google': 'Build with Google (谷歌生态构建)',
        'Build on Google\'s developer platforms, including Android, Chrome, Gemini, and Google Cloud.': '在 Google 开发者平台上构建应用，包括 Android、Chrome、Gemini 和 Google Cloud。',
        'Build on Google\'s developer platforms, including Android, Chrome, Gemini, and Google Cloud': '在 Google 开发者平台上构建应用，包括 Android、Chrome、Gemini 和 Google Cloud',
        'More Plugins': '更多插件',
        'more plugins': '更多插件',
        'Explore other marketplace customizations': '探索其他插件市场自定义项',
        'Explore other marketplace customizations.': '探索其他插件市场自定义项。',
        'UI Extensions': 'UI 扩展',
        'ui extensions': 'UI 扩展',
        'MCP Servers': 'MCP 服务',
        'mcp servers': 'MCP 服务',
        'MCP Tools': 'MCP 工具',
        'mcp tools': 'MCP 工具',
        'Rules': '规则',
        'rules': '规则',
        'Skills': '技能',
        'skills': '技能',
        'Overview': '概览',
        'overview': '概览',
        'See 1 more': '查看更多 (1)',
        'See 2 more': '查看更多 (2)',
        'See 3 more': '查看更多 (3)',
        'See 4 more': '查看更多 (4)',
        'See 5 more': '查看更多 (5)',
        '+ See 1 more': '+ 查看更多 (1)',
        '+ See 2 more': '+ 查看更多 (2)',
        '+ See 3 more': '+ 查看更多 (3)',
        '+ See 4 more': '+ 查看更多 (4)',
        '+ See 5 more': '+ 查看更多 (5)',
        'Advancing accessible robotics': '推动普惠可及的机器人技术',
        'Robotics plugin for Antigravity': 'Antigravity 机器人插件',
        'From one prompt to a working robot: perceive, plan, act, verify.': '从一句提示词到真正运转的机器人：感知、规划、执行、验证。',
        'Bring up': '快速启动 / 联调',
        'Connect, calibrate, first safe motion': '连接、校准与首次安全运动',
        'Perceive': '感知',
        'Find objects in 3D from RGB cameras': '基于 RGB 相机识别三维物体',
        'Plan': '规划',
        'Collision-free arm motion': '无碰撞机械臂运动',
        'Act': '执行',
        'Closed-loop visual servoing': '闭环视觉伺服',
        'Verify': '验证',
        'Stress-test in MuJoCo before real': '实机运行前在 MuJoCo 中进行压力测试',
        'Simulation (MuJoCo)': '仿真环境 (MuJoCo)',
        'Real robot': '真实机器人',
        'same controller': '相同控制器',
        'learn and retry': '总结经验并重试',
        'Localize the target object in 3D from RGB-only cameras': '基于纯 RGB 相机对目标物体进行三维定位',
        'Plan a collision-free joint trajectory in MuJoCo': '在 MuJoCo 中规划无碰撞的关节运动轨迹',
        'Run closed-loop eye-in-hand visual servoing': '运行手眼闭环视觉伺服控制',
        'Run the Sim-to-Real Gauntlet and compare paired CRN controller candidates': '运行仿真到实机基准测试并对比配对控制器候选方案',
        'Launch a live MuJoCo Studio simulation in this workspace': '在此工作区中启动实时 MuJoCo Studio 仿真',
        'Audit an existing MuJoCo model.xml with the 10-scenario physics suite and fix any defects': '使用物理场景套件审计现有的 MuJoCo model.xml 并修复缺陷',
        'This plugin provides a specialized suite of skills for data engineers and database practitioners working on Google Cloud. It acts as an expert assistant, allowing you to use natural language prompts in your preferred coding agent to architect complex data pipelines, transform data with dbt, write Spark and BigQuery SQL notebooks, and orchestrate end-to-end workflows across GCP\'s data ecosystem.': '数据工程与数据库专家的技能套件。使用自然语言构建复杂数据管道，通过 dbt 转换数据，编写 Spark 和 BigQuery SQL 笔记本，并在 GCP 数据生态系统中编排端到端工作流。',
        'This plugin provides a specialized suite of skills for data engineers and database practitioners working on Google Cloud. It acts as an expert assistant, allowing you to use natural language prompts in your preferred coding agent to architect complex data pipelines, transform data with dbt, write Spark and BigQuery SQL notebooks, and orchestrate end-to-end workflows across GCP\'s data ecosystem': '数据工程与数据库专家的技能套件。使用自然语言构建复杂数据管道，通过 dbt 转换数据，编写 Spark 和 BigQuery SQL 笔记本，并在 GCP 数据生态系统中编排端到端工作流',
        'Check availability, schedule events, and RSVP.': '连接 Google Calendar：查看空闲时间、安排活动日程并回复会议邀请。',
        'Check availability, schedule events, and RSVP': '连接 Google Calendar：查看空闲时间、安排活动日程并回复会议邀请',
        'Read, draft, and edit docs.': '连接 Google Docs：阅读、起草和编辑文档。',
        'Read, draft, and edit docs': '连接 Google Docs：阅读、起草和编辑文档',
        'Search, upload, download, and share files.': '连接 Google Drive：搜索、上传、下载和共享文件。',
        'Search, upload, download, and share files': '连接 Google Drive：搜索、上传、下载和共享文件',
        'Search, read, draft, and send emails in Gmail.': '连接 Gmail：在 Gmail 中搜索、阅读、起草和发送电子邮件。',
        'Search, read, draft, and send emails in Gmail': '连接 Gmail：在 Gmail 中搜索、阅读、起草和发送电子邮件',
        'Read, write, and format spreadsheets.': '连接 Google Sheets：读取、编写和格式化电子表格。',
        'Read, write, and format spreadsheets': '连接 Google Sheets：读取、编写和格式化电子表格',
        'Read, edit, and export presentations.': '连接 Google Slides：阅读、编辑和导出演示文稿幻灯片。',
        'Read, edit, and export presentations': '连接 Google Slides：阅读、编辑和导出演示文稿幻灯片',
        'Core tools and knowledge required to develop for Android.': '开发 Android 所需的核心工具和知识。支持创建项目、在设备/模拟器上运行应用、检查 UI 并为上架 Google Play 做准备。',
        'Core tools and knowledge required to develop for Android': '开发 Android 所需的核心工具和知识。支持创建项目、在设备/模拟器上运行应用、检查 UI 并为上架 Google Play 做准备',
        'Reliable automation, in-depth debugging, and performance analysis in Chrome using Chrome DevTools and Puppeteer': '使用 Chrome DevTools 和 Puppeteer 在 Chrome 中实现可靠的网页自动化、深度调试和性能分析。',
        'Prototype, build & run modern apps that users love with Firebase\'s backend, AI, and operational infrastructure.': '借助 Firebase 的后端、AI 和运维基础设施，进行原型设计、构建并运行深受用户喜爱的现代应用。',
        'Prototype, build & run modern apps that users love with Firebase\'s backend, AI, and operational infrastructure': '借助 Firebase 的后端、AI 和运维基础设施，进行原型设计、构建并运行深受用户喜爱的现代应用',
        'Using the Google Antigravity Python SDK to build AI agents': '使用 Google Antigravity Python SDK 构建自主 AI 智能体与多智能体系统。',
        'Search and retrieve official documentation across Google Cloud, Gemini, Android, Firebase, Flutter, and Web. Requires Google Cloud credentials (ADC) or an API key.': '跨 Google Cloud、Gemini、Android、Firebase、Flutter 和 Web 搜索并检索官方开发文档。',
        'Search and retrieve official documentation across Google Cloud, Gemini, Android, Firebase, Flutter, and Web. Requires Google Cloud credentials (ADC) or an API key': '跨 Google Cloud、Gemini、Android、Firebase、Flutter 和 Web 搜索并检索官方开发文档',
        'Integration skill and tools for Google Maps Platform APIs': 'Google Maps Platform API 的集成技能与工具。',
        'Build applications and shell workflows with the Gemini Interactions API, Decisions API, Live API, and Gemini API CLI, including text, image, video, and speech generation, managed agents, and real-time multimodal streaming.': '使用 Gemini 交互 API、Decisions API、Live API 及命令行构建应用程序，涵盖文本、图像、视频、语音生成及实时多模态流。',
        'Build applications and shell workflows with the Gemini Interactions API, Decisions API, Live API, and Gemini API CLI, including text, image, video, and speech generation, managed agents, and real-time multimodal streaming': '使用 Gemini 交互 API、Decisions API、Live API 及命令行构建应用程序，涵盖文本、图像、视频、语音生成及实时多模态流',
        'Google Cloud guidance for coding agents: first-project onboarding, authentication and credential selection, and safety-critical validation for gcloud CLI commands. Includes the Google Developer Knowledge MCP server for grounded, up-to-date Google Cloud documentation.': '编码智能体的 Google Cloud 实用指南：新手入门、身份验证与凭据选择，以及安全关键性命令验证。',
        'Google Cloud guidance for coding agents: first-project onboarding, authentication and credential selection, and safety-critical validation for gcloud CLI commands. Includes the Google Developer Knowledge MCP server for grounded, up-to-date Google Cloud documentation': '编码智能体的 Google Cloud 实用指南：新手入门、身份验证与凭据选择，以及安全关键性命令验证',
        'Keep your coding agent up to date with the latest web best practices.': '现代 Web 开发的最佳实践与指南，涵盖响应式设计、性能优化与前端工程规范。',
        'Keep your coding agent up to date with the latest web best practices': '现代 Web 开发的最佳实践与指南，涵盖响应式设计、性能优化与前端工程规范',
        'Curated collection of agent skills for science tasks.': '精选的适用于科学计算、分析与前沿探索的智能体技能合集。',
        'Curated collection of agent skills for science tasks': '精选的适用于科学计算、分析与前沿探索的智能体技能合集',
        'Develop ideas with context and review documents with fresh eyes.': 'Enterprise Growth Management 插件，支持企业增长分析、数据跟踪与策略指标规划。',
        'Develop ideas with context and review documents with fresh eyes': 'Enterprise Growth Management 插件，支持企业增长分析、数据跟踪与策略指标规划',
        'Official plugin for Dart and Flutter that installs Flutter/Dart Skills, Rules, Custom Agents, and Dart MCP server for building natively compiled, visually stunning applications for mobile, web, desktop, and embedded devices from a single codebase': '使用 Flutter 构建高质量跨平台应用：从单一代码库为移动、Web 和桌面平台设计美观的响应式 UI。',
        'Connect to your managed Looker MCP server to explore data, run saved Looks, build dashboards, and validate LookML.': '连接到托管的 Looker MCP 服务以探索数据、运行保存的 Looks、构建仪表盘并验证 LookML。',
        'Connect to your managed Looker MCP server to explore data, run saved Looks, build dashboards, and validate LookML': '连接到托管的 Looker MCP 服务以探索数据、运行保存的 Looks、构建仪表盘并验证 LookML',
        'Robotics skills for any robot: 3D perception, collision-free motion planning, visual servoing, robot bring-up, sim2real, agent iteration, MuJoCo simulation, SimReady 3D asset authoring and physics auditing, and a live MuJoCo Studio 3D web sidecar.': '适用于机器人的综合技能套件：3D 感知、无碰撞运动规划、视觉伺服、机器人快速联调、Sim2Real、仿真与实时 MuJoCo Studio 3D 协作。',
        'Robotics skills for any robot: 3D perception, collision-free motion planning, visual servoing, robot bring-up, sim2real, agent iteration, MuJoCo simulation, SimReady 3D asset authoring and physics auditing, and a live MuJoCo Studio 3D web sidecar': '适用于机器人的综合技能套件：3D 感知、无碰撞运动规划、视觉伺服、机器人快速联调、Sim2Real、仿真与实时 MuJoCo Studio 3D 协作',
        'Accept payments and grow your business. Stripe\'s official MCP server enables AI agents to manage customers, products, prices, payment links, invoices, subscriptions, and refunds, as well as search Stripe documentation.': '接受全球支付并拓展业务。Stripe 官方 MCP 服务使 AI 智能体能够管理客户、产品、价格、支付链接、发票、订阅、退款并检索文档。',
        'Accept payments and grow your business. Stripe\'s official MCP server enables AI agents to manage customers, products, prices, payment links, invoices, subscriptions, and refunds, as well as search Stripe documentation': '接受全球支付并拓展业务。Stripe 官方 MCP 服务使 AI 智能体能够管理客户、产品、价格、支付链接、发票、订阅、退款并检索文档',
        'Query Arize AX projects, traces, datasets, and experiments from Antigravity, with skills for tracing, evals, and prompt optimization.': '在 Antigravity 中查询 Arize AX 项目、跟踪链路、数据集与实验，涵盖链路追踪、评估与提示词优化技能。',
        'Query Arize AX projects, traces, datasets, and experiments from Antigravity, with skills for tracing, evals, and prompt optimization': '在 Antigravity 中查询 Arize AX 项目、跟踪链路、数据集与实验，涵盖链路追踪、评估与提示词优化技能',
        'Teamwork Graph CLI is Atlassian\'s agent-first interface to your entire work context: Jira issues, Confluence pages, Bitbucket PRs, along with your connected third-party data sources. Purpose-built for coding agents like Antigravity (terminal or desktop), and powered by Atlassian\'s context graph. Try: "draft a Jira issue from this PR and link it to the epic." Run /twg-setup after install to connect Atlassian Teamwork Graph CLI to Antigravity.': 'Teamwork Graph CLI 是 Atlassian 面向智能体的上下文接口：覆盖 Jira 任务、Confluence 页面、Bitbucket PR 等全方位工作协作。',
        'Teamwork Graph CLI is Atlassian\'s agent-first interface to your entire work context: Jira issues, Confluence pages, Bitbucket PRs, along with your connected third-party data sources. Purpose-built for coding agents like Antigravity (terminal or desktop), and powered by Atlassian\'s context graph. Try: "draft a Jira issue from this PR and link it to the epic." Run /twg-setup after install to connect Atlassian Teamwork Graph CLI to Antigravity': 'Teamwork Graph CLI 是 Atlassian 面向智能体的上下文接口：覆盖 Jira 任务、Confluence 页面、Bitbucket PR 等全方位工作协作',
        'Add Auth0 authentication to any app: login, MFA, SSO, Organizations, RBAC, custom domains, and branding. Debug auth errors and migrate from other providers.': '为任何应用添加 Auth0 身份认证：登录认证、多因素认证（MFA）、单点登录（SSO）、组织架构、角色权限（RBAC）与自定义域名。',
        'Add Auth0 authentication to any app: login, MFA, SSO, Organizations, RBAC, custom domains, and branding. Debug auth errors and migrate from other providers': '为任何应用添加 Auth0 身份认证：登录认证、多因素认证（MFA）、单点登录（SSO）、组织架构、角色权限（RBAC）与自定义域名',
        'Build and deploy Base44 full-stack apps: CLI project management, JavaScript/TypeScript SDK development, and production troubleshooting skills.': '构建并部署 Base44 全栈应用：CLI 项目管理、JavaScript/TypeScript SDK 开发与生产环境故障排查技能。',
        'Build and deploy Base44 full-stack apps: CLI project management, JavaScript/TypeScript SDK development, and production troubleshooting skills': '构建并部署 Base44 全栈应用：CLI 项目管理、JavaScript/TypeScript SDK 开发与生产环境故障排查技能',
        'Give your agent a real browser: navigate, click, type, screenshot, and extract data from any site, locally or on Browserbase cloud browsers.': '为您的智能体赋予真实浏览器：在本地或 Browserbase 云端浏览器上导航、点击、输入、截屏并从任意网站提取数据。',
        'Give your agent a real browser: navigate, click, type, screenshot, and extract data from any site, locally or on Browserbase cloud browsers': '为您的智能体赋予真实浏览器：在本地或 Browserbase 云端浏览器上导航、点击、输入、截屏并从任意网站提取数据',
        'Create, edit, review, resize, and brand-check Canva designs with the Canva MCP server.': '借助 Canva MCP 服务创建、编辑、审查、调整尺寸并进行品牌规范检查。',
        'Create, edit, review, resize, and brand-check Canva designs with the Canva MCP server': '借助 Canva MCP 服务创建、编辑、审查、调整尺寸并进行品牌规范检查',
        'Build, deploy and manage apps on Cloudflare Workers, storage and AI, with platform skills and the Cloudflare API through one MCP server.': '发现并选择适用于应用、API、存储、AI 智能体及安全防护的 Cloudflare 全套产品与云服务。',
        'Build, deploy and manage apps on Cloudflare Workers, storage and AI, with platform skills and the Cloudflare API through one MCP server': '发现并选择适用于应用、API、存储、AI 智能体及安全防护的 Cloudflare 全套产品与云服务',
        'Databricks skills for the CLI, Apps, Lakebase, Model Serving, Lakeflow Jobs, Spark Declarative Pipelines, Declarative Automation Bundles (DABs), and classic-to-serverless migration.': '用于 CLI、应用、Lakebase、模型服务、Lakeflow 任务、Spark 声明式管道、DABs 与持续运维的 Databricks 技能。',
        'Databricks skills for the CLI, Apps, Lakebase, Model Serving, Lakeflow Jobs, Spark Declarative Pipelines, Declarative Automation Bundles (DABs), and classic-to-serverless migration': '用于 CLI、应用、Lakebase、模型服务、Lakeflow 任务、Spark 声明式管道、DABs 与持续运维的 Databricks 技能',
        'Connect Antigravity to Dropbox to search, inspect, summarize, share, collect uploads, organize folders, and clean up files with confirmation for write actions.': '将 Antigravity 连接到 Dropbox，用于搜索、检查、总结、共享文件、收集上传内容并整理文件夹。',
        'Connect Antigravity to Dropbox to search, inspect, summarize, share, collect uploads, organize folders, and clean up files with confirmation for write actions': '将 Antigravity 连接到 Dropbox，用于搜索、检查、总结、共享文件、收集上传内容并整理文件夹',
        'Turn Figma designs into production code, map components with Code Connect, and create or edit Figma files in Antigravity.': '将 Figma 设计转化为生产级代码，通过 Code Connect 映射组件，并在 Antigravity 中创建或编辑 Figma 文件。',
        'Turn Figma designs into production code, map components with Code Connect, and create or edit Figma files in Antigravity': '将 Figma 设计转化为生产级代码，通过 Code Connect 映射组件，并在 Antigravity 中创建或编辑 Figma 文件',
        'The product development system for teams and agents. Manage issues, projects, and documents across your Linear workspace from Antigravity.': '面向现代软件团队与智能体的高效产品研发与项目管理系统。',
        'The product development system for teams and agents. Manage issues, projects, and documents across your Linear workspace from Antigravity': '面向现代软件团队与智能体的高效产品研发与项目管理系统',
        'Give your AI agent 600,000+ real app screens, and the skills to use them. Includes the Mobbin MCP and a skill that redesigns your screen from patterns real apps ship, in your own design system, with the references behind every change.': '为您的 AI 智能体提供 600,000+ 真实应用界面库及配套检索技能，赋能 UI 设计与产品研发。',
        'Give your AI agent 600,000+ real app screens, and the skills to use them. Includes the Mobbin MCP and a skill that redesigns your screen from patterns real apps ship, in your own design system, with the references behind every change': '为您的 AI 智能体提供 600,000+ 真实应用界面库及配套检索技能，赋能 UI 设计与产品研发',
        'Plan and track work in monday.com from Antigravity: create, update and assign items, write docs, and build forms that turn requests into items.': '直接在 Antigravity 中规划、跟踪并推进 monday.com 上的团队工作与项目进度。',
        'Plan and track work in monday.com from Antigravity: create, update and assign items, write docs, and build forms that turn requests into items': '直接在 Antigravity 中规划、跟踪并推进 monday.com 上的团队工作与项目进度',
        'Build and deploy on Netlify: functions, edge functions, blobs, database, identity, forms, image CDN, caching, and AI Gateway, plus the Netlify MCP server.': '在 Netlify 上构建与部署应用：云函数、边缘函数、Blobs、数据库、身份认证、表单、图像 CDN、缓存及 AI 网关，包含 Netlify MCP。',
        'Build and deploy on Netlify: functions, edge functions, blobs, database, identity, forms, image CDN, caching, and AI Gateway, plus the Netlify MCP server': '在 Netlify 上构建与部署应用：云函数、边缘函数、Blobs、数据库、身份认证、表单、图像 CDN、缓存及 AI 网关，包含 Netlify MCP',
        'Connect Antigravity to your Notion workspace with the Notion MCP server, plus skills for research, documentation, meeting prep, specs, trackers, and project updates.': '将 Antigravity 连接到您的 Notion 工作区，经确认后安全地阅读、写入和搜索文档、数据库与页面。',
        'Connect Antigravity to your Notion workspace with the Notion MCP server, plus skills for research, documentation, meeting prep, specs, trackers, and project updates': '将 Antigravity 连接到您的 Notion 工作区，经确认后安全地阅读、写入和搜索文档、数据库与页面',
        'Create and send proposals, quotes, and contracts for e-signature. Track signing progress and identify documents that need follow-up.': '直接在 Antigravity 中创建、签署并发送商业提案、报价单与正式合同。',
        'Create and send proposals, quotes, and contracts for e-signature. Track signing progress and identify documents that need follow-up': '直接在 Antigravity 中创建、签署并发送商业提案、报价单与正式合同',
        'Deploy, configure, monitor, and troubleshoot apps, databases, and infrastructure on Railway from Antigravity with Railway\'s agent skill and hosted MCP server.': '借助 Railway 智能体技能与托管 MCP 服务，在 Antigravity 中部署、配置、监控并排查应用、数据库与基础设施。',
        'Deploy, configure, monitor, and troubleshoot apps, databases, and infrastructure on Railway from Antigravity with Railway\'s agent skill and hosted MCP server': '借助 Railway 智能体技能与托管 MCP 服务，在 Antigravity 中部署、配置、监控并排查应用、数据库与基础设施',
        'Unity\'s official plugin for Antigravity, with curated skills for game development, monetization, and performance optimization.': 'Unity 官方插件，提供针对游戏开发、商业化变现与性能优化的专业技能。',
        'Unity\'s official plugin for Antigravity, with curated skills for game development, monetization, and performance optimization': 'Unity 官方插件，提供针对游戏开发、商业化变现与性能优化的专业技能',
        'Build and deploy web apps and AI agents on Vercel with skills for Next.js, AI SDK, and cloud services, plus the official Vercel MCP server.': '在 Vercel 上构建与部署 Web 应用和 AI 智能体，包含 Next.js、AI SDK 和云服务技能，以及官方 Vercel MCP 服务。',
        'Build and deploy web apps and AI agents on Vercel with skills for Next.js, AI SDK, and cloud services, plus the official Vercel MCP server': '在 Vercel 上构建与部署 Web 应用和 AI 智能体，包含 Next.js、AI SDK 和云服务技能，以及官方 Vercel MCP 服务',
        'Investigate files, URLs, domains and IP addresses with VirusTotal threat intelligence, analysis and submission recovery.': '利用 VirusTotal 威胁情报、文件/URL/IP 分析与安全报告，在执行前评估可疑文件和风险链接。',
        'Investigate files, URLs, domains and IP addresses with VirusTotal threat intelligence, analysis and submission recovery': '利用 VirusTotal 威胁情报、文件/URL/IP 分析与安全报告，在执行前评估可疑文件和风险链接',
        'Search and read your Wispr Flow meeting notes, transcripts, scratchpad notes, and calendar events. Read-only access to your own account.': '搜索并查阅您的 Wispr Flow 会议笔记、录音转录、临时便签与日程活动。',
        'Search and read your Wispr Flow meeting notes, transcripts, scratchpad notes, and calendar events. Read-only access to your own account': '搜索并查阅您的 Wispr Flow 会议笔记、录音转录、临时便签与日程活动',
        'Build Wix apps and headless sites, and manage Wix stores, bookings, CMS and more, with Wix CLI skills and the official Wix MCP server.': '借助 Wix CLI 技能和官方 Wix MCP 服务，构建 Wix 应用与无头网站，管理 Wix 商店、预订、CMS 等。',
        'Build Wix apps and headless sites, and manage Wix stores, bookings, CMS and more, with Wix CLI skills and the official Wix MCP server': '借助 Wix CLI 技能和官方 Wix MCP 服务，构建 Wix 应用与无头网站，管理 Wix 商店、预订、CMS 等',
        'Build, publish, and manage WordPress.com and Jetpack-connected sites. Draft posts, edit blocks, check traffic stats, moderate comments, and manage plugins.': '构建、发布和管理 WordPress.com 与 Jetpack 关联网站。起草文章、编辑区块、查看流量统计、审核评论并管理插件。',
        'Build, publish, and manage WordPress.com and Jetpack-connected sites. Draft posts, edit blocks, check traffic stats, moderate comments, and manage plugins': '构建、发布和管理 WordPress.com 与 Jetpack 关联网站。起草文章、编辑区块、查看流量统计、审核评论并管理插件',
        'Connect 9,000+ apps to your AI workflow. Discover, enable, and execute Zapier actions and workflows directly from your client.': '将 9,000+ 应用程序连接到您的 AI 工作流。直接发现、启用并执行 Zapier 自动化操作。',
        'Connect 9,000+ apps to your AI workflow. Discover, enable, and execute Zapier actions and workflows directly from your client': '将 9,000+ 应用程序连接到您的 AI 工作流。直接发现、启用并执行 Zapier 自动化操作',
        'Manage your Bigin CRM from Antigravity: review pipelines, find contacts and deals, log calls, plan follow-ups, and email customers.': '在 Antigravity 中管理 Bigin CRM：查看业务商机管道、查找联系人与交易、记录通话、规划跟进并向客户发送邮件。',
        'Manage your Bigin CRM from Antigravity: review pipelines, find contacts and deals, log calls, plan follow-ups, and email customers': '在 Antigravity 中管理 Bigin CRM：查看业务商机管道、查找联系人与交易、记录通话、规划跟进并向客户发送邮件',
        'Build on Zoho CRM v8: REST API, Deluge functions, ClientScript, widgets, COQL and connections, with live CRM data through your Zoho MCP server.': '基于 Zoho CRM v8 构建应用：REST API、Deluge 函数、ClientScript、小部件及实时 CRM 数据交互。',
        'Build on Zoho CRM v8: REST API, Deluge functions, ClientScript, widgets, COQL and connections, with live CRM data through your Zoho MCP server': '基于 Zoho CRM v8 构建应用：REST API、Deluge 函数、ClientScript、小部件及实时 CRM 数据交互',
        'Zoho Desk plugin for Antigravity. Review, prioritize, and update Zoho Desk tickets directly from Antigravity through Zoho Desk MCP and includes a Ticket Prioritization Agent for triage and priority updates.': '直接在 Antigravity 中审核、划分优先级并更新 Zoho Desk 客户支持服务工单。',
        'Zoho Desk plugin for Antigravity. Review, prioritize, and update Zoho Desk tickets directly from Antigravity through Zoho Desk MCP and includes a Ticket Prioritization Agent for triage and priority updates': '直接在 Antigravity 中审核、划分优先级并更新 Zoho Desk 客户支持服务工单',
        'Connect Zoho Projects to Antigravity to turn tasks and issues into working code. Access project context, investigate bugs, and update work items as you develop.': '将 Zoho Projects 任务和缺陷与代码仓库关联，在开发过程中访问项目上下文并更新工时与进度。',
        'Connect Zoho Projects to Antigravity to turn tasks and issues into working code. Access project context, investigate bugs, and update work items as you develop': '将 Zoho Projects 任务和缺陷与代码仓库关联，在开发过程中访问项目上下文并更新工时与进度',
        'Run Zoho Books from Antigravity: invoicing, bills, banking, journals, projects, items, taxes, customization and automation.': '在 Antigravity 中运行 Zoho Books：发票管理、账单、银行对账、会计凭证、税务及自动化财务流。',
        'Run Zoho Books from Antigravity: invoicing, bills, banking, journals, projects, items, taxes, customization and automation': '在 Antigravity 中运行 Zoho Books：发票管理、账单、银行对账、会计凭证、税务及自动化财务流',

        'Curated collection of agent skills for science tasks': '精选的适用于科学任务的智能体技能合集',
        'Curated collection of agent skills for science t...': '精选的适用于科学任务的智能体技能合集...',
        'Curated collection of agent skills for science t…': '精选的适用于科学任务的智能体技能合集...',
        'Google Antigravity SDK': 'Google Antigravity SDK',
        'Using the Google Antigravity Python SDK to build AI agents': '使用 Google Antigravity Python SDK 构建 AI 智能体',
        'Using the Google Antigravity Python SDK to build AI agents.': '使用 Google Antigravity Python SDK 构建 AI 智能体。',
        'Using the Google Antigravity Python SDK to build customizations.': '使用 Google Antigravity Python SDK 构建自定义扩展。',
        'Using the Google Antigravity Python SDK to b...': '使用 Google Antigravity Python SDK 构建自定义扩展...',
        'Using the Google Antigravity Python SDK to b…': '使用 Google Antigravity Python SDK 构建自定义扩展...',
        'Modern Web Guidance': 'Modern Web Guidance',
        'Curated collection of agent skills for modern web development.': '精选的适用于现代 Web 开发的智能体技能合集。',
        'Curated collection of agent skills for modern web development': '精选的适用于现代 Web 开发的智能体技能合集',
        'Keep your coding agent up to date with the latest web standards.': '让您的编码智能体紧跟最新的现代 Web 标准。',
        'Keep your coding agent up to date with the latest web standards': '让您的编码智能体紧跟最新的现代 Web 标准',
        'Keep your coding agent up to date with the la...': '让您的编码智能体紧跟最新的现代 Web 标准...',
        'Keep your coding agent up to date with the la…': '让您的编码智能体紧跟最新的现代 Web 标准...',
        'Google Maps Platform': 'Google Maps Platform',
        'Integration skill and tools for Google Maps Platform.': 'Google Maps 平台的集成技能与工具。',
        'Integration skill and tools for Google Maps Platform': 'Google Maps 平台的集成技能与工具',
        'Integration skill and tools for Google Maps Pl...': 'Google Maps 平台的集成技能与工具...',
        'Integration skill and tools for Google Maps Pl…': 'Google Maps 平台的集成技能与工具...',
        'Dart and Flutter': 'Dart and Flutter',
        'Official plugin for Dart and Flutter that installs SDKs and tooling.': 'Dart 和 Flutter 官方插件，用于安装 SDK 及开发工具。',
        'Official plugin for Dart and Flutter that installs SDKs and tooling': 'Dart 和 Flutter 官方插件，用于安装 SDK 及开发工具',
        'Official plugin for Dart and Flutter that installs...': 'Dart 和 Flutter 官方插件，用于安装 SDK 及开发工具...',
        'Official plugin for Dart and Flutter that installs…': 'Dart 和 Flutter 官方插件，用于安装 SDK 及开发工具...',
        'Data Agent Kit': 'Data Agent Kit',
        'This plugin provides a specialized suite of skills for data analytics and exploration.': '此插件提供用于数据分析与探索的专用技能套件。',
        'This plugin provides a specialized suite of skills for data analytics and exploration': '此插件提供用于数据分析与探索的专用技能套件',
        'This plugin provides a specialized suite of skill...': '此插件提供用于数据分析与探索的专用技能套件...',
        'This plugin provides a specialized suite of skill…': '此插件提供用于数据分析与探索的专用技能套件...',
        'Third-Party Model Access Changes': '第三方模型访问变更',
        'Third-party model access changes': '第三方模型访问变更',
        'Third-Party Model Access Change': '第三方模型访问变更',
        'Third-party model access change': '第三方模型访问变更',
        'Opus 5.5 and Sonnet 5.5 are now available in paid Pro and Ultra plans. Starting November 2, 2026, your current plan will no longer provide third-party model access.': 'Opus 5.5 和 Sonnet 5.5 现在可在付费的 Pro 和 Ultra 计划中使用。自 2026 年 11 月 2 日起，您当前计划将不再提供第三方模型访问权限。',
        'Opus 5.5 and Sonnet 5.5 are now available on paid Pro and Ultra plans. Starting November 2, 2026, your current plan will no longer provide access to third-party models.': 'Opus 5.5 和 Sonnet 5.5 现在可在付费的 Pro 和 Ultra 计划中使用。自 2026 年 11 月 2 日起，您当前计划将不再提供第三方模型访问权限。',
        'Notice': '通知',
        'notice': '通知',
        'Unavailable': '不可用',
        'unavailable': '不可用',
        'UNAVAILABLE': '不可用',
        'Temporarily Unavailable': '暂时不可用',
        'Temporarily unavailable': '暂时不可用',
        'temporarily unavailable': '暂时不可用',
        'Available': '可用',
        'available': '可用',
        'Limited time': '限时',
        'Limited Time': '限时',
        'limited time': '限时',
        'Sonnet 5.5 is now available on paid Pro and Ultra plans. Third-party model access will no longer be available on your current plan starting on November 2, 2026.': 'Sonnet 5.5 现已面向付费的 Pro 和 Ultra 计划推出。自 2026 年 11 月 2 日起，您当前的计划将不再提供第三方模型访问权限。',
        'Sonnet 5.5 is now available on paid Pro and Ultra plans. Third-party model access will no longer be available on your current plan starting on November 2, 2026': 'Sonnet 5.5 现已面向付费的 Pro 和 Ultra 计划推出。自 2026 年 11 月 2 日起，您当前的计划将不再提供第三方模型访问权限',
        'Opus 5.5 is now available on paid Pro and Ultra plans. Third-party model access will no longer be available on your current plan starting on November 2, 2026.': 'Opus 5.5 现已面向付费的 Pro 和 Ultra 计划推出。自 2026 年 11 月 2 日起，您当前的计划将不再提供第三方模型访问权限。',
        'Opus 5.5 is now available on paid Pro and Ultra plans. Third-party model access will no longer be available on your current plan starting on November 2, 2026': 'Opus 5.5 现已面向付费的 Pro 和 Ultra 计划推出。自 2026 年 11 月 2 日起，您当前的计划将不再提供第三方模型访问权限',
        'Claude Sonnet 5.5 is now available on paid Pro and Ultra plans. Third-party model access will no longer be available on your current plan starting on November 2, 2026.': 'Claude Sonnet 5.5 现已面向付费的 Pro 和 Ultra 计划推出。自 2026 年 11 月 2 日起，您当前的计划将不再提供第三方模型访问权限。',
        'Claude Opus 5.5 is now available on paid Pro and Ultra plans. Third-party model access will no longer be available on your current plan starting on November 2, 2026.': 'Claude Opus 5.5 现已面向付费的 Pro 和 Ultra 计划推出。自 2026 年 11 月 2 日起，您当前的计划将不再提供第三方模型访问权限。',
        'Gemini 4 Argon is currently available to Ultra and paid Pro plan subscribers.': 'Gemini 4 Argon 目前面向 Ultra 和付费 Pro 计划订阅用户开放。',
        'Gemini 4 Argon is currently available to Ultra and paid Pro plan subscribers': 'Gemini 4 Argon 目前面向 Ultra 和付费 Pro 计划订阅用户开放',
        'is currently available to Ultra and paid Pro plan subscribers.': '目前面向 Ultra 和付费 Pro 计划订阅用户开放。',
        'is currently available to Ultra and paid Pro plan subscribers': '目前面向 Ultra 和付费 Pro 计划订阅用户开放',
        'available to Ultra and paid Pro plan subscribers': '面向 Ultra 和付费 Pro 计划订阅用户开放',
        'Ultra and paid Pro plan subscribers': 'Ultra 和付费 Pro 计划订阅用户',
        'paid Pro plan subscribers': '付费 Pro 计划订阅用户',
        'Ultra plan subscribers': 'Ultra 计划订阅用户',
        'Pro plan subscribers': 'Pro 计划订阅用户',
        'Automations': '自动化',
        'Automation': '自动化',
        'automations': '自动化',
        'automation': '自动化',
        'Automations Ctrl+U': '自动化 Ctrl+U',
        'Automations (Ctrl+U)': '自动化 (Ctrl+U)',
        'Create with Prompt': '使用提示词创建',
        'Create with prompt': '使用提示词创建',
        'Create automation': '创建自动化',
        'Create Automation': '创建自动化',
        'New Automation': '新建自动化',
        'New automation': '新建自动化',
        'Search automations...': '搜索自动化...',
        'Search automations': '搜索自动化',
        'Search Automations...': '搜索自动化...',
        'Search Automations': '搜索自动化',
        'No automations configured.': '未配置任何自动化。',
        'No automations configured': '未配置任何自动化',
        'No automations configured yet.': '尚未配置任何自动化。',
        'No automations configured yet': '尚未配置任何自动化',
        'No automations found.': '未找到任何自动化。',
        'No automations found': '未找到任何自动化',
        'No automations': '暂无自动化',
        'No automations yet': '暂无自动化',
        'No automations yet.': '暂无自动化。',
        'Configure automation': '配置自动化',
        'Configure Automation': '配置自动化',
        'Run automation': '运行自动化',
        'Run Automation': '运行自动化',
        'Delete automation': '删除自动化',
        'Delete Automation': '删除自动化',
        'Edit automation': '编辑自动化',
        'Edit Automation': '编辑自动化',
        'Trigger automation': '触发自动化',
        'Trigger Automation': '触发自动化',
        'No Project': '未选择项目',
        'No project': '未选择项目',
        'No Projects': '无项目',
        'No projects': '无项目',
        'Guide me through creating an automated task': '引导我创建自动化任务',
        'Guide me through creating an automated task.': '引导我创建自动化任务。',
        'Guide me through creating an automation': '引导我创建自动化任务',
        'Guide me through creating an automation.': '引导我创建自动化任务。',
        'Main Agent': '主智能体',
        'Main agent': '主智能体',
        'main agent': '主智能体',
        'Subagent': '子智能体',
        'SubAgent': '子智能体',
        'Sub agent': '子智能体',
        'Sub-agent': '子智能体',
        'Sub-agents': '子智能体',
        'Subagents': '子智能体',
        'Sub agents': '子智能体',
        'Custom Agents': '自定义智能体',
        'Custom agents': '自定义智能体',
        'custom agents': '自定义智能体',
        'Custom Agent': '自定义智能体',
        'Custom agent': '自定义智能体',
        'custom agent': '自定义智能体',
        'Built-in Agents': '内置智能体',
        'Built-in agents': '内置智能体',
        'Builtin Agents': '内置智能体',
        'Built-in Agent': '内置智能体',
        'Builtin Agent': '内置智能体',
        'Built-in agent': '内置智能体',
        'All Agents': '所有智能体',
        'Manage Agents': '管理智能体',
        'MANDATORY specialist subagent for Cloud Firestore Security Rules (firestore.rules). Whenever your task requires creating, authoring, or modifying Firestore Security Rules (firestore.rules), you MUST delegate rules authoring to this subagent rather than writing firestore.rules directly in the main agent.': 'Cloud Firestore 安全规则（firestore.rules）的强制专家级子智能体。每当您的任务需要创建、编写或修改 Firestore 安全规则（firestore.rules）时，您必须将规则编写委托给该子智能体，而不是在主智能体中直接编写 firestore.rules。',
        'Expert at reviewing Flutter code for accessibility (a11y) issues. Invoke this agent to perform an a11y review of a codebase, pending changes, or PR.': '审查 Flutter 代码无障碍功能（a11y）问题的专家。调用此智能体对代码库、待定更改或 PR 执行无障碍审查。',
        'Ask anything, @ to mention, / for actions': '输入任何问题，输入 @ 提及，输入 / 执行操作',
        'Ask anything, @ to mention, / for actions.': '输入任何问题，输入 @ 提及，输入 / 执行操作。',
        'Ask anything': '输入任何问题',
        'Ask anything,': '输入任何问题，',
        '@ to mention': '输入 @ 提及',
        '@ to mention,': '输入 @ 提及，',
        'to mention': '提及',
        'to mention,': '提及，',
        '/ for actions': '输入 / 执行操作',
        '/ for actions.': '输入 / 执行操作。',
        'for actions': '执行操作',
        'for actions.': '执行操作。',
        'Message Antigravity...': '给 Antigravity 发送消息...',
        'Type a message...': '输入消息...',
        'Send': '发送',
        'Send message': '发送消息',
        'Send Message': '发送消息',
        'Stop Generating': '停止生成',
        'Stop generating': '停止生成',
        'Stop agent': '停止智能体',
        'Stop Agent': '停止智能体',
        'Stop task': '停止任务',
        'Stop Task': '停止任务',
        'Copy Code': '复制代码',
        'Copy code': '复制代码',
        'Copied to clipboard': '已复制到剪贴板',
        'Accept Changes': '接受更改',
        'Accept changes': '接受更改',
        'Reject Changes': '拒绝更改',
        'Reject changes': '拒绝更改',
        'Apply Changes': '应用更改',
        'Apply changes': '应用更改',
        'Keep Changes': '保留更改',
        'Keep changes': '保留更改',
        'Revert Changes': '还原更改',
        'Revert changes': '还原更改',
        'Revert File Changes': '还原文件更改',
        'Revert file changes': '还原文件更改',
        'revert file changes': '还原文件更改',
        'Revert All File Changes': '还原所有文件更改',
        'Revert all file changes': '还原所有文件更改',
        'revert all file changes': '还原所有文件更改',
        'Confirm': '确认',
        'confirm': '确认',
        'Confirm ↵': '确认 ↵',
        'Undo': '撤销',
        'undo': '撤销',
        'Confirm Undo': '确认撤销',
        'Confirm undo': '确认撤销',
        'confirm undo': '确认撤销',
        'User cancelled agent execution.': '用户取消了智能体执行。',
        'User cancelled agent execution': '用户取消了智能体执行',
        'User canceled agent execution.': '用户取消了智能体执行。',
        'User canceled agent execution': '用户取消了智能体执行',
        'Agent execution cancelled.': '智能体执行已取消。',
        'Agent execution cancelled': '智能体执行已取消',
        'Agent execution canceled.': '智能体执行已取消。',
        'Agent execution canceled': '智能体执行已取消',
        'This undo action will not make any code changes.': '此撤销操作不会产生任何代码更改。',
        'This undo action will not make any code changes': '此撤销操作不会产生任何代码更改',
        'Discard Changes': '放弃更改',
        'Discard changes': '放弃更改',
        'Pin Conversation': '置顶对话',
        'Pin conversation': '置顶对话',
        'Unpin Conversation': '取消置顶',
        'Unpin conversation': '取消置顶',
        'Rename Conversation': '重命名对话',
        'Rename conversation': '重命名对话',
        'Delete Conversation': '删除对话',
        'Delete conversation': '删除对话',
        'Export Conversation': '导出对话',
        'Export conversation': '导出对话',
        'Share Conversation': '分享对话',
        'Share conversation': '分享对话',
        'Clear Chat': '清空聊天',
        'Clear chat': '清空聊天',
        'New Conversation in Project': '在项目中新建对话',
        'New conversation in project': '在项目中新建对话',
        'Display Options': '显示选项',
        'Display options': '显示选项',
        'Display Options Menu': '显示选项菜单',
                'Commands': '命令',
        'commands': '命令',
        'Commands...': '命令...',
        'commands...': '命令...',
        'Search for commands...': '搜索命令...',
        'Search for commands': '搜索命令',
        'search for commands...': '搜索命令...',
        'search for commands': '搜索命令',
        'Search commands...': '搜索命令...',
        'Search commands': '搜索命令',
        'Search for files...': '搜索文件...',
        'Search for files': '搜索文件',
        'Search for projects...': '搜索项目...',
        'Search for projects': '搜索项目',
        'Open Keyboard Shortcuts': '打开键盘快捷键',
        'External tools the agent can call via Model Context Protocol.': '智能体可通过模型上下文协议（MCP）调用的外部工具。',
        'External tools the agent can call via Model Context Protocol': '智能体可通过模型上下文协议（MCP）调用的外部工具',
        'Keyboard shortcuts for quick navigation and control.': '快捷键可用于快速导航和控制。',
        'Keyboard shortcuts for quick navigation and control': '快捷键可用于快速导航和控制',
        'Open File Search': '打开文件搜索',
        'Open file search': '打开文件搜索',
        'open file search': '打开文件搜索',
        'NAVIGATION': '导航',
        'Navigation': '导航',
        'navigation': '导航',
        'LAYOUT CONTROLS': '布局控制',
        'Layout Controls': '布局控制',
        'Layout controls': '布局控制',
        'layout controls': '布局控制',
        'LAYOUT': '布局',
        'Layout': '布局',
        'CONTROLS': '控制',
        'Controls': '控制',
        'Toggle Voice Recording': '切换语音录制',
        'Toggle voice recording': '切换语音录制',
        'Start Voice mode': '开启语音模式',
        'Start Voice Mode': '开启语音模式',
        'Start voice mode': '开启语音模式',
        'start voice mode': '开启语音模式',
        'Stop Voice mode': '停止语音模式',
        'Stop Voice Mode': '停止语音模式',
        'Stop voice mode': '停止语音模式',
        'stop voice mode': '停止语音模式',
        'End Voice mode': '结束语音模式',
        'End Voice Mode': '结束语音模式',
        'End voice mode': '结束语音模式',
        'end voice mode': '结束语音模式',
        'Exit Voice mode': '退出语音模式',
        'Exit Voice Mode': '退出语音模式',
        'Exit voice mode': '退出语音模式',
        'exit voice mode': '退出语音模式',
        'Pause Voice mode': '暂停语音模式',
        'Pause Voice Mode': '暂停语音模式',
        'Pause voice mode': '暂停语音模式',
        'pause voice mode': '暂停语音模式',
        'Resume Voice mode': '恢复语音模式',
        'Resume Voice Mode': '恢复语音模式',
        'Resume voice mode': '恢复语音模式',
        'resume voice mode': '恢复语音模式',
        'Voice mode': '语音模式',
        'Voice Mode': '语音模式',
        'voice mode': '语音模式',
        'Find in Pane': '在窗格中查找',
        'Find in pane': '在窗格中查找',
        'Add to Chat/Quote': '添加到聊天/引用',
        'Add to chat/quote': '添加到聊天/引用',
        'Add to Chat': '添加到聊天',
        'Add to chat': '添加到聊天',
        'Give Feedback': '提供反馈',
        'Give feedback': '提供反馈',
        'give feedback': '提供反馈',
        'Feedback Type': '反馈类型',
        'Feedback type': '反馈类型',
        'feedback type': '反馈类型',
        'Bug Report': '问题反馈',
        'Bug report': '问题反馈',
        'bug report': '问题反馈',
        'Feature Request': '功能建议',
        'Feature request': '功能建议',
        'feature request': '功能建议',
        'Auth and Billing': '认证与账单',
        'Auth and billing': '认证与账单',
        'auth and billing': '认证与账单',
        'Remote Control Issue': '远程控制问题',
        'Remote control issue': '远程控制问题',
        'General Feedback': '一般反馈',
        'General feedback': '一般反馈',
        'Description': '描述',
        'description': '描述',
        'Please describe the issue in detail. The more actionable your feedback, the quicker our team can address your request. Some helpful information includes:': '请详细描述该问题。您的反馈越具体可操作，我们的团队越能迅速解决您的请求。有帮助的信息包括：',
        'Please describe the issue in detail. The more actionable your feedback, the quicker our team can address your request. Some helpful information includes': '请详细描述该问题。您的反馈越具体可操作，我们的团队越能迅速解决您的请求。有帮助的信息包括',
        'Steps to reproduce the issue': '重现问题的步骤',
        'Expected behavior': '预期行为',
        'Actual behavior': '实际行为',
        'Any error messages': '任何错误信息',
        'Any relevant information': '任何相关信息',
        'Describe the bug you encountered...': '描述您遇到的错误...',
        'Describe the bug you encountered': '描述您遇到的错误',
        'Steps to Reproduce': '重现步骤',
        'Steps to reproduce': '重现步骤',
        'Please list the steps to reproduce the issue': '请列出重现该问题的步骤',
        'Please list the steps to reproduce the issue...': '请列出重现该问题的步骤...',
        'Attach a screenshot (optional)': '附加屏幕截图（可选）',
        'Attach a screenshot': '附加屏幕截图',
        'Attach Antigravity server logs': '附加 Antigravity 服务器日志',
        'Visit Legal Help to ask for content changes for legal reasons.': '访问法律帮助以因法律原因请求更改内容。',
        'Visit Legal Help to ask for content changes for legal reasons': '访问法律帮助以因法律原因请求更改内容',
        'Visit': '访问',
        'Visit ': '访问 ',
        'Legal Help': '法律帮助',
        'Legal help': '法律帮助',
        'legal help': '法律帮助',
        'to ask for content changes for legal reasons.': '以因法律原因请求更改内容。',
        'to ask for content changes for legal reasons': '以因法律原因请求更改内容',
        ' to ask for content changes for legal reasons.': ' 以因法律原因请求更改内容。',
        ' to ask for content changes for legal reasons': ' 以因法律原因请求更改内容',

        'Open keyboard shortcuts': '打开键盘快捷键',
        'open keyboard shortcuts': '打开键盘快捷键',
        'Toggle Project Selector': '切换项目选择器',
        'Toggle project selector': '切换项目选择器',
        'Toggle Model Selector': '切换模型选择器',
        'Toggle model selector': '切换模型选择器',
        'Toggle Environment Selector': '切换环境选择器',
        'Toggle environment selector': '切换环境选择器',
        'Project Selector': '项目选择器',
        'project selector': '项目选择器',
        'Model Selector': '模型选择器',
        'model selector': '模型选择器',
        'Environment Selector': '环境选择器',
        'environment selector': '环境选择器',
        'Next Aux Pane Tab': '下一个辅助窗格标签页',
        'Next aux pane tab': '下一个辅助窗格标签页',
        'Previous Aux Pane Tab': '上一个辅助窗格标签页',
        'Previous aux pane tab': '上一个辅助窗格标签页',
        'Next Auxiliary Pane Tab': '下一个辅助窗格标签页',
        'Next auxiliary pane tab': '下一个辅助窗格标签页',
        'Previous Auxiliary Pane Tab': '上一个辅助窗格标签页',
        'Previous auxiliary pane tab': '上一个辅助窗格标签页',
        'Next Pane Tab': '下一个窗格标签页',
        'Previous Pane Tab': '上一个窗格标签页',
        'Download Diagnostics': '下载诊断信息',
        'Download diagnostics': '下载诊断信息',
        'download diagnostics': '下载诊断信息',
        'Export Diagnostics': '导出诊断信息',
        'export diagnostics': '导出诊断信息',
        'Toggle Between Light/Dark Themes': '在浅色/深色主题之间切换',
        'Toggle between Light/Dark Themes': '在浅色/深色主题之间切换',
        'Toggle between light/dark themes': '在浅色/深色主题之间切换',
        'Toggle Between Light and Dark Themes': '在浅色与深色主题之间切换',
        'Toggle between light and dark themes': '在浅色与深色主题之间切换',
        'Switch Between Light/Dark Themes': '在浅色/深色主题之间切换',
        'Switch between light/dark themes': '在浅色/深色主题之间切换',
        'Light/Dark Themes': '浅色/深色主题',
        'light/dark themes': '浅色/深色主题',
                'Toggle Maximize Auxiliary Pane': '最大化/还原辅助窗格',
        'Toggle maximize auxiliary pane': '最大化/还原辅助窗格',
        'Toggle Terminal': '切换终端',
        'Toggle terminal': '切换终端',
        'Focus Input': '聚焦输入框',
        'Focus input': '聚焦输入框',
        'Submit Prompt (Alternate to Enter)': '提交提示词（Enter 备用快捷键）',
        'Submit prompt (Alternate to Enter)': '提交提示词（Enter 备用快捷键）',
        'Submit Prompt (alternate to Enter)': '提交提示词（Enter 备用快捷键）',
        'submit prompt (alternate to enter)': '提交提示词（Enter 备用快捷键）',
        'Submit Prompt': '提交提示词',
        'Submit prompt': '提交提示词',
        'submit prompt': '提交提示词',
        'Enter always submits. This adds a second shortcut.': 'Enter 始终为提交。此处可添加第二个快捷键。',
        'Enter always submits. This adds a second shortcut': 'Enter 始终为提交。此处可添加第二个快捷键',
        'Jump to Previous Prompt': '跳转到上一个提示词',
        'Jump to previous prompt': '跳转到上一个提示词',
        'jump to previous prompt': '跳转到上一个提示词',
        'Previous Prompt': '上一个提示词',
        'Previous prompt': '上一个提示词',
        'Jump to Next Prompt': '跳转到下一个提示词',
        'Jump to next prompt': '跳转到下一个提示词',
        'jump to next prompt': '跳转到下一个提示词',
        'Next Prompt': '下一个提示词',
        'Next prompt': '下一个提示词',
        'Pin / Unpin Conversation': '置顶 / 取消置顶对话',
        'Pin / unpin conversation': '置顶 / 取消置顶对话',
        'pin / unpin conversation': '置顶 / 取消置顶对话',
        'Pin / Unpin conversation': '置顶 / 取消置顶对话',
        'Pin/Unpin Conversation': '置顶 / 取消置顶对话',
        'Pin/Unpin conversation': '置顶 / 取消置顶对话',
        'pin/unpin conversation': '置顶 / 取消置顶对话',
        'Pin or Unpin Conversation': '置顶或取消置顶对话',
        'Pin or unpin conversation': '置顶或取消置顶对话',
        'Cancel Generation': '取消生成',
        'Cancel generation': '取消生成',
        'cancel generation': '取消生成',
        'Comment on Selection': '对选区进行批注',
        'Comment on selection': '对选区进行批注',
        'comment on selection': '对选区进行批注',
        'Side Question: Selection': '对选区进行补充提问',
        'Side question: selection': '对选区进行补充提问',
        '补充提问: Selection': '对选区进行补充提问',
        '补充提问: selection': '对选区进行补充提问',
        '补充提问：Selection': '对选区进行补充提问',
        'Selection': '选区',
        'selection': '选区',
        'Terminal: Add to Chat': '终端：添加到聊天',
        'Terminal: add to chat': '终端：添加到聊天',
        'terminal: add to chat': '终端：添加到聊天',
        'Terminal: Select All': '终端：全选',
        'Terminal: select all': '终端：全选',
        'terminal: select all': '终端：全选',
        'Connect to SSH Host...': '连接到 SSH 主机...',
        'Connect to SSH Host…': '连接到 SSH 主机…',
        'Connect to SSH Host': '连接到 SSH 主机',
        'connect to ssh host...': '连接到 SSH 主机...',
        'connect to ssh host…': '连接到 SSH 主机…',
        'connect to ssh host': '连接到 SSH 主机',
        'restore_page 重新打开已关闭的标签页': '重新打开已关闭的标签页',
        'restore_page Reopen Closed Tab': '重新打开已关闭的标签页',
        'Change…': '更改…',
        'change…': '更改…',
        'Change...': '更改...',
        'change...': '更改...',
        'Configure built-in browser, link opening, and browser subagent preferences.': '配置内置浏览器、链接打开方式以及浏览器子智能体偏好。',
        'Configure built-in browser, link opening, and browser subagent preferences': '配置内置浏览器、链接打开方式以及浏览器子智能体偏好',
        'configure built-in browser, link opening, and browser subagent preferences.': '配置内置浏览器、链接打开方式以及浏览器子智能体偏好。',
        'configure built-in browser, link opening, and browser subagent preferences': '配置内置浏览器、链接打开方式以及浏览器子智能体偏好',

        'At Mention Code Block': '@提及代码块',
        'At mention code block': '@提及代码块',
        'at mention code block': '@提及代码块',
        'At-Mention Code Block': '@提及代码块',
        'At-mention code block': '@提及代码块',
        'Mention Code Block': '提及代码块',
        'mention code block': '提及代码块',
        'At Mention': '@提及',
        'At mention': '@提及',
        'at mention': '@提及',
        'At-Mention': '@提及',
        'At-mention': '@提及',
        'New Side Question': '新建补充提问',
        'New side question': '新建补充提问',
        'new side question': '新建补充提问',
        'New Side Questions': '新建补充提问',
        'New side questions': '新建补充提问',
        'Ask a side question without interrupting the main conversation.': '在不中断主对话的情况下提出补充问题。',
        'Ask a side question without interrupting the main conversation': '在不中断主对话的情况下提出补充问题',
        'ask a side question without interrupting the main conversation.': '在不中断主对话的情况下提出补充问题。',
        'ask a side question without interrupting the main conversation': '在不中断主对话的情况下提出补充问题',
        'Ask a side question': '提出补充问题',
        'ask a side question': '提出补充问题',
        'Ask a side question...': '提出补充问题...',
        'Ask a side question…': '提出补充问题…',
        'Close Side Question': '关闭补充提问',
        'Close side question': '关闭补充提问',
        'Open Side Question': '打开补充提问',
        'Open side question': '打开补充提问',
        'Search or enter a URL': '搜索或输入网址',
        'Search or enter a url': '搜索或输入网址',
        'search or enter a url': '搜索或输入网址',
        'Search or enter URL': '搜索或输入网址',
        'Search or enter url': '搜索或输入网址',
        'search or enter url': '搜索或输入网址',
        'Search or enter address': '搜索或输入地址',
        'search or enter address': '搜索或输入地址',
        'Search or enter web address': '搜索或输入网址',
        'search or enter web address': '搜索或输入网址',
        'Search or type a URL': '搜索或输入网址',
        'Search or type URL': '搜索或输入网址',
        'search or type a url': '搜索或输入网址',
        'search or type url': '搜索或输入网址',
        'Search or type web address': '搜索或输入网址',
        'search or type web address': '搜索或输入网址',
        'Enter a URL': '输入网址',
        'Enter a url': '输入网址',
        'Enter URL': '输入网址',
        'Enter url': '输入网址',
        'enter url': '输入网址',

        'Local Checkout': '本地检出',
        'Local checkout': '本地检出',
        'local checkout': '本地检出',
        'Local Checkouts': '本地检出',
        'Local checkouts': '本地检出',
        'Select Environment': '选择环境',
        'Select environment': '选择环境',
        'select environment': '选择环境',
        'Select Environment (Ctrl+.)': '选择环境 (Ctrl+.)',
        'Select environment (Ctrl+.)': '选择环境 (Ctrl+.)',
        'Select Environment (Ctrl+·)': '选择环境 (Ctrl+.)',
        'Select Environment (⌘+.)': '选择环境 (⌘+.)',
        'Select environment (⌘+.)': '选择环境 (⌘+.)',
        'Select Environment (Cmd+.)': '选择环境 (Cmd+.)',
        'Select environment (Cmd+.)': '选择环境 (Cmd+.)',
        'Select Environment...': '选择环境...',
        'Select Environment…': '选择环境…',
        'Select environment...': '选择环境...',
        'Select environment…': '选择环境…',
        'Switch Environment': '切换环境',
        'Switch environment': '切换环境',
        'Switch Environment (Ctrl+.)': '切换环境 (Ctrl+.)',
        'Switch environment (Ctrl+.)': '切换环境 (Ctrl+.)',
        'Change Environment': '更改环境',
        'Change environment': '更改环境',
        'New Environment': '新建环境',
        'New environment': '新建环境',
        'Manage Environments': '管理环境',
        'Manage environments': '管理环境',
        'Current Environment': '当前环境',
        'Current environment': '当前环境',
        'Active Environment': '当前活动环境',
        'Active environment': '当前活动环境',
        'Default Environment': '默认环境',
        'Default environment': '默认环境',

        'Input Box': '输入框',
        'Input box': '输入框',
        'input box': '输入框',
        'Input Box Settings': '输入框设置',
        'Input box settings': '输入框设置',
        'Choose which key sends a message in the chat composer.': '选择在聊天输入框中发送消息的按键。',
        'Choose which key sends a message in the chat composer': '选择在聊天输入框中发送消息的按键',
        'choose which key sends a message in the chat composer.': '选择在聊天输入框中发送消息的按键。',
        'choose which key sends a message in the chat composer': '选择在聊天输入框中发送消息的按键',
        'Choose which key sends a message in the prompt composer.': '选择在提示词输入框中发送消息的按键。',
        'Choose which key sends a message in the prompt composer': '选择在提示词输入框中发送消息的按键',
        'Choose which key sends a message in the composer.': '选择在输入框中发送消息的按键。',
        'Choose which key sends a message in the composer': '选择在输入框中发送消息的按键',

        'Insert into main conversation': '插入到主对话',
        'Insert into main conversation.': '插入到主对话。',
        'Insert into Main Conversation': '插入到主对话',
        'insert into main conversation': '插入到主对话',
        'Insert into main conversation...': '插入到主对话...',
        'Insert into conversation': '插入到对话',
        'Insert into Conversation': '插入到对话',
        'Promote to Conversation': '提升为主对话',
        'Promote to conversation': '提升为主对话',
        'promote to conversation': '提升为主对话',
        'Promote to Main Conversation': '提升为主对话',
        'Promote to main conversation': '提升为主对话',
        'Promote to Chat': '提升为主对话',
        'Promote to chat': '提升为主对话',
        'Pull Requests': '拉取请求',
        'Pull requests': '拉取请求',
        'pull requests': '拉取请求',
        'Pull Request': '拉取请求',
        'Pull request': '拉取请求',
        'Goals': '目标',
        'goals': '目标',
        'Goal': '目标',
        'goal': '目标',
        'Documents': '文档',
        'documents': '文档',
        'Document': '文档',
        'document': '文档',
        'Links': '链接',
        'links': '链接',
        'Link': '链接',
        'link': '链接',
        'Modified Files': '修改的文件',
        'Modified files': '修改的文件',
        'modified files': '修改的文件',
        'Modified File': '修改的文件',
        'Modified file': '修改的文件',
        'Skills Used': '已使用的技能',
        'Skills used': '已使用的技能',
        'skills used': '已使用的技能',
        'Skill Used': '已使用的技能',
        'Skill used': '已使用的技能',
        'Agent terminated due to error': '智能体因错误终止',
        'Agent terminated due to error.': '智能体因错误终止。',
        'Agent Terminated Due to Error': '智能体因错误终止',
        'agent terminated due to error': '智能体因错误终止',
        'Agent terminated': '智能体已终止',
        'Agent Terminated': '智能体已终止',
        'You can prompt the model to try again or start a new conversation if the error persists.': '如果错误持续出现，您可以提示模型重试或开启新对话。',
        'You can prompt the model to try again or start a new conversation if the error persists': '如果错误持续出现，您可以提示模型重试或开启新对话',
        'you can prompt the model to try again or start a new conversation if the error persists.': '如果错误持续出现，您可以提示模型重试或开启新对话。',
        'See our troubleshooting guide for more help.': '请参阅我们的排查指南以获取更多帮助。',
        'See our troubleshooting guide for more help': '请参阅我们的排查指南以获取更多帮助',
        'see our troubleshooting guide for more help.': '请参阅我们的排查指南以获取更多帮助。',
        'troubleshooting guide': '排查指南',
        'Troubleshooting guide': '排查指南',
        'Troubleshooting Guide': '排查指南',
        'See our': '请参阅我们的',
        'see our': '请参阅我们的',
        'for more help.': '以获取更多帮助。',
        'for more help': '以获取更多帮助',
        'Copy debug info': '复制调试信息',
        'Copy Debug Info': '复制调试信息',
        'copy debug info': '复制调试信息',
        'Copy debug information': '复制调试信息',
        'Copy Debug Information': '复制调试信息',

        'SSH Host...': 'SSH 主机...',
        'SSH Host…': 'SSH 主机…',
        'SSH Host': 'SSH 主机',
        'ssh host...': 'SSH 主机...',
        'ssh host…': 'SSH 主机…',
        'ssh host': 'SSH 主机',
        'SSH Hosts...': 'SSH 主机...',
        'SSH Hosts': 'SSH 主机',
        'Select a folder.': '选择文件夹。',
        'Select a folder': '选择文件夹',
        'select a folder.': '选择文件夹。',
        'select a folder': '选择文件夹',
        'Select a directory.': '选择目录。',
        'Select a directory': '选择目录',
        'Create a project on a machine you reach over SSH. It opens in that host\'s own window.': '在通过 SSH 连接的机器上创建项目。它将在该主机独立的窗口中打开。',
        'Create a project on a machine you reach over SSH. It opens in that host\'s own window': '在通过 SSH 连接的机器上创建项目。它将在该主机独立的窗口中打开',
        'create a project on a machine you reach over SSH. It opens in that host\'s own window.': '在通过 SSH 连接的机器上创建项目。它将在该主机独立的窗口中打开。',
        'Create a project on a machine you reach over SSH.': '在通过 SSH 连接的机器上创建项目。',
        'Create a project on a machine you reach over SSH': '在通过 SSH 连接的机器上创建项目',
        'It opens in that host\'s own window.': '它将在该主机独立的窗口中打开。',
        'It opens in that host\'s own window': '它将在该主机独立的窗口中打开',

        'Custom Order': '自定义排序',
        'Custom order': '自定义排序',
        'custom order': '自定义排序',
        'Custom Order >': '自定义排序 >',
        'Custom order >': '自定义排序 >',
        'Display': '显示',
        'display': '显示',
        'Display >': '显示 >',
        'display >': '显示 >',
        'Auto Pin': '自动置顶',
        'Auto pin': '自动置顶',
        'auto pin': '自动置顶',
        'Auto-Pin': '自动置顶',
        'Auto-pin': '自动置顶',
        'Archived Only': '仅已归档',
        'Archived only': '仅已归档',
        'archived only': '仅已归档',
        'Show Archived Only': '仅显示已归档',
        'Show archived only': '仅显示已归档',
        'View Options': '查看选项',
        'View options': '查看选项',
        'Filter and Sort': '筛选与排序',
        'Sort and Filter': '排序与筛选',

        'Decorations': '徽标',
        'decorations': '徽标',
        'Decoration': '徽标',
        'decoration': '徽标',
        'Close Tab': '关闭标签页',
        'Close tab': '关闭标签页',
        'close tab': '关闭标签页',
        'Close Other Tabs': '关闭其他标签页',
        'Close other tabs': '关闭其他标签页',
        'close other tabs': '关闭其他标签页',
        'Close Tabs to the Right': '关闭右侧标签页',
        'Close tabs to the right': '关闭右侧标签页',
        'close tabs to the right': '关闭右侧标签页',
        'Close Tabs to the Left': '关闭左侧标签页',
        'Close tabs to the left': '关闭左侧标签页',
        'close tabs to the left': '关闭左侧标签页',
        'Close Saved Tabs': '关闭已保存标签页',
        'Close saved tabs': '关闭已保存标签页',
        'Close All Tabs': '关闭全部标签页',
        'Close all tabs': '关闭全部标签页',
        'close all tabs': '关闭全部标签页',
        'Close Others': '关闭其他',
        'Close others': '关闭其他',
        'New Tab to the Right': '在右侧新建标签页',
        'New tab to the right': '在右侧新建标签页',
        'Duplicate Tab': '复制标签页',
        'Duplicate tab': '复制标签页',
        'duplicate tab': '复制标签页',
        'Pin Tab': '固定标签页',
        'Pin tab': '固定标签页',
        'pin tab': '固定标签页',
        'Unpin Tab': '取消固定标签页',
        'Unpin tab': '取消固定标签页',
        'unpin tab': '取消固定标签页',
        'Mute Tab': '静音标签页',
        'Mute tab': '静音标签页',
        'mute tab': '静音标签页',
        'Unmute Tab': '取消静音标签页',
        'Unmute tab': '取消静音标签页',
        'unmute tab': '取消静音标签页',
        'Mute Site': '静音网站',
        'Unmute Site': '取消静音网站',
        'Reload Tab': '重新加载标签页',
        'Reload tab': '重新加载标签页',
        'reload tab': '重新加载标签页',
        'Split Tab': '拆分标签页',
        'Split tab': '拆分标签页',
        'Split Tab Right': '向右拆分标签页',
        'Split Tab Down': '向下拆分标签页',
        'Move Tab to New Window': '将标签页移动到新窗口',
        'Move tab to new window': '将标签页移动到新窗口',
        'Move to New Window': '移动到新窗口',
        'Move to new window': '移动到新窗口',
        'move to new window': '移动到新窗口',
        'Add Tab to New Window': '将标签页添加到新窗口',
        'Add tab to new window': '将标签页添加到新窗口',
        'Copy Link Address': '复制链接地址',
        'Copy link address': '复制链接地址',
        'Bookmark Tab': '添加标签页到书签',
        'Bookmark tab': '添加标签页到书签',
        'Bookmark Tab...': '添加标签页到书签...',
        'Bookmark Tab…': '添加标签页到书签…',
        'Bookmark All Tabs...': '将所有标签页加入书签...',
        'Bookmark All Tabs…': '将所有标签页加入书签…',
        'Send Tab to Your Devices': '将标签页发送到您的设备',
        'Send tab to your devices': '将标签页发送到您的设备',
        'Installed plugins': '已安装插件',
        'Installed Plugins': '已安装插件',
        'Plugins Marketplace': '插件市场',
        'All Plugins': '全部插件',
        'All plugins': '全部插件',
        'Tools': '工具',
        'tools': '工具',
        'Uninstall': '卸载',
        'uninstall': '卸载',
        'Install': '安装',
        'install': '安装',
        'Prompts': '提示词',
        'prompts': '提示词',
        'Suggested Prompts': '推荐提示词',
        'Suggested prompts': '推荐提示词',
        'suggested prompts': '推荐提示词',
        'Capabilities': '功能特性',
        'capabilities': '功能特性',
        'No plugins found': '未找到插件',
        'no plugins found': '未找到插件',
        'Search marketplace': '搜索插件市场',
        'search marketplace': '搜索插件市场',
        'Search Marketplace': '搜索插件市场',
        'Plugin Details': '插件详情',
        'Plugin details': '插件详情',
        'Manage Plugin': '管理插件',
        'Manage plugin': '管理插件',
        'Plugin Settings': '插件设置',
        'Plugin settings': '插件设置',
        'Search and retrieve official Google Health API documentation on developers.google.com/health through the Google Health Developer MCP server.': '通过 Google Health Developer MCP 服务搜索并检索 developers.google.com/health 上的官方 Google Health API 文档。',
        'Search and retrieve official Google Health API documentation on developers.google.com/health through the Google Health Developer MCP server': '通过 Google Health Developer MCP 服务搜索并检索 developers.google.com/health 上的官方 Google Health API 文档',
        'Search official Google Home, Matter, and OpenThread documentation and query Cloud-to-cloud user feedback integration diagnostics through the Google Home Developer MCP server.': '通过 Google Home Developer MCP 服务搜索官方 Google Home、Matter 和 OpenThread 文档，并查询云到云（Cloud-to-cloud）用户反馈集成诊断信息。',
        'Search official Google Home, Matter, and OpenThread documentation and query Cloud-to-cloud user feedback integration diagnostics through the Google Home Developer MCP server': '通过 Google Home Developer MCP 服务搜索官方 Google Home、Matter 和 OpenThread 文档，并查询云到云（Cloud-to-cloud）用户反馈集成诊断信息',
        'RDKit cheminformatics, reaction and property tools, plus ChEMBL and PubChem, to work with molecules, their properties, and bioactivity data.': 'RDKit 化学信息学、反应与分子性质分析工具，结合 ChEMBL 和 PubChem 数据库，处理分子结构、化学性质与生物活性数据。',
        'RDKit cheminformatics, reaction and property tools, plus ChEMBL and PubChem, to work with molecules, their properties, and bioactivity data': 'RDKit 化学信息学、反应与分子性质分析工具，结合 ChEMBL 和 PubChem 数据库，处理分子结构、化学性质与生物活性数据',
        'AlphaGenome and major genetics databases to analyze DNA variants, gene regulation, and links between genes and disease.': '基于 AlphaGenome 及主流基因遗传数据库，分析 DNA 变异、基因表达调控以及基因与疾病之间的关联。',
        'AlphaGenome and major genetics databases to analyze DNA variants, gene regulation, and links between genes and disease': '基于 AlphaGenome 及主流基因遗传数据库，分析 DNA 变异、基因表达调控以及基因与疾病之间的关联',
        'Antigravity for science highlights, and an overview of the main science plugins.': 'Antigravity 科学计算与科研工具集锦，以及主流科学类插件概览。',
        'Antigravity for science highlights, and an overview of the main science plugins': 'Antigravity 科学计算与科研工具集锦，以及主流科学类插件概览',
        'Search scientific papers, clinical trials, FDA records, and historical texts.': '检索学术论文、临床试验数据、美国 FDA 备案记录与历史文献。',
        'Search scientific papers, clinical trials, FDA records, and historical texts': '检索学术论文、临床试验数据、美国 FDA 备案记录与历史文献',
        'AlphaFold, 3D visualization tools, and protein databases to explore protein structures, sequences, pathways, and drug interactions.': '基于 AlphaFold、3D 分子可视化工具和蛋白质数据库，探索蛋白质空间结构、序列特征、生物信号通路与药物相互作用。',
        'AlphaFold, 3D visualization tools, and protein databases to explore protein structures, sequences, pathways, and drug interactions': '基于 AlphaFold、3D 分子可视化工具和蛋白质数据库，探索蛋白质空间结构、序列特征、生物信号通路与药物相互作用',
        'Build, test, and manage n8n workflows and Agents through your instance MCP server. Use official skills for node setup, credentials, and debugging.': '通过实例 MCP 服务构建、测试和管理 n8n 工作流与智能体。使用官方技能配置节点、管理凭据并排查故障。',
        'Build, test, and manage n8n workflows and Agents through your instance MCP server. Use official skills for node setup, credentials, and debugging': '通过实例 MCP 服务构建、测试和管理 n8n 工作流与智能体。使用官方技能配置节点、管理凭据并排查故障',
        'Add authentication and user management with Clerk. Skills for setup, frameworks, organizations, billing, webhooks, and testing, plus the Clerk MCP server.': '使用 Clerk 集成用户认证与身份管理。提供适用于环境配置、主流框架、组织权限、订阅计费、Webhooks 和测试的技能，包含 Clerk 官方 MCP 服务。',
        'Add authentication and user management with Clerk. Skills for setup, frameworks, organizations, billing, webhooks, and testing, plus the Clerk MCP server': '使用 Clerk 集成用户认证与身份管理。提供适用于环境配置、主流框架、组织权限、订阅计费、Webhooks 和测试的技能，包含 Clerk 官方 MCP 服务',
        'Connect Antigravity to your ClickUp workspace — manage tasks, track time, and collaborate with your team without switching context.': '将 Antigravity 连接至 ClickUp 工作区——无需切换上下文即可管理任务、跟踪工时并与团队顺畅协作。',
        'Connect Antigravity to your ClickUp workspace — manage tasks, track time, and collaborate with your team without switching context': '将 Antigravity 连接至 ClickUp 工作区——无需切换上下文即可管理任务、跟踪工时并与团队顺畅协作',
        'Build, test, and debug Docusign integrations with developer skills for authentication, template-based signing, envelope status, and troubleshooting.': '构建、测试与调试 Docusign 电子签名集成，提供包含身份认证、模板签署、信封状态查询与错误排查的专业技能。',
        'Build, test, and debug Docusign integrations with developer skills for authentication, template-based signing, envelope status, and troubleshooting': '构建、测试与调试 Docusign 电子签名集成，提供包含身份认证、模板签署、信封状态查询与错误排查的专业技能',
        'Research US case law, statutes, and regulations, plus live dockets from federal and state courts. A Midpage account is required.': '检索美国判例法、成文法规以及联邦与各州法院的实时案件卷宗。需绑定 Midpage 账户。',
        'Research US case law, statutes, and regulations, plus live dockets from federal and state courts. A Midpage account is required': '检索美国判例法、成文法规以及联邦与各州法院的实时案件卷宗。需绑定 Midpage 账户',
        'Skills for integrating the Scandit Data Capture SDK: product selection, docs and implementation guides for barcode scanning, ID capture and smart label capture.': '集成 Scandit 数据捕获 SDK 的专业技能：提供条码扫描、证件识别与智能标签捕获的产品选型、技术文档与实施指南。',
        'Skills for integrating the Scandit Data Capture SDK: product selection, docs and implementation guides for barcode scanning, ID capture and smart label capture': '集成 Scandit 数据捕获 SDK 的专业技能：提供条码扫描、证件识别与智能标签捕获的产品选型、技术文档与实施指南',
        'Run, debug and triage tests on the TestMu AI cloud, plus Kane CLI for browser and mobile test automation and Rook CLI for testing AI agents.': '在 TestMu AI 云端运行、调试和分类测试用例，结合用于浏览器/移动端测试自动化的 Kane CLI 及测试 AI 智能体的 Rook CLI。',
        'Run, debug and triage tests on the TestMu AI cloud, plus Kane CLI for browser and mobile test automation and Rook CLI for testing AI agents': '在 TestMu AI 云端运行、调试和分类测试用例，结合用于浏览器/移动端测试自动化的 Kane CLI 及测试 AI 智能体的 Rook CLI',
        'Build, debug, or review Cloudflare Agents SDK applications using the agents package.': '使用 agents 软件包构建、调试或审查 Cloudflare Agents SDK 应用程序。',
        'Build, debug, or review Cloudflare Agents SDK applications using the agents package': '使用 agents 软件包构建、调试或审查 Cloudflare Agents SDK 应用程序',
        'Build and troubleshoot Cloudflare Basin analytics workflows with Basin Pipelines, Basin Catalog, and Basin SQL. Use for streaming data into R2 Iceberg tables, managing catalogs, or querying those tables; also use for requests using the former Data Platform, Pipelines, R2 Data Catalog, or R2 SQL names.': '使用 Basin Pipelines、Basin Catalog 和 Basin SQL 构建并排查 Cloudflare Basin 分析工作流。支持将数据流式传输至 R2 Iceberg 表、管理数据目录及查询数据表。',
        'Build and troubleshoot Cloudflare Basin analytics workflows with Basin Pipelines, Basin Catalog, and Basin SQL. Use for streaming data into R2 Iceberg tables, managing catalogs, or querying those tables; also use for requests using the former Data Platform, Pipelines, R2 Data Catalog, or R2 SQL names': '使用 Basin Pipelines、Basin Catalog 和 Basin SQL 构建并排查 Cloudflare Basin 分析工作流。支持将数据流式传输至 R2 Iceberg 表、管理数据目录及查询数据表',
        'Cloudflare\'s official cf CLI (beta) for the public Cloudflare API and Workers projects. Use for finding and running Cloudflare commands from the terminal — sign-in and profiles, cf cli search, cf schema, cf deploy/dev/build, resource commands for DNS, zones, D1, KV, and R2 — and for choosing between cf and Wrangler in a project.': '适用于 Cloudflare 公共 API 和 Workers 项目的 Cloudflare 官方 cf CLI（Beta）。用于在终端中查找并运行 Cloudflare 命令（登录配置、架构检索、部署构建及 DNS、D1、KV、R2 资源管理）。',
        'Cloudflare\'s official cf CLI (beta) for the public Cloudflare API and Workers projects. Use for finding and running Cloudflare commands from the terminal — sign-in and profiles, cf cli search, cf schema, cf deploy/dev/build, resource commands for DNS, zones, D1, KV, and R2 — and for choosing between cf and Wrangler in a project': '适用于 Cloudflare 公共 API 和 Workers 项目的 Cloudflare 官方 cf CLI（Beta）。用于在终端中查找并运行 Cloudflare 命令（登录配置、架构检索、部署构建及 DNS、D1、KV、R2 资源管理）',
        'Get a Cloudflare Workers app to a working local request by connecting its bindings, secrets, and initial data, then verifying real application behavior. Use for app setup or onboarding after the project exists; use frameworks-on-cloudflare or cf-cli to create or configure the project, and wrangler or cf-cli for isolated commands.': '通过连接绑定、密钥与初始数据，让 Cloudflare Workers 应用程序达到本地可请求的工作状态，并验证实际应用行为。',
        'Get a Cloudflare Workers app to a working local request by connecting its bindings, secrets, and initial data, then verifying real application behavior. Use for app setup or onboarding after the project exists; use frameworks-on-cloudflare or cf-cli to create or configure the project, and wrangler or cf-cli for isolated commands': '通过连接绑定、密钥与初始数据，让 Cloudflare Workers 应用程序达到本地可请求的工作状态，并验证实际应用行为',
        'Implement or troubleshoot Cloudflare Email Sending and Email Routing integrations and their delivery configuration.': '实现或排查 Cloudflare 邮件发送与邮件路由集成及其邮件递送配置。',
        'Implement or troubleshoot Cloudflare Email Sending and Email Routing integrations and their delivery configuration': '实现或排查 Cloudflare 邮件发送与邮件路由集成及其邮件递送配置',
        'Design, configure, troubleshoot, or review Cloudflare One Zero Trust and SASE deployments. Use cloudflare-one-migrations for migration planning from other vendors. Also use when an agent, script, crawler, or other non-browser client needs to reach a webpage or API protected by Cloudflare Access.': '设计、配置、排查或审查 Cloudflare One Zero Trust 和 SASE 部署。适用于安全策略配置、访问授权及非浏览器客户端访问受保护资源。',
        'Design, configure, troubleshoot, or review Cloudflare One Zero Trust and SASE deployments. Use cloudflare-one-migrations for migration planning from other vendors. Also use when an agent, script, crawler, or other non-browser client needs to reach a webpage or API protected by Cloudflare Access': '设计、配置、排查或审查 Cloudflare One Zero Trust 和 SASE 部署。适用于安全策略配置、访问授权及非浏览器客户端访问受保护资源',
        'Assess and plan migrations from existing VPN, SWG, or SASE platforms to Cloudflare One, including policy mapping, parity gaps, and rollout.': '评估并规划从现有 VPN、SWG 或 SASE 平台迁移至 Cloudflare One，包含策略映射、功能差距与实施方案。',
        'Assess and plan migrations from existing VPN, SWG, or SASE platforms to Cloudflare One, including policy mapping, parity gaps, and rollout': '评估并规划从现有 VPN、SWG 或 SASE 平台迁移至 Cloudflare One，包含策略映射、功能差距与实施方案',
        'Build, debug, or review Cloudflare Durable Objects code for persistent state and coordination.': '构建、调试或审查用于持久状态存储与分布式协调的 Cloudflare Durable Objects 代码。',
        'Build, debug, or review Cloudflare Durable Objects code for persistent state and coordination': '构建、调试或审查用于持久状态存储与分布式协调的 Cloudflare Durable Objects 代码',
        'Build, migrate, and deploy web-framework applications on Cloudflare Workers. Use when a framework project such as Astro, SvelteKit, React Router, TanStack Start, Nuxt, Hono, or a React or Vue SPA targets Cloudflare, or when a framework repository contains Workers deployment configuration.': '在 Cloudflare Workers 上构建、迁移和部署 Web 框架应用（如 Astro、SvelteKit、Nuxt、Hono、React 或 Vue SPA 等）。',
        'Build, migrate, and deploy web-framework applications on Cloudflare Workers. Use when a framework project such as Astro, SvelteKit, React Router, TanStack Start, Nuxt, Hono, or a React or Vue SPA targets Cloudflare, or when a framework repository contains Workers deployment configuration': '在 Cloudflare Workers 上构建、迁移和部署 Web 框架应用（如 Astro、SvelteKit、Nuxt、Hono、React 或 Vue SPA 等）',
        'Build, debug, or review Cloudflare Workers invoked by the Forward action in Gateway HTTP policies, including the GatewayMiddleware entrypoint, Gateway types, context, and continuation.': '构建、调试或审查由 Gateway HTTP 策略中的 Forward 操作调用的 Cloudflare Workers，包含入口点、类型、上下文与流转处理。',
        'Build, debug, or review Cloudflare Workers invoked by the Forward action in Gateway HTTP policies, including the GatewayMiddleware entrypoint, Gateway types, context, and continuation': '构建、调试或审查由 Gateway HTTP 策略中的 Forward 操作调用的 Cloudflare Workers，包含入口点、类型、上下文与流转处理',
        'Build and troubleshoot Cloudflare K2 or K2 Streams durable logs. Use for stream setup, producing from Workers or HTTP, configuring retention and inputs, and consuming through subscriptions.': '构建并排查 Cloudflare K2 或 K2 Streams 持久日志。用于流设置、数据生产与订阅消费。',
        'Build and troubleshoot Cloudflare K2 or K2 Streams durable logs. Use for stream setup, producing from Workers or HTTP, configuring retention and inputs, and consuming through subscriptions': '构建并排查 Cloudflare K2 或 K2 Streams 持久日志。用于流设置、数据生产与订阅消费',
        'Build, migrate, and deploy Next.js apps on Cloudflare Workers with vinext. Use when starting a Next.js project on Cloudflare, moving an existing app to Workers, choosing between vinext and OpenNext, or setting up vinext for Workers. For setup, migration, or deployment, install vinext\'s upstream skills with `npx skills add cloudflare/vinext` if missing, then read and follow the applicable skill and docs.': '使用 vinext 在 Cloudflare Workers 上构建、迁移和部署 Next.js 应用程序。',
        'Build, migrate, and deploy Next.js apps on Cloudflare Workers with vinext. Use when starting a Next.js project on Cloudflare, moving an existing app to Workers, choosing between vinext and OpenNext, or setting up vinext for Workers. For setup, migration, or deployment, install vinext\'s upstream skills with `npx skills add cloudflare/vinext` if missing, then read and follow the applicable skill and docs': '使用 vinext 在 Cloudflare Workers 上构建、迁移和部署 Next.js 应用程序',
        'Migrate Cloudflare Sandbox apps from stable @cloudflare/sandbox to @cloudflare/sandbox@next (SDK 1.0 preview). Use sandbox-next for apps already on the preview.': '将 Cloudflare Sandbox 应用从稳定版 @cloudflare/sandbox 迁移至 @cloudflare/sandbox@next（SDK 1.0 预览版）。',
        'Migrate Cloudflare Sandbox apps from stable @cloudflare/sandbox to @cloudflare/sandbox@next (SDK 1.0 preview). Use sandbox-next for apps already on the preview': '将 Cloudflare Sandbox 应用从稳定版 @cloudflare/sandbox 迁移至 @cloudflare/sandbox@next（SDK 1.0 预览版）',
        'Build or maintain Cloudflare Sandbox apps on @cloudflare/sandbox@next (SDK 1.0 preview). Use sandbox-migrate-to-next when porting a stable app.': '基于 @cloudflare/sandbox@next（SDK 1.0 预览版）构建或维护 Cloudflare Sandbox 应用。',
        'Build or maintain Cloudflare Sandbox apps on @cloudflare/sandbox@next (SDK 1.0 preview). Use sandbox-migrate-to-next when porting a stable app': '基于 @cloudflare/sandbox@next（SDK 1.0 预览版）构建或维护 Cloudflare Sandbox 应用',
        'Build or maintain Cloudflare Sandbox apps on the stable @cloudflare/sandbox package. Use sandbox-next for preview apps and sandbox-migrate-to-next for stable-to-preview migrations.': '基于稳定版 @cloudflare/sandbox 软件包构建或维护 Cloudflare Sandbox 应用。',
        'Build or maintain Cloudflare Sandbox apps on the stable @cloudflare/sandbox package. Use sandbox-next for preview apps and sandbox-migrate-to-next for stable-to-preview migrations': '基于稳定版 @cloudflare/sandbox 软件包构建或维护 Cloudflare Sandbox 应用',
        'Set up, repair, or migrate to Cloudflare Turnstile bot verification in an existing frontend and backend, including server-side Siteverify.': '在现有前端和后端中设置、修复或迁移至 Cloudflare Turnstile 机器人验证服务（包含服务端 Siteverify 验证）。',
        'Set up, repair, or migrate to Cloudflare Turnstile bot verification in an existing frontend and backend, including server-side Siteverify': '在现有前端和后端中设置、修复或迁移至 Cloudflare Turnstile 机器人验证服务（包含服务端 Siteverify 验证）',
        'Audit, diagnose, or optimize website loading and interaction performance, Core Web Vitals, and Lighthouse performance scores.': '审计、诊断或优化网站加载与交互性能、核心 Web 指标（CWV）以及 Lighthouse 性能评分。',
        'Audit, diagnose, or optimize website loading and interaction performance, Core Web Vitals, and Lighthouse performance scores': '审计、诊断或优化网站加载与交互性能、核心 Web 指标（CWV）以及 Lighthouse 性能评分',
        'Cloudflare Workers best practices for production applications. Use when writing, reviewing, or configuring Workers.': '适用于生产环境应用程序的 Cloudflare Workers 最佳实践指南。在编写、审查或配置 Workers 时使用。',
        'Cloudflare Workers best practices for production applications. Use when writing, reviewing, or configuring Workers': '适用于生产环境应用程序的 Cloudflare Workers 最佳实践指南。在编写、审查或配置 Workers 时使用',
        'Run, inspect, and debug Cloudflare Workers during local development with cf dev, wrangler dev, or the Cloudflare Vite plugin, using Local Explorer to read and seed binding data and query local traces and logs. Also routes production debugging to Workers observability. Use for debugging requests whether or not the project uses Wrangler.': '在本地开发期间使用 cf dev、wrangler dev 或 Cloudflare Vite 插件运行、检查并调试 Cloudflare Workers，支持读取绑定数据并查询本地跟踪日志。',
        'Run, inspect, and debug Cloudflare Workers during local development with cf dev, wrangler dev, or the Cloudflare Vite plugin, using Local Explorer to read and seed binding data and query local traces and logs. Also routes production debugging to Workers observability. Use for debugging requests whether or not the project uses Wrangler': '在本地开发期间使用 cf dev、wrangler dev 或 Cloudflare Vite 插件运行、检查并调试 Cloudflare Workers，支持读取绑定数据并查询本地跟踪日志',
        'Profile or debug CPU usage and memory allocation in deployed Cloudflare Workers and Durable Objects. Then use this information to optimize your code.': '分析或调试已部署的 Cloudflare Workers 和 Durable Objects 中的 CPU 使用率与内存分配，并针对性优化代码。',
        'Profile or debug CPU usage and memory allocation in deployed Cloudflare Workers and Durable Objects. Then use this information to optimize your code': '分析或调试已部署的 Cloudflare Workers 和 Durable Objects 中的 CPU 使用率与内存分配，并针对性优化代码',
        'Run or troubleshoot Wrangler CLI commands in projects that have a wrangler.jsonc, wrangler.json, or wrangler.toml file, including local development, Previews, deployment, and resource management. For new projects and projects without a Wrangler configuration file, use the cf CLI instead.': '在包含配置文件的项目中运行或排查 Wrangler CLI 命令，涵盖本地开发、预览、部署与资源管理。',
        'Run or troubleshoot Wrangler CLI commands in projects that have a wrangler.jsonc, wrangler.json, or wrangler.toml file, including local development, Previews, deployment, and resource management. For new projects and projects without a Wrangler configuration file, use the cf CLI instead': '在包含配置文件的项目中运行或排查 Wrangler CLI 命令，涵盖本地开发、预览、部署与资源管理',
        '**STOP AND VERIFY**: Before running any command or tool that results in irreversible data loss, you MUST obtain explicit user consent.\nWhen in doubt, ask. It is better to wait for confirmation than to accidentally delete production data or critical project assets.\nUse this for:\n- SQL: DROP TABLE/VIEW/SCHEMA/DATABASE, TRUNCATE, or broad DELETE (missing WHERE or using 1=1).\n- Cloud Storage: gsutil rm or gcloud storage rm targeting production data or critical buckets.\n- Infrastructure: gcloud projects delete, deleting Spanner/BigQuery/Dataproc resources, deleting secrets, or KMS key destruction.': '防止意外数据丢失：在执行可能导致不可逆数据丢失的命令（DROP/TRUNCATE、删除云存储桶、销毁密钥等）前必须获取用户明确授权。',
        '**STOP AND VERIFY**: Before running any command or tool that results in irreversible data loss, you MUST obtain explicit user consent.\nWhen in doubt, ask. It is better to wait for confirmation than to accidentally delete production data or critical project assets.\nUse this for:\n- SQL: DROP TABLE/VIEW/SCHEMA/DATABASE, TRUNCATE, or broad DELETE (missing WHERE or using 1=1).\n- Cloud Storage: gsutil rm or gcloud storage rm targeting production data or critical buckets.\n- Infrastructure: gcloud projects delete, deleting Spanner/BigQuery/Dataproc resources, deleting secrets, or KMS key destruction': '防止意外数据丢失：在执行可能导致不可逆数据丢失的命令（DROP/TRUNCATE、删除云存储桶、销毁密钥等）前必须获取用户明确授权',
        'Leverages BigQuery\'s built-in machine learning and GenAI capabilities for advanced data analytics. Use when you need to write SQL queries that perform time-series forecasting, predict values, detect outliers or anomalies, find key drivers, perform semantic search or vector search, classify text, calculate similarity, summarize content, translate language, evaluate models, filter by semantic conditions, measure the causal effect of an intervention, compute correlations between columns, generate descriptive statistics and table distribution profiles, detect change points or structural breaks, extract trend or seasonality components, or leverage generative AI capabilities in BigQuery. Do not use for general BigQuery dataset, table, or job management requests.': '利用 BigQuery 内置的机器学习与生成式 AI 能力进行高级数据分析、时序预测、语义/向量检索与模型推理。',
        'Leverages BigQuery\'s built-in machine learning and GenAI capabilities for advanced data analytics. Use when you need to write SQL queries that perform time-series forecasting, predict values, detect outliers or anomalies, find key drivers, perform semantic search or vector search, classify text, calculate similarity, summarize content, translate language, evaluate models, filter by semantic conditions, measure the causal effect of an intervention, compute correlations between columns, generate descriptive statistics and table distribution profiles, detect change points or structural breaks, extract trend or seasonality components, or leverage generative AI capabilities in BigQuery. Do not use for general BigQuery dataset, table, or job management requests': '利用 BigQuery 内置的机器学习与生成式 AI 能力进行高级数据分析、时序预测、语义/向量检索与模型推理',
        'Generates Python code using BigQuery DataFrames (BigFrames). Use by default for any Python data task involving BigQuery, including data processing, analysis, and machine learning. Don\'t use for SQL-first workflows or the google-cloud-bigquery client library — use bigquery-basics.': '使用 BigQuery DataFrames (BigFrames) 生成 Python 数据分析、处理与机器学习代码。',
        'Generates Python code using BigQuery DataFrames (BigFrames). Use by default for any Python data task involving BigQuery, including data processing, analysis, and machine learning. Don\'t use for SQL-first workflows or the google-cloud-bigquery client library — use bigquery-basics': '使用 BigQuery DataFrames (BigFrames) 生成 Python 数据分析、处理与机器学习代码',
        'Discovers and inspects BigQuery Data Transfer Service (DTS) configurations. Use this to identify existing ingestion pipelines and extract datasource or transfer config metadata for data pipelines. Use when a user asks for ingestion scenarios while building or managing data pipelines or when a user asks to "ingest" or "add" data that may already be managed by a DTS transfer.': '发现并检查 BigQuery 数据传输服务 (DTS) 配置，提取数据源与传输元数据。',
        'Discovers and inspects BigQuery Data Transfer Service (DTS) configurations. Use this to identify existing ingestion pipelines and extract datasource or transfer config metadata for data pipelines. Use when a user asks for ingestion scenarios while building or managing data pipelines or when a user asks to "ingest" or "add" data that may already be managed by a DTS transfer': '发现并检查 BigQuery 数据传输服务 (DTS) 配置，提取数据源与传输元数据',
        'Provides an end-to-end journey for authoring a BigQuery property graph from your tables or from a model document/diagram (an ER diagram, an ontology, a semantic model): dataset discovery, candidate relationships verified against the data, a readable plan, and `CREATE PROPERTY GRAPH` DDL with schema best practices and semantic measures/dimensions, plus an opt-in verification suite for the landed graph. Use when creating or replacing a property graph, authoring a graph from a dataset or a document, or verifying relationships or suspicious edge counts. Don\'t use for querying an existing graph, for non-BigQuery graph databases, or for drawing/rendering diagrams.': '从现有数据表或模型图构建端到端的 BigQuery 属性图 (Property Graph)，包含关系验证与 DDL 生成。',
        'Provides an end-to-end journey for authoring a BigQuery property graph from your tables or from a model document/diagram (an ER diagram, an ontology, a semantic model): dataset discovery, candidate relationships verified against the data, a readable plan, and `CREATE PROPERTY GRAPH` DDL with schema best practices and semantic measures/dimensions, plus an opt-in verification suite for the landed graph. Use when creating or replacing a property graph, authoring a graph from a dataset or a document, or verifying relationships or suspicious edge counts. Don\'t use for querying an existing graph, for non-BigQuery graph databases, or for drawing/rendering diagrams': '从现有数据表或模型图构建端到端的 BigQuery 属性图 (Property Graph)，包含关系验证与 DDL 生成',
        'Provides guidelines and best practices for querying BigQuery property graphs and semantic graphs: native GQL (Graph Query Language) pattern matching, multi-hop and variable-length paths, aggregation, top-N, path extraction, output formatting (graph visualization with TO_JSON vs tabular), GRAPH_TABLE relational SQL integration, and semantic graph querying via the GRAPH_EXPAND TVF with starting-node view selection and AGG() measures. Also covers hybrid semantic search, combining `VECTOR_SEARCH` candidate generation with graph traversal when a node carries an embedding-backed property. Use when querying graph topology, node/edge connections, paths, or semantic measures over an existing BigQuery graph. Don\'t use for Cypher or non-BigQuery graph databases, or for creating/modifying a graph schema.': '编写高效的 BigQuery 属性图与语义图查询指南（原生 GQL 模式匹配、多跳路径遍历、向量搜索与图遍历结合等）。',
        'Provides guidelines and best practices for querying BigQuery property graphs and semantic graphs: native GQL (Graph Query Language) pattern matching, multi-hop and variable-length paths, aggregation, top-N, path extraction, output formatting (graph visualization with TO_JSON vs tabular), GRAPH_TABLE relational SQL integration, and semantic graph querying via the GRAPH_EXPAND TVF with starting-node view selection and AGG() measures. Also covers hybrid semantic search, combining `VECTOR_SEARCH` candidate generation with graph traversal when a node carries an embedding-backed property. Use when querying graph topology, node/edge connections, paths, or semantic measures over an existing BigQuery graph. Don\'t use for Cypher or non-BigQuery graph databases, or for creating/modifying a graph schema': '编写高效的 BigQuery 属性图与语义图查询指南（原生 GQL 模式匹配、多跳路径遍历、向量搜索与图遍历结合等）',
        'Provides data-retrieval best practices, tool selection guidance, and performant SQL query syntax for BigQuery telemetry across INFORMATION_SCHEMA, Cloud Monitoring, and the REST API. Use when the telemetry to fetch is already known, selecting telemetry tools, writing performant INFORMATION_SCHEMA queries, retrieving telemetry for diagnosing single-job performance bottlenecks, investigating slot contention, job concurrency and queue latency, analyzing reservation capacity, utilization and autoscaling saturation, or auditing capacity-based and on-demand compute and storage resource billable usage. Don\'t use for root-cause diagnosis or symptom troubleshooting when the cause is unknown (use bigquery-troubleshooting first), or for writing or optimizing business logic SQL (use bigquery-optimization).': '跨 INFORMATION_SCHEMA、Cloud Monitoring 和 REST API 获取 BigQuery 遥测数据的最佳实践与高性能查询语法。',
        'Provides data-retrieval best practices, tool selection guidance, and performant SQL query syntax for BigQuery telemetry across INFORMATION_SCHEMA, Cloud Monitoring, and the REST API. Use when the telemetry to fetch is already known, selecting telemetry tools, writing performant INFORMATION_SCHEMA queries, retrieving telemetry for diagnosing single-job performance bottlenecks, investigating slot contention, job concurrency and queue latency, analyzing reservation capacity, utilization and autoscaling saturation, or auditing capacity-based and on-demand compute and storage resource billable usage. Don\'t use for root-cause diagnosis or symptom troubleshooting when the cause is unknown (use bigquery-troubleshooting first), or for writing or optimizing business logic SQL (use bigquery-optimization)': '跨 INFORMATION_SCHEMA、Cloud Monitoring 和 REST API 获取 BigQuery 遥测数据的最佳实践与高性能查询语法',
        'Provides workflows to optimize BigQuery environments (capacity planning, editions), storage assets (partitioning, clustering, storage lifecycles, billing models), and SQL queries. Use when optimizing cost, modeling Edition migrations, rightsizing reservations, evaluating logical vs. physical storage, designing table partitioning/clustering, generating table DDL, migrating unpartitioned tables, managing partition expiration, optimizing individual SQL queries, or evaluating acceleration structures (search indexes, materialized views, BI Engine).\nDo not use for raw usage reporting (use bigquery-observability), query execution plan analysis, error troubleshooting, or diagnosing why a specific job was slow (use bigquery-troubleshooting).': '优化 BigQuery 环境（算力规划、版本选择）、存储资产（分区、聚类、生命周期）与 SQL 查询性能与成本。',
        'Provides workflows to optimize BigQuery environments (capacity planning, editions), storage assets (partitioning, clustering, storage lifecycles, billing models), and SQL queries. Use when optimizing cost, modeling Edition migrations, rightsizing reservations, evaluating logical vs. physical storage, designing table partitioning/clustering, generating table DDL, migrating unpartitioned tables, managing partition expiration, optimizing individual SQL queries, or evaluating acceleration structures (search indexes, materialized views, BI Engine).\nDo not use for raw usage reporting (use bigquery-observability), query execution plan analysis, error troubleshooting, or diagnosing why a specific job was slow (use bigquery-troubleshooting)': '优化 BigQuery 环境（算力规划、版本选择）、存储资产（分区、聚类、生命周期）与 SQL 查询性能与成本',
        'Provides diagnostic workflows and step-by-step root-cause analysis procedures for actively broken, failing, or slow BigQuery jobs, execution graph and query plan stage bottlenecks, system performance issues, or unexpectedly expensive workloads. Use when interpreting symptoms, isolating bottlenecks, diagnosing cost spikes (on-demand query spend, capacity slot autoscaling, storage growth), execution graph stages or substep variables, identifying root causes, and determining remediation steps. Don\'t use for writing or optimizing SQL, proactive capacity planning, or storage layout design (use bigquery-optimization), or when the user already knows which telemetry they want and just needs the query (use bigquery-observability).': '针对运行失败、缓慢或异常昂贵的 BigQuery 作业提供诊断排查工作流、执行图阶段瓶颈分析与根本原因排查。',
        'Provides diagnostic workflows and step-by-step root-cause analysis procedures for actively broken, failing, or slow BigQuery jobs, execution graph and query plan stage bottlenecks, system performance issues, or unexpectedly expensive workloads. Use when interpreting symptoms, isolating bottlenecks, diagnosing cost spikes (on-demand query spend, capacity slot autoscaling, storage growth), execution graph stages or substep variables, identifying root causes, and determining remediation steps. Don\'t use for writing or optimizing SQL, proactive capacity planning, or storage layout design (use bigquery-optimization), or when the user already knows which telemetry they want and just needs the query (use bigquery-observability)': '针对运行失败、缓慢或异常昂贵的 BigQuery 作业提供诊断排查工作流、执行图阶段瓶颈分析与根本原因排查',
        'Provisions instances and tables, designs performant schemas, and queries data in Bigtable. Use when designing Bigtable row keys, configuring column families, writing SQL queries or client library code (Java, Go, Python) for Bigtable, or diagnosing performance/hotspotting issues. Also use when provisioning Bigtable clusters using gcloud or cbt CLIs. Don\'t use for generic Cloud SQL administration.': '在 Bigtable 中预配实例与表、设计高性能行键模式并查询数据，排查性能热点。',
        'Provisions instances and tables, designs performant schemas, and queries data in Bigtable. Use when designing Bigtable row keys, configuring column families, writing SQL queries or client library code (Java, Go, Python) for Bigtable, or diagnosing performance/hotspotting issues. Also use when provisioning Bigtable clusters using gcloud or cbt CLIs. Don\'t use for generic Cloud SQL administration': '在 Bigtable 中预配实例与表、设计高性能行键模式并查询数据，排查性能热点',
        'Guides users through discovering their database requirements, recommends a Google Cloud database product or migration destination based on a recommendation matrix, and assists in database creation. Use when a user asks \'What database service should I use?\', \'Help me pick a database\', asks which Google Cloud database to migrate or onboard a workload to, or wants to create a new database on Google Cloud. Don\'t use for general Google Cloud maintenance, managing existing databases, or troubleshooting active Database Migration Service (DMS) jobs.': '梳理数据库业务需求，根据推荐矩阵推荐 Google Cloud 数据库产品并辅助完成创建。',
        'Guides users through discovering their database requirements, recommends a Google Cloud database product or migration destination based on a recommendation matrix, and assists in database creation. Use when a user asks \'What database service should I use?\', \'Help me pick a database\', asks which Google Cloud database to migrate or onboard a workload to, or wants to create a new database on Google Cloud. Don\'t use for general Google Cloud maintenance, managing existing databases, or troubleshooting active Database Migration Service (DMS) jobs': '梳理数据库业务需求，根据推荐矩阵推荐 Google Cloud 数据库产品并辅助完成创建',
        'Configures (or reconfigures) the Google Cloud Data Agent Kit (DAK) plugin by checking gcloud and ADC credentials, collecting the GCP project ID, region, and services, and running its bundled `dak-setup` script. Use this proactively and without waiting to be asked whenever a SessionStart hook or any other system/context message reports that the Data Agent Kit plugin is not configured, is missing configuration, or needs to be reconfigured. Also use it whenever the user mentions setting up, configuring, reconfiguring, or changing the project, region, or service integrations for the Data Agent Kit or DAK plugin — even if they phrase it casually, like "dak isn\'t working" or "I want to enable more GCP service integrations".': '配置 Google Cloud Data Agent Kit (DAK) 插件，验证凭据并设置项目 ID、区域及服务集成。',
        'Configures (or reconfigures) the Google Cloud Data Agent Kit (DAK) plugin by checking gcloud and ADC credentials, collecting the GCP project ID, region, and services, and running its bundled `dak-setup` script. Use this proactively and without waiting to be asked whenever a SessionStart hook or any other system/context message reports that the Data Agent Kit plugin is not configured, is missing configuration, or needs to be reconfigured. Also use it whenever the user mentions setting up, configuring, reconfiguring, or changing the project, region, or service integrations for the Data Agent Kit or DAK plugin — even if they phrase it casually, like "dak isn\'t working" or "I want to enable more GCP service integrations"': '配置 Google Cloud Data Agent Kit (DAK) 插件，验证凭据并设置项目 ID、区域及服务集成',
        'Automated data quality and transformation capabilities for Dataform/dbt/BigQuery pipelines. Processes data sourced from BigQuery or Cloud Storage (GCS), applying best practices for data ingestion, movement, schema mapping, and comprehensive data cleaning.': '适用于 Dataform/dbt/BigQuery 流水线的自动化数据质量、模式映射与清洗转换。',
        'Automated data quality and transformation capabilities for Dataform/dbt/BigQuery pipelines. Processes data sourced from BigQuery or Cloud Storage (GCS), applying best practices for data ingestion, movement, schema mapping, and comprehensive data cleaning': '适用于 Dataform/dbt/BigQuery 流水线的自动化数据质量、模式映射与清洗转换',
        'Expertise in generating clean, correct, and efficient Dataform pipeline code for BigQuery ELT. Use this when creating or modifying Dataform pipelines, actions, or source declarations, when Dataform, SQLX, or BigQuery are mentioned in a transformation, when data needs to be ingested from GCS into BigQuery via Dataform, or when setting up a new Dataform project or configuring workflow_settings.yaml.': '为 BigQuery ELT 数据转换生成干净、规范且高效的 Dataform (SQLX) 流水线代码。',
        'Expertise in generating clean, correct, and efficient Dataform pipeline code for BigQuery ELT. Use this when creating or modifying Dataform pipelines, actions, or source declarations, when Dataform, SQLX, or BigQuery are mentioned in a transformation, when data needs to be ingested from GCS into BigQuery via Dataform, or when setting up a new Dataform project or configuring workflow_settings.yaml': '为 BigQuery ELT 数据转换生成干净、规范且高效的 Dataform (SQLX) 流水线代码',
        'Expert guidance for creating, modifying, and optimizing dbt pipelines for BigQuery. Use this skill whenever user asks for generating or modifying a dbt model or project. Activate this skill when the user - Creates, modifies, or troubleshoots **dbt models or pipelines** - Needs to **optimize SQL** within a dbt project - Is **setting up a new dbt project** or configuring existing one': '为 BigQuery 创建、修改和优化 dbt 数据流水线与模型',
        'Finds and inspects data assets within Google Cloud.\nRelevant when any of the following conditions are true:\n  1. The user request involves finding, exploring, or inspecting data assets\n     in Google Cloud, such as:\n       - BigQuery datasets, tables, or views\n       - BigLake catalog or tables\n       - Spanner instances, databases or tables\n       - etc.\n  2. You need to retrieve the schema, metadata, or governance policies for a\n     GCP data asset.\n  3. You have a keyword or topic (e.g., "sales data") but lack the specific\n     table or resource ID.\n  4. You are attempting to find data using `bq ls`, as this skill offers a\n     superior approach.\nDon\'t use when:\n  - Assets are outside Google Cloud': '在 Google Cloud 中查找与检查数据资产（BigQuery、BigLake、Spanner 等），获取模式与元数据',
        'Enforces resource attribution for CLI commands. Use this skill whenever you are running `bq` or `gcloud` commands via `run_command`. It ensures mandatory labeling for supported `bq` operations while avoiding invalid flags on read-only commands.': '为 CLI 命令强制执行资源归属与标签策略，确保合规操作。',
        'Enforces resource attribution for CLI commands. Use this skill whenever you are running `bq` or `gcloud` commands via `run_command`. It ensures mandatory labeling for supported `bq` operations while avoiding invalid flags on read-only commands': '为 CLI 命令强制执行资源归属与标签策略，确保合规操作',
        'Sets up Google Cloud Lakehouse federated catalogs to remote Iceberg REST Catalogs. Currently supported catalogs: Databricks Unity, AWS Glue. Supported clouds hosting those catalogs: GCP, AWS. The primary use case is connecting to remote data to query it from GCP engines (BigQuery, Spark). Examples of when to use this: "federate my lakehouse catalog to databricks", "query data in databricks", "query data in s3", "connect to aws glue". Do NOT use for direct remote database SQL execution (e.g., Databricks SQL) or managing remote clusters and infrastructure (e.g., Databricks clusters, AWS Glue jobs).': '配置 Google Cloud Lakehouse 联合目录以连接远程 Iceberg REST Catalog（如 Databricks Unity、AWS Glue）。',
        'Sets up Google Cloud Lakehouse federated catalogs to remote Iceberg REST Catalogs. Currently supported catalogs: Databricks Unity, AWS Glue. Supported clouds hosting those catalogs: GCP, AWS. The primary use case is connecting to remote data to query it from GCP engines (BigQuery, Spark). Examples of when to use this: "federate my lakehouse catalog to databricks", "query data in databricks", "query data in s3", "connect to aws glue". Do NOT use for direct remote database SQL execution (e.g., Databricks SQL) or managing remote clusters and infrastructure (e.g., Databricks clusters, AWS Glue jobs)': '配置 Google Cloud Lakehouse 联合目录以连接远程 Iceberg REST Catalog（如 Databricks Unity、AWS Glue）',
        'Provides expert guidance for troubleshooting Cloud Composer (Apache Airflow) and Orchestration pipelines. Use this skill when the user asks to generate Root Cause Analysis (RCA), troubleshoot or fix a failed pipeline, DAG in Composer environment and generate RCA report.': '针对 Cloud Composer (Apache Airflow) 环境与失败 DAG 流水线提供故障排查与根本原因分析 (RCA)。',
        'Provides expert guidance for troubleshooting Cloud Composer (Apache Airflow) and Orchestration pipelines. Use this skill when the user asks to generate Root Cause Analysis (RCA), troubleshoot or fix a failed pipeline, DAG in Composer environment and generate RCA report': '针对 Cloud Composer (Apache Airflow) 环境与失败 DAG 流水线提供故障排查与根本原因分析 (RCA)',
        'Primary entry point for building, managing, and orchestrating data pipelines on Google Cloud. Guides users to the appropriate skill for dbt, Dataflow (Apache Beam), Dataform, Spark (Dataproc Serverless), BigQuery Data Transfer Service (DTS) or orchestration pipeline using Cloud Composer. Clarify requirements and resolve ambiguity for creating, updating and running data pipelines.': '在 Google Cloud 上构建、管理与编排数据流水线（dbt、Dataflow、Dataform、Spark、Composer 等）的主入口。',
        'Primary entry point for building, managing, and orchestrating data pipelines on Google Cloud. Guides users to the appropriate skill for dbt, Dataflow (Apache Beam), Dataform, Spark (Dataproc Serverless), BigQuery Data Transfer Service (DTS) or orchestration pipeline using Cloud Composer. Clarify requirements and resolve ambiguity for creating, updating and running data pipelines': '在 Google Cloud 上构建、管理与编排数据流水线（dbt、Dataflow、Dataform、Spark、Composer 等）的主入口',
        'Guides the authoring and validation of Apache Airflow DAGs for Managed Service for Apache Airflow (MSAA; formerly Cloud Composer). Covers environment context discovery, Airflow 2 vs 3 compatibility, authoring best practices, and local/remote validation processes. Use when creating or extending an Airflow DAG. Don\'t use when authoring Python code unrelated to Airflow DAGs.': '为托管 Apache Airflow 服务 (MSAA / Cloud Composer) 编写并验证 Airflow DAG，兼顾版本兼容性与验证流程。',
        'Guides the authoring and validation of Apache Airflow DAGs for Managed Service for Apache Airflow (MSAA; formerly Cloud Composer). Covers environment context discovery, Airflow 2 vs 3 compatibility, authoring best practices, and local/remote validation processes. Use when creating or extending an Airflow DAG. Don\'t use when authoring Python code unrelated to Airflow DAGs': '为托管 Apache Airflow 服务 (MSAA / Cloud Composer) 编写并验证 Airflow DAG，兼顾版本兼容性与验证流程',
        'Provides guidance for migrating Apache Airflow DAGs in Managed Service for Apache Airflow (MSAA; formerly Cloud Composer). Covers migration to Airflow 2.11.1 (MSAA Gen 2 and 3) and Airflow 3 (MSAA Gen 3), including environment inspection, GCS download/upload and scanning patterns for breaking changes.': '为托管 Apache Airflow 服务提供 DAG 迁移指引（迁移至 Airflow 2.11+ 或 Airflow 3）。',
        'Provides guidance for migrating Apache Airflow DAGs in Managed Service for Apache Airflow (MSAA; formerly Cloud Composer). Covers migration to Airflow 2.11.1 (MSAA Gen 2 and 3) and Airflow 3 (MSAA Gen 3), including environment inspection, GCS download/upload and scanning patterns for breaking changes': '为托管 Apache Airflow 服务提供 DAG 迁移指引（迁移至 Airflow 2.11+ 或 Airflow 3）',
        'Provides recommendations and best practices for creating, configuring, tuning and optimizing Managed Service for Apache Airflow (MSAA, Cloud Composer) environments. Use when the user asks for guidance, recommendations, or best practices on configuring Cloud Composer, scaling Airflow environments, preventing workload restarts, or analyzing system health.': '创建、配置、调优与优化托管 Apache Airflow 环境的最佳实践与配置建议。',
        'Provides recommendations and best practices for creating, configuring, tuning and optimizing Managed Service for Apache Airflow (MSAA, Cloud Composer) environments. Use when the user asks for guidance, recommendations, or best practices on configuring Cloud Composer, scaling Airflow environments, preventing workload restarts, or analyzing system health': '创建、配置、调优与优化托管 Apache Airflow 环境的最佳实践与配置建议',
        'This skill helps the agent generate or update orchestration pipeline definitions for Google Cloud Composer to initialize orchestration pipeline or update the orchestration definition for orchestration of various data pipelines, like dbt pipelines, notebooks, Spark jobs, Dataform, Python scripts, Vertex AI custom jobs, Machine Learning training, or inline BigQuery SQL queries. This skill also helps deploy and trigger orchestration pipelines.': '为 Google Cloud Composer 生成或更新各种数据流水线的作业编排管道定义并触发执行。',
        'This skill helps the agent generate or update orchestration pipeline definitions for Google Cloud Composer to initialize orchestration pipeline or update the orchestration definition for orchestration of various data pipelines, like dbt pipelines, notebooks, Spark jobs, Dataform, Python scripts, Vertex AI custom jobs, Machine Learning training, or inline BigQuery SQL queries. This skill also helps deploy and trigger orchestration pipelines': '为 Google Cloud Composer 生成或更新各种数据流水线的作业编排管道定义并触发执行',
        'Provides expert guidance for troubleshooting Google Cloud Spark and Dataproc workloads (Dataproc Serverless batches and standard Dataproc clusters), and inspecting, streaming, searching, tailing, or summarizing Spark driver outputs and event logs in Cloud Storage. Use when the user asks to debug, troubleshoot, diagnose, or perform Root Cause Analysis (RCA) on failed Spark jobs, PySpark batches, or Spark event logs.': '排查 Google Cloud Spark 和 Dataproc 工作负载故障，诊断分析 Spark 运行日志与事件。',
        'Provides expert guidance for troubleshooting Google Cloud Spark and Dataproc workloads (Dataproc Serverless batches and standard Dataproc clusters), and inspecting, streaming, searching, tailing, or summarizing Spark driver outputs and event logs in Cloud Storage. Use when the user asks to debug, troubleshoot, diagnose, or perform Root Cause Analysis (RCA) on failed Spark jobs, PySpark batches, or Spark event logs': '排查 Google Cloud Spark 和 Dataproc 工作负载故障，诊断分析 Spark 运行日志与事件',
        'Ensures proper Python dependency management, avoiding global `pip install` and\nadhering to project-specific tooling.\n\nUse this skill if any of the following are true:\n  1. Attempting to run `pip install {package_name}`.\n  2. Python packages or dependencies need to be added or modified.\n  3. Initiating a new Python project.\n  4. Installing missing packages inside a notebook or Python project.\n  5. Generating Python code that includes `import` statements for third-party libraries.\n  6. Before executing Python scripts via the terminal to ensure the correct virtual environment is active.': '规范管理 Python 项目依赖项，避免全局 pip 安装并遵循项目特定虚拟环境规范。',
        'Ensures proper Python dependency management, avoiding global `pip install` and\nadhering to project-specific tooling.\n\nUse this skill if any of the following are true:\n  1. Attempting to run `pip install {package_name}`.\n  2. Python packages or dependencies need to be added or modified.\n  3. Initiating a new Python project.\n  4. Installing missing packages inside a notebook or Python project.\n  5. Generating Python code that includes `import` statements for third-party libraries.\n  6. Before executing Python scripts via the terminal to ensure the correct virtual environment is active': '规范管理 Python 项目依赖项，避免全局 pip 安装并遵循项目特定虚拟环境规范',
        'CRITICAL RULE: You MUST use this skill whenever the task involves any machine learning tasks or data analysis.\nUse this skill if the user\'s prompt or requirements mention any of the following:\n  * Clustering\n  * Classification\n  * Regression\n  * Time series forecasting\n  * Statistical testing\n  * Model comparison\n  * ML\n  * Data analysis\n\nSQL/BigQuery ML HANDOFF: If the user requires a SQL solution, use this skill to dictate the ANALYSIS STEPS (e.g., markdown analysis cells, visualization logic), but defer to `bigquery` for all SQL syntax.': '机器学习与高级数据分析（聚类、分类、回归、时序预测、统计检验）的最佳实践规范。',
        'CRITICAL RULE: You MUST use this skill whenever the task involves any machine learning tasks or data analysis.\nUse this skill if the user\'s prompt or requirements mention any of the following:\n  * Clustering\n  * Classification\n  * Regression\n  * Time series forecasting\n  * Statistical testing\n  * Model comparison\n  * ML\n  * Data analysis\n\nSQL/BigQuery ML HANDOFF: If the user requires a SQL solution, use this skill to dictate the ANALYSIS STEPS (e.g., markdown analysis cells, visualization logic), but defer to `bigquery` for all SQL syntax': '机器学习与高级数据分析（聚类、分类、回归、时序预测、统计检验）的最佳实践规范',
        'Mandatory Step 0 pre-flight check for regional Google Cloud MCP servers (e.g. Dataproc) before using MCP tools or falling back to gcloud/bq CLI. Use whenever interacting with Dataproc clusters, Spark batches, jobs, sessions, or regional GCP resources. Fixes regional MCP servers whose endpoint URL still has an unreplaced $GCP_REGION / ${REGION} placeholder across Claude Code, Codex, and Antigravity. Trigger: an expected mcp__*_{service}_* tool is missing entirely (not just failing), or a call to one fails/hangs on a malformed host. Check via ToolSearch/deferred-tools listing before falling back to gcloud/bq CLI. Asks the user for a region, patches the live MCP config file(s), and tells the user how to restart without losing session context.': '区域性 Google Cloud MCP 服务（如 Dataproc）连接前的区域配置检查与修复。',
        'Mandatory Step 0 pre-flight check for regional Google Cloud MCP servers (e.g. Dataproc) before using MCP tools or falling back to gcloud/bq CLI. Use whenever interacting with Dataproc clusters, Spark batches, jobs, sessions, or regional GCP resources. Fixes regional MCP servers whose endpoint URL still has an unreplaced $GCP_REGION / ${REGION} placeholder across Claude Code, Codex, and Antigravity. Trigger: an expected mcp__*_{service}_* tool is missing entirely (not just failing), or a call to one fails/hangs on a malformed host. Check via ToolSearch/deferred-tools listing before falling back to gcloud/bq CLI. Asks the user for a region, patches the live MCP config file(s), and tells the user how to restart without losing session context': '区域性 Google Cloud MCP 服务（如 Dataproc）连接前的区域配置检查与修复',
        'Guides the process of analyzing, mapping, and documenting transformations between source and target schemas for any database, data warehouse, or data platform. Focuses exclusively on creating a high-fidelity mapping plan (Mapping Manifesto). Used when initiating an ETL, ELT, or data integration task with schema mapping specification for multiple tables (i.e. more than 3 tables) before writing code. Do NOT use this skill for basic SQL generation without mapping requirements, or when the user already has a complete mapping specification.': '在跨数据库或数据平台进行 ETL/ELT 时分析、映射并记录源模式与目标模式之间的转换映射清单。',
        'Guides the process of analyzing, mapping, and documenting transformations between source and target schemas for any database, data warehouse, or data platform. Focuses exclusively on creating a high-fidelity mapping plan (Mapping Manifesto). Used when initiating an ETL, ELT, or data integration task with schema mapping specification for multiple tables (i.e. more than 3 tables) before writing code. Do NOT use this skill for basic SQL generation without mapping requirements, or when the user already has a complete mapping specification': '在跨数据库或数据平台进行 ETL/ELT 时分析、映射并记录源模式与目标模式之间的转换映射清单',
        'Skill for converting an installed Firebase Extension (or extension source) into a standalone Cloud Functions for Firebase codebase or publishable npm package, including V1 to V2 trigger upgrades, lifecycle hooks, and declarative security': '将已安装的 Firebase Extension 转换为独立的 Cloud Functions 代码库或 npm 包',
        'Official skill for integrating Firebase AI Logic (Gemini API) into web applications. Covers setup, multimodal inference, structured output, and security.': '将 Firebase AI 逻辑 (Gemini API) 集成到 Web 应用程序中（多模态推理、结构化输出等）。',
        'Official skill for integrating Firebase AI Logic (Gemini API) into web applications. Covers setup, multimodal inference, structured output, and security': '将 Firebase AI 逻辑 (Gemini API) 集成到 Web 应用程序中（多模态推理、结构化输出等）',
        'Deploys and manages full-stack web applications (Next.js, Angular) with Server-Side Rendering (SSR) using Firebase App Hosting. Use when deploying Next.js/Angular apps, configuring apphosting.yaml or firebase.json apphosting blocks, managing secrets, setting up GitHub CI/CD, or configuring Blaze billing requirements. Don\'t use for classic static web hosting, Auth, Firestore, Crashlytics, or Xcode.': '使用 Firebase App Hosting 部署并管理具有服务端渲染 (SSR) 的现代化全栈 Web 应用（Next.js、Angular）。',
        'Deploys and manages full-stack web applications (Next.js, Angular) with Server-Side Rendering (SSR) using Firebase App Hosting. Use when deploying Next.js/Angular apps, configuring apphosting.yaml or firebase.json apphosting blocks, managing secrets, setting up GitHub CI/CD, or configuring Blaze billing requirements. Don\'t use for classic static web hosting, Auth, Firestore, Crashlytics, or Xcode': '使用 Firebase App Hosting 部署并管理具有服务端渲染 (SSR) 的现代化全栈 Web 应用（Next.js、Angular）',
        'Guide for setting up and using Firebase Authentication. Use this skill when the user\'s app requires user sign-in, user management, or secure data access using auth rules.': '配置与使用 Firebase Authentication 实现用户身份验证与安全访问管理。',
        'Guide for setting up and using Firebase Authentication. Use this skill when the user\'s app requires user sign-in, user management, or secure data access using auth rules': '配置与使用 Firebase Authentication 实现用户身份验证与安全访问管理',
        'Provides foundational Firebase CLI setup, CLI installation, version checks (`firebase-tools@latest --version`), CLI login (including --no-localhost), project creation, project selection (`firebase use`), and app config file downloads (`google-services.json`, `GoogleService-Info.plist`). Use ONLY for CLI login, project creation/switching, or downloading app config files. Don\'t use for Firebase Hosting deploy, Firestore, Auth, App Hosting, Data Connect, Crashlytics, or Remote Config.': 'Firebase CLI 基础设置、CLI 登录、项目切换及下载客户端配置文件。',
        'Provides foundational Firebase CLI setup, CLI installation, version checks (`firebase-tools@latest --version`), CLI login (including --no-localhost), project creation, project selection (`firebase use`), and app config file downloads (`google-services.json`, `GoogleService-Info.plist`). Use ONLY for CLI login, project creation/switching, or downloading app config files. Don\'t use for Firebase Hosting deploy, Firestore, Auth, App Hosting, Data Connect, Crashlytics, or Remote Config': 'Firebase CLI 基础设置、CLI 登录、项目切换及下载客户端配置文件',
        'Comprehensive guide for Firebase Crashlytics, including provisioning and SDK usage. Use this skill when the user needs help setting up Crashlytics, adding crash reporting, or using the Crashlytics SDK in their application.': '在应用程序中配置与使用 Firebase Crashlytics 崩溃报告 SDK。',
        'Comprehensive guide for Firebase Crashlytics, including provisioning and SDK usage. Use this skill when the user needs help setting up Crashlytics, adding crash reporting, or using the Crashlytics SDK in their application': '在应用程序中配置与使用 Firebase Crashlytics 崩溃报告 SDK',
        'Builds and deploys Firebase SQL Connect (aka Firebase Data Connect) backends with PostgreSQL securely. Use when designing schemas with tables and relations, writing authorized queries and mutations, configuring real-time data updates, or generating type-safe SDKs. Use when you need a relational database with Firebase, or when the user mentions SQL Connect or Data Connect.': '构建并部署基于 PostgreSQL 的安全 Firebase SQL Connect (Data Connect) 后端服务。',
        'Builds and deploys Firebase SQL Connect (aka Firebase Data Connect) backends with PostgreSQL securely. Use when designing schemas with tables and relations, writing authorized queries and mutations, configuring real-time data updates, or generating type-safe SDKs. Use when you need a relational database with Firebase, or when the user mentions SQL Connect or Data Connect': '构建并部署基于 PostgreSQL 的安全 Firebase SQL Connect (Data Connect) 后端服务',
        'Write and organize unit tests for functions, methods, and classes using `package:test`. Use when creating new logic or fixing bugs to ensure code remains correct and regression-free.': '使用 package:test 为函数、方法和类编写并组织单元测试。',
        'Write and organize unit tests for functions, methods, and classes using `package:test`. Use when creating new logic or fixing bugs to ensure code remains correct and regression-free': '使用 package:test 为函数、方法和类编写并组织单元测试',
        'Architectural patterns, entrypoint structure, exit codes, stream routing, and subprocess spawning for Dart command-line interface (CLI) applications. Use when building CLI tools, console utilities, scripts, argument parsing with `package:args` (ArgParser or CommandRunner), handling exit codes, configuring executables in pubspec.yaml, spawning Dart subprocesses, or compiling native CLI binaries. Don\'t use for Flutter UI widgets, web applications, or standalone HTTP backend servers.': 'Dart 命令行工具 (CLI) 的架构模式、入口结构、退出代码与参数解析最佳实践。',
        'Architectural patterns, entrypoint structure, exit codes, stream routing, and subprocess spawning for Dart command-line interface (CLI) applications. Use when building CLI tools, console utilities, scripts, argument parsing with `package:args` (ArgParser or CommandRunner), handling exit codes, configuring executables in pubspec.yaml, spawning Dart subprocesses, or compiling native CLI binaries. Don\'t use for Flutter UI widgets, web applications, or standalone HTTP backend servers': 'Dart 命令行工具 (CLI) 的架构模式、入口结构、退出代码与参数解析最佳实践',
        'Collect coverage using the coverage packge and create an LCOV report': '使用 coverage 包采集测试覆盖率并生成 LCOV 报告',
        'Uses get_runtime_errors and lsp to fetch an active stack trace, locate the failing line, apply a fix, and verify resolution via hot_reload.': '分析运行时堆栈信息、定位出错代码行、应用修复并通过热重载验证。',
        'Uses get_runtime_errors and lsp to fetch an active stack trace, locate the failing line, apply a fix, and verify resolution via hot_reload': '分析运行时堆栈信息、定位出错代码行、应用修复并通过热重载验证',
        'Define and generate mock objects for external dependencies using `package:mockito` and `build_runner`. Use when unit testing classes that depend on complex external services like APIs or databases.': '使用 package:mockito 和 build_runner 为外部复杂依赖生成模拟对象 (Mock)。',
        'Define and generate mock objects for external dependencies using `package:mockito` and `build_runner`. Use when unit testing classes that depend on complex external services like APIs or databases': '使用 package:mockito 和 build_runner 为外部复杂依赖生成模拟对象 (Mock)',
        'Replace the usage of `expect` and similar functions from `package:matcher`\nto `package:checks` equivalents.': '将测试中的 package:matcher (expect) 迁移至 package:checks 断言语法。',
        'Replace the usage of `expect` and similar functions from `package:matcher`\nto `package:checks` equivalents': '将测试中的 package:matcher (expect) 迁移至 package:checks 断言语法',
        'Workflow for fixing package version conflicts. Use this when `pub get` fails due to incompatible package versions.': '排查并解决 pub get 过程中的包版本冲突问题。',
        'Workflow for fixing package version conflicts. Use this when `pub get` fails due to incompatible package versions': '排查并解决 pub get 过程中的包版本冲突问题',
        'Execute `dart analyze` to identify warnings and errors, and use `dart fix --apply` to automatically resolve mechanical lint issues. Use during development to ensure code quality and before committing changes.': '执行 dart analyze 检查警告与错误，并使用 dart fix 自动修复常见代码规范问题。',
        'Execute `dart analyze` to identify warnings and errors, and use `dart fix --apply` to automatically resolve mechanical lint issues. Use during development to ensure code quality and before committing changes': '执行 dart analyze 检查警告与错误，并使用 dart fix 自动修复常见代码规范问题',
        'Guides agents in compiling and packaging C/C++ source code into dynamic or static libraries (Code Assets) using Dart\'s Native Assets hook system (via hook/build.dart and hook/link.dart utilizing package:hooks and package:native_toolchain_c). Use when a user asks to: \'setup native assets\', \'compile C/C++ source code\', \'bundle dynamic libraries\', \'build native C code\', \'link native assets\', \'implement build.dart or link.dart hooks\', or \'integrate C/C++ interop in Dart/Flutter\'. Helps agents avoid manual toolchain orchestration and configures secure hash-validated binary downloads or advanced linker tree-shaking with package:record_use mapping.': '使用 Dart 原生资产钩子系统将 C/C++ 源代码编译打包为动态或静态库。',
        'Guides agents in compiling and packaging C/C++ source code into dynamic or static libraries (Code Assets) using Dart\'s Native Assets hook system (via hook/build.dart and hook/link.dart utilizing package:hooks and package:native_toolchain_c). Use when a user asks to: \'setup native assets\', \'compile C/C++ source code\', \'bundle dynamic libraries\', \'build native C code\', \'link native assets\', \'implement build.dart or link.dart hooks\', or \'integrate C/C++ interop in Dart/Flutter\'. Helps agents avoid manual toolchain orchestration and configures secure hash-validated binary downloads or advanced linker tree-shaking with package:record_use mapping': '使用 Dart 原生资产钩子系统将 C/C++ 源代码编译打包为动态或静态库',
        'How to inject external code examples into Dartdoc using the {@example} directive, and how to filter those files using #hide, #region, and #endregion tags.': '在 Dartdoc 中通过 @example 指令注入并筛选外部代码示例。',
        'How to inject external code examples into Dartdoc using the {@example} directive, and how to filter those files using #hide, #region, and #endregion tags': '在 Dartdoc 中通过 @example 指令注入并筛选外部代码示例',
        'Guide agents to use `package:ffigen` to automatically generate FFI bindings instead of writing them manually. Use this skill when a task involves writing new FFI bindings, extending C/Objective-C/Swift integrations, or replacing hand-crafted `dart:ffi` setups.': '使用 package:ffigen 自动生成 C/Objective-C/Swift 的 FFI 绑定代码。',
        'Guide agents to use `package:ffigen` to automatically generate FFI bindings instead of writing them manually. Use this skill when a task involves writing new FFI bindings, extending C/Objective-C/Swift integrations, or replacing hand-crafted `dart:ffi` setups': '使用 package:ffigen 自动生成 C/Objective-C/Swift 的 FFI 绑定代码',
        'Cross-platform file and directory path manipulation, segment splitting, extension extraction, and context conversion using `package:path` and `package:file`. Use when writing, inspecting, joining, splitting, or refactoring file paths, directory names, or extensions, or replacing raw string path operations (`.split(\'/\')`, `\'$dir/$file\'`, `.endsWith(\'.ext\')`, `.replaceAll(\'\\\\\', \'/\')`). Don\'t use for HTTP network URI routing, database query strings, or non-path string processing.': '使用 package:path 和 package:file 进行跨平台文件与目录路径操作。',
        'Cross-platform file and directory path manipulation, segment splitting, extension extraction, and context conversion using `package:path` and `package:file`. Use when writing, inspecting, joining, splitting, or refactoring file paths, directory names, or extensions, or replacing raw string path operations (`.split(\'/\')`, `\'$dir/$file\'`, `.endsWith(\'.ext\')`, `.replaceAll(\'\\\\\', \'/\')`). Don\'t use for HTTP network URI routing, database query strings, or non-path string processing': '使用 package:path 和 package:file 进行跨平台文件与目录路径操作',
        'Applies Dart 3 pattern matching, switch expressions, and destructuring idiomatically to validate data schemas, handle algebraic data types, and decompose control flow. Use when refactoring complex if-else chains, parsing polymorphic JSON or API responses, destructuring Lists, URI/path segments, String.split() tokens, Records, or Maps, or enforcing exhaustiveness on sealed classes. Don\'t use for simple boolean conditions, single-variable type promotion (use `is`), or basic collection filtering.': '运用 Dart 3 模式匹配、switch 表达式与解构特性编写清晰的数据校验与流转代码。',
        'Applies Dart 3 pattern matching, switch expressions, and destructuring idiomatically to validate data schemas, handle algebraic data types, and decompose control flow. Use when refactoring complex if-else chains, parsing polymorphic JSON or API responses, destructuring Lists, URI/path segments, String.split() tokens, Records, or Maps, or enforcing exhaustiveness on sealed classes. Don\'t use for simple boolean conditions, single-variable type promotion (use `is`), or basic collection filtering': '运用 Dart 3 模式匹配、switch 表达式与解构特性编写清晰的数据校验与流转代码',
        'Help users write syntactically and semantically correct primary constructors in Dart, and migrate/use the new constructor syntax, empty-body semicolon syntax, in-body initializer list syntax, and abbreviated concise constructor syntax.': '编写和迁移到语法规范的 Dart 主构造函数及紧凑语法。',
        'Help users write syntactically and semantically correct primary constructors in Dart, and migrate/use the new constructor syntax, empty-body semicolon syntax, in-body initializer list syntax, and abbreviated concise constructor syntax': '编写和迁移到语法规范的 Dart 主构造函数及紧凑语法',
        'Rules and formatting guidelines for writing Dart /// API documentation and doc comments. Use when documenting Dart code, writing doc comments for any Dart declaration (libraries, classes, methods, variables, etc.), or when instructed to follow the Effective Dart documentation guidelines.': '遵循 Effective Dart 规范为 Dart 声明编写规范的 /// API 文档注释。',
        'Rules and formatting guidelines for writing Dart /// API documentation and doc comments. Use when documenting Dart code, writing doc comments for any Dart declaration (libraries, classes, methods, variables, etc.), or when instructed to follow the Effective Dart documentation guidelines': '遵循 Effective Dart 规范为 Dart 声明编写规范的 /// API 文档注释',
        'Configures Flutter Driver for app interaction and converts MCP actions into permanent integration tests. Use when adding integration testing to a project, exploring UI components via MCP, or automating user flows with the integration_test package.': '配置 Flutter Driver 与 integration_test 编写并执行端到端集成测试。',
        'Configures Flutter Driver for app interaction and converts MCP actions into permanent integration tests. Use when adding integration testing to a project, exploring UI components via MCP, or automating user flows with the integration_test package': '配置 Flutter Driver 与 integration_test 编写并执行端到端集成测试',
        'Adds interactive widget previews to the project using the previews.dart system. Use when creating new UI components or updating existing screens to ensure consistent design and interactive testing.': '使用 previews.dart 系统为项目添加交互式组件预览。',
        'Adds interactive widget previews to the project using the previews.dart system. Use when creating new UI components or updating existing screens to ensure consistent design and interactive testing': '使用 previews.dart 系统为项目添加交互式组件预览',
        'Implement a component-level test using `WidgetTester` to verify UI rendering and user interactions (tapping, scrolling, entering text). Use when validating that a specific widget displays correct data and responds to events as expected.': '使用 WidgetTester 编写组件级别测试以验证 UI 渲染与用户交互。',
        'Implement a component-level test using `WidgetTester` to verify UI rendering and user interactions (tapping, scrolling, entering text). Use when validating that a specific widget displays correct data and responds to events as expected': '使用 WidgetTester 编写组件级别测试以验证 UI 渲染与用户交互',
        'Architects a Flutter application using the recommended layered approach (UI, Logic, Data). Use when structuring a new project or refactoring for scalability.': '使用推荐的分层架构（UI、Logic、Data）设计 Flutter 应用程序。',
        'Architects a Flutter application using the recommended layered approach (UI, Logic, Data). Use when structuring a new project or refactoring for scalability': '使用推荐的分层架构（UI、Logic、Data）设计 Flutter 应用程序',


                'Leverages BigQuery\'s built-in machine learning and GenAI capabilities': '利用 BigQuery 内置的机器学习与生成式 AI 能力进行高级数据分析与模型构建。',
        'Leverages BigQuery\'s built-in machine learning and GenAI capabilities.': '利用 BigQuery 内置的机器学习与生成式 AI 能力进行高级数据分析与模型构建。',
        'Generates Python code using BigQuery DataFrames (BigFrames). Use by default for any Python data task involving BigQuery, including data processing, analysis, and machine learning. Don\'t use for SQL-first workflows or the google-cloud-bigquery client library — use bigquery-basics.': '使用 BigQuery DataFrames (BigFrames) 生成 Python 代码，用于数据处理、分析和机器学习。',
        'Generates Python code using BigQuery DataFrames (BigFrames). Use by default for any Python data task involving BigQuery, including data processing, analysis, and machine learning. Don\'t use for SQL-first workflows or the google-cloud-bigquery client library — use bigquery-basics': '使用 BigQuery DataFrames (BigFrames) 生成 Python 代码，用于数据处理、分析和机器学习',
        'Provides an end-to-end journey for authoring a BigQuery property graph from your tables or from a model document/diagram (an ER diagram, an ontology, a semantic model): dataset discovery, candidate relationships verified against the data, a readable plan, and `CREATE PROPERTY GRAPH` DDL with schema best practices and semantic measures/dimensions, plus an opt-in verification suite for the landed graph. Use when creating or replacing a property graph, authoring a graph from a dataset or a document, or verifying relationships or suspicious edge counts. Don\'t use for querying an existing graph, for non-BigQuery graph databases, or for drawing/rendering diagrams.': '从数据表或模型图构建 BigQuery 属性图（Property Graph），包含关系验证与 DDL 生成。',
        'Provides an end-to-end journey for authoring a BigQuery property graph from your tables or from a model document/diagram (an ER diagram, an ontology, a semantic model): dataset discovery, candidate relationships verified against the data, a readable plan, and `CREATE PROPERTY GRAPH` DDL with schema best practices and semantic measures/dimensions, plus an opt-in verification suite for the landed graph. Use when creating or replacing a property graph, authoring a graph from a dataset or a document, or verifying relationships or suspicious edge counts. Don\'t use for querying an existing graph, for non-BigQuery graph databases, or for drawing/rendering diagrams': '从数据表或模型图构建 BigQuery 属性图（Property Graph），包含关系验证与 DDL 生成',
        'Provides guidelines and best practices for querying BigQuery property graphs and semantic graphs: native GQL (Graph Query Language) pattern matching, multi-hop and variable-length paths, aggregation, top-N, path extraction, output formatting (graph visualization with TO_JSON vs tabular), GRAPH_TABLE relational SQL integration, and semantic graph querying via the GRAPH_EXPAND TVF with starting-node view selection and AGG() measures. Also covers hybrid semantic search, combining `VECTOR_SEARCH` candidate generation with graph traversal when a node carries an embedding-backed property. Use when querying graph topology, node/edge connections, paths, or semantic measures over an existing BigQuery graph. Don\'t use for Cypher or non-BigQuery graph databases, or for creating/modifying a graph schema.': '使用 GQL 语法查询 BigQuery 属性图和语义图，支持多跳路径、聚合与语义扩展检索。',
        'Provides guidelines and best practices for querying BigQuery property graphs and semantic graphs: native GQL (Graph Query Language) pattern matching, multi-hop and variable-length paths, aggregation, top-N, path extraction, output formatting (graph visualization with TO_JSON vs tabular), GRAPH_TABLE relational SQL integration, and semantic graph querying via the GRAPH_EXPAND TVF with starting-node view selection and AGG() measures. Also covers hybrid semantic search, combining `VECTOR_SEARCH` candidate generation with graph traversal when a node carries an embedding-backed property. Use when querying graph topology, node/edge connections, paths, or semantic measures over an existing BigQuery graph. Don\'t use for Cypher or non-BigQuery graph databases, or for creating/modifying a graph schema': '使用 GQL 语法查询 BigQuery 属性图和语义图，支持多跳路径、聚合与语义扩展检索',
        'Provides data-retrieval best practices, tool selection guidance, and': 'BigQuery 遥测数据检索最佳实践，查询 INFORMATION_SCHEMA 与监控指标以诊断作业与槽位瓶颈。',
        'Provides data-retrieval best practices, tool selection guidance, and.': 'BigQuery 遥测数据检索最佳实践，查询 INFORMATION_SCHEMA 与监控指标以诊断作业与槽位瓶颈。',
        'Provides workflows to optimize BigQuery environments (capacity planning,': '优化 BigQuery 环境（容量规划、版本）、存储资产（分区、聚类）与 SQL 查询性能与成本。',
        'Provides workflows to optimize BigQuery environments (capacity planning,.': '优化 BigQuery 环境（容量规划、版本）、存储资产（分区、聚类）与 SQL 查询性能与成本。',
        'Provides diagnostic workflows and step-by-step root-cause analysis': 'BigQuery 异常作业、执行图阶段瓶颈、系统性能问题及突发成本激增的诊断与排查工作流。',
        'Provides diagnostic workflows and step-by-step root-cause analysis.': 'BigQuery 异常作业、执行图阶段瓶颈、系统性能问题及突发成本激增的诊断与排查工作流。',
        'Provisions instances and tables, designs performant schemas, and queries data in Bigtable. Use when designing Bigtable row keys, configuring column families, writing SQL queries or client library code (Java, Go, Python) for Bigtable, or diagnosing performance/hotspotting issues. Also use when provisioning Bigtable clusters using gcloud or cbt CLIs. Don\'t use for generic Cloud SQL administration.': '配置 Bigtable 实例与表结构，设计高性能行键（Row Key），编写多语言客户端代码与 SQL 查询。',
        'Provisions instances and tables, designs performant schemas, and queries data in Bigtable. Use when designing Bigtable row keys, configuring column families, writing SQL queries or client library code (Java, Go, Python) for Bigtable, or diagnosing performance/hotspotting issues. Also use when provisioning Bigtable clusters using gcloud or cbt CLIs. Don\'t use for generic Cloud SQL administration': '配置 Bigtable 实例与表结构，设计高性能行键（Row Key），编写多语言客户端代码与 SQL 查询',
        'Guides users through discovering their database requirements, recommends a': '梳理数据库业务需求，根据推荐矩阵推荐 Google Cloud 数据库产品并辅助完成创建或迁移。',
        'Guides users through discovering their database requirements, recommends a.': '梳理数据库业务需求，根据推荐矩阵推荐 Google Cloud 数据库产品并辅助完成创建或迁移。',
        'Sets up Google Cloud Lakehouse federated catalogs to remote Iceberg REST Catalogs. Currently supported catalogs: Databricks Unity, AWS Glue. Supported clouds hosting those catalogs: GCP, AWS. The primary use case is connecting to remote data to query it from GCP engines (BigQuery, Spark). Examples of when to use this: "federate my lakehouse catalog to databricks", "query data in databricks", "query data in s3", "connect to aws glue". Do NOT use for direct remote database SQL execution (e.g., Databricks SQL) or managing remote clusters and infrastructure (e.g., Databricks clusters, AWS Glue jobs).': '配置 Google Cloud Lakehouse 联合目录以连接远程 Iceberg REST Catalog（如 Databricks Unity、AWS Glue）。',
        'Sets up Google Cloud Lakehouse federated catalogs to remote Iceberg REST Catalogs. Currently supported catalogs: Databricks Unity, AWS Glue. Supported clouds hosting those catalogs: GCP, AWS. The primary use case is connecting to remote data to query it from GCP engines (BigQuery, Spark). Examples of when to use this: "federate my lakehouse catalog to databricks", "query data in databricks", "query data in s3", "connect to aws glue". Do NOT use for direct remote database SQL execution (e.g., Databricks SQL) or managing remote clusters and infrastructure (e.g., Databricks clusters, AWS Glue jobs)': '配置 Google Cloud Lakehouse 联合目录以连接远程 Iceberg REST Catalog（如 Databricks Unity、AWS Glue）',
        '"Provides expert guidance for troubleshooting Google Cloud Spark and Dataproc workloads (Dataproc Serverless batches and standard Dataproc clusters), and inspecting, streaming, searching, tailing, or summarizing Spark driver outputs and event logs in Cloud Storage. Use when the user asks to debug, troubleshoot, diagnose, or perform Root Cause Analysis (RCA) on failed Spark jobs, PySpark batches, or Spark event logs."': 'Google Cloud Dataproc 与 Spark 作业故障排查、事件日志检索与根因分析。',
        '"Provides expert guidance for troubleshooting Google Cloud Spark and Dataproc workloads (Dataproc Serverless batches and standard Dataproc clusters), and inspecting, streaming, searching, tailing, or summarizing Spark driver outputs and event logs in Cloud Storage. Use when the user asks to debug, troubleshoot, diagnose, or perform Root Cause Analysis (RCA) on failed Spark jobs, PySpark batches, or Spark event logs.".': 'Google Cloud Dataproc 与 Spark 作业故障排查、事件日志检索与根因分析。',
        'Mandatory Step 0 pre-flight check for regional Google Cloud MCP servers (e.g. Dataproc) before using MCP tools or falling back to gcloud/bq CLI.': '区域级 Google Cloud MCP 服务（如 Dataproc）配置检查与区域参数修复指南。',
        'Mandatory Step 0 pre-flight check for regional Google Cloud MCP servers (e.g. Dataproc) before using MCP tools or falling back to gcloud/bq CLI': '区域级 Google Cloud MCP 服务（如 Dataproc）配置检查与区域参数修复指南',
        'Guides the process of analyzing, mapping, and documenting transformations between source and target schemas for any database, data warehouse, or data platform. Focuses exclusively on creating a high-fidelity mapping plan (Mapping Manifesto).': '在多表 ETL/ELT 与数据集成任务中分析、映射并记录源模式与目标模式之间的转换规则。',
        'Guides the process of analyzing, mapping, and documenting transformations between source and target schemas for any database, data warehouse, or data platform. Focuses exclusively on creating a high-fidelity mapping plan (Mapping Manifesto)': '在多表 ETL/ELT 与数据集成任务中分析、映射并记录源模式与目标模式之间的转换规则',
        'Deploys and manages full-stack web applications (Next.js, Angular) with Server-Side Rendering (SSR) using Firebase App Hosting. Use when deploying Next.js/Angular apps, configuring apphosting.yaml or firebase.json apphosting blocks, managing secrets, setting up GitHub CI/CD, or configuring Blaze billing requirements. Don\'t use for classic static web hosting, Auth, Firestore, Crashlytics, or Xcode.': '使用 Firebase App Hosting 部署和管理 Next.js、Angular 等全栈服务端渲染 (SSR) Web 应用。',
        'Deploys and manages full-stack web applications (Next.js, Angular) with Server-Side Rendering (SSR) using Firebase App Hosting. Use when deploying Next.js/Angular apps, configuring apphosting.yaml or firebase.json apphosting blocks, managing secrets, setting up GitHub CI/CD, or configuring Blaze billing requirements. Don\'t use for classic static web hosting, Auth, Firestore, Crashlytics, or Xcode': '使用 Firebase App Hosting 部署和管理 Next.js、Angular 等全栈服务端渲染 (SSR) Web 应用',
        'Provides foundational Firebase CLI setup, CLI installation, version checks (`firebase-tools@latest --version`), CLI login (including --no-localhost), project creation, project selection (`firebase use`), and app config file downloads (`google-services.json`, `GoogleService-Info.plist`). Use ONLY for CLI login, project creation/switching, or downloading app config files. Don\'t use for Firebase Hosting deploy, Firestore, Auth, App Hosting, Data Connect, Crashlytics, or Remote Config.': 'Firebase CLI 基础环境配置、版本检查、登录与项目配置文件下载（google-services.json 等）。',
        'Provides foundational Firebase CLI setup, CLI installation, version checks (`firebase-tools@latest --version`), CLI login (including --no-localhost), project creation, project selection (`firebase use`), and app config file downloads (`google-services.json`, `GoogleService-Info.plist`). Use ONLY for CLI login, project creation/switching, or downloading app config files. Don\'t use for Firebase Hosting deploy, Firestore, Auth, App Hosting, Data Connect, Crashlytics, or Remote Config': 'Firebase CLI 基础环境配置、版本检查、登录与项目配置文件下载（google-services.json 等）',
        'Sets up, manages, queries, and configures Cloud Firestore databases (Standard/Enterprise edition), including data modeling, security rules, indexes, and SDK integrations (Web, Python, iOS, Android, Flutter). Use when creating/listing Firestore databases, defining data models/indexes, writing SDK queries, or integrating Firestore SDKs. For authoring or modifying Firestore Security Rules (firestore.rules), delegate to the firestore-rules-author subagent if subagent delegation is available, or use firestore-rules-creation otherwise. Don\'t use for Firebase Hosting, Data Connect, Auth, Storage/GCS, Crashlytics, Functions, or BigQuery.': '创建、管理、查询与配置 Cloud Firestore 数据库，定义数据模型、索引与安全规则。',
        'Sets up, manages, queries, and configures Cloud Firestore databases (Standard/Enterprise edition), including data modeling, security rules, indexes, and SDK integrations (Web, Python, iOS, Android, Flutter). Use when creating/listing Firestore databases, defining data models/indexes, writing SDK queries, or integrating Firestore SDKs. For authoring or modifying Firestore Security Rules (firestore.rules), delegate to the firestore-rules-author subagent if subagent delegation is available, or use firestore-rules-creation otherwise. Don\'t use for Firebase Hosting, Data Connect, Auth, Storage/GCS, Crashlytics, Functions, or BigQuery': '创建、管理、查询与配置 Cloud Firestore 数据库，定义数据模型、索引与安全规则',
        'Manages Firebase Remote Config templates, feature flags, loading strategies, and SDKs (Android, iOS). Use when downloading/deploying remoteconfig JSON templates, managing version history/feature flags, setting in-app defaults, fetchAndActivate(), real-time listeners, or SDK setup. Don\'t use for Firebase Hosting, Auth, Firestore, Data Connect, Crashlytics, or App Hosting.': '管理 Firebase Remote Config 模板、功能特性开关（Feature Flags）与实时加载策略。',
        'Manages Firebase Remote Config templates, feature flags, loading strategies, and SDKs (Android, iOS). Use when downloading/deploying remoteconfig JSON templates, managing version history/feature flags, setting in-app defaults, fetchAndActivate(), real-time listeners, or SDK setup. Don\'t use for Firebase Hosting, Auth, Firestore, Data Connect, Crashlytics, or App Hosting': '管理 Firebase Remote Config 模板、功能特性开关（Feature Flags）与实时加载策略',
        'Audits Firebase (Firestore, Cloud Storage) security rules for vulnerabilities, privilege escalation, role bypasses, create vs update inconsistencies, resource exhaustion, type safety, size limits, and hasOnly ownership checks. Use when auditing/reviewing rules, running red-team rule assessments, or scoring against auditor checklists. Don\'t use for Firebase CLI (login, deploy), Auth, Crashlytics, Remote Config, or database queries.': '审查 Firebase (Firestore, Cloud Storage) 安全规则的漏洞、提权风险与权限边界。',
        'Audits Firebase (Firestore, Cloud Storage) security rules for vulnerabilities, privilege escalation, role bypasses, create vs update inconsistencies, resource exhaustion, type safety, size limits, and hasOnly ownership checks. Use when auditing/reviewing rules, running red-team rule assessments, or scoring against auditor checklists. Don\'t use for Firebase CLI (login, deploy), Auth, Crashlytics, Remote Config, or database queries': '审查 Firebase (Firestore, Cloud Storage) 安全规则的漏洞、提权风险与权限边界',
        'Architectural patterns, entrypoint structure, exit codes, stream routing, and subprocess spawning for Dart command-line interface (CLI) applications. Use when building CLI tools, console utilities, scripts, argument parsing with `package:args` (ArgParser or CommandRunner), handling exit codes, configuring executables in pubspec.yaml, spawning Dart subprocesses, or compiling native CLI binaries. Don\'t use for Flutter UI widgets, web applications, or standalone HTTP backend servers.': '使用 package:args 构建 Dart 命令行应用（CLI）的架构模式、参数解析与进程管理。',
        'Architectural patterns, entrypoint structure, exit codes, stream routing, and subprocess spawning for Dart command-line interface (CLI) applications. Use when building CLI tools, console utilities, scripts, argument parsing with `package:args` (ArgParser or CommandRunner), handling exit codes, configuring executables in pubspec.yaml, spawning Dart subprocesses, or compiling native CLI binaries. Don\'t use for Flutter UI widgets, web applications, or standalone HTTP backend servers': '使用 package:args 构建 Dart 命令行应用（CLI）的架构模式、参数解析与进程管理',
        'Use `LayoutBuilder`, `MediaQuery`, or `Expanded/Flexible` to create a layout that adapts to different screen sizes. Use when you need the UI to look good on both mobile and tablet/desktop form factors.': '使用 LayoutBuilder、MediaQuery 或 Expanded 构建适配移动端、平板与桌面的自适应布局。',
        'Use `LayoutBuilder`, `MediaQuery`, or `Expanded/Flexible` to create a layout that adapts to different screen sizes. Use when you need the UI to look good on both mobile and tablet/desktop form factors': '使用 LayoutBuilder、MediaQuery 或 Expanded 构建适配移动端、平板与桌面的自适应布局',
        'Fixes Flutter layout errors (overflows, unbounded constraints) using Dart and Flutter MCP tools. Use when addressing "RenderFlex overflowed", "Vertical viewport was given unbounded height", or similar layout issues.': '排查并修复 Flutter 布局错误（溢出 RenderFlex overflowed、无界约束等）。',
        'Fixes Flutter layout errors (overflows, unbounded constraints) using Dart and Flutter MCP tools. Use when addressing "RenderFlex overflowed", "Vertical viewport was given unbounded height", or similar layout issues': '排查并修复 Flutter 布局错误（溢出 RenderFlex overflowed、无界约束等）',
        'Create model classes with `fromJson` and `toJson` methods using `dart:convert`. Use when manually mapping JSON keys to class properties for simple data structures.': '使用 dart:convert 为数据类手动实现 fromJson 与 toJson 序列化方法。',
        'Create model classes with `fromJson` and `toJson` methods using `dart:convert`. Use when manually mapping JSON keys to class properties for simple data structures': '使用 dart:convert 为数据类手动实现 fromJson 与 toJson 序列化方法',
        'Configure `MaterialApp.router` using a package like `go_router` for advanced URL-based navigation. Use when developing web applications or mobile apps that require specific deep linking and browser history support.': '使用 go_router 配置 MaterialApp.router 以实现声明式路由与深度链接支持。',
        'Configure `MaterialApp.router` using a package like `go_router` for advanced URL-based navigation. Use when developing web applications or mobile apps that require specific deep linking and browser history support': '使用 go_router 配置 MaterialApp.router 以实现声明式路由与深度链接支持',
        'Add `flutter_localizations` and `intl` dependencies, enable "generate true" in `pubspec.yaml`, and create an `l10n.yaml` configuration file. Use when initializing localization support for a new Flutter project.': '配置 flutter_localizations 与 intl 依赖项，初始化 Flutter 项目国际化多语言支持。',
        'Add `flutter_localizations` and `intl` dependencies, enable "generate true" in `pubspec.yaml`, and create an `l10n.yaml` configuration file. Use when initializing localization support for a new Flutter project': '配置 flutter_localizations 与 intl 依赖项，初始化 Flutter 项目国际化多语言支持',
        'Use the `http` package to execute GET, POST, PUT, or DELETE requests. Use when you need to fetch from or send data to a REST API.': '使用 http 包执行 GET、POST、PUT、DELETE 网络请求与 RESTful API 对接。',
        'Use the `http` package to execute GET, POST, PUT, or DELETE requests. Use when you need to fetch from or send data to a REST API': '使用 http 包执行 GET、POST、PUT、DELETE 网络请求与 RESTful API 对接',
        'Investigate incidents, check who\'s on call, and query logs, metrics, traces, errors and RUM in Better Stack. Build dashboards and manage uptime monitors.': '排查故障事件、查看当前值班人员，并在 Better Stack 中查询日志、指标、追踪、错误和真实用户监控 (RUM)。构建仪表盘并管理正常运行时间监控器。',
        'Investigate incidents, check who\'s on call, and query logs, metrics, traces, errors and RUM in Better Stack. Build dashboards and manage uptime monitors': '排查故障事件、查看当前值班人员，并在 Better Stack 中查询日志、指标、追踪、错误和真实用户监控 (RUM)。构建仪表盘并管理正常运行时间监控器',
        'Investigate incidents, check who\'s on call, and ...': '排查故障事件、查看当前值班人员并查询 Better Stack 遥测数据...',
        'Investigate incidents, check who\'s on call, and': '排查故障事件、查看当前值班人员并查询 Better Stack 遥测数据',
        'Query Grafana Cloud metrics, logs, traces and profiles, manage dashboards, alerts and incidents, and ask Grafana Assistant through the hosted MCP server.': '通过托管 MCP 服务查询 Grafana Cloud 指标、日志、追踪与性能剖析，管理仪表盘、告警和故障事件，并向 Grafana Assistant 提问。',
        'Query Grafana Cloud metrics, logs, traces and profiles, manage dashboards, alerts and incidents, and ask Grafana Assistant through the hosted MCP server': '通过托管 MCP 服务查询 Grafana Cloud 指标、日志、追踪与性能剖析，管理仪表盘、告警和故障事件，并向 Grafana Assistant 提问',
        'Query Grafana Cloud metrics, logs, traces and ...': '查询 Grafana Cloud 指标、日志、追踪与性能剖析...',
        'Query Grafana Cloud metrics, logs, traces and': '查询 Grafana Cloud 指标、日志、追踪与性能剖析',
        'The AI notepad for meetings. Connect to your meeting history and use your conversation context to get things done.': 'AI 会议记事本。连接到您的会议历史记录，借助对话上下文高效完成各项任务。',
        'The AI notepad for meetings. Connect to your meeting history and use your conversation context to get things done': 'AI 会议记事本。连接到您的会议历史记录，借助对话上下文高效完成各项任务',
        'The AI notepad for meetings. Connect to your ...': 'AI 会议记事本。连接到您的会议记录以高效完成任务...',
        'The AI notepad for meetings. Connect to your': 'AI 会议记事本。连接到您的会议记录以高效完成任务',
        'Respond to and investigate incidents, manage on-call schedules and escalations, and write runbooks and skills. Bundles the official incident.io MCP server.': '响应并排查故障事件，管理值班排班与升级流程，编写运维手册与技能。捆绑了官方 incident.io MCP 服务。',
        'Respond to and investigate incidents, manage on-call schedules and escalations, and write runbooks and skills. Bundles the official incident.io MCP server': '响应并排查故障事件，管理值班排班与升级流程，编写运维手册与技能。捆绑了官方 incident.io MCP 服务',
        'Respond to and investigate incidents, manage ...': '响应并排查故障事件，管理值班排班与升级流程...',
        'Respond to and investigate incidents, manage': '响应并排查故障事件，管理值班排班与升级流程',
        'Connect your agent to invideo\'s AI-native video editor. It trims, grades and mixes on a real timeline while you watch every change land.': '将您的智能体连接到 invideo AI 原生视频编辑器。在实时时间线上进行视频剪辑、调色与混音，实时直观预览每项更改。',
        'Connect your agent to invideo\'s AI-native video editor. It trims, grades and mixes on a real timeline while you watch every change land': '将您的智能体连接到 invideo AI 原生视频编辑器。在实时时间线上进行视频剪辑、调色与混音，实时直观预览每项更改',
        'Connect your agent to invideo\'s AI-native video...': '连接到 invideo AI 原生视频编辑器...',
        'Connect your agent to invideo\'s AI-native video': '连接到 invideo AI 原生视频编辑器',
        'Real salaries and company levels from Levels.fyi: check if an offer is fair, compare offers, find jobs with pay shown and add your own salary.': '来自 Levels.fyi 的真实薪资和公司职级：评估 Offer 是否公道、对比不同薪酬待遇、查找标明薪资的职位并添加您自己的薪酬数据。',
        'Real salaries and company levels from Levels.fyi: check if an offer is fair, compare offers, find jobs with pay shown and add your own salary': '来自 Levels.fyi 的真实薪资和公司职级：评估 Offer 是否公道、对比不同薪酬待遇、查找标明薪资的职位并添加您自己的薪酬数据',
        'Real salaries and company levels from Levels.fyi...': '来自 Levels.fyi 的真实薪酬与公司职级数据...',
        'Real salaries and company levels from Levels.fyi': '来自 Levels.fyi 的真实薪酬与公司职级数据',
        'Agent skills for Neo4j graph database — write Cypher queries, design graph models, use drivers, run imports, build GraphRAG pipelines, run GDS algorithms, and manage Aura instances.': 'Neo4j 图数据库的智能体技能：编写 Cypher 查询、设计图模型、使用驱动程序、执行数据导入、构建 GraphRAG 管道、运行 GDS 算法以及管理 Aura 实例。',
        'Agent skills for Neo4j graph database — write Cypher queries, design graph models, use drivers, run imports, build GraphRAG pipelines, run GDS algorithms, and manage Aura instances': 'Neo4j 图数据库的智能体技能：编写 Cypher 查询、设计图模型、使用驱动程序、执行数据导入、构建 GraphRAG 管道、运行 GDS 算法以及管理 Aura 实例',
        'Agent skills for Neo4j graph database — write C...': 'Neo4j 图数据库智能体技能：编写 Cypher 查询、设计图模型并运行算法...',
        'Agent skills for Neo4j graph database — write C': 'Neo4j 图数据库智能体技能：编写 Cypher 查询、设计图模型并运行算法',
        'SonarQube is the AI code quality and security verification platform used by millions of developers to catch bugs, vulnerabilities, and leaked secrets. This plugin enforces those standards in the agent coding loop: 7,500+ distinct issue types, secrets scanning, agentic analysis, and quality gates across 40+ languages.': 'SonarQube 是数百万开发者使用的 AI 代码质量与安全分析平台，用于发现 Bug、漏洞和泄露密钥。此插件在智能体编码闭环中强制执行这些标准：涵盖 40 多种语言的 7,500 多种不同问题类型、密钥扫描、智能体分析与质量把关。',
        'SonarQube is the AI code quality and security verification platform used by millions of developers to catch bugs, vulnerabilities, and leaked secrets. This plugin enforces those standards in the agent coding loop: 7,500+ distinct issue types, secrets scanning, agentic analysis, and quality gates across 40+ languages': 'SonarQube 是数百万开发者使用的 AI 代码质量与安全分析平台，用于发现 Bug、漏洞和泄露密钥。此插件在智能体编码闭环中强制执行这些标准：涵盖 40 多种语言的 7,500 多种不同问题类型、密钥扫描、智能体分析与质量把关',
        'SonarQube is the AI code quality and security v...': 'SonarQube AI 代码质量与安全分析平台，检测 Bug、漏洞与泄露密钥...',
        'SonarQube is the AI code quality and security v': 'SonarQube AI 代码质量与安全分析平台，检测 Bug、漏洞与泄露密钥',
        'Turn an idea into a website, dashboard, report, or small web tool you can share. Build it in chat or bring your own work, and publish it with Spacefast.': '使用 Spacefast 将创意迅速转化为可分享的网站、数据仪表盘、分析报告或小型 Web 工具。在聊天中即时构建或导入既有成果，并通过 Spacefast 发布。',
        'Turn an idea into a website, dashboard, report, or small web tool you can share. Build it in chat or bring your own work, and publish it with Spacefast': '使用 Spacefast 将创意迅速转化为可分享的网站、数据仪表盘、分析报告或小型 Web 工具。在聊天中即时构建或导入既有成果，并通过 Spacefast 发布',
        'Turn an idea into a website, dashboard, report, ...': '使用 Spacefast 将创意迅速转化为可分享的网站、仪表盘或报告...',
        'Turn an idea into a website, dashboard, report,': '使用 Spacefast 将创意迅速转化为可分享的网站、仪表盘或报告',
        'Web search, content extraction, website crawling, URL discovery, and deep research for Antigravity via Tavily\'s hosted MCP server and skills.': '通过 Tavily 托管的 MCP 服务与技能，为 Antigravity 提供网络搜索、内容提取、网站抓取、URL 发现以及深度调研能力。',
        'Web search, content extraction, website crawling, URL discovery, and deep research for Antigravity via Tavily\'s hosted MCP server and skills': '通过 Tavily 托管的 MCP 服务与技能，为 Antigravity 提供网络搜索、内容提取、网站抓取、URL 发现以及深度调研能力',
        'Web search, content extraction, website crawli...': '通过 Tavily 进行网络搜索、内容提取、抓取与深度调研...',
        'Web search, content extraction, website crawli': '通过 Tavily 进行网络搜索、内容提取、抓取与深度调研',
        'Google does not control the availability or functionality of third party developer tools. Your data from third party developer tools connected to your Antigravity instance may be shared with Google. Google will protect any such data in accordance with the Google Privacy Policy, found here: https://policies.google.com/privacy': 'Google 不控制第三方开发者工具的可用性或功能。连接到 Antigravity 实例的第三方开发者工具产生的数据可能会与 Google 共享。Google 将根据 Google 隐私权政策保护此类数据，详情请参阅：https://policies.google.com/privacy',
        'Google does not control the availability or functionality of third party developer tools. Your data from third party developer tools connected to your Antigravity instance may be shared with Google. Google will protect any such data in accordance with the Google Privacy Policy, found here:': 'Google 不控制第三方开发者工具的可用性或功能。连接到 Antigravity 实例的第三方开发者工具产生的数据可能会与 Google 共享。Google 将根据 Google 隐私权政策保护此类数据，详情请参阅：',
        'Google does not control the availability or functionality of third party developer tools.': 'Google 不控制第三方开发者工具的可用性或功能。',
        'Google does not control the availability or functionality of third party developer tools': 'Google 不控制第三方开发者工具的可用性或功能',
        'Connect to SSH Host...': '连接到 SSH 主机...',
        'Connect to SSH Host…': '连接到 SSH 主机…',
        'Connect to SSH Host': '连接到 SSH 主机',
        'connect to ssh host...': '连接到 SSH 主机...',
        'connect to ssh host…': '连接到 SSH 主机…',
        'connect to ssh host': '连接到 SSH 主机',
        'restore_page 重新打开已关闭的标签页': '重新打开已关闭的标签页',
        'restore_page Reopen Closed Tab': '重新打开已关闭的标签页',
        'restore_page': '↺',
        'At Mention Code Block': '@提及代码块',
        'At mention code block': '@提及代码块',
        'at mention code block': '@提及代码块',
        'Local Checkout': '本地检出',
        'Local checkout': '本地检出',
        'local checkout': '本地检出',
        'Select Environment (Ctrl+.)': '选择环境 (Ctrl+.)',
        'Select environment (Ctrl+.)': '选择环境 (Ctrl+.)',
        'Select Environment (Ctrl+·)': '选择环境 (Ctrl+.)',
        'Select Environment': '选择环境',
        'Select environment': '选择环境',
        'Input Box': '输入框',
        'Input box': '输入框',
        'input box': '输入框',
        'Choose which key sends a message in the chat composer.': '选择在聊天输入框中发送消息的按键。',
        'Choose which key sends a message in the chat composer': '选择在聊天输入框中发送消息的按键',
        'choose which key sends a message in the chat composer.': '选择在聊天输入框中发送消息的按键。',
        'choose which key sends a message in the chat composer': '选择在聊天输入框中发送消息的按键',
        'Insert into main conversation': '插入到主对话',
        'Insert into main conversation.': '插入到主对话。',
        'Insert into Main Conversation': '插入到主对话',
        'insert into main conversation': '插入到主对话',
        'SSH Host...': 'SSH 主机...',
        'SSH Host…': 'SSH 主机…',
        'SSH Host': 'SSH 主机',
        'ssh host...': 'SSH 主机...',
        'ssh host': 'SSH 主机',
        'Select a folder.': '选择文件夹。',
        'Select a folder': '选择文件夹',
        'select a folder.': '选择文件夹。',
        'select a folder': '选择文件夹',
        'Custom Order': '自定义排序',
        'Custom order': '自定义排序',
        'custom order': '自定义排序',
        'Custom Order >': '自定义排序 >',
        'Custom order >': '自定义排序 >',
        'Custom Order ›': '自定义排序 ›',
        'Custom order ›': '自定义排序 ›',
        'Display': '显示',
        'display': '显示',
        'Display >': '显示 >',
        'display >': '显示 >',
        'Display ›': '显示 ›',
        'display ›': '显示 ›',
        'Auto Pin': '自动置顶',
        'Auto pin': '自动置顶',
        'auto pin': '自动置顶',
        'Auto-Pin': '自动置顶',
        'Auto-pin': '自动置顶',
        'Archived Only': '仅已归档',
        'Archived only': '仅已归档',
        'archived only': '仅已归档',
        'Show Archived Only': '仅显示已归档',
        'Show archived only': '仅显示已归档',
        'Decorations': '徽标修饰',
        'decorations': '徽标修饰',
        'Decoration': '徽标修饰',
        'decoration': '徽标修饰',
        'Google': '谷歌',
                'Guidance for writing, reviewing, or configuring Cloudflare Workers and applications deployed to Workers.': '编写、审查或配置 Cloudflare Workers 以及部署到 Workers 的应用程序的指导准则。',
        'Guidance for writing, reviewing, or configuring Cloudflare Workers and applications deployed to Workers': '编写、审查或配置 Cloudflare Workers 以及部署到 Workers 的应用程序的指导准则',
        'Proactively connect to running Dart/Flutter apps and trigger hot reload or hot restart upon editing .dart files under lib/.': '主动连接到运行中的 Dart/Flutter 应用程序，并在编辑 lib/ 目录下的 .dart 文件时触发热重载（Hot Reload）或热重启（Hot Restart）。',
        'Proactively connect to running Dart/Flutter apps and trigger hot reload or hot restart upon editing .dart files under lib/': '主动连接到运行中的 Dart/Flutter 应用程序，并在编辑 lib/ 目录下的 .dart 文件时触发热重载（Hot Reload）或热重启（Hot Restart）',
        '**STOP AND VERIFY**: Before running any command or tool that results in irreversible data loss, you MUST obtain explicit user consent. When in doubt, ask. It is better to wait for confirmation than to accidentally delete production data or critical project assets. Use this for: - SQL: DROP TABLE/VIEW/SCHEMA/DATABASE, TRUNCATE, or broad DELETE (missing WHERE or using 1=1). - Cloud Storage: gsutil rm or gcloud storage rm targeting production data or critical buckets. - Infrastructure: gcloud projects delete, deleting Spanner/BigQuery/Dataproc resources, deleting secrets, or KMS key destruction.': '【高危操作阻断与确认规则】在执行任何会导致不可逆数据丢失的命令或工具前，必须获得用户明确授权。如有疑问必须暂停确认，宁可等待也不可误删生产数据或关键资产。适用于：SQL（DROP、TRUNCATE、无条件 DELETE）、Cloud Storage（针对生产桶的 rm 命令）、基础设施（删除 GCP 项目、Spanner/BigQuery/Dataproc 资源、密钥或销毁 KMS 密钥）。',
        '**STOP AND VERIFY**: Before running any command or tool that results in irreversible data loss, you MUST obtain explicit user consent. When in doubt, ask. It is better to wait for confirmation than to accidentally delete production data or critical project assets. Use this for: - SQL: DROP TABLE/VIEW/SCHEMA/DATABASE, TRUNCATE, or broad DELETE (missing WHERE or using 1=1). - Cloud Storage: gsutil rm or gcloud storage rm targeting production data or critical buckets. - Infrastructure: gcloud projects delete, deleting Spanner/BigQuery/Dataproc resources, deleting secrets, or KMS key destruction': '【高危操作阻断与确认规则】在执行任何会导致不可逆数据丢失的命令或工具前，必须获得用户明确授权。如有疑问必须暂停确认，宁可等待也不可误删生产数据或关键资产。适用于：SQL（DROP、TRUNCATE、无条件 DELETE）、Cloud Storage（针对生产桶的 rm 命令）、基础设施（删除 GCP 项目、Spanner/BigQuery/Dataproc 资源、密钥或销毁 KMS 密钥）',
        '**STOP AND VERIFY**: Before running any command or tool that results in irreversible data loss, you MUST obtain explicit user consent.\nWhen in doubt, ask. It is better to wait for confirmation than to accidentally delete production data or critical project assets.\nUse this for:\n- SQL: DROP TABLE/VIEW/SCHEMA/DATABASE, TRUNCATE, or broad DELETE (missing WHERE or using 1=1).\n- Cloud Storage: gsutil rm or gcloud storage rm targeting production data or critical buckets.\n- Infrastructure: gcloud projects delete, deleting Spanner/BigQuery/Dataproc resources, deleting secrets, or KMS key destruction.': '【高危操作阻断与确认规则】在执行任何会导致不可逆数据丢失的命令或工具前，必须获得用户明确授权。如有疑问必须暂停确认，宁可等待也不可误删生产数据或关键资产。适用于：SQL（DROP、TRUNCATE、无条件 DELETE）、Cloud Storage（针对生产桶的 rm 命令）、基础设施（删除 GCP 项目、Spanner/BigQuery/Dataproc 资源、密钥或销毁 KMS 密钥）。',
        '**STOP AND VERIFY**: Before running any command or tool that results in irreversible data loss, you MUST obtain explicit user consent.\nWhen in doubt, ask. It is better to wait for confirmation than to accidentally delete production data or critical project assets.\nUse this for:\n- SQL: DROP TABLE/VIEW/SCHEMA/DATABASE, TRUNCATE, or broad DELETE (missing WHERE or using 1=1).\n- Cloud Storage: gsutil rm or gcloud storage rm targeting production data or critical buckets.\n- Infrastructure: gcloud projects delete, deleting Spanner/BigQuery/Dataproc resources, deleting secrets, or KMS key destruction': '【高危操作阻断与确认规则】在执行任何会导致不可逆数据丢失的命令或工具前，必须获得用户明确授权。如有疑问必须暂停确认，宁可等待也不可误删生产数据或关键资产。适用于：SQL（DROP、TRUNCATE、无条件 DELETE）、Cloud Storage（针对生产桶的 rm 命令）、基础设施（删除 GCP 项目、Spanner/BigQuery/Dataproc 资源、密钥或销毁 KMS 密钥）',
        'Discovers and inspects BigQuery Data Transfer Service (DTS) configurations. Use this to identify existing ingestion pipelines and extract datasource or transfer config metadata for data pipelines. Use when a user asks for ingestion scenarios while building or managing data pipelines or when a user asks to "ingest" or "add" data that may already be managed by a DTS transfer.': '发现并检查 BigQuery 数据传输服务 (DTS) 配置。用于识别现有数据摄取管道，并为数据管道提取数据源或传输配置元数据。适用于构建或管理数据管道时的数据摄取场景，或用户要求“摄取”/“添加”可能已由 DTS 管理的数据时。',
        'Discovers and inspects BigQuery Data Transfer Service (DTS) configurations. Use this to identify existing ingestion pipelines and extract datasource or transfer config metadata for data pipelines. Use when a user asks for ingestion scenarios while building or managing data pipelines or when a user asks to "ingest" or "add" data that may already be managed by a DTS transfer': '发现并检查 BigQuery 数据传输服务 (DTS) 配置。用于识别现有数据摄取管道，并为数据管道提取数据源或传输配置元数据。适用于构建或管理数据管道时的数据摄取场景，或用户要求“摄取”/“添加”可能已由 DTS 管理的数据时',
        'Discovers and inspects BigQuery Data Transfer Service (DTS) configurations.\nUse this to identify existing ingestion pipelines and extract datasource or transfer\nconfig metadata for data pipelines. Use when a user asks for ingestion scenarios\nwhile building or managing data pipelines or when a user asks to "ingest" or "add"\ndata that may already be managed by a DTS transfer.': '发现并检查 BigQuery 数据传输服务 (DTS) 配置。用于识别现有数据摄取管道，并为数据管道提取数据源或传输配置元数据。适用于构建或管理数据管道时的数据摄取场景，或用户要求“摄取”/“添加”可能已由 DTS 管理的数据时。',
        'Discovers and inspects BigQuery Data Transfer Service (DTS) configurations.\nUse this to identify existing ingestion pipelines and extract datasource or transfer\nconfig metadata for data pipelines. Use when a user asks for ingestion scenarios\nwhile building or managing data pipelines or when a user asks to "ingest" or "add"\ndata that may already be managed by a DTS transfer': '发现并检查 BigQuery 数据传输服务 (DTS) 配置。用于识别现有数据摄取管道，并为数据管道提取数据源或传输配置元数据。适用于构建或管理数据管道时的数据摄取场景，或用户要求“摄取”/“添加”可能已由 DTS 管理的数据时',
        'Build modern data apps, dashboards, and interactive reports using either React + Vite or Streamlit. Includes optional Gemini Data Analytics chat integration for an AI powered "chat with your data" experience. Relevant when any of the following conditions are true: 1. User explicitly requests to build a data dashboard, data application, or visualization UI, and the UI pulls data from a GCP database (defaulting to BigQuery unless otherwise specified). 2. You need to generate a frontend web application to interact with, query, and visualize data from GCP data sources. 3. User wants to build a "chat with your data" experience or integrate the Gemini Data Analytics chat API into a web interface. Do NOT use when any of the following conditions are true: 1. The request is for building backend-only services. 2. The request is for simple CLI scripts or command-line applications. 3. The web application is not data-centric or does not involve visualizing/querying data from GCP sources.': '使用 React + Vite 或 Streamlit 构建现代化数据应用、仪表盘和交互式报告。包含针对性模板、数据库客户端集成（BigQuery、PostgreSQL、DuckDB 等），以及连接数据和部署到 Cloud Run 的逐步指南。适用于：构建仪表盘或数据可视化应用、为业务方创建交互式报告、搭建全栈数据应用（UI + 数据库）、获取部署到 Cloud Run 的指导，或在 Python/Streamlit 与 React/TypeScript 方案间做选型。',
        'Build modern data apps, dashboards, and interactive reports using either React + Vite or Streamlit. Includes optional Gemini Data Analytics chat integration for an AI powered "chat with your data" experience. Relevant when any of the following conditions are true: 1. User explicitly requests to build a data dashboard, data application, or visualization UI, and the UI pulls data from a GCP database (defaulting to BigQuery unless otherwise specified). 2. You need to generate a frontend web application to interact with, query, and visualize data from GCP data sources. 3. User wants to build a "chat with your data" experience or integrate the Gemini Data Analytics chat API into a web interface. Do NOT use when any of the following conditions are true: 1. The request is for building backend-only services. 2. The request is for simple CLI scripts or command-line applications. 3. The web application is not data-centric or does not involve visualizing/querying data from GCP sources': '使用 React + Vite 或 Streamlit 构建现代化数据应用、仪表盘和交互式报告。包含针对性模板、数据库客户端集成（BigQuery、PostgreSQL、DuckDB 等），以及连接数据和部署到 Cloud Run 的逐步指南。适用于：构建仪表盘或数据可视化应用、为业务方创建交互式报告、搭建全栈数据应用（UI + 数据库）、获取部署到 Cloud Run 的指导，或在 Python/Streamlit 与 React/TypeScript 方案间做选型',
        'Build modern data apps, dashboards, and interactive reports using either\nReact + Vite or Streamlit. Includes optional Gemini Data Analytics chat\nintegration for an AI powered "chat with your data" experience.\n\nRelevant when any of the following conditions are true:\n  1. User explicitly requests to build a data dashboard, data application, or visualization UI, and the UI pulls data from a GCP database (defaulting to BigQuery unless otherwise specified).\n  2. You need to generate a frontend web application to interact with, query, and visualize data from GCP data sources.\n  3. User wants to build a "chat with your data" experience or integrate the Gemini Data Analytics chat API into a web interface.\n\nDo NOT use when any of the following conditions are true:\n  1. The request is for building backend-only services.\n  2. The request is for simple CLI scripts or command-line applications.\n  3. The web application is not data-centric or does not involve visualizing/querying data from GCP sources.': '使用 React + Vite 或 Streamlit 构建现代化数据应用、仪表盘和交互式报告。包含针对性模板、数据库客户端集成（BigQuery、PostgreSQL、DuckDB 等），以及连接数据和部署到 Cloud Run 的逐步指南。适用于：构建仪表盘或数据可视化应用、为业务方创建交互式报告、搭建全栈数据应用（UI + 数据库）、获取部署到 Cloud Run 的指导，或在 Python/Streamlit 与 React/TypeScript 方案间做选型。',
        'Build modern data apps, dashboards, and interactive reports using either\nReact + Vite or Streamlit. Includes optional Gemini Data Analytics chat\nintegration for an AI powered "chat with your data" experience.\n\nRelevant when any of the following conditions are true:\n  1. User explicitly requests to build a data dashboard, data application, or visualization UI, and the UI pulls data from a GCP database (defaulting to BigQuery unless otherwise specified).\n  2. You need to generate a frontend web application to interact with, query, and visualize data from GCP data sources.\n  3. User wants to build a "chat with your data" experience or integrate the Gemini Data Analytics chat API into a web interface.\n\nDo NOT use when any of the following conditions are true:\n  1. The request is for building backend-only services.\n  2. The request is for simple CLI scripts or command-line applications.\n  3. The web application is not data-centric or does not involve visualizing/querying data from GCP sources': '使用 React + Vite 或 Streamlit 构建现代化数据应用、仪表盘和交互式报告。包含针对性模板、数据库客户端集成（BigQuery、PostgreSQL、DuckDB 等），以及连接数据和部署到 Cloud Run 的逐步指南。适用于：构建仪表盘或数据可视化应用、为业务方创建交互式报告、搭建全栈数据应用（UI + 数据库）、获取部署到 Cloud Run 的指导，或在 Python/Streamlit 与 React/TypeScript 方案间做选型',
        'Automated data quality and transformation capabilities for Dataform/dbt/BigQuery pipelines. Processes data sourced from BigQuery or Cloud Storage (GCS), applying best practices for data ingestion, movement, schema mapping, and comprehensive data cleaning.': '适用于 Dataform/dbt/BigQuery 管道的自动化数据质量与清洗转换能力。处理来自 BigQuery 或 Cloud Storage (GCS) 的数据，应用数据摄取、流转、模式映射和端到端数据清洗的最佳实践。',
        'Automated data quality and transformation capabilities for Dataform/dbt/BigQuery pipelines. Processes data sourced from BigQuery or Cloud Storage (GCS), applying best practices for data ingestion, movement, schema mapping, and comprehensive data cleaning': '适用于 Dataform/dbt/BigQuery 管道的自动化数据质量与清洗转换能力。处理来自 BigQuery 或 Cloud Storage (GCS) 的数据，应用数据摄取、流转、模式映射和端到端数据清洗的最佳实践',
        'Automated data quality and transformation capabilities for Dataform/dbt/BigQuery\npipelines. Processes data sourced from BigQuery or Cloud Storage (GCS), applying\nbest practices for data ingestion, movement, schema mapping, and comprehensive data\ncleaning.': '适用于 Dataform/dbt/BigQuery 管道的自动化数据质量与清洗转换能力。处理来自 BigQuery 或 Cloud Storage (GCS) 的数据，应用数据摄取、流转、模式映射和端到端数据清洗的最佳实践。',
        'Automated data quality and transformation capabilities for Dataform/dbt/BigQuery\npipelines. Processes data sourced from BigQuery or Cloud Storage (GCS), applying\nbest practices for data ingestion, movement, schema mapping, and comprehensive data\ncleaning': '适用于 Dataform/dbt/BigQuery 管道的自动化数据质量与清洗转换能力。处理来自 BigQuery 或 Cloud Storage (GCS) 的数据，应用数据摄取、流转、模式映射和端到端数据清洗的最佳实践',
        'Expertise in generating clean, correct, and efficient Dataform pipeline code for BigQuery ELT. Use this when creating or modifying Dataform pipelines, actions, or source declarations, when Dataform, SQLX, or BigQuery are mentioned in a transformation, when data needs to be ingested from GCS into BigQuery via Dataform, or when setting up a new Dataform project or configuring workflow_settings.yaml.': '为 BigQuery ELT 生成规范、正确且高效的 Dataform 管道代码。适用于创建或修改 Dataform 管道、操作动作（Actions）或数据源声明，在数据转换中涉及 Dataform、SQLX 或 BigQuery，通过 Dataform 将 GCS 数据摄取到 BigQuery，或初始化 Dataform 项目与配置 workflow_settings.yaml。',
        'Expertise in generating clean, correct, and efficient Dataform pipeline code for BigQuery ELT. Use this when creating or modifying Dataform pipelines, actions, or source declarations, when Dataform, SQLX, or BigQuery are mentioned in a transformation, when data needs to be ingested from GCS into BigQuery via Dataform, or when setting up a new Dataform project or configuring workflow_settings.yaml': '为 BigQuery ELT 生成规范、正确且高效的 Dataform 管道代码。适用于创建或修改 Dataform 管道、操作动作（Actions）或数据源声明，在数据转换中涉及 Dataform、SQLX 或 BigQuery，通过 Dataform 将 GCS 数据摄取到 BigQuery，或初始化 Dataform 项目与配置 workflow_settings.yaml',
        'Expertise in generating clean, correct, and efficient Dataform pipeline\ncode for BigQuery ELT. Use this when creating or modifying Dataform pipelines, actions,\nor source declarations, when Dataform, SQLX, or BigQuery are mentioned in a transformation,\nwhen data needs to be ingested from GCS into BigQuery via Dataform, or when setting\nup a new Dataform project or configuring workflow_settings.yaml.': '为 BigQuery ELT 生成规范、正确且高效的 Dataform 管道代码。适用于创建或修改 Dataform 管道、操作动作（Actions）或数据源声明，在数据转换中涉及 Dataform、SQLX 或 BigQuery，通过 Dataform 将 GCS 数据摄取到 BigQuery，或初始化 Dataform 项目与配置 workflow_settings.yaml。',
        'Expertise in generating clean, correct, and efficient Dataform pipeline\ncode for BigQuery ELT. Use this when creating or modifying Dataform pipelines, actions,\nor source declarations, when Dataform, SQLX, or BigQuery are mentioned in a transformation,\nwhen data needs to be ingested from GCS into BigQuery via Dataform, or when setting\nup a new Dataform project or configuring workflow_settings.yaml': '为 BigQuery ELT 生成规范、正确且高效的 Dataform 管道代码。适用于创建或修改 Dataform 管道、操作动作（Actions）或数据源声明，在数据转换中涉及 Dataform、SQLX 或 BigQuery，通过 Dataform 将 GCS 数据摄取到 BigQuery，或初始化 Dataform 项目与配置 workflow_settings.yaml',
        'Expert guidance for creating, modifying, and optimizing dbt pipelines for BigQuery. Use this skill whenever user asks for generating or modifying a dbt model or project. Activate this skill when the user - Creates, modifies, or troubleshoots **dbt models or pipelines** - Needs to **optimize SQL** within a dbt project - Is **setting up a new dbt project** or configuring existing one': '为 BigQuery 创建、修改和优化 dbt 管道的专业指南。适用于：用户要求生成或修改 dbt 模型或项目、创建/排查 dbt 模型与管道、优化 dbt 项目中的 SQL 查询，或初始化/配置 dbt 项目。',
        'Expert guidance for creating, modifying, and optimizing dbt pipelines for BigQuery. Use this skill whenever user asks for generating or modifying a dbt model or project. Activate this skill when the user - Creates, modifies, or troubleshoots **dbt models or pipelines** - Needs to **optimize SQL** within a dbt project - Is **setting up a new dbt project** or configuring existing one.': '为 BigQuery 创建、修改和优化 dbt 管道的专业指南。适用于：用户要求生成或修改 dbt 模型或项目、创建/排查 dbt 模型与管道、优化 dbt 项目中的 SQL 查询，或初始化/配置 dbt 项目。',
        'Expert guidance for creating, modifying, and optimizing dbt pipelines\nfor BigQuery. Use this skill whenever user asks for generating or modifying a dbt\nmodel or project. Activate this skill when the user - Creates, modifies, or troubleshoots\n**dbt models or pipelines** - Needs to **optimize SQL** within a dbt project - Is\n**setting up a new dbt project** or configuring existing one': '为 BigQuery 创建、修改和优化 dbt 管道的专业指南。适用于：用户要求生成或修改 dbt 模型或项目、创建/排查 dbt 模型与管道、优化 dbt 项目中的 SQL 查询，或初始化/配置 dbt 项目。',
        'Expert guidance for creating, modifying, and optimizing dbt pipelines\nfor BigQuery. Use this skill whenever user asks for generating or modifying a dbt\nmodel or project. Activate this skill when the user - Creates, modifies, or troubleshoots\n**dbt models or pipelines** - Needs to **optimize SQL** within a dbt project - Is\n**setting up a new dbt project** or configuring existing one.': '为 BigQuery 创建、修改和优化 dbt 管道的专业指南。适用于：用户要求生成或修改 dbt 模型或项目、创建/排查 dbt 模型与管道、优化 dbt 项目中的 SQL 查询，或初始化/配置 dbt 项目。',
        'Finds and inspects data assets within Google Cloud. Relevant when any of the following conditions are true: 1. The user request involves finding, exploring, or inspecting data assets in Google Cloud, such as: - BigQuery datasets, tables, or views - BigLake catalog or tables - Spanner instances, databases or tables - etc. 2. You need to retrieve the schema, metadata, or governance policies for a GCP data asset. 3. You have a keyword or topic (e.g., "sales data") but lack the specific table or resource ID. 4. You are attempting to find data using `bq ls`, as this skill offers a superior approach. Don\'t use when: - Assets are outside Google Cloud': '在 Google Cloud 中查找与检查数据资产。适用于：1. 查找或探索 GCP 中的数据资产（BigQuery 数据集/表/视图、BigLake 目录/表、Spanner 实例/数据库/表等）；2. 获取 GCP 数据资产的架构（Schema）、元数据或治理策略；3. 拥有关键词或主题（如“销售数据”）但缺少具体表名或资源 ID；4. 试图使用 bq ls 查找数据时（本技能提供更优方法）。不适用于 Google Cloud 外部资产。',
        'Finds and inspects data assets within Google Cloud. Relevant when any of the following conditions are true: 1. The user request involves finding, exploring, or inspecting data assets in Google Cloud, such as: - BigQuery datasets, tables, or views - BigLake catalog or tables - Spanner instances, databases or tables - etc. 2. You need to retrieve the schema, metadata, or governance policies for a GCP data asset. 3. You have a keyword or topic (e.g., "sales data") but lack the specific table or resource ID. 4. You are attempting to find data using `bq ls`, as this skill offers a superior approach. Don\'t use when: - Assets are outside Google Cloud.': '在 Google Cloud 中查找与检查数据资产。适用于：1. 查找或探索 GCP 中的数据资产（BigQuery 数据集/表/视图、BigLake 目录/表、Spanner 实例/数据库/表等）；2. 获取 GCP 数据资产的架构（Schema）、元数据或治理策略；3. 拥有关键词或主题（如“销售数据”）但缺少具体表名或资源 ID；4. 试图使用 bq ls 查找数据时（本技能提供更优方法）。不适用于 Google Cloud 外部资产。',
        'Finds and inspects data assets within Google Cloud.\nRelevant when any of the following conditions are true:\n  1. The user request involves finding, exploring, or inspecting data assets\n     in Google Cloud, such as:\n       - BigQuery datasets, tables, or views\n       - BigLake catalog or tables\n       - Spanner instances, databases or tables\n       - etc.\n  2. You need to retrieve the schema, metadata, or governance policies for a\n     GCP data asset.\n  3. You have a keyword or topic (e.g., "sales data") but lack the specific\n     table or resource ID.\n  4. You are attempting to find data using `bq ls`, as this skill offers a\n     superior approach.\nDon\'t use when:\n  - Assets are outside Google Cloud': '在 Google Cloud 中查找与检查数据资产。适用于：1. 查找或探索 GCP 中的数据资产（BigQuery 数据集/表/视图、BigLake 目录/表、Spanner 实例/数据库/表等）；2. 获取 GCP 数据资产的架构（Schema）、元数据或治理策略；3. 拥有关键词或主题（如“销售数据”）但缺少具体表名或资源 ID；4. 试图使用 bq ls 查找数据时（本技能提供更优方法）。不适用于 Google Cloud 外部资产。',
        'Finds and inspects data assets within Google Cloud.\nRelevant when any of the following conditions are true:\n  1. The user request involves finding, exploring, or inspecting data assets\n     in Google Cloud, such as:\n       - BigQuery datasets, tables, or views\n       - BigLake catalog or tables\n       - Spanner instances, databases or tables\n       - etc.\n  2. You need to retrieve the schema, metadata, or governance policies for a\n     GCP data asset.\n  3. You have a keyword or topic (e.g., "sales data") but lack the specific\n     table or resource ID.\n  4. You are attempting to find data using `bq ls`, as this skill offers a\n     superior approach.\nDon\'t use when:\n  - Assets are outside Google Cloud.': '在 Google Cloud 中查找与检查数据资产。适用于：1. 查找或探索 GCP 中的数据资产（BigQuery 数据集/表/视图、BigLake 目录/表、Spanner 实例/数据库/表等）；2. 获取 GCP 数据资产的架构（Schema）、元数据或治理策略；3. 拥有关键词或主题（如“销售数据”）但缺少具体表名或资源 ID；4. 试图使用 bq ls 查找数据时（本技能提供更优方法）。不适用于 Google Cloud 外部资产。',
        'Provides expert guidance for troubleshooting Cloud Composer (Apache Airflow) and Orchestration pipelines. Use this skill when the user asks to generate Root Cause Analysis (RCA), troubleshoot or fix a failed pipeline, DAG in Composer environment and generate RCA report.': '排查 Cloud Composer (Apache Airflow) 及编排管道故障的专业指南。适用于用户要求生成根本原因分析 (RCA)、排查或修复 Composer 环境中失败的管道与 DAG，以及生成 RCA 分析报告。',
        'Provides expert guidance for troubleshooting Cloud Composer (Apache Airflow) and Orchestration pipelines. Use this skill when the user asks to generate Root Cause Analysis (RCA), troubleshoot or fix a failed pipeline, DAG in Composer environment and generate RCA report': '排查 Cloud Composer (Apache Airflow) 及编排管道故障的专业指南。适用于用户要求生成根本原因分析 (RCA)、排查或修复 Composer 环境中失败的管道与 DAG，以及生成 RCA 分析报告',
        '\'Provides expert guidance for troubleshooting Cloud Composer (Apache\nAirflow) and Orchestration pipelines. Use this skill when the user asks to generate\nRoot Cause Analysis (RCA), troubleshoot or fix a failed pipeline, DAG in Composer\nenvironment and generate RCA report.\n\n\'': '排查 Cloud Composer (Apache Airflow) 及编排管道故障的专业指南。适用于用户要求生成根本原因分析 (RCA)、排查或修复 Composer 环境中失败的管道与 DAG，以及生成 RCA 分析报告。',
        '\'Provides expert guidance for troubleshooting Cloud Composer (Apache\nAirflow) and Orchestration pipelines. Use this skill when the user asks to generate\nRoot Cause Analysis (RCA), troubleshoot or fix a failed pipeline, DAG in Composer\nenvironment and generate RCA report.\n\n\'.': '排查 Cloud Composer (Apache Airflow) 及编排管道故障的专业指南。适用于用户要求生成根本原因分析 (RCA)、排查或修复 Composer 环境中失败的管道与 DAG，以及生成 RCA 分析报告。',
        'Primary entry point for building, managing, and orchestrating data pipelines on Google Cloud. Guides users to the appropriate skill for dbt, Dataflow (Apache Beam), Dataform, Spark (Dataproc Serverless), BigQuery Data Transfer Service (DTS) or orchestration pipeline using Cloud Composer. Clarify requirements and resolve ambiguity for creating, updating and running data pipelines.': '在 Google Cloud 上构建、管理和编排数据管道的总入口。指导用户根据需求选用 dbt、Dataflow (Apache Beam)、Dataform、Spark (Dataproc Serverless)、BigQuery 数据传输服务 (DTS) 或 Cloud Composer 编排管道，明确需求并消除数据管道创建、更新与运行中的歧义。',
        'Primary entry point for building, managing, and orchestrating data pipelines on Google Cloud. Guides users to the appropriate skill for dbt, Dataflow (Apache Beam), Dataform, Spark (Dataproc Serverless), BigQuery Data Transfer Service (DTS) or orchestration pipeline using Cloud Composer. Clarify requirements and resolve ambiguity for creating, updating and running data pipelines': '在 Google Cloud 上构建、管理和编排数据管道的总入口。指导用户根据需求选用 dbt、Dataflow (Apache Beam)、Dataform、Spark (Dataproc Serverless)、BigQuery 数据传输服务 (DTS) 或 Cloud Composer 编排管道，明确需求并消除数据管道创建、更新与运行中的歧义',
        '\'Primary entry point for building, managing, and orchestrating data pipelines\non Google Cloud. Guides users to the appropriate skill for dbt, Dataflow (Apache\nBeam), Dataform, Spark (Dataproc Serverless), BigQuery Data Transfer Service (DTS)\nor orchestration pipeline using Cloud Composer. Clarify requirements and resolve\nambiguity for creating, updating and running data pipelines.\n\n\'': '在 Google Cloud 上构建、管理和编排数据管道的总入口。指导用户根据需求选用 dbt、Dataflow (Apache Beam)、Dataform、Spark (Dataproc Serverless)、BigQuery 数据传输服务 (DTS) 或 Cloud Composer 编排管道，明确需求并消除数据管道创建、更新与运行中的歧义。',
        '\'Primary entry point for building, managing, and orchestrating data pipelines\non Google Cloud. Guides users to the appropriate skill for dbt, Dataflow (Apache\nBeam), Dataform, Spark (Dataproc Serverless), BigQuery Data Transfer Service (DTS)\nor orchestration pipeline using Cloud Composer. Clarify requirements and resolve\nambiguity for creating, updating and running data pipelines.\n\n\'.': '在 Google Cloud 上构建、管理和编排数据管道的总入口。指导用户根据需求选用 dbt、Dataflow (Apache Beam)、Dataform、Spark (Dataproc Serverless)、BigQuery 数据传输服务 (DTS) 或 Cloud Composer 编排管道，明确需求并消除数据管道创建、更新与运行中的歧义。',
        'Guides writing, packaging, executing, and troubleshooting Apache Beam pipelines on Dataflow. Use when creating new pipelines, configuring Flex Templates, or analyzing performance of Dataflow jobs. Capabilities include Java/Python/Go setup, Cloud Build integration, and deep diagnostic analysis of job health and autoscaling. Use when: - Creating an Apache Beam Dataflow pipeline. - Creating a Google Dataflow Flex Template. - Using an existing Google Dataflow Template. - Debugging Dataflow pipeline - Troubleshooting Dataflow pipeline - Analyzing Performance of Dataflow pipeline. Key capabilities: Java/Python/Go project setup, Flex Templates (with Cloud Build), and diagnostics for streaming job health, bottlenecks, and autoscaling. Do NOT use for: - General GCP resource management unrelated to Dataflow. - Issues with other GCP services (e.g., GCE, GCS, BigQuery) unless directly impacting Dataflow pipeline execution. - Pipeline technologies other than Apache Beam on Dataflow.': '在 Dataflow 上编写、打包、执行和排查 Apache Beam 管道的指南。适用于创建新管道、修改现有 Beam 代码、配置管道执行参数、诊断失败作业、优化管道性能与成本，或实现流式/批处理模式。不适用于常规 BigQuery 查询、Dataproc/Spark 作业或 Cloud Composer DAG 编写。',
        'Guides writing, packaging, executing, and troubleshooting Apache Beam pipelines on Dataflow. Use when creating new pipelines, configuring Flex Templates, or analyzing performance of Dataflow jobs. Capabilities include Java/Python/Go setup, Cloud Build integration, and deep diagnostic analysis of job health and autoscaling. Use when: - Creating an Apache Beam Dataflow pipeline. - Creating a Google Dataflow Flex Template. - Using an existing Google Dataflow Template. - Debugging Dataflow pipeline - Troubleshooting Dataflow pipeline - Analyzing Performance of Dataflow pipeline. Key capabilities: Java/Python/Go project setup, Flex Templates (with Cloud Build), and diagnostics for streaming job health, bottlenecks, and autoscaling. Do NOT use for: - General GCP resource management unrelated to Dataflow. - Issues with other GCP services (e.g., GCE, GCS, BigQuery) unless directly impacting Dataflow pipeline execution. - Pipeline technologies other than Apache Beam on Dataflow': '在 Dataflow 上编写、打包、执行和排查 Apache Beam 管道的指南。适用于创建新管道、修改现有 Beam 代码、配置管道执行参数、诊断失败作业、优化管道性能与成本，或实现流式/批处理模式。不适用于常规 BigQuery 查询、Dataproc/Spark 作业或 Cloud Composer DAG 编写',
        'Guides writing, packaging, executing, and troubleshooting Apache Beam\npipelines on Dataflow. Use when creating new pipelines, configuring Flex\nTemplates, or analyzing performance of Dataflow jobs. Capabilities include\nJava/Python/Go setup, Cloud Build integration, and deep diagnostic analysis\nof job health and autoscaling.\n\nUse when:\n- Creating an Apache Beam Dataflow pipeline.\n- Creating a Google Dataflow Flex Template.\n- Using an existing Google Dataflow Template.\n- Debugging Dataflow pipeline\n- Troubleshooting Dataflow pipeline\n- Analyzing Performance of Dataflow pipeline.\n\nKey capabilities: Java/Python/Go project setup, Flex Templates (with\nCloud Build), and diagnostics for streaming job health, bottlenecks,\nand autoscaling.\n\nDo NOT use for:\n- General GCP resource management unrelated to Dataflow.\n- Issues with other GCP services (e.g., GCE, GCS, BigQuery) unless directly\n  impacting Dataflow pipeline execution.\n- Pipeline technologies other than Apache Beam on Dataflow.': '在 Dataflow 上编写、打包、执行和排查 Apache Beam 管道的指南。适用于创建新管道、修改现有 Beam 代码、配置管道执行参数、诊断失败作业、优化管道性能与成本，或实现流式/批处理模式。不适用于常规 BigQuery 查询、Dataproc/Spark 作业或 Cloud Composer DAG 编写。',
        'Guides writing, packaging, executing, and troubleshooting Apache Beam\npipelines on Dataflow. Use when creating new pipelines, configuring Flex\nTemplates, or analyzing performance of Dataflow jobs. Capabilities include\nJava/Python/Go setup, Cloud Build integration, and deep diagnostic analysis\nof job health and autoscaling.\n\nUse when:\n- Creating an Apache Beam Dataflow pipeline.\n- Creating a Google Dataflow Flex Template.\n- Using an existing Google Dataflow Template.\n- Debugging Dataflow pipeline\n- Troubleshooting Dataflow pipeline\n- Analyzing Performance of Dataflow pipeline.\n\nKey capabilities: Java/Python/Go project setup, Flex Templates (with\nCloud Build), and diagnostics for streaming job health, bottlenecks,\nand autoscaling.\n\nDo NOT use for:\n- General GCP resource management unrelated to Dataflow.\n- Issues with other GCP services (e.g., GCE, GCS, BigQuery) unless directly\n  impacting Dataflow pipeline execution.\n- Pipeline technologies other than Apache Beam on Dataflow': '在 Dataflow 上编写、打包、执行和排查 Apache Beam 管道的指南。适用于创建新管道、修改现有 Beam 代码、配置管道执行参数、诊断失败作业、优化管道性能与成本，或实现流式/批处理模式。不适用于常规 BigQuery 查询、Dataproc/Spark 作业或 Cloud Composer DAG 编写',
        'Provides recommendations and best practices for creating, configuring, tuning and optimizing Managed Service for Apache Airflow (MSAA, Cloud Composer) environments. Use when the user asks for guidance, recommendations, or best practices on configuring Cloud Composer, scaling Airflow environments, preventing workload restarts, or analyzing system health.': '创建、配置、调优和优化 Managed Service for Apache Airflow (MSAA, Cloud Composer) 环境的建议与最佳实践。适用于用户咨询有关配置 Cloud Composer、扩展 Airflow 环境、防止工作负载重启或分析系统运行健康状况的指导与最佳实践。',
        'Provides recommendations and best practices for creating, configuring, tuning and optimizing Managed Service for Apache Airflow (MSAA, Cloud Composer) environments. Use when the user asks for guidance, recommendations, or best practices on configuring Cloud Composer, scaling Airflow environments, preventing workload restarts, or analyzing system health': '创建、配置、调优和优化 Managed Service for Apache Airflow (MSAA, Cloud Composer) 环境的建议与最佳实践。适用于用户咨询有关配置 Cloud Composer、扩展 Airflow 环境、防止工作负载重启或分析系统运行健康状况的指导与最佳实践',
        '\'Provides recommendations and best practices for creating, configuring, tuning and optimizing Managed Service for Apache Airflow (MSAA, Cloud Composer) environments. Use when the user asks for guidance, recommendations, or best practices on configuring Cloud Composer, scaling Airflow environments, preventing workload restarts, or analyzing system health.\'': '创建、配置、调优和优化 Managed Service for Apache Airflow (MSAA, Cloud Composer) 环境的建议与最佳实践。适用于用户咨询有关配置 Cloud Composer、扩展 Airflow 环境、防止工作负载重启或分析系统运行健康状况的指导与最佳实践。',
        '\'Provides recommendations and best practices for creating, configuring, tuning and optimizing Managed Service for Apache Airflow (MSAA, Cloud Composer) environments. Use when the user asks for guidance, recommendations, or best practices on configuring Cloud Composer, scaling Airflow environments, preventing workload restarts, or analyzing system health.\'.': '创建、配置、调优和优化 Managed Service for Apache Airflow (MSAA, Cloud Composer) 环境的建议与最佳实践。适用于用户咨询有关配置 Cloud Composer、扩展 Airflow 环境、防止工作负载重启或分析系统运行健康状况的指导与最佳实践。',
        'Upgrades Spark workloads on Google Cloud Managed Service for Apache Spark (formerly known as Dataproc) clusters and Serverless to a newer image or runtime version. Supports static compatibility analysis, code upgrade, build checks against the target version, and optional verification runs. Use when: - Upgrading Managed Spark versions (major, minor, or sub-minor) or assessing upgrade readiness. Example prompt: "Upgrade Managed Spark job [job_id] in project [project_id], region [region] to target version [target_version]. Code location: [local path or GCS path]. Target GCS path: [gcs_target_path]" Don\'t use when: - Writing new Spark code. - Migrating non-Spark workloads (e.g., Hive/Flink to Spark). - Troubleshooting a failed Spark job that is not part of an upgrade. Limitation: This skill does not support data/result validation currently.': '将 Google Cloud Managed Service for Apache Spark（原 Dataproc）集群和 Serverless 上的 Spark 工作负载升级到较新的镜像或运行时版本。支持静态兼容性分析、代码升级、针对目标版本的构建检查，以及可选的验证运行。',
        'Upgrades Spark workloads on Google Cloud Managed Service for Apache Spark (formerly known as Dataproc) clusters and Serverless to a newer image or runtime version. Supports static compatibility analysis, code upgrade, build checks against the target version, and optional verification runs. Use when: - Upgrading Managed Spark versions (major, minor, or sub-minor) or assessing upgrade readiness. Example prompt: "Upgrade Managed Spark job [job_id] in project [project_id], region [region] to target version [target_version]. Code location: [local path or GCS path]. Target GCS path: [gcs_target_path]" Don\'t use when: - Writing new Spark code. - Migrating non-Spark workloads (e.g., Hive/Flink to Spark). - Troubleshooting a failed Spark job that is not part of an upgrade. Limitation: This skill does not support data/result validation currently': '将 Google Cloud Managed Service for Apache Spark（原 Dataproc）集群和 Serverless 上的 Spark 工作负载升级到较新的镜像或运行时版本。支持静态兼容性分析、代码升级、针对目标版本的构建检查，以及可选的验证运行',
        'Upgrades Spark workloads on Google Cloud Managed Service for Apache Spark (formerly known as Dataproc) clusters and Serverless to a newer image or runtime version. Supports static compatibility analysis, code upgrade, build checks against the target version, and optional verification runs.\nUse when:\n- Upgrading Managed Spark versions (major, minor, or sub-minor) or assessing upgrade readiness.\nExample prompt:\n"Upgrade Managed Spark job [job_id] in project [project_id], region [region] to target version [target_version]. Code location: [local path or GCS path]. Target GCS path: [gcs_target_path]"\nDon\'t use when:\n- Writing new Spark code.\n- Migrating non-Spark workloads (e.g., Hive/Flink to Spark).\n- Troubleshooting a failed Spark job that is not part of an upgrade.\nLimitation: This skill does not support data/result validation currently.': '将 Google Cloud Managed Service for Apache Spark（原 Dataproc）集群和 Serverless 上的 Spark 工作负载升级到较新的镜像或运行时版本。支持静态兼容性分析、代码升级、针对目标版本的构建检查，以及可选的验证运行。',
        'Upgrades Spark workloads on Google Cloud Managed Service for Apache Spark (formerly known as Dataproc) clusters and Serverless to a newer image or runtime version. Supports static compatibility analysis, code upgrade, build checks against the target version, and optional verification runs.\nUse when:\n- Upgrading Managed Spark versions (major, minor, or sub-minor) or assessing upgrade readiness.\nExample prompt:\n"Upgrade Managed Spark job [job_id] in project [project_id], region [region] to target version [target_version]. Code location: [local path or GCS path]. Target GCS path: [gcs_target_path]"\nDon\'t use when:\n- Writing new Spark code.\n- Migrating non-Spark workloads (e.g., Hive/Flink to Spark).\n- Troubleshooting a failed Spark job that is not part of an upgrade.\nLimitation: This skill does not support data/result validation currently': '将 Google Cloud Managed Service for Apache Spark（原 Dataproc）集群和 Serverless 上的 Spark 工作负载升级到较新的镜像或运行时版本。支持静态兼容性分析、代码升级、针对目标版本的构建检查，以及可选的验证运行',
        'This skill helps the agent generate or update orchestration pipeline definitions for Google Cloud Composer to initialize orchestration pipeline or update the orchestration definition for orchestration of various data pipelines, like dbt pipelines, notebooks, Spark jobs, Dataform, Python scripts, Vertex AI custom jobs, Machine Learning training, or inline BigQuery SQL queries. This skill also helps deploy and trigger orchestration pipelines.': '帮助智能体为 Google Cloud Composer 生成或更新编排管道定义，用于初始化或更新各类数据管道的编排流程，包括 dbt 管道、Notebook、Spark 作业、Dataform、Python 脚本、Vertex AI 自定义作业、机器学习训练或内联 BigQuery SQL 查询。同时支持部署与触发编排管道。',
        'This skill helps the agent generate or update orchestration pipeline definitions for Google Cloud Composer to initialize orchestration pipeline or update the orchestration definition for orchestration of various data pipelines, like dbt pipelines, notebooks, Spark jobs, Dataform, Python scripts, Vertex AI custom jobs, Machine Learning training, or inline BigQuery SQL queries. This skill also helps deploy and trigger orchestration pipelines': '帮助智能体为 Google Cloud Composer 生成或更新编排管道定义，用于初始化或更新各类数据管道的编排流程，包括 dbt 管道、Notebook、Spark 作业、Dataform、Python 脚本、Vertex AI 自定义作业、机器学习训练或内联 BigQuery SQL 查询。同时支持部署与触发编排管道',
        'This skill helps the agent generate or update orchestration pipeline\ndefinitions for Google Cloud Composer to initialize orchestration pipeline or update\nthe orchestration definition for orchestration of various data pipelines, like dbt\npipelines, notebooks, Spark jobs, Dataform, Python scripts, Vertex AI custom jobs,\nMachine Learning training, or inline BigQuery SQL queries. This skill also helps\ndeploy and trigger orchestration pipelines.': '帮助智能体为 Google Cloud Composer 生成或更新编排管道定义，用于初始化或更新各类数据管道的编排流程，包括 dbt 管道、Notebook、Spark 作业、Dataform、Python 脚本、Vertex AI 自定义作业、机器学习训练或内联 BigQuery SQL 查询。同时支持部署与触发编排管道。',
        'This skill helps the agent generate or update orchestration pipeline\ndefinitions for Google Cloud Composer to initialize orchestration pipeline or update\nthe orchestration definition for orchestration of various data pipelines, like dbt\npipelines, notebooks, Spark jobs, Dataform, Python scripts, Vertex AI custom jobs,\nMachine Learning training, or inline BigQuery SQL queries. This skill also helps\ndeploy and trigger orchestration pipelines': '帮助智能体为 Google Cloud Composer 生成或更新编排管道定义，用于初始化或更新各类数据管道的编排流程，包括 dbt 管道、Notebook、Spark 作业、Dataform、Python 脚本、Vertex AI 自定义作业、机器学习训练或内联 BigQuery SQL 查询。同时支持部署与触发编排管道',
        'Automates declarative resource creation and provisioning for data pipelines, supporting BigQuery, Dataform, Dataproc, BigQuery Data Transfer Service (DTS), and other resources. It manages environment-specific configurations (dev, staging, prod) through a deployment.yaml file. Use when: - Modifying or creating deployment.yaml for deployment settings. - Resolving environment-specific variables (e.g., Project IDs, Regions) for deployment. - Provisioning supported infrastructure like BigQuery datasets/tables, Dataform resources, or DTS resources via deployment.yaml. Do not use when: - Resources already exist. - Managing resources not supported by `gcloud beta orchestration-pipelines resource-types list`. - Managing general cloud infrastructure (VMs, networks, Kubernetes, IAM policies), which are better suited for Terraform. - Infrastructure spans multiple cloud providers (AWS, Azure, etc.). - Already uses Terraform for the target resources.': '自动化声明式数据管道资源创建与调配，支持 BigQuery、Dataform、Dataproc、BigQuery 数据传输服务 (DTS) 等资源。通过 deployment.yaml 文件管理不同环境（开发环境 dev、预发环境 staging、生产环境 prod）的专用配置。',
        'Automates declarative resource creation and provisioning for data pipelines, supporting BigQuery, Dataform, Dataproc, BigQuery Data Transfer Service (DTS), and other resources. It manages environment-specific configurations (dev, staging, prod) through a deployment.yaml file. Use when: - Modifying or creating deployment.yaml for deployment settings. - Resolving environment-specific variables (e.g., Project IDs, Regions) for deployment. - Provisioning supported infrastructure like BigQuery datasets/tables, Dataform resources, or DTS resources via deployment.yaml. Do not use when: - Resources already exist. - Managing resources not supported by `gcloud beta orchestration-pipelines resource-types list`. - Managing general cloud infrastructure (VMs, networks, Kubernetes, IAM policies), which are better suited for Terraform. - Infrastructure spans multiple cloud providers (AWS, Azure, etc.). - Already uses Terraform for the target resources': '自动化声明式数据管道资源创建与调配，支持 BigQuery、Dataform、Dataproc、BigQuery 数据传输服务 (DTS) 等资源。通过 deployment.yaml 文件管理不同环境（开发环境 dev、预发环境 staging、生产环境 prod）的专用配置',
        'Automates declarative resource creation and provisioning for data pipelines, supporting BigQuery, Dataform, Dataproc, BigQuery Data Transfer Service (DTS), and other resources. It manages environment-specific configurations (dev, staging, prod) through a deployment.yaml file.\nUse when:\n- Modifying or creating deployment.yaml for deployment settings.\n- Resolving environment-specific variables (e.g., Project IDs, Regions) for deployment.\n- Provisioning supported infrastructure like BigQuery datasets/tables, Dataform resources, or DTS resources via deployment.yaml.\nDo not use when:\n- Resources already exist.\n- Managing resources not supported by `gcloud beta orchestration-pipelines resource-types list`.\n- Managing general cloud infrastructure (VMs, networks, Kubernetes, IAM policies), which are better suited for Terraform.\n- Infrastructure spans multiple cloud providers (AWS, Azure, etc.).\n- Already uses Terraform for the target resources.': '自动化声明式数据管道资源创建与调配，支持 BigQuery、Dataform、Dataproc、BigQuery 数据传输服务 (DTS) 等资源。通过 deployment.yaml 文件管理不同环境（开发环境 dev、预发环境 staging、生产环境 prod）的专用配置。',
        'Automates declarative resource creation and provisioning for data pipelines, supporting BigQuery, Dataform, Dataproc, BigQuery Data Transfer Service (DTS), and other resources. It manages environment-specific configurations (dev, staging, prod) through a deployment.yaml file.\nUse when:\n- Modifying or creating deployment.yaml for deployment settings.\n- Resolving environment-specific variables (e.g., Project IDs, Regions) for deployment.\n- Provisioning supported infrastructure like BigQuery datasets/tables, Dataform resources, or DTS resources via deployment.yaml.\nDo not use when:\n- Resources already exist.\n- Managing resources not supported by `gcloud beta orchestration-pipelines resource-types list`.\n- Managing general cloud infrastructure (VMs, networks, Kubernetes, IAM policies), which are better suited for Terraform.\n- Infrastructure spans multiple cloud providers (AWS, Azure, etc.).\n- Already uses Terraform for the target resources': '自动化声明式数据管道资源创建与调配，支持 BigQuery、Dataform、Dataproc、BigQuery 数据传输服务 (DTS) 等资源。通过 deployment.yaml 文件管理不同环境（开发环境 dev、预发环境 staging、生产环境 prod）的专用配置',
        'Authors, optimizes, and runs PySpark and Spark code on Google Cloud Managed Spark (Dataproc Serverless, clusters, and Spark Connect). Use when: - Authoring or running Spark/PySpark notebooks in any kernel (Local Kernel with spark-remote templates, Remote Spark / Remote Kernel, ManagedSparkSession, Spark Connect). - Querying, transforming, or writing data with PySpark or Spark SQL, including Apache Iceberg / BigLake Iceberg tables, BigQuery, GCS, Spanner, or Cloud SQL. - Building PySpark ETL pipelines, machine learning workloads, or batch jobs. - Managing Dataproc clusters, serverless batches, or interactive sessions. - Optimizing PySpark or Spark SQL queries for performance, memory, and OOM prevention. Do NOT use when: - Auditing multi-region fleet inventory, DCU/cost consumption, idle/zombie clusters, or workload observability (use @skill:gcp-spark-observability). - Troubleshooting failed Spark jobs or Dataproc batches (use @skill:gcp-spark-troubleshooting).': '在 Google Cloud Managed Spark（Dataproc Serverless、集群或对接 GCP 数据服务的本地开发）上编写、优化和运行 PySpark 及 Spark 代码。适用于编写 PySpark 数据转换、调优 Spark 内存/执行器配置、使用 Spark 读写 BigQuery 或 GCS 数据集，或提交 Dataproc Serverless 批处理与集群作业。不适用于非 Spark 的普通 Python 数据处理、BigQuery 纯 SQL 或 Beam/Dataflow。',
        'Authors, optimizes, and runs PySpark and Spark code on Google Cloud Managed Spark (Dataproc Serverless, clusters, and Spark Connect). Use when: - Authoring or running Spark/PySpark notebooks in any kernel (Local Kernel with spark-remote templates, Remote Spark / Remote Kernel, ManagedSparkSession, Spark Connect). - Querying, transforming, or writing data with PySpark or Spark SQL, including Apache Iceberg / BigLake Iceberg tables, BigQuery, GCS, Spanner, or Cloud SQL. - Building PySpark ETL pipelines, machine learning workloads, or batch jobs. - Managing Dataproc clusters, serverless batches, or interactive sessions. - Optimizing PySpark or Spark SQL queries for performance, memory, and OOM prevention. Do NOT use when: - Auditing multi-region fleet inventory, DCU/cost consumption, idle/zombie clusters, or workload observability (use @skill:gcp-spark-observability). - Troubleshooting failed Spark jobs or Dataproc batches (use @skill:gcp-spark-troubleshooting)': '在 Google Cloud Managed Spark（Dataproc Serverless、集群或对接 GCP 数据服务的本地开发）上编写、优化和运行 PySpark 及 Spark 代码。适用于编写 PySpark 数据转换、调优 Spark 内存/执行器配置、使用 Spark 读写 BigQuery 或 GCS 数据集，或提交 Dataproc Serverless 批处理与集群作业。不适用于非 Spark 的普通 Python 数据处理、BigQuery 纯 SQL 或 Beam/Dataflow',
        'Authors, optimizes, and runs PySpark and Spark code on Google Cloud Managed Spark\n(Dataproc Serverless, clusters, and Spark Connect).\nUse when:\n- Authoring or running Spark/PySpark notebooks in any kernel (Local Kernel with\n  spark-remote templates, Remote Spark / Remote Kernel, ManagedSparkSession, Spark Connect).\n- Querying, transforming, or writing data with PySpark or Spark SQL, including\n  Apache Iceberg / BigLake Iceberg tables, BigQuery, GCS, Spanner, or Cloud SQL.\n- Building PySpark ETL pipelines, machine learning workloads, or batch jobs.\n- Managing Dataproc clusters, serverless batches, or interactive sessions.\n- Optimizing PySpark or Spark SQL queries for performance, memory, and OOM prevention.\nDo NOT use when:\n- Auditing multi-region fleet inventory, DCU/cost consumption, idle/zombie clusters, or workload observability (use @skill:gcp-spark-observability).\n- Troubleshooting failed Spark jobs or Dataproc batches (use @skill:gcp-spark-troubleshooting).': '在 Google Cloud Managed Spark（Dataproc Serverless、集群或对接 GCP 数据服务的本地开发）上编写、优化和运行 PySpark 及 Spark 代码。适用于编写 PySpark 数据转换、调优 Spark 内存/执行器配置、使用 Spark 读写 BigQuery 或 GCS 数据集，或提交 Dataproc Serverless 批处理与集群作业。不适用于非 Spark 的普通 Python 数据处理、BigQuery 纯 SQL 或 Beam/Dataflow。',
        'Authors, optimizes, and runs PySpark and Spark code on Google Cloud Managed Spark\n(Dataproc Serverless, clusters, and Spark Connect).\nUse when:\n- Authoring or running Spark/PySpark notebooks in any kernel (Local Kernel with\n  spark-remote templates, Remote Spark / Remote Kernel, ManagedSparkSession, Spark Connect).\n- Querying, transforming, or writing data with PySpark or Spark SQL, including\n  Apache Iceberg / BigLake Iceberg tables, BigQuery, GCS, Spanner, or Cloud SQL.\n- Building PySpark ETL pipelines, machine learning workloads, or batch jobs.\n- Managing Dataproc clusters, serverless batches, or interactive sessions.\n- Optimizing PySpark or Spark SQL queries for performance, memory, and OOM prevention.\nDo NOT use when:\n- Auditing multi-region fleet inventory, DCU/cost consumption, idle/zombie clusters, or workload observability (use @skill:gcp-spark-observability).\n- Troubleshooting failed Spark jobs or Dataproc batches (use @skill:gcp-spark-troubleshooting)': '在 Google Cloud Managed Spark（Dataproc Serverless、集群或对接 GCP 数据服务的本地开发）上编写、优化和运行 PySpark 及 Spark 代码。适用于编写 PySpark 数据转换、调优 Spark 内存/执行器配置、使用 Spark 读写 BigQuery 或 GCS 数据集，或提交 Dataproc Serverless 批处理与集群作业。不适用于非 Spark 的普通 Python 数据处理、BigQuery 纯 SQL 或 Beam/Dataflow',
        'Monitors, inventories, and assesses Google Cloud Managed Service for Apache Spark (Dataproc Serverless and Dataproc on Compute Engine) environments, clusters, batches, jobs, sessions, metrics, logs, costs, and configurations across single and multiple regions. Use when listing active or historical Spark workloads, discovering failed batches or jobs, auditing multi-region fleet inventory, calculating Serverless compute (DCU-Hours) and shuffle storage consumption, detecting idle or zombie clusters, inspecting scheduled pipeline cadence health, investigating failed cluster operations or stockouts, checking quotas and alerting coverage, or querying Cloud Monitoring and Cloud Logging telemetry. Don\'t use for deep root-cause analysis or performance optimization of a specific job or batch (use gcp-spark-troubleshooting), authoring new PySpark code (use gcp-spark), or upgrading Spark versions (use gcp-managed-spark-upgrades).': '监控、清点和评估 Google Cloud Managed Service for Apache Spark（Dataproc Serverless 及运行在 GCE/GKE 上的 Dataproc）工作负载。检索批处理、集群、作业和会话；提取指标、状态和健康指示器；导出结构化资源清单。适用于监控 Spark 环境、收集评估遥测数据、跨区域列出批处理/作业，或发现集群配置。不适用于失败或变慢作业的根本原因诊断（请使用 gcp-spark-troubleshooting）。',
        'Monitors, inventories, and assesses Google Cloud Managed Service for Apache Spark (Dataproc Serverless and Dataproc on Compute Engine) environments, clusters, batches, jobs, sessions, metrics, logs, costs, and configurations across single and multiple regions. Use when listing active or historical Spark workloads, discovering failed batches or jobs, auditing multi-region fleet inventory, calculating Serverless compute (DCU-Hours) and shuffle storage consumption, detecting idle or zombie clusters, inspecting scheduled pipeline cadence health, investigating failed cluster operations or stockouts, checking quotas and alerting coverage, or querying Cloud Monitoring and Cloud Logging telemetry. Don\'t use for deep root-cause analysis or performance optimization of a specific job or batch (use gcp-spark-troubleshooting), authoring new PySpark code (use gcp-spark), or upgrading Spark versions (use gcp-managed-spark-upgrades)': '监控、清点和评估 Google Cloud Managed Service for Apache Spark（Dataproc Serverless 及运行在 GCE/GKE 上的 Dataproc）工作负载。检索批处理、集群、作业和会话；提取指标、状态和健康指示器；导出结构化资源清单。适用于监控 Spark 环境、收集评估遥测数据、跨区域列出批处理/作业，或发现集群配置。不适用于失败或变慢作业的根本原因诊断（请使用 gcp-spark-troubleshooting）',
        'Monitors, inventories, and assesses Google Cloud Managed Service for Apache\nSpark (Dataproc Serverless and Dataproc on Compute Engine) environments,\nclusters, batches, jobs, sessions, metrics, logs, costs, and configurations\nacross single and multiple regions. Use when listing active or historical\nSpark workloads, discovering failed batches or jobs, auditing multi-region\nfleet inventory, calculating Serverless compute (DCU-Hours) and shuffle\nstorage consumption, detecting idle or zombie clusters, inspecting scheduled\npipeline cadence health, investigating failed cluster operations or\nstockouts, checking quotas and alerting coverage, or querying Cloud\nMonitoring and Cloud Logging telemetry. Don\'t use for deep root-cause\nanalysis or performance optimization of a specific job or batch (use\ngcp-spark-troubleshooting), authoring new PySpark code (use gcp-spark), or\nupgrading Spark versions (use gcp-managed-spark-upgrades).': '监控、清点和评估 Google Cloud Managed Service for Apache Spark（Dataproc Serverless 及运行在 GCE/GKE 上的 Dataproc）工作负载。检索批处理、集群、作业和会话；提取指标、状态和健康指示器；导出结构化资源清单。适用于监控 Spark 环境、收集评估遥测数据、跨区域列出批处理/作业，或发现集群配置。不适用于失败或变慢作业的根本原因诊断（请使用 gcp-spark-troubleshooting）。',
        'Monitors, inventories, and assesses Google Cloud Managed Service for Apache\nSpark (Dataproc Serverless and Dataproc on Compute Engine) environments,\nclusters, batches, jobs, sessions, metrics, logs, costs, and configurations\nacross single and multiple regions. Use when listing active or historical\nSpark workloads, discovering failed batches or jobs, auditing multi-region\nfleet inventory, calculating Serverless compute (DCU-Hours) and shuffle\nstorage consumption, detecting idle or zombie clusters, inspecting scheduled\npipeline cadence health, investigating failed cluster operations or\nstockouts, checking quotas and alerting coverage, or querying Cloud\nMonitoring and Cloud Logging telemetry. Don\'t use for deep root-cause\nanalysis or performance optimization of a specific job or batch (use\ngcp-spark-troubleshooting), authoring new PySpark code (use gcp-spark), or\nupgrading Spark versions (use gcp-managed-spark-upgrades)': '监控、清点和评估 Google Cloud Managed Service for Apache Spark（Dataproc Serverless 及运行在 GCE/GKE 上的 Dataproc）工作负载。检索批处理、集群、作业和会话；提取指标、状态和健康指示器；导出结构化资源清单。适用于监控 Spark 环境、收集评估遥测数据、跨区域列出批处理/作业，或发现集群配置。不适用于失败或变慢作业的根本原因诊断（请使用 gcp-spark-troubleshooting）',
        'Assesses the security posture of Google Cloud Storage (GCS) buckets and projects. Grounds every finding in gathered telemetry, evaluates buckets against Google security best practices (public access, IAM over-granting, CMEK, VPC Service Controls, audit logging), and correlates signals to flag toxic combinations of individually low-risk settings, with actionable remediation. Use whenever a user asks for a security scan, audit, review, vulnerability check, or compliance assessment (including SAIF) — or simply asks whether their buckets, project, or data are secure, exposed, public, or misconfigured, who can access their data, or wants storage hardened or locked down, e.g. before a launch. Don\'t use for diagnosing a specific access failure or 403, managing or configuring storage, investigating a live outage, or non-GCS resources (Compute Engine, GKE, etc.).': '评估 Google Cloud Storage (GCS) 存储桶和项目的安全状况。基于从 gcloud、gsutil 和 GCP API 收集的实际证据审查：IAM 绑定、存储桶级权限、统一存储桶级访问控制、公共访问防护、加密策略（CMEK 对比 Google 托管）、保留策略、对象版本控制和生命周期管理。输出按严重级别排序的风险评估报告、修复步骤及 gcloud CLI 修复命令。',
        'Assesses the security posture of Google Cloud Storage (GCS) buckets and projects. Grounds every finding in gathered telemetry, evaluates buckets against Google security best practices (public access, IAM over-granting, CMEK, VPC Service Controls, audit logging), and correlates signals to flag toxic combinations of individually low-risk settings, with actionable remediation. Use whenever a user asks for a security scan, audit, review, vulnerability check, or compliance assessment (including SAIF) — or simply asks whether their buckets, project, or data are secure, exposed, public, or misconfigured, who can access their data, or wants storage hardened or locked down, e.g. before a launch. Don\'t use for diagnosing a specific access failure or 403, managing or configuring storage, investigating a live outage, or non-GCS resources (Compute Engine, GKE, etc.)': '评估 Google Cloud Storage (GCS) 存储桶和项目的安全状况。基于从 gcloud、gsutil 和 GCP API 收集的实际证据审查：IAM 绑定、存储桶级权限、统一存储桶级访问控制、公共访问防护、加密策略（CMEK 对比 Google 托管）、保留策略、对象版本控制和生命周期管理。输出按严重级别排序的风险评估报告、修复步骤及 gcloud CLI 修复命令',
        'Assesses the security posture of Google Cloud Storage (GCS) buckets and\nprojects. Grounds every finding in gathered telemetry, evaluates buckets\nagainst Google security best practices (public access, IAM over-granting,\nCMEK, VPC Service Controls, audit logging), and correlates signals to flag\ntoxic combinations of individually low-risk settings, with actionable\nremediation. Use whenever a user asks for a security scan, audit, review,\nvulnerability check, or compliance assessment (including SAIF) — or simply\nasks whether their buckets, project, or data are secure, exposed, public, or\nmisconfigured, who can access their data, or wants storage hardened or\nlocked down, e.g. before a launch. Don\'t use for diagnosing a specific\naccess failure or 403, managing or configuring storage, investigating a\nlive outage, or non-GCS resources (Compute Engine, GKE, etc.).': '评估 Google Cloud Storage (GCS) 存储桶和项目的安全状况。基于从 gcloud、gsutil 和 GCP API 收集的实际证据审查：IAM 绑定、存储桶级权限、统一存储桶级访问控制、公共访问防护、加密策略（CMEK 对比 Google 托管）、保留策略、对象版本控制和生命周期管理。输出按严重级别排序的风险评估报告、修复步骤及 gcloud CLI 修复命令。',
        'Assesses the security posture of Google Cloud Storage (GCS) buckets and\nprojects. Grounds every finding in gathered telemetry, evaluates buckets\nagainst Google security best practices (public access, IAM over-granting,\nCMEK, VPC Service Controls, audit logging), and correlates signals to flag\ntoxic combinations of individually low-risk settings, with actionable\nremediation. Use whenever a user asks for a security scan, audit, review,\nvulnerability check, or compliance assessment (including SAIF) — or simply\nasks whether their buckets, project, or data are secure, exposed, public, or\nmisconfigured, who can access their data, or wants storage hardened or\nlocked down, e.g. before a launch. Don\'t use for diagnosing a specific\naccess failure or 403, managing or configuring storage, investigating a\nlive outage, or non-GCS resources (Compute Engine, GKE, etc.)': '评估 Google Cloud Storage (GCS) 存储桶和项目的安全状况。基于从 gcloud、gsutil 和 GCP API 收集的实际证据审查：IAM 绑定、存储桶级权限、统一存储桶级访问控制、公共访问防护、加密策略（CMEK 对比 Google 托管）、保留策略、对象版本控制和生命周期管理。输出按严重级别排序的风险评估报告、修复步骤及 gcloud CLI 修复命令',
        'Stores, retrieves, and manages data as objects in Cloud Storage on Google Cloud (also known colloquially as GCS) buckets. Use when you need to interact with Cloud Storage — set up a Storage MCP server (remote or local Toolbox), create or configure buckets, upload, download, stream, or transfer data, organize objects with folders, generate signed URLs, control access (IAM, ACLs, public access prevention), set storage classes (Standard, Nearline, Coldline, Archive), manage lifecycle and cost, protect data (versioning, CMEK, retention, Bucket Lock, holds, soft delete), host static websites, trigger Pub/Sub notifications, mount buckets (gcsfuse), or optimize performance. Covers gcloud storage / gsutil, JSON/XML APIs, client libraries, Terraform, and Cloud Storage MCP servers. Don\'t use for generic MCP setup that doesn\'t mention Cloud Storage, other MCP servers, block storage (Persistent Disk), BigQuery, or databases (Cloud SQL, Spanner, Bigtable, Firestore).': '在 Google Cloud Storage (GCS) 中以对象形式存储、检索和管理数据。适用于：上传、下载或同步文件到 GCS；创建与组织新存储桶（存储类型、区域位置、命名规范）；读取或检查 GCS 对象内容及元数据；管理对象生命周期（TTL、归档、分片清理）；配置存储桶安全策略（IAM、统一存储桶级访问、公共访问防护）；使用 Autoclass 或分级存储优化成本；排查拒绝访问 (403)、未找到 (404) 或上传错误。',
        'Stores, retrieves, and manages data as objects in Cloud Storage on Google Cloud (also known colloquially as GCS) buckets. Use when you need to interact with Cloud Storage — set up a Storage MCP server (remote or local Toolbox), create or configure buckets, upload, download, stream, or transfer data, organize objects with folders, generate signed URLs, control access (IAM, ACLs, public access prevention), set storage classes (Standard, Nearline, Coldline, Archive), manage lifecycle and cost, protect data (versioning, CMEK, retention, Bucket Lock, holds, soft delete), host static websites, trigger Pub/Sub notifications, mount buckets (gcsfuse), or optimize performance. Covers gcloud storage / gsutil, JSON/XML APIs, client libraries, Terraform, and Cloud Storage MCP servers. Don\'t use for generic MCP setup that doesn\'t mention Cloud Storage, other MCP servers, block storage (Persistent Disk), BigQuery, or databases (Cloud SQL, Spanner, Bigtable, Firestore)': '在 Google Cloud Storage (GCS) 中以对象形式存储、检索和管理数据。适用于：上传、下载或同步文件到 GCS；创建与组织新存储桶（存储类型、区域位置、命名规范）；读取或检查 GCS 对象内容及元数据；管理对象生命周期（TTL、归档、分片清理）；配置存储桶安全策略（IAM、统一存储桶级访问、公共访问防护）；使用 Autoclass 或分级存储优化成本；排查拒绝访问 (403)、未找到 (404) 或上传错误',
        'Stores, retrieves, and manages data as objects in Cloud Storage on Google\nCloud (also known colloquially as GCS) buckets. Use when you need to interact\nwith Cloud Storage — set up a Storage MCP server (remote or local Toolbox),\ncreate or configure buckets, upload, download, stream, or transfer data,\norganize objects with folders, generate signed URLs, control access (IAM,\nACLs, public access prevention), set storage classes (Standard, Nearline,\nColdline, Archive), manage lifecycle and cost, protect data (versioning,\nCMEK, retention, Bucket Lock, holds, soft delete), host static websites,\ntrigger Pub/Sub notifications, mount buckets (gcsfuse), or optimize\nperformance. Covers gcloud storage / gsutil, JSON/XML APIs, client\nlibraries, Terraform, and Cloud Storage MCP servers. Don\'t use for generic\nMCP setup that doesn\'t mention Cloud Storage, other MCP servers, block\nstorage (Persistent Disk), BigQuery, or databases (Cloud SQL, Spanner,\nBigtable, Firestore).': '在 Google Cloud Storage (GCS) 中以对象形式存储、检索和管理数据。适用于：上传、下载或同步文件到 GCS；创建与组织新存储桶（存储类型、区域位置、命名规范）；读取或检查 GCS 对象内容及元数据；管理对象生命周期（TTL、归档、分片清理）；配置存储桶安全策略（IAM、统一存储桶级访问、公共访问防护）；使用 Autoclass 或分级存储优化成本；排查拒绝访问 (403)、未找到 (404) 或上传错误。',
        'Stores, retrieves, and manages data as objects in Cloud Storage on Google\nCloud (also known colloquially as GCS) buckets. Use when you need to interact\nwith Cloud Storage — set up a Storage MCP server (remote or local Toolbox),\ncreate or configure buckets, upload, download, stream, or transfer data,\norganize objects with folders, generate signed URLs, control access (IAM,\nACLs, public access prevention), set storage classes (Standard, Nearline,\nColdline, Archive), manage lifecycle and cost, protect data (versioning,\nCMEK, retention, Bucket Lock, holds, soft delete), host static websites,\ntrigger Pub/Sub notifications, mount buckets (gcsfuse), or optimize\nperformance. Covers gcloud storage / gsutil, JSON/XML APIs, client\nlibraries, Terraform, and Cloud Storage MCP servers. Don\'t use for generic\nMCP setup that doesn\'t mention Cloud Storage, other MCP servers, block\nstorage (Persistent Disk), BigQuery, or databases (Cloud SQL, Spanner,\nBigtable, Firestore)': '在 Google Cloud Storage (GCS) 中以对象形式存储、检索和管理数据。适用于：上传、下载或同步文件到 GCS；创建与组织新存储桶（存储类型、区域位置、命名规范）；读取或检查 GCS 对象内容及元数据；管理对象生命周期（TTL、归档、分片清理）；配置存储桶安全策略（IAM、统一存储桶级访问、公共访问防护）；使用 Autoclass 或分级存储优化成本；排查拒绝访问 (403)、未找到 (404) 或上传错误',
        'Creates Cloud Storage (Google Cloud Storage, or GCS) buckets. Analyzes the workload (sensitive data, media hosting, ingestion, web hosting, archiving, backup, logging, analytics, AI/ML, or general-purpose), validates project-level security settings, and designs a secure-by-default, cost-effective configuration (location, storage class, uniform bucket-level access, public access prevention, soft delete, lifecycle) before creating it. Use whenever a user wants to create, make, set up, provision, or spin up a bucket, or needs object storage for an app, service, pipeline, or dataset — even a "simple" or "default" bucket, or when bucket creation is one step in a larger workflow. Outputs or executes the creation via gcloud, the JSON/REST API, Terraform, or SDK client libraries (C++, Java, Python, Go). Don\'t use for anything other than creating new buckets — for uploads, downloads, access changes, or reconfiguring existing buckets, use google-cloud-storage-basics.': '设计与创建 Cloud Storage (GCS) 存储桶架构。分析业务负载（敏感数据、媒体托管、数据湖、备份、法规合规），组合配置存储类别、双/多区域位置、统一存储桶级访问 (UBLA)、公共访问防护 (PAP)、软删除 (Soft Delete)、对象保留策略、对象版本控制、生命周期规则和 CMEK 自定义密钥加密。输出具体的 gcloud 命令或 Terraform 配置。适用于创建存储桶或设计存储架构。',
        'Creates Cloud Storage (Google Cloud Storage, or GCS) buckets. Analyzes the workload (sensitive data, media hosting, ingestion, web hosting, archiving, backup, logging, analytics, AI/ML, or general-purpose), validates project-level security settings, and designs a secure-by-default, cost-effective configuration (location, storage class, uniform bucket-level access, public access prevention, soft delete, lifecycle) before creating it. Use whenever a user wants to create, make, set up, provision, or spin up a bucket, or needs object storage for an app, service, pipeline, or dataset — even a "simple" or "default" bucket, or when bucket creation is one step in a larger workflow. Outputs or executes the creation via gcloud, the JSON/REST API, Terraform, or SDK client libraries (C++, Java, Python, Go). Don\'t use for anything other than creating new buckets — for uploads, downloads, access changes, or reconfiguring existing buckets, use google-cloud-storage-basics': '设计与创建 Cloud Storage (GCS) 存储桶架构。分析业务负载（敏感数据、媒体托管、数据湖、备份、法规合规），组合配置存储类别、双/多区域位置、统一存储桶级访问 (UBLA)、公共访问防护 (PAP)、软删除 (Soft Delete)、对象保留策略、对象版本控制、生命周期规则和 CMEK 自定义密钥加密。输出具体的 gcloud 命令或 Terraform 配置。适用于创建存储桶或设计存储架构',
        'Creates Cloud Storage (Google Cloud Storage, or GCS) buckets. Analyzes the\nworkload (sensitive data, media hosting, ingestion, web hosting, archiving,\nbackup, logging, analytics, AI/ML, or general-purpose), validates\nproject-level security settings, and designs a secure-by-default,\ncost-effective configuration (location, storage class, uniform bucket-level\naccess, public access prevention, soft delete, lifecycle) before creating it.\nUse whenever a user wants to create, make, set up, provision, or spin up a\nbucket, or needs object storage for an app, service, pipeline, or dataset —\neven a "simple" or "default" bucket, or when bucket creation is one step in a\nlarger workflow. Outputs or executes the creation via gcloud, the JSON/REST\nAPI, Terraform, or SDK client libraries (C++, Java, Python, Go). Don\'t use for\nanything other than creating new buckets — for uploads, downloads, access\nchanges, or reconfiguring existing buckets, use google-cloud-storage-basics.': '设计与创建 Cloud Storage (GCS) 存储桶架构。分析业务负载（敏感数据、媒体托管、数据湖、备份、法规合规），组合配置存储类别、双/多区域位置、统一存储桶级访问 (UBLA)、公共访问防护 (PAP)、软删除 (Soft Delete)、对象保留策略、对象版本控制、生命周期规则和 CMEK 自定义密钥加密。输出具体的 gcloud 命令或 Terraform 配置。适用于创建存储桶或设计存储架构。',
        'Creates Cloud Storage (Google Cloud Storage, or GCS) buckets. Analyzes the\nworkload (sensitive data, media hosting, ingestion, web hosting, archiving,\nbackup, logging, analytics, AI/ML, or general-purpose), validates\nproject-level security settings, and designs a secure-by-default,\ncost-effective configuration (location, storage class, uniform bucket-level\naccess, public access prevention, soft delete, lifecycle) before creating it.\nUse whenever a user wants to create, make, set up, provision, or spin up a\nbucket, or needs object storage for an app, service, pipeline, or dataset —\neven a "simple" or "default" bucket, or when bucket creation is one step in a\nlarger workflow. Outputs or executes the creation via gcloud, the JSON/REST\nAPI, Terraform, or SDK client libraries (C++, Java, Python, Go). Don\'t use for\nanything other than creating new buckets — for uploads, downloads, access\nchanges, or reconfiguring existing buckets, use google-cloud-storage-basics': '设计与创建 Cloud Storage (GCS) 存储桶架构。分析业务负载（敏感数据、媒体托管、数据湖、备份、法规合规），组合配置存储类别、双/多区域位置、统一存储桶级访问 (UBLA)、公共访问防护 (PAP)、软删除 (Soft Delete)、对象保留策略、对象版本控制、生命周期规则和 CMEK 自定义密钥加密。输出具体的 gcloud 命令或 Terraform 配置。适用于创建存储桶或设计存储架构',
        'Mounts Cloud Storage buckets as a POSIX file system with Cloud Storage FUSE (gcsfuse). Use when you need to interact with gcsfuse — decide whether FUSE, native gs:// reads, or Filestore/Managed Lustre fits a workload, deploy tuned mounts on GKE, Compute Engine, or Cloud Run, enable and size the file, stat, and list caches, tune mount flags (--implicit-dirs) or config-file settings, apply workload profiles, keep ML checkpointing safe (rename atomicity, hierarchical namespace, close-time finalization, concurrent writers), or diagnose slow training, low throughput, or GCS bill spikes on existing mounts with gcsfuse metrics. Covers mount semantics, the gcsfuse CLI and config file, the GKE gcsfuse CSI driver (Workload Identity principal:// bindings, profile StorageClasses, sidecar sizing), and Cloud Run volume mounts. Don\'t use for bucket administration or data management without a mount (google-cloud-storage-basics) or for fully POSIX-compliant shared file systems (Filestore, Managed Lustre; use gke-storage).': '使用 Cloud Storage FUSE (gcsfuse) 将 GCS 存储桶挂载为 POSIX 文件系统。适用于安装与配置 gcsfuse、在本地或 Compute Engine/GKE 上挂载存储桶、针对特定负载（AI/ML 训练、顺序读取、高写入吞吐）调优挂载参数、排查挂载错误或权限问题，以及评估 gcsfuse 的适用性。不适用于可通过 gsutil 或 gcloud storage 完成的标准文件上传、下载或桶管理。',
        'Mounts Cloud Storage buckets as a POSIX file system with Cloud Storage FUSE (gcsfuse). Use when you need to interact with gcsfuse — decide whether FUSE, native gs:// reads, or Filestore/Managed Lustre fits a workload, deploy tuned mounts on GKE, Compute Engine, or Cloud Run, enable and size the file, stat, and list caches, tune mount flags (--implicit-dirs) or config-file settings, apply workload profiles, keep ML checkpointing safe (rename atomicity, hierarchical namespace, close-time finalization, concurrent writers), or diagnose slow training, low throughput, or GCS bill spikes on existing mounts with gcsfuse metrics. Covers mount semantics, the gcsfuse CLI and config file, the GKE gcsfuse CSI driver (Workload Identity principal:// bindings, profile StorageClasses, sidecar sizing), and Cloud Run volume mounts. Don\'t use for bucket administration or data management without a mount (google-cloud-storage-basics) or for fully POSIX-compliant shared file systems (Filestore, Managed Lustre; use gke-storage)': '使用 Cloud Storage FUSE (gcsfuse) 将 GCS 存储桶挂载为 POSIX 文件系统。适用于安装与配置 gcsfuse、在本地或 Compute Engine/GKE 上挂载存储桶、针对特定负载（AI/ML 训练、顺序读取、高写入吞吐）调优挂载参数、排查挂载错误或权限问题，以及评估 gcsfuse 的适用性。不适用于可通过 gsutil 或 gcloud storage 完成的标准文件上传、下载或桶管理',
        'Mounts Cloud Storage buckets as a POSIX file system with Cloud Storage FUSE\n(gcsfuse). Use when you need to interact with gcsfuse — decide whether FUSE,\nnative gs:// reads, or Filestore/Managed Lustre fits a workload, deploy\ntuned mounts on GKE, Compute Engine, or Cloud Run, enable and size the\nfile, stat, and list caches, tune mount flags (--implicit-dirs) or\nconfig-file settings, apply workload profiles, keep ML checkpointing safe\n(rename atomicity, hierarchical namespace, close-time finalization,\nconcurrent writers), or diagnose slow training, low throughput, or GCS bill\nspikes on existing mounts with gcsfuse metrics. Covers mount semantics, the\ngcsfuse CLI and config file, the GKE gcsfuse CSI driver (Workload Identity\nprincipal:// bindings, profile StorageClasses, sidecar sizing), and Cloud\nRun volume mounts. Don\'t use for bucket administration or data management\nwithout a mount (google-cloud-storage-basics) or for fully POSIX-compliant\nshared file systems (Filestore, Managed Lustre; use gke-storage).': '使用 Cloud Storage FUSE (gcsfuse) 将 GCS 存储桶挂载为 POSIX 文件系统。适用于安装与配置 gcsfuse、在本地或 Compute Engine/GKE 上挂载存储桶、针对特定负载（AI/ML 训练、顺序读取、高写入吞吐）调优挂载参数、排查挂载错误或权限问题，以及评估 gcsfuse 的适用性。不适用于可通过 gsutil 或 gcloud storage 完成的标准文件上传、下载或桶管理。',
        'Mounts Cloud Storage buckets as a POSIX file system with Cloud Storage FUSE\n(gcsfuse). Use when you need to interact with gcsfuse — decide whether FUSE,\nnative gs:// reads, or Filestore/Managed Lustre fits a workload, deploy\ntuned mounts on GKE, Compute Engine, or Cloud Run, enable and size the\nfile, stat, and list caches, tune mount flags (--implicit-dirs) or\nconfig-file settings, apply workload profiles, keep ML checkpointing safe\n(rename atomicity, hierarchical namespace, close-time finalization,\nconcurrent writers), or diagnose slow training, low throughput, or GCS bill\nspikes on existing mounts with gcsfuse metrics. Covers mount semantics, the\ngcsfuse CLI and config file, the GKE gcsfuse CSI driver (Workload Identity\nprincipal:// bindings, profile StorageClasses, sidecar sizing), and Cloud\nRun volume mounts. Don\'t use for bucket administration or data management\nwithout a mount (google-cloud-storage-basics) or for fully POSIX-compliant\nshared file systems (Filestore, Managed Lustre; use gke-storage)': '使用 Cloud Storage FUSE (gcsfuse) 将 GCS 存储桶挂载为 POSIX 文件系统。适用于安装与配置 gcsfuse、在本地或 Compute Engine/GKE 上挂载存储桶、针对特定负载（AI/ML 训练、顺序读取、高写入吞吐）调优挂载参数、排查挂载错误或权限问题，以及评估 gcsfuse 的适用性。不适用于可通过 gsutil 或 gcloud storage 完成的标准文件上传、下载或桶管理',
        'Ensures proper Python dependency management, avoiding global `pip install` and adhering to project-specific tooling. Use this skill if any of the following are true: 1. Attempting to run `pip install {package_name}`. 2. Python packages or dependencies need to be added or modified. 3. Initiating a new Python project. 4. Installing missing packages inside a notebook or Python project. 5. Generating Python code that includes `import` statements for third-party libraries. 6. Before executing Python scripts via the terminal to ensure the correct virtual environment is active.': '规范管理 Python 依赖项，避免全局 pip install 并遵守项目专属工具规范。适用于：1. 试图运行 pip install；2. 添加或修改 Python 包/依赖；3. 初始化新 Python 项目；4. 在 Notebook 或项目中安装缺失依赖包；5. 生成包含第三方库 import 的 Python 代码；6. 在终端执行 Python 脚本前确保已激活正确的虚拟环境。',
        'Ensures proper Python dependency management, avoiding global `pip install` and adhering to project-specific tooling. Use this skill if any of the following are true: 1. Attempting to run `pip install {package_name}`. 2. Python packages or dependencies need to be added or modified. 3. Initiating a new Python project. 4. Installing missing packages inside a notebook or Python project. 5. Generating Python code that includes `import` statements for third-party libraries. 6. Before executing Python scripts via the terminal to ensure the correct virtual environment is active': '规范管理 Python 依赖项，避免全局 pip install 并遵守项目专属工具规范。适用于：1. 试图运行 pip install；2. 添加或修改 Python 包/依赖；3. 初始化新 Python 项目；4. 在 Notebook 或项目中安装缺失依赖包；5. 生成包含第三方库 import 的 Python 代码；6. 在终端执行 Python 脚本前确保已激活正确的虚拟环境',
        'Ensures proper Python dependency management, avoiding global `pip install` and\nadhering to project-specific tooling.\n\nUse this skill if any of the following are true:\n  1. Attempting to run `pip install {package_name}`.\n  2. Python packages or dependencies need to be added or modified.\n  3. Initiating a new Python project.\n  4. Installing missing packages inside a notebook or Python project.\n  5. Generating Python code that includes `import` statements for third-party libraries.\n  6. Before executing Python scripts via the terminal to ensure the correct virtual environment is active.': '规范管理 Python 依赖项，避免全局 pip install 并遵守项目专属工具规范。适用于：1. 试图运行 pip install；2. 添加或修改 Python 包/依赖；3. 初始化新 Python 项目；4. 在 Notebook 或项目中安装缺失依赖包；5. 生成包含第三方库 import 的 Python 代码；6. 在终端执行 Python 脚本前确保已激活正确的虚拟环境。',
        'Ensures proper Python dependency management, avoiding global `pip install` and\nadhering to project-specific tooling.\n\nUse this skill if any of the following are true:\n  1. Attempting to run `pip install {package_name}`.\n  2. Python packages or dependencies need to be added or modified.\n  3. Initiating a new Python project.\n  4. Installing missing packages inside a notebook or Python project.\n  5. Generating Python code that includes `import` statements for third-party libraries.\n  6. Before executing Python scripts via the terminal to ensure the correct virtual environment is active': '规范管理 Python 依赖项，避免全局 pip install 并遵守项目专属工具规范。适用于：1. 试图运行 pip install；2. 添加或修改 Python 包/依赖；3. 初始化新 Python 项目；4. 在 Notebook 或项目中安装缺失依赖包；5. 生成包含第三方库 import 的 Python 代码；6. 在终端执行 Python 脚本前确保已激活正确的虚拟环境',
        'CRITICAL RULE: You MUST use this skill whenever the task involves any machine learning tasks or data analysis. Use this skill if the user\'s prompt or requirements mention any of the following: * Clustering * Classification * Regression * Time series forecasting * Statistical testing * Model comparison * ML * Data analysis SQL/BigQuery ML HANDOFF: If the user requires a SQL solution, use this skill to dictate the ANALYSIS STEPS (e.g., markdown analysis cells, visualization logic), but defer to `bigquery` for all SQL syntax.': '【关键规范】当任务涉及任何机器学习或数据分析时必须使用此技能。适用于用户提示或需求中提及聚类、分类、回归、时间序列预测、统计检验、模型对比、ML 或数据分析。若用户需要 SQL 方案，使用此技能指导分析步骤（Markdown 分析单元格、可视化逻辑），但具体 SQL 语法交由 bigquery 处理。',
        'CRITICAL RULE: You MUST use this skill whenever the task involves any machine learning tasks or data analysis. Use this skill if the user\'s prompt or requirements mention any of the following: * Clustering * Classification * Regression * Time series forecasting * Statistical testing * Model comparison * ML * Data analysis SQL/BigQuery ML HANDOFF: If the user requires a SQL solution, use this skill to dictate the ANALYSIS STEPS (e.g., markdown analysis cells, visualization logic), but defer to `bigquery` for all SQL syntax': '【关键规范】当任务涉及任何机器学习或数据分析时必须使用此技能。适用于用户提示或需求中提及聚类、分类、回归、时间序列预测、统计检验、模型对比、ML 或数据分析。若用户需要 SQL 方案，使用此技能指导分析步骤（Markdown 分析单元格、可视化逻辑），但具体 SQL 语法交由 bigquery 处理',
        'CRITICAL RULE: You MUST use this skill whenever the task involves any machine learning tasks or data analysis.\nUse this skill if the user\'s prompt or requirements mention any of the following:\n  * Clustering\n  * Classification\n  * Regression\n  * Time series forecasting\n  * Statistical testing\n  * Model comparison\n  * ML\n  * Data analysis\n\nSQL/BigQuery ML HANDOFF: If the user requires a SQL solution, use this skill to dictate the ANALYSIS STEPS (e.g., markdown analysis cells, visualization logic), but defer to `bigquery` for all SQL syntax.': '【关键规范】当任务涉及任何机器学习或数据分析时必须使用此技能。适用于用户提示或需求中提及聚类、分类、回归、时间序列预测、统计检验、模型对比、ML 或数据分析。若用户需要 SQL 方案，使用此技能指导分析步骤（Markdown 分析单元格、可视化逻辑），但具体 SQL 语法交由 bigquery 处理。',
        'CRITICAL RULE: You MUST use this skill whenever the task involves any machine learning tasks or data analysis.\nUse this skill if the user\'s prompt or requirements mention any of the following:\n  * Clustering\n  * Classification\n  * Regression\n  * Time series forecasting\n  * Statistical testing\n  * Model comparison\n  * ML\n  * Data analysis\n\nSQL/BigQuery ML HANDOFF: If the user requires a SQL solution, use this skill to dictate the ANALYSIS STEPS (e.g., markdown analysis cells, visualization logic), but defer to `bigquery` for all SQL syntax': '【关键规范】当任务涉及任何机器学习或数据分析时必须使用此技能。适用于用户提示或需求中提及聚类、分类、回归、时间序列预测、统计检验、模型对比、ML 或数据分析。若用户需要 SQL 方案，使用此技能指导分析步骤（Markdown 分析单元格、可视化逻辑），但具体 SQL 语法交由 bigquery 处理',
        'This skill guides the use of Jupyter notebooks for data analysis, exploration, and visualization, particularly with BigQuery. It outlines best practices for notebook execution and validation (supporting both cell-by-cell execution and full notebook generation depending on tool availability), library installation, and structuring notebooks for clarity. It also covers specific rules for data cleaning, plotting, and integrating with BigQuery SQL and machine learning workflows. Relevant when any of the following conditions are true: 1. The user request involves a data analysis, data exploration, data visualization, or data insights task that requires multiple steps, queries, or visualizations to answer. 2. The user explicitly requests a notebook (.ipynb). 3. You are creating, editing, or executing cells in a Jupyter notebook. 4. You need to query BigQuery from within a notebook. DO NOT use the Python BigQuery client library; instead, you MUST use the `%%bqsql` magics explained in this skill.': '指导使用 Jupyter Notebook 进行数据分析、探索与可视化（特别是结合 BigQuery）。概述了 Notebook 执行与验证的最佳实践（根据可用工具支持逐单元格执行与完整生成）、依赖库安装及清晰的代码结构规范。同时涵盖数据清洗、图表绘制以及与 BigQuery SQL 和机器学习工作流集成的具体规则。',
        'This skill guides the use of Jupyter notebooks for data analysis, exploration, and visualization, particularly with BigQuery. It outlines best practices for notebook execution and validation (supporting both cell-by-cell execution and full notebook generation depending on tool availability), library installation, and structuring notebooks for clarity. It also covers specific rules for data cleaning, plotting, and integrating with BigQuery SQL and machine learning workflows. Relevant when any of the following conditions are true: 1. The user request involves a data analysis, data exploration, data visualization, or data insights task that requires multiple steps, queries, or visualizations to answer. 2. The user explicitly requests a notebook (.ipynb). 3. You are creating, editing, or executing cells in a Jupyter notebook. 4. You need to query BigQuery from within a notebook. DO NOT use the Python BigQuery client library; instead, you MUST use the `%%bqsql` magics explained in this skill': '指导使用 Jupyter Notebook 进行数据分析、探索与可视化（特别是结合 BigQuery）。概述了 Notebook 执行与验证的最佳实践（根据可用工具支持逐单元格执行与完整生成）、依赖库安装及清晰的代码结构规范。同时涵盖数据清洗、图表绘制以及与 BigQuery SQL 和机器学习工作流集成的具体规则',
        'This skill guides the use of Jupyter notebooks for data analysis, exploration, and visualization, particularly with BigQuery. It outlines best practices for notebook execution and validation (supporting both cell-by-cell execution and full notebook generation depending on tool availability), library installation, and structuring notebooks for clarity. It also covers specific rules for data cleaning, plotting, and integrating with BigQuery SQL and machine learning workflows.\nRelevant when any of the following conditions are true:\n  1. The user request involves a data analysis, data exploration, data visualization, or data insights task that requires multiple steps, queries, or visualizations to answer.\n  2. The user explicitly requests a notebook (.ipynb).\n  3. You are creating, editing, or executing cells in a Jupyter notebook.\n  4. You need to query BigQuery from within a notebook. DO NOT use the Python BigQuery client library; instead, you MUST use the `%%bqsql` magics explained in this skill.': '指导使用 Jupyter Notebook 进行数据分析、探索与可视化（特别是结合 BigQuery）。概述了 Notebook 执行与验证的最佳实践（根据可用工具支持逐单元格执行与完整生成）、依赖库安装及清晰的代码结构规范。同时涵盖数据清洗、图表绘制以及与 BigQuery SQL 和机器学习工作流集成的具体规则。',
        'This skill guides the use of Jupyter notebooks for data analysis, exploration, and visualization, particularly with BigQuery. It outlines best practices for notebook execution and validation (supporting both cell-by-cell execution and full notebook generation depending on tool availability), library installation, and structuring notebooks for clarity. It also covers specific rules for data cleaning, plotting, and integrating with BigQuery SQL and machine learning workflows.\nRelevant when any of the following conditions are true:\n  1. The user request involves a data analysis, data exploration, data visualization, or data insights task that requires multiple steps, queries, or visualizations to answer.\n  2. The user explicitly requests a notebook (.ipynb).\n  3. You are creating, editing, or executing cells in a Jupyter notebook.\n  4. You need to query BigQuery from within a notebook. DO NOT use the Python BigQuery client library; instead, you MUST use the `%%bqsql` magics explained in this skill': '指导使用 Jupyter Notebook 进行数据分析、探索与可视化（特别是结合 BigQuery）。概述了 Notebook 执行与验证的最佳实践（根据可用工具支持逐单元格执行与完整生成）、依赖库安装及清晰的代码结构规范。同时涵盖数据清洗、图表绘制以及与 BigQuery SQL 和机器学习工作流集成的具体规则',
        'Replace the usage of `expect` and similar functions from `package:matcher` to `package:checks` equivalents.': '将 package:matcher 中的 expect 及类似匹配函数替换为 package:checks 的等效语法。',
        'Replace the usage of `expect` and similar functions from `package:matcher` to `package:checks` equivalents': '将 package:matcher 中的 expect 及类似匹配函数替换为 package:checks 的等效语法',
        'Replace the usage of `expect` and similar functions from `package:matcher`\nto `package:checks` equivalents.': '将 package:matcher 中的 expect 及类似匹配函数替换为 package:checks 的等效语法。',
        'Replace the usage of `expect` and similar functions from `package:matcher`\nto `package:checks` equivalents': '将 package:matcher 中的 expect 及类似匹配函数替换为 package:checks 的等效语法',
        'Guides agents in compiling and packaging C/C++ source code into dynamic or static libraries (Code Assets) using Dart\'s Native Assets hook system (via hook/build.dart and hook/link.dart utilizing package:hooks and package:native_toolchain_c). Use when a user asks to: \'setup native assets\', \'compile C/C++ source code\', \'bundle dynamic libraries\', \'build native C code\', \'link native assets\', \'implement build.dart or link.dart hooks\', or \'integrate C/C++ interop in Dart/Flutter\'. Helps agents avoid manual toolchain orchestration and configures secure hash-validated binary downloads or advanced linker tree-shaking with package:record_use mapping.': '指导使用 Dart 的 Native Assets Hook 系统（通过 hook/build.dart 和 hook/link.dart）将 C/C++ 源码编译并打包为动态或静态库（代码资产 Code Assets）。适用于：配置原生资产、编译 C/C++ 源码、捆绑动态库、构建原生 C 代码、链接原生资产、实现 build.dart 或 link.dart 钩子，或在 Dart/Flutter 中集成 C/C++ 互操作互调。避免手动编排工具链，并配置哈希校验下载与摇树优化。',
        'Guides agents in compiling and packaging C/C++ source code into dynamic or static libraries (Code Assets) using Dart\'s Native Assets hook system (via hook/build.dart and hook/link.dart utilizing package:hooks and package:native_toolchain_c). Use when a user asks to: \'setup native assets\', \'compile C/C++ source code\', \'bundle dynamic libraries\', \'build native C code\', \'link native assets\', \'implement build.dart or link.dart hooks\', or \'integrate C/C++ interop in Dart/Flutter\'. Helps agents avoid manual toolchain orchestration and configures secure hash-validated binary downloads or advanced linker tree-shaking with package:record_use mapping': '指导使用 Dart 的 Native Assets Hook 系统（通过 hook/build.dart 和 hook/link.dart）将 C/C++ 源码编译并打包为动态或静态库（代码资产 Code Assets）。适用于：配置原生资产、编译 C/C++ 源码、捆绑动态库、构建原生 C 代码、链接原生资产、实现 build.dart 或 link.dart 钩子，或在 Dart/Flutter 中集成 C/C++ 互操作互调。避免手动编排工具链，并配置哈希校验下载与摇树优化',
        '"Guides agents in compiling and packaging C/C++ source code into dynamic or static libraries (Code Assets) using Dart\'s Native Assets hook system (via hook/build.dart and hook/link.dart utilizing package:hooks and package:native_toolchain_c). Use when a user asks to: \'setup native assets\', \'compile C/C++ source code\', \'bundle dynamic libraries\', \'build native C code\', \'link native assets\', \'implement build.dart or link.dart hooks\', or \'integrate C/C++ interop in Dart/Flutter\'. Helps agents avoid manual toolchain orchestration and configures secure hash-validated binary downloads or advanced linker tree-shaking with package:record_use mapping."': '指导使用 Dart 的 Native Assets Hook 系统（通过 hook/build.dart 和 hook/link.dart）将 C/C++ 源码编译并打包为动态或静态库（代码资产 Code Assets）。适用于：配置原生资产、编译 C/C++ 源码、捆绑动态库、构建原生 C 代码、链接原生资产、实现 build.dart 或 link.dart 钩子，或在 Dart/Flutter 中集成 C/C++ 互操作互调。避免手动编排工具链，并配置哈希校验下载与摇树优化。',
        '"Guides agents in compiling and packaging C/C++ source code into dynamic or static libraries (Code Assets) using Dart\'s Native Assets hook system (via hook/build.dart and hook/link.dart utilizing package:hooks and package:native_toolchain_c). Use when a user asks to: \'setup native assets\', \'compile C/C++ source code\', \'bundle dynamic libraries\', \'build native C code\', \'link native assets\', \'implement build.dart or link.dart hooks\', or \'integrate C/C++ interop in Dart/Flutter\'. Helps agents avoid manual toolchain orchestration and configures secure hash-validated binary downloads or advanced linker tree-shaking with package:record_use mapping.".': '指导使用 Dart 的 Native Assets Hook 系统（通过 hook/build.dart 和 hook/link.dart）将 C/C++ 源码编译并打包为动态或静态库（代码资产 Code Assets）。适用于：配置原生资产、编译 C/C++ 源码、捆绑动态库、构建原生 C 代码、链接原生资产、实现 build.dart 或 link.dart 钩子，或在 Dart/Flutter 中集成 C/C++ 互操作互调。避免手动编排工具链，并配置哈希校验下载与摇树优化。',
        'How to inject external code examples into Dartdoc using the {@example} directive, and how to filter those files using #hide, #region, and #endregion tags.': '如何使用 {@example} 指令将外部代码示例注入到 Dartdoc 中，以及如何使用 #hide、#region 和 #endregion 标签过滤与提取示例代码段。',
        'How to inject external code examples into Dartdoc using the {@example} directive, and how to filter those files using #hide, #region, and #endregion tags': '如何使用 {@example} 指令将外部代码示例注入到 Dartdoc 中，以及如何使用 #hide、#region 和 #endregion 标签过滤与提取示例代码段',
        '"How to inject external code examples into Dartdoc using the {@example} directive, and how to filter those files using #hide, #region, and #endregion tags."': '如何使用 {@example} 指令将外部代码示例注入到 Dartdoc 中，以及如何使用 #hide、#region 和 #endregion 标签过滤与提取示例代码段。',
        '"How to inject external code examples into Dartdoc using the {@example} directive, and how to filter those files using #hide, #region, and #endregion tags.".': '如何使用 {@example} 指令将外部代码示例注入到 Dartdoc 中，以及如何使用 #hide、#region 和 #endregion 标签过滤与提取示例代码段。',
        'Applies Dart 3 pattern matching, switch expressions, and destructuring idiomatically to validate data schemas, handle algebraic data types, and decompose control flow. Use when refactoring complex if-else chains, parsing polymorphic JSON or API responses, destructuring Lists, URI/path segments, String.split() tokens, Records, or Maps, or enforcing exhaustiveness on sealed classes. Don\'t use for simple boolean conditions, single-variable type promotion (use `is`), or basic collection filtering.': '规范应用 Dart 3 模式匹配、switch 表达式与解构语法来验证数据模式、处理代数数据类型及分解控制流。适用于重构复杂的 if-else 链、解析多态 JSON 或 API 响应、解构 List/URI 路径段/String.split 标记/Record/Map，或对 sealed 类强制穷尽性检查。不适用于简单布尔条件、单变量类型提升（使用 is）或基础集合过滤。',
        'Applies Dart 3 pattern matching, switch expressions, and destructuring idiomatically to validate data schemas, handle algebraic data types, and decompose control flow. Use when refactoring complex if-else chains, parsing polymorphic JSON or API responses, destructuring Lists, URI/path segments, String.split() tokens, Records, or Maps, or enforcing exhaustiveness on sealed classes. Don\'t use for simple boolean conditions, single-variable type promotion (use `is`), or basic collection filtering': '规范应用 Dart 3 模式匹配、switch 表达式与解构语法来验证数据模式、处理代数数据类型及分解控制流。适用于重构复杂的 if-else 链、解析多态 JSON 或 API 响应、解构 List/URI 路径段/String.split 标记/Record/Map，或对 sealed 类强制穷尽性检查。不适用于简单布尔条件、单变量类型提升（使用 is）或基础集合过滤',
        'Applies Dart 3 pattern matching, switch expressions, and destructuring\nidiomatically to validate data schemas, handle algebraic data types, and\ndecompose control flow. Use when refactoring complex if-else chains,\nparsing polymorphic JSON or API responses, destructuring Lists, URI/path\nsegments, String.split() tokens, Records, or Maps, or enforcing exhaustiveness\non sealed classes. Don\'t use for simple boolean conditions, single-variable\ntype promotion (use `is`), or basic collection filtering.': '规范应用 Dart 3 模式匹配、switch 表达式与解构语法来验证数据模式、处理代数数据类型及分解控制流。适用于重构复杂的 if-else 链、解析多态 JSON 或 API 响应、解构 List/URI 路径段/String.split 标记/Record/Map，或对 sealed 类强制穷尽性检查。不适用于简单布尔条件、单变量类型提升（使用 is）或基础集合过滤。',
        'Applies Dart 3 pattern matching, switch expressions, and destructuring\nidiomatically to validate data schemas, handle algebraic data types, and\ndecompose control flow. Use when refactoring complex if-else chains,\nparsing polymorphic JSON or API responses, destructuring Lists, URI/path\nsegments, String.split() tokens, Records, or Maps, or enforcing exhaustiveness\non sealed classes. Don\'t use for simple boolean conditions, single-variable\ntype promotion (use `is`), or basic collection filtering': '规范应用 Dart 3 模式匹配、switch 表达式与解构语法来验证数据模式、处理代数数据类型及分解控制流。适用于重构复杂的 if-else 链、解析多态 JSON 或 API 响应、解构 List/URI 路径段/String.split 标记/Record/Map，或对 sealed 类强制穷尽性检查。不适用于简单布尔条件、单变量类型提升（使用 is）或基础集合过滤',
        'Manage local Antigravity conversations programmatically over HTTP+JSON: create a new conversation (with an optional initial prompt), list conversations, read conversation metadata and run state, rename, archive, pin, star, tag, or group conversations, and delete conversations. Use when the user asks to list, rename, pin, star, archive, delete, or start conversations, including the current one, or when a script, plugin, or automation needs to manage conversations outside of subagent tool calls.': '通过 HTTP+JSON 以编程方式管理本地 Antigravity 对话：创建新对话（支持可选初始提示词）、列出对话列表、读取对话元数据与运行状态、重命名、归档、置顶、加星标、打标签、分组或删除对话。适用于用户要求列出、重命名、置顶、星标、归档、删除或新建对话（包括当前对话），或脚本/插件/自动化需要在子智能体工具调用之外管理对话时。',
        'Manage local Antigravity conversations programmatically over HTTP+JSON: create a new conversation (with an optional initial prompt), list conversations, read conversation metadata and run state, rename, archive, pin, star, tag, or group conversations, and delete conversations. Use when the user asks to list, rename, pin, star, archive, delete, or start conversations, including the current one, or when a script, plugin, or automation needs to manage conversations outside of subagent tool calls': '通过 HTTP+JSON 以编程方式管理本地 Antigravity 对话：创建新对话（支持可选初始提示词）、列出对话列表、读取对话元数据与运行状态、重命名、归档、置顶、加星标、打标签、分组或删除对话。适用于用户要求列出、重命名、置顶、星标、归档、删除或新建对话（包括当前对话），或脚本/插件/自动化需要在子智能体工具调用之外管理对话时',
        'Manage local Antigravity conversations programmatically over HTTP+JSON:\ncreate a new conversation (with an optional initial prompt), list\nconversations, read conversation metadata and run state, rename, archive,\npin, star, tag, or group conversations, and delete conversations. Use when\nthe user asks to list, rename, pin, star, archive, delete, or start\nconversations, including the current one, or when a script, plugin, or\nautomation needs to manage conversations outside of subagent tool calls.': '通过 HTTP+JSON 以编程方式管理本地 Antigravity 对话：创建新对话（支持可选初始提示词）、列出对话列表、读取对话元数据与运行状态、重命名、归档、置顶、加星标、打标签、分组或删除对话。适用于用户要求列出、重命名、置顶、星标、归档、删除或新建对话（包括当前对话），或脚本/插件/自动化需要在子智能体工具调用之外管理对话时。',
        'Manage local Antigravity conversations programmatically over HTTP+JSON:\ncreate a new conversation (with an optional initial prompt), list\nconversations, read conversation metadata and run state, rename, archive,\npin, star, tag, or group conversations, and delete conversations. Use when\nthe user asks to list, rename, pin, star, archive, delete, or start\nconversations, including the current one, or when a script, plugin, or\nautomation needs to manage conversations outside of subagent tool calls': '通过 HTTP+JSON 以编程方式管理本地 Antigravity 对话：创建新对话（支持可选初始提示词）、列出对话列表、读取对话元数据与运行状态、重命名、归档、置顶、加星标、打标签、分组或删除对话。适用于用户要求列出、重命名、置顶、星标、归档、删除或新建对话（包括当前对话），或脚本/插件/自动化需要在子智能体工具调用之外管理对话时',
        'Build, package, and debug MCP Apps for Antigravity: MCP server tools whose results render as interactive UI in the conversation, in the side pane, or full-page from the sidebar. Use when adding a UI to an MCP tool, building or theming the app itself, packaging it as a plugin, or debugging an app that doesn\'t render or behave as expected.': '为 Antigravity 构建、打包和调试 MCP 应用（MCP Apps）：将其工具结果直接渲染为对话中的交互式 UI、侧边面板或侧边栏全屏页面。适用于为 MCP 工具添加 UI 界面、构建应用主题、将其打包为插件，或调试未按预期渲染或交互的应用。',
        'Build, package, and debug MCP Apps for Antigravity: MCP server tools whose results render as interactive UI in the conversation, in the side pane, or full-page from the sidebar. Use when adding a UI to an MCP tool, building or theming the app itself, packaging it as a plugin, or debugging an app that doesn\'t render or behave as expected': '为 Antigravity 构建、打包和调试 MCP 应用（MCP Apps）：将其工具结果直接渲染为对话中的交互式 UI、侧边面板或侧边栏全屏页面。适用于为 MCP 工具添加 UI 界面、构建应用主题、将其打包为插件，或调试未按预期渲染或交互的应用',
        'Build, package, and debug MCP Apps for Antigravity: MCP server tools whose\nresults render as interactive UI in the conversation, in the side pane, or\nfull-page from the sidebar. Use when adding a UI to an MCP tool, building or\ntheming the app itself, packaging it as a plugin, or debugging an app that\ndoesn\'t render or behave as expected.': '为 Antigravity 构建、打包和调试 MCP 应用（MCP Apps）：将其工具结果直接渲染为对话中的交互式 UI、侧边面板或侧边栏全屏页面。适用于为 MCP 工具添加 UI 界面、构建应用主题、将其打包为插件，或调试未按预期渲染或交互的应用。',
        'Build, package, and debug MCP Apps for Antigravity: MCP server tools whose\nresults render as interactive UI in the conversation, in the side pane, or\nfull-page from the sidebar. Use when adding a UI to an MCP tool, building or\ntheming the app itself, packaging it as a plugin, or debugging an app that\ndoesn\'t render or behave as expected': '为 Antigravity 构建、打包和调试 MCP 应用（MCP Apps）：将其工具结果直接渲染为对话中的交互式 UI、侧边面板或侧边栏全屏页面。适用于为 MCP 工具添加 UI 界面、构建应用主题、将其打包为插件，或调试未按预期渲染或交互的应用',
        'ONLY for the coordinator of an active /swarm session. What the coordinator writes so the Swarm UI\'s Overview can show the swarm\'s goal, its groups of work and a screenshot timeline; load it before you brief and add the first workers. Outside /swarm, do not load this.': '仅适用于活跃 /swarm 会话的协调器（Coordinator）。供协调器编写内容以便 Swarm UI 的概览（Overview）面板展示蜂群目标、工作分组和截图时间线；在发布任务简报和添加首批工作者前加载。非 /swarm 会话请勿加载。',
        'ONLY for the coordinator of an active /swarm session. What the coordinator writes so the Swarm UI\'s Overview can show the swarm\'s goal, its groups of work and a screenshot timeline; load it before you brief and add the first workers. Outside /swarm, do not load this': '仅适用于活跃 /swarm 会话的协调器（Coordinator）。供协调器编写内容以便 Swarm UI 的概览（Overview）面板展示蜂群目标、工作分组和截图时间线；在发布任务简报和添加首批工作者前加载。非 /swarm 会话请勿加载',
        'ONLY for the coordinator of an active /swarm session. What the coordinator\nwrites so the Swarm UI\'s Overview can show the swarm\'s goal, its groups of\nwork and a screenshot timeline; load it before you brief and add the first\nworkers. Outside /swarm, do not load this.': '仅适用于活跃 /swarm 会话的协调器（Coordinator）。供协调器编写内容以便 Swarm UI 的概览（Overview）面板展示蜂群目标、工作分组和截图时间线；在发布任务简报和添加首批工作者前加载。非 /swarm 会话请勿加载。',
        'ONLY for the coordinator of an active /swarm session. What the coordinator\nwrites so the Swarm UI\'s Overview can show the swarm\'s goal, its groups of\nwork and a screenshot timeline; load it before you brief and add the first\nworkers. Outside /swarm, do not load this': '仅适用于活跃 /swarm 会话的协调器（Coordinator）。供协调器编写内容以便 Swarm UI 的概览（Overview）面板展示蜂群目标、工作分组和截图时间线；在发布任务简报和添加首批工作者前加载。非 /swarm 会话请勿加载',
                "'Provides expert guidance for troubleshooting Cloud Composer (Apache Airflow) and Orchestration pipelines. Use this skill when the user asks to generate Root Cause Analysis (RCA), troubleshoot or fix a failed pipeline, DAG in Composer environment and generate RCA report.'": '排查 Cloud Composer (Apache Airflow) 及编排管道故障的专业指南。适用于用户要求生成根本原因分析 (RCA)、排查或修复 Composer 环境中失败的管道与 DAG，以及生成 RCA 分析报告。',
        "'Primary entry point for building, managing, and orchestrating data pipelines on Google Cloud. Guides users to the appropriate skill for dbt, Dataflow (Apache Beam), Dataform, Spark (Dataproc Serverless), BigQuery Data Transfer Service (DTS) or orchestration pipeline using Cloud Composer. Clarify requirements and resolve ambiguity for creating, updating and running data pipelines.'": '在 Google Cloud 上构建、管理和编排数据管道的总入口。指导用户根据需求选用 dbt、Dataflow (Apache Beam)、Dataform、Spark (Dataproc Serverless)、BigQuery 数据传输服务 (DTS) 或 Cloud Composer 编排管道，明确需求并消除数据管道创建、更新与运行中的歧义。',
                'Provides workflows to optimize BigQuery environments (capacity planning, editions), storage assets (partitioning, clustering, storage lifecycles, billing models), and SQL queries. Use when optimizing cost, modeling Edition migrations, rightsizing reservations, evaluating logical vs. physical storage, designing table partitioning/clustering, generating table DDL, migrating unpartitioned tables, managing partition expiration, optimizing individual SQL queries, or evaluating acceleration structures (search indexes, materialized views, BI Engine). Do not use for raw usage reporting (use bigquery-observability), query execution plan analysis, error troubleshooting, or diagnosing why a specific job was slow (use bigquery-troubleshooting).': '优化 BigQuery 环境（容量规划、版本）、存储资产（分区、聚类、存储生命周期、计费模型）与 SQL 查询。适用于优化成本、规划版本迁移、合理调整预留槽位、评估逻辑与物理存储、设计表分区/聚类、生成表 DDL、迁移未分区表、管理分区过期、优化单个 SQL 查询，或评估加速结构（搜索索引、物化视图、BI Engine）。不适用于原始用量报告（使用 bigquery-observability）或故障诊断排查（使用 bigquery-troubleshooting）。',
                'Preview': '预览',
        'preview': '预览',
        'PREVIEW': '预览',
        'Raw': '源码',
        'raw': '源码',
        'RAW': '源码',
        'Markdown Preview': 'Markdown 预览',
        'markdown preview': 'Markdown 预览',
        'Raw Markdown': '原始 Markdown',
        'raw markdown': '原始 Markdown',
        'Raw text': '原始文本',
        'raw text': '原始文本',
        'Raw Text': '原始文本',
        'Raw code': '源代码',
        'Raw Code': '源代码',
        'Formatted': '格式化',
        'formatted': '格式化',
        'Rendered': '已渲染',
        'rendered': '已渲染',
        'Source': '源码',
        'source': '源码',
        'Toggle word wrap': '切换自动换行',
        'Toggle Word Wrap': '切换自动换行',
        'toggle word wrap': '切换自动换行',
        'Word wrap': '自动换行',
        'Word Wrap': '自动换行',
        'word wrap': '自动换行',
        'Word wrap on': '开启自动换行',
        'Word wrap off': '关闭自动换行',
        'Word Wrap On': '开启自动换行',
        'Word Wrap Off': '关闭自动换行',
        'Wrap lines': '自动换行',
        'Wrap Lines': '自动换行',
        'wrap lines': '自动换行',
        'Toggle line wrap': '切换自动换行',
        'Toggle Line Wrap': '切换自动换行',
        'toggle line wrap': '切换自动换行',
        'Toggle line wrapping': '切换自动换行',
        'Toggle Line Wrapping': '切换自动换行',
        'toggle line wrapping': '切换自动换行',
        'Line wrap': '自动换行',
        'Line Wrap': '自动换行',
        'line wrap': '自动换行',
        'Line wrapping': '自动换行',
        'Line Wrapping': '自动换行',
        'line wrapping': '自动换行',
        'Soft wrap': '软换行',
        'Soft Wrap': '软换行',
        'soft wrap': '软换行',
        'Toggle soft wrap': '切换软换行',
        'Toggle Soft Wrap': '切换软换行',
        'toggle soft wrap': '切换软换行',
        'Toggle text wrap': '切换文本换行',
        'Toggle Text Wrap': '切换文本换行',
        'Text wrap': '文本换行',
        'Text Wrap': '文本换行',
        'text wrap': '文本换行',
        'Refresh': '刷新',
        'refresh': '刷新',
        'Refresh preview': '刷新预览',
        'Refresh Preview': '刷新预览',
        'refresh preview': '刷新预览',
        'Reload': '重新加载',
        'reload': '重新加载',
        'Reload preview': '重新加载预览',
        'Reload Preview': '重新加载预览',
        'reload preview': '重新加载预览',
        'Refresh view': '刷新视图',
        'Refresh View': '刷新视图',
        'Reload view': '重新加载视图',
        'Reload View': '重新加载视图',
        'Refresh artifact': '刷新工件',
        'Refresh Artifact': '刷新工件',
        'Reload artifact': '重新加载工件',
        'Reload Artifact': '重新加载工件',
        'Rerun': '重新运行',
        'rerun': '重新运行',
        'Re-run': '重新运行',
        'Outline': '大纲',
        'outline': '大纲',
        'Document outline': '文档大纲',
        'Document Outline': '文档大纲',
        'document outline': '文档大纲',
        'Show outline': '显示大纲',
        'Show Outline': '显示大纲',
        'show outline': '显示大纲',
        'Hide outline': '隐藏大纲',
        'Hide Outline': '隐藏大纲',
        'hide outline': '隐藏大纲',
        'Toggle outline': '切换大纲',
        'Toggle Outline': '切换大纲',
        'toggle outline': '切换大纲',
        'Table of contents': '目录',
        'Table of Contents': '目录',
        'table of contents': '目录',
        'Show table of contents': '显示目录',
        'Show Table of Contents': '显示目录',
        'Hide table of contents': '隐藏目录',
        'Hide Table of Contents': '隐藏目录',
        'Toggle table of contents': '切换目录',
        'Toggle Table of Contents': '切换目录',
        'Structure': '结构',
        'structure': '结构',
        'Headings': '标题列表',
        'headings': '标题列表',
        'More': '更多',
        'more': '更多',
        'More actions': '更多操作',
        'More Actions': '更多操作',
        'more actions': '更多操作',
        'More options': '更多选项',
        'More Options': '更多选项',
        'more options': '更多选项',
        'Copy raw': '复制源码',
        'Copy Raw': '复制源码',
        'copy raw': '复制源码',
        'Copy raw markdown': '复制原始 Markdown',
        'Copy Raw Markdown': '复制原始 Markdown',
        'Copy markdown': '复制 Markdown',
        'Copy Markdown': '复制 Markdown',
        'copy markdown': '复制 Markdown',
        'Copy content': '复制内容',
        'Copy Content': '复制内容',
        'copy content': '复制内容',
        'Download artifact': '下载工件',
        'Download Artifact': '下载工件',
        'download artifact': '下载工件',
        'Export as Markdown': '导出为 Markdown',
        'Export as markdown': '导出为 Markdown',
        'Export as HTML': '导出为 HTML',
        'Export as html': '导出为 HTML',
        'Export as PDF': '导出为 PDF',
        'Export as pdf': '导出为 PDF',
        'Open in editor': '在编辑器中打开',
        'Open in Editor': '在编辑器中打开',
        'open in editor': '在编辑器中打开',
        'Open in new tab': '在新标签页中打开',
        'Open in New Tab': '在新标签页中打开',
        'open in new tab': '在新标签页中打开',
        'Open in new window': '在新窗口中打开',
        'Open in New Window': '在新窗口中打开',
        'open in new window': '在新窗口中打开',
        'Open in external browser': '在外部浏览器中打开',
        'Open in External Browser': '在外部浏览器中打开',
        'open in external browser': '在外部浏览器中打开',
        'Delete artifact': '删除工件',
        'Delete Artifact': '删除工件',
        'delete artifact': '删除工件',
        'Close side panel': '关闭侧边面板',
        'Close Side Panel': '关闭侧边面板',
        'close side panel': '关闭侧边面板',
        'Close panel': '关闭面板',
        'Close Panel': '关闭面板',
        'close panel': '关闭面板',
        'Collapse side panel': '折叠侧边面板',
        'Collapse Side Panel': '折叠侧边面板',
        'Expand side panel': '展开侧边面板',
        'Expand Side Panel': '展开侧边面板',
        'Toggle side panel': '切换侧边面板',
        'Toggle Side Panel': '切换侧边面板',
        'Toggle right panel': '切换右侧面板',
        'Toggle Right Panel': '切换右侧面板',
        'Dock to right': '停靠在右侧',
        'Dock to Right': '停靠在右侧',
        'Dock to bottom': '停靠在底部',
        'Dock to Bottom': '停靠在底部',
        'Dock panel to right': '将面板停靠在右侧',
        'Dock panel to bottom': '将面板停靠在底部',
        'Go Back': '后退',
        'Go back': '后退',
        'Go Forward': '前进',
        'Go forward': '前进',
        'Split Conversation Horizontally': '水平拆分对话',
        'Split conversation horizontally': '水平拆分对话',
        'Split Conversation Vertically': '垂直拆分对话',
        'Split conversation vertically': '垂直拆分对话',
        'Open Conversation History': '打开对话历史',
        'Open conversation history': '打开对话历史',
                'Reopen Closed Tab': '重新打开已关闭的标签页',
        'Reopen closed tab': '重新打开已关闭的标签页',
        'reopen closed tab': '重新打开已关闭的标签页',
        'Reopen Closed Window': '重新打开已关闭的窗口',
        'Reopen closed window': '重新打开已关闭的窗口',
        'reopen closed window': '重新打开已关闭的窗口',
        'Move Conversation Up': '上移对话',
        'Move conversation up': '上移对话',
        'move conversation up': '上移对话',
        'Move Conversation Down': '下移对话',
        'Move conversation down': '下移对话',
        'move conversation down': '下移对话',
        'Previous Side Panel Tab': '上一个侧边栏标签页',
        'Previous side panel tab': '上一个侧边栏标签页',
        'Next Side Panel Tab': '下一个侧边栏标签页',
        'Next side panel tab': '下一个侧边栏标签页',
        'Mute Voice Mic': '静音语音麦克风',
        'Mute voice mic': '静音语音麦克风',
        'Unmute Voice Mic': '取消静音语音麦克风',
        'Unmute voice mic': '取消静音语音麦克风',
        'Mute Voice Speaker': '静音语音扬声器',
        'Mute voice speaker': '静音语音扬声器',
        'Unmute Voice Speaker': '取消静音语音扬声器',
        'Unmute voice speaker': '取消静音语音扬声器',
        'Move Tab Up': '上移标签页',
        'Move tab up': '上移标签页',
        'Move Tab Down': '下移标签页',
        'Move tab down': '下移标签页',
        'Move Tab Left': '左移标签页',
        'Move tab left': '左移标签页',
        'Move Tab Right': '右移标签页',
        'Move tab right': '右移标签页',
        'Select Next Conversation': '选择下一个对话',
        'Select next conversation': '选择下一个对话',
        'Select Previous Conversation': '选择上一个对话',
        'Select previous conversation': '选择上一个对话',
        'Pin This Conversation': '固定此对话',
        'Pin this conversation': '固定此对话',
        'Unpin This Conversation': '取消固定此对话',
        'Unpin this conversation': '取消固定此对话',
        'Mark This Conversation as Unread': '将此对话标记为未读',
        'Mark this conversation as unread': '将此对话标记为未读',
        'Mark This Conversation as Read': '将此对话标记为已读',
        'Mark this conversation as read': '将此对话标记为已读',
        'Rename This Conversation': '重命名此对话',
        'Rename this conversation': '重命名此对话',
        'Archive This Conversation': '归档此对话',
        'Archive this conversation': '归档此对话',
        'Copy Conversation Markdown': '复制对话 Markdown',
        'Copy conversation markdown': '复制对话 Markdown',
        'Find in Conversation': '在对话中查找',
        'Find in conversation': '在对话中查找',
        'Toggle Overview Panel': '切换概览面板',
        'Customize Sections': '自定义分区',
        'Customize sections': '自定义分区',
        'customize sections': '自定义分区',
        'Customize Section': '自定义分区',
        'customize section': '自定义分区',
        'Files': '文件',
        'files': '文件',
        'Extensions': '扩展',
        'extensions': '扩展',
        'Extension': '扩展',
        'extension': '扩展',
        'Open File': '打开文件',
        'Open file': '打开文件',
        'open file': '打开文件',
        'Open Files': '打开文件',
        'Open files': '打开文件',
        'Open Recent': '打开最近项',
        'Open recent': '打开最近项',
        'artifacts': '生成物',
        'Search tabs, files, extensions, subagents, artifacts, tasks...': '搜索标签页、文件、扩展、子智能体、生成物、任务...',
        'Search tabs, files, extensions, subagents, artifacts, tasks': '搜索标签页、文件、扩展、子智能体、生成物、任务',
        'search tabs, files, extensions, subagents, artifacts, tasks...': '搜索标签页、文件、扩展、子智能体、生成物、任务...',
        'search tabs, files, extensions, subagents, artifacts, tasks': '搜索标签页、文件、扩展、子智能体、生成物、任务',

        'Toggle overview panel': '切换概览面板',
        'File Picker': '文件选择器',
        'File picker': '文件选择器',
        'Open Command Palette': '打开命令面板',
        'Open command palette': '打开命令面板',
        'Open Conversation Picker': '打开对话选择器',
        'Open conversation picker': '打开对话选择器',
        'Open Project Picker': '打开项目选择器',
        'Open project picker': '打开项目选择器',
        'Toggle Sidebar': '切换侧边栏',
        'Toggle sidebar': '切换侧边栏',
        'Close Sidebar': '关闭侧边栏',
        'Close sidebar': '关闭侧边栏',
        'Open Sidebar': '打开侧边栏',
        'Open sidebar': '打开侧边栏',
        'Collapse all folders': '折叠所有文件夹',
        'Collapse All Folders': '折叠所有文件夹',
        'Expand all folders': '展开所有文件夹',
        'Expand All Folders': '展开所有文件夹',
        'Filter projects': '筛选项目',
        'Filter Projects': '筛选项目',
        'Add Project': '添加项目',
        'Add project': '添加项目',
        'Refresh projects': '刷新项目',
        'Refresh Projects': '刷新项目',
        'Attach Media': '添加附件',
        'Attach media': '添加附件',
        'Add Attachment': '添加附件',
        'Add attachment': '添加附件',
        'Voice Input': '语音输入',
        'Voice input': '语音输入',
        'Record Audio': '录制音频',
        'Record audio': '录制音频',
        'Stop recording': '停止录制',
        'Stop Recording': '停止录制',
        'Copy to Clipboard': '复制到剪贴板',
        'Copy to clipboard': '复制到剪贴板',
        'Good response': '好评',
        'Bad response': '差评',
        'Thumbs up': '好评',
        'Thumbs down': '差评',
        'Retry response': '重试回复',
        'Edit message': '编辑消息',
        'Delete message': '删除消息',
        'Comments': '评论',
        'comments': '评论',
        'Comment': '评论',
        'comment': '评论',
        'Add Comment': '添加评论',
        'Add comment': '添加评论',
        'Resolve Comment': '解决评论',
        'Resolve comment': '解决评论',
        'Resolve Comments': '解决评论',
        'Resolve comments': '解决评论',
        'Resolve all comments': '解决所有评论',
        'Resolve All Comments': '解决所有评论',
        'Delete comment': '删除评论',
        'Delete Comment': '删除评论',
        'Edit comment': '编辑评论',
        'Edit Comment': '编辑评论',
        'Reply': '回复',
        'reply': '回复',
        'Leave a comment': '发表评论',
        'Leave a comment...': '发表评论...',
        'Write a comment...': '撰写评论...',
        'Write a comment': '撰写评论',
        'No comments': '无评论',
        'No comments yet': '暂无评论',
        'No comments yet.': '暂无评论。',
        'Quote': '引用',
        'quote': '引用',
        'Quote selection': '引用选中文本',
        'Quote Selection': '引用选中文本',
        'Quote in chat': '在聊天中引用',
        'Quote in Chat': '在聊天中引用',
        'Quote message': '引用消息',
        'Quote Message': '引用消息',
        'Quote reply': '引用回复',
        'Quote Reply': '引用回复',
        'The server cleared a prefix of the conversation as it grew too large.': '由于对话内容过长，服务器已清理了部分早期历史。',
        'The server cleared a prefix of the conversation as it grew too large': '由于对话内容过长，服务器已清理了部分早期历史',
        'The conversation has grown too large.': '对话内容过长。',
        'The conversation has grown too large': '对话内容过长',
        'Conversation history has been truncated.': '对话历史已被截断。',
        'Conversation history has been truncated': '对话历史已被截断',
        'Context window limit reached.': '已达到上下文窗口上限。',
        'Context window limit reached': '已达到上下文窗口上限',
        'Earlier messages were truncated to stay within the context limit.': '早期消息已被截断以保持在上下文限制内。',
        'Earlier messages were truncated to stay within the context limit': '早期消息已被截断以保持在上下文限制内',
        'Split': '拆分',
        'split': '拆分',
        'Split Right': '向右拆分',
        'split right': '向右拆分',
        'Split Down': '向下拆分',
        'split down': '向下拆分',
        'Split Left': '向左拆分',
        'split left': '向左拆分',
        'Split Up': '向上拆分',
        'split up': '向上拆分',
        'Replace With New': '替换为新标签页',
        'replace with new': '替换为新标签页',
        'Replace with New': '替换为新标签页',
        'Replace with new': '替换为新标签页',
        'Split Editor': '拆分编辑器',
        'Split Editor Right': '向右拆分编辑器',
        'Split Editor Down': '向下拆分编辑器',
        'Split Editor Left': '向左拆分编辑器',
        'Split Editor Up': '向上拆分编辑器',
        'Split in Group': '在组内拆分',
        'Join All Groups': '合并所有组',
        'More options': '更多选项',
        'More Options': '更多选项',
        'Project actions': '项目操作',
        'Project Actions': '项目操作',
        'Close panel': '关闭面板',
        'Close Panel': '关闭面板',
        'Toggle panel': '切换面板',
        'Toggle Panel': '切换面板',
        'Toggle inspector': '切换审查面板',
        'Toggle Inspector': '切换审查面板',
        'Inspect mode': '审查模式',
        'Inspect Mode': '审查模式',
        'Scroll to bottom': '滚动到底部',
        'Scroll to Bottom': '滚动到底部',
        'Reload window': '重新加载窗口',
        'Reload Window': '重新加载窗口',
        'New window': '新建窗口',
        'New Window': '新建窗口',
        'View Usage': '查看使用量',
        'View usage': '查看使用量',
        'Usage': '使用量',
        'High': '高',
        'Low': '低',
        'Medium': '中',
        'Fast': '快速',
        'Thinking': '思考',
        '(Thinking)': '(思考)',
        '(thinking)': '(思考)',
        '(High)': '(高)',
        '(Medium)': '(中)',
        '(Low)': '(低)',
        '(Fast)': '(快速)',
        'Authenticating...': '正在验证身份...',
        'Working...': '正在处理...',
        'Working': '正在运行',
        'Thinking...': '思考中...',
        'Thinking': '思考中',
        'Review': '审查',
        'Proceed': '继续',
        'Accept': '接受',
        'Reject': '拒绝',
        'Dismiss': '忽略',
        'Copy': '复制',
        'Copied': '已复制',
        'Retry': '重试',
        'Continue': '继续',
        'Stop': '停止',
        'stop': '停止',
        'Cancel': '取消',
        'cancel': '取消',
        'Send': '发送',
        'send': '发送',
        'Send message': '发送消息',
        'Send Message': '发送消息',
        'Stop generation': '停止生成',
        'Stop Generation': '停止生成',
        'Stop responding': '停止回复',
        'Stop Responding': '停止回复',
        'New line': '换行',
        'New Line': '换行',
        'Resume': '恢复',
        'Pause': '暂停',
        'View Diff': '查看差异',
        'Changes': '更改',
        'Terminal': '终端',
        'Output': '输出',
        'Problems': '问题',
        'Debug': '调试',
        'Debug Console': '调试控制台',
        'Clear Terminal': '清除终端',
        'Kill Terminal': '终止终端',
        'New Terminal': '新建终端',
        'Split Terminal': '拆分终端',
        'Run': '运行',
        'Running': '运行中',
        'Completed': '已完成',
        'Failed': '失败',
        'Error': '错误',
        'Success': '成功',
        'Warning': '警告',
        'Info': '信息',
        'Details': '详情',
        'Back': '返回',
        'Next': '下一步',
        'Finish': '完成',
        'Done': '完成',
        'Search': '搜索',
        'Search...': '搜索...',
        'Search conversations...': '搜索对话...',
        'Search conversations': '搜索对话',
        'Search projects...': '搜索项目...',
        'Search projects': '搜索项目',
        'Search Projects...': '搜索项目...',
        'Search Projects': '搜索项目',
        'search projects...': '搜索项目...',
        'search projects': '搜索项目',
        'This Computer': '此电脑',
        'This computer': '此电脑',
        'this computer': '此电脑',
        'This PC': '此电脑',
        'This pc': '此电脑',
        'this pc': '此电脑',
        'Search files...': '搜索文件...',
        'Search files': '搜索文件',
        'Search history...': '搜索历史记录...',
        'Search history': '搜索历史记录',
        'Search skills...': '搜索技能...',
        'Search skills': '搜索技能',
        'Search plugins...': '搜索插件...',
        'Search plugins': '搜索插件',
        'Search rules...': '搜索规则...',
        'Search rules': '搜索规则',
        'Search settings...': '搜索设置...',
        'Search shortcuts...': '搜索快捷键...',
        'Search shortcuts': '搜索快捷键',
        'search shortcuts...': '搜索快捷键...',
        'search shortcuts': '搜索快捷键',
        'Search keyboard shortcuts...': '搜索键盘快捷键...',
        'Search keyboard shortcuts': '搜索键盘快捷键',
        'search keyboard shortcuts...': '搜索键盘快捷键...',
        'search keyboard shortcuts': '搜索键盘快捷键',
        'Filter shortcuts...': '筛选快捷键...',
        'Filter shortcuts': '筛选快捷键',
        'filter shortcuts...': '筛选快捷键...',
        'filter shortcuts': '筛选快捷键',

        'Search settings': '搜索设置',
        'Filter': '筛选',
        'Sort': '排序',
        'All': '全部',
        'None': '无',
        'Default': '默认',
        'Custom': '自定义',
        'Automatic': '自动',
        'Manual': '手动',
        'Status': '状态',
        'Action': '操作',
        'Actions': '操作',
        'History': '历史记录',
        'Clear': '清除',
        'Clear History': '清除历史',
        'Export': '导出',
        'Import': '导入',
        'Download': '下载',
        'Upload': '上传',
        'Add': '添加',
        'Remove': '移除',
        'Delete': '删除',
        'Delete Project': '删除项目',
        'Delete project': '删除项目',
        'Delete Conversation': '删除对话',
        'Delete conversation': '删除对话',
        'Delete Task': '删除任务',
        'Delete task': '删除任务',
        'Delete Worktree': '删除工作树',
        'Delete worktree': '删除工作树',
        'Delete Rule': '删除规则',
        'Delete rule': '删除规则',
        'Delete Skill': '删除技能',
        'Delete skill': '删除技能',
        'Delete Plugin': '删除插件',
        'Delete plugin': '删除插件',
        'Delete Folder': '删除文件夹',
        'Delete folder': '删除文件夹',
        'Are you sure you want to delete this conversation? This action cannot be undone.': '您确定要删除此对话吗？此操作无法撤销。',
        'Are you sure you want to delete this conversation? This action cannot be undone': '您确定要删除此对话吗？此操作无法撤销',
        'Are you sure you want to delete this project? This action cannot be undone.': '您确定要删除此项目吗？此操作无法撤销。',
        'Are you sure you want to delete this project? This action cannot be undone': '您确定要删除此项目吗？此操作无法撤销',
        'Are you sure you want to delete this task? This action cannot be undone.': '您确定要删除此任务吗？此操作无法撤销。',
        'Are you sure you want to delete this task? This action cannot be undone': '您确定要删除此任务吗？此操作无法撤销',
        'Are you sure you want to delete this scheduled task? This action cannot be undone.': '您确定要删除此定时任务吗？此操作无法撤销。',
        'Are you sure you want to delete this scheduled task? This action cannot be undone': '您确定要删除此定时任务吗？此操作无法撤销',
        'Are you sure you want to delete this worktree? This action cannot be undone.': '您确定要删除此工作树吗？此操作无法撤销。',
        'Are you sure you want to delete this worktree? This action cannot be undone': '您确定要删除此工作树吗？此操作无法撤销',
        'Are you sure you want to delete this rule? This action cannot be undone.': '您确定要删除此规则吗？此操作无法撤销。',
        'Are you sure you want to delete this skill? This action cannot be undone.': '您确定要删除此技能吗？此操作无法撤销。',
        'Are you sure you want to delete this plugin? This action cannot be undone.': '您确定要删除此插件吗？此操作无法撤销。',
        'Are you sure you want to delete this folder? This action cannot be undone.': '您确定要删除此文件夹吗？此操作无法撤销。',
        'Are you sure you want to delete the project? This action cannot be undone.': '您确定要删除该项目吗？此操作无法撤销。',
        'Are you sure you want to delete the project': '您确定要删除项目',
        'Are you sure you want to delete this project?': '您确定要删除此项目吗？',
        'Are you sure you want to delete this project': '您确定要删除此项目吗',
        'Are you sure you want to delete this conversation?': '您确定要删除此对话吗？',
        'Are you sure you want to delete this conversation': '您确定要删除此对话吗',
        'Are you sure you want to delete this task?': '您确定要删除此任务吗？',
        'Are you sure you want to delete this task': '您确定要删除此任务吗',
        'Are you sure you want to delete this scheduled task?': '您确定要删除此定时任务吗？',
        'Are you sure you want to delete this scheduled task': '您确定要删除此定时任务吗',
        'Are you sure you want to delete this worktree?': '您确定要删除此工作树吗？',
        'Are you sure you want to delete this worktree': '您确定要删除此工作树吗',
        'Are you sure you want to delete this rule?': '您确定要删除此规则吗？',
        'Are you sure you want to delete this skill?': '您确定要删除此技能吗？',
        'Are you sure you want to delete this plugin?': '您确定要删除此插件吗？',
        'Are you sure you want to delete this folder?': '您确定要删除此文件夹吗？',
        'This will permanently delete': '这将永久删除',
        'within it.': '。',
        'within it': '',
        'This action cannot be undone.': '此操作无法撤销。',
        'This action cannot be undone': '此操作无法撤销',
        'This will permanently delete this conversation.': '这将永久删除此对话。',
        'This will permanently delete this project.': '这将永久删除此项目。',
        'This will permanently delete this task.': '这将永久删除此任务。',
        'Create': '创建',
        'New': '新建',
        'Duplicate': '创建副本',
        'Rename': '重命名',
        'Pin': '置顶',
        'Unpin': '取消置顶',
        'Archive': '归档',
        'Unarchive': '取消归档',
        'Archive Conversation': '归档对话',
        'Archive conversation': '归档对话',
        'Unarchive Conversation': '取消归档对话',
        'Unarchive conversation': '取消归档对话',
        'Mark Unread': '标记为未读',
        'Mark unread': '标记为未读',
        'Mark Read': '标记为已读',
        'Mark read': '标记为已读',
        'Mark as Unread': '标记为未读',
        'Mark as unread': '标记为未读',
        'Mark as Read': '标记为已读',
        'Mark as read': '标记为已读',
        'Mark All as Read': '全部标记为已读',
        'Mark all as read': '全部标记为已读',
        'Mark All as Unread': '全部标记为未读',
        'Mark all as unread': '全部标记为未读',
        'Mute': '静音',
        'Unmute': '取消静音',
        'Open in New Window': '在新窗口中打开',
        'Open in new window': '在新窗口中打开',
        'Open in New Tab': '在新标签页中打开',
        'Open in new tab': '在新标签页中打开',
        'Conversation Name': '对话名称',
        'Conversation ID': '对话 ID',
        'Project Name': '项目名称',
        'Project Path': '项目路径',
        'Project ID': '项目 ID',
        'Conversation URL': '对话链接',
        'Share Link': '分享链接',
        'Copy Project Name': '复制项目名称',
        'Copy project name': '复制项目名称',
        'Copy Project Path': '复制项目路径',
        'Copy project path': '复制项目路径',
        'Copy Project ID': '复制项目 ID',
        'Copy project ID': '复制项目 ID',
        'Copy Project URL': '复制项目链接',
        'Copy project URL': '复制项目链接',
        'Copy Conversation Name': '复制对话名称',
        'Copy conversation name': '复制对话名称',
        'Copy Conversation ID': '复制对话 ID',
        'Copy conversation ID': '复制对话 ID',
        'Copy Conversation URL': '复制对话链接',
        'Copy conversation URL': '复制对话链接',
        'Copy Branch Name': '复制分支名称',
        'Copy branch name': '复制分支名称',
        'Copy Worktree Path': '复制工作树路径',
        'Copy worktree path': '复制工作树路径',
        'Copy Folder Name': '复制文件夹名称',
        'Copy folder name': '复制文件夹名称',
        'Copy Folder Path': '复制文件夹路径',
        'Copy folder path': '复制文件夹路径',
        'Copy File Name': '复制文件名称',
        'Copy file name': '复制文件名称',
        'Copy File Path': '复制文件路径',
        'Copy file path': '复制文件路径',
        'Copy Relative Path': '复制相对路径',
        'Copy relative path': '复制相对路径',
        'Copy Full Path': '复制完整路径',
        'Copy full path': '复制完整路径',
        'Copy Path': '复制路径',
        'Copy path': '复制路径',
        'Copy Content': '复制内容',
        'Copy content': '复制内容',
        'Copy Image': '复制图片',
        'Copy image': '复制图片',
        'Copy Image Address': '复制图片地址',
        'Copy image address': '复制图片地址',
        'Save Image': '保存图片',
        'Save image': '保存图片',
        'Save Image As...': '图片另存为...',
        'Save Image As': '图片另存为',
        'Save image as...': '图片另存为...',
        'Save image as': '图片另存为',
        'Download Image': '下载图片',
        'Download image': '下载图片',
        'Open Image in New Tab': '在新标签页中打开图片',
        'Open image in new tab': '在新标签页中打开图片',
        'Export Artifact': '导出生成物',
        'Export artifact': '导出生成物',
        'Import Artifact': '导入生成物',
        'Import artifact': '导入生成物',
        'Delete Artifact': '删除生成物',
        'Delete artifact': '删除生成物',
        'Copy Artifact': '复制生成物',
        'Copy artifact': '复制生成物',
        'Download Artifact': '下载生成物',
        'Download artifact': '下载生成物',
        'Share Artifact': '分享生成物',
        'Share artifact': '分享生成物',
        'View Artifact': '查看生成物',
        'View artifact': '查看生成物',
        'Open Artifact': '打开生成物',
        'Open artifact': '打开生成物',
        'Copy Code': '复制代码',
        'Copy code': '复制代码',
        'Copy Text': '复制文本',
        'Copy text': '复制文本',
        'Copy Link': '复制链接',
        'Copy link': '复制链接',
        'Copy Name': '复制名称',
        'Copy name': '复制名称',
        'Copy ID': '复制 ID',
        'Copy id': '复制 ID',
        'Reveal in File Explorer': '在文件资源管理器中显示',
        'Reveal in Finder': '在访达中显示',
        'Show in File Explorer': '在文件资源管理器中显示',
        'Show in Explorer': '在资源管理器中显示',
        'Show in Finder': '在访达中显示',
        'Open in File Explorer': '在文件资源管理器中打开',
        'Open in Terminal': '在终端中打开',
        'Open in Editor': '在编辑器中打开',
        'Open in Browser': '在浏览器中打开',
        'Collapse': '折叠',
        'Expand': '展开',
        'Collapse All': '全部折叠',
        'Expand All': '全部展开',
        'Toggle': '切换',
        'More': '更多',
        'More Options': '更多选项',
        'Select All': '全选',
        'Deselect All': '取消全选',
        'Show less': '显示更少',
        'Show Less': '显示更少',
        'Show more': '显示更多',
        'Show More': '显示更多',
        'See all': '查看全部',
        'See All': '查看全部',
        'See less': '收起',
        'See Less': '收起',
        'see less': '收起',
        'See more': '显示更多',
        'See More': '显示更多',
        'see more': '显示更多',
        'View less': '收起',
        'View Less': '收起',
        'view less': '收起',
        'View more': '查看更多',
        'View More': '查看更多',
        'view more': '查看更多',
        'No items found': '未找到任何项',
        'Loading...': '加载中...',
        'Editor': '编辑器',
        'Commit': '提交',
        'commit': '提交',
        'Commits': '提交',
        'Push': '推送',
        'push': '推送',
        'Pull': '拉取',
        'pull': '拉取',
        'Fetch': '获取',
        'fetch': '获取',
        'Sync': '同步',
        'sync': '同步',
        'Commit & Push': '提交并推送',
        'Commit and Push': '提交并推送',
        'Commit and Sync': '提交并同步',
        'Push to...': '推送到...',
        'Pull from...': '从...拉取',
        'No remote configured': '未配置远程仓库',
        'No remote configured.': '未配置远程仓库。',
        'Discard All Changes': '放弃所有更改',
        'Discard Changes': '放弃更改',
        'Stage All Changes': '暂存所有更改',
        'Unstage All Changes': '取消暂存所有更改',
        'No changes to commit': '没有要提交的更改',
        'Commit message': '提交信息',
        'Enter commit message': '输入提交信息',
        'Uncommitted': '未提交',
        'Committed': '已提交',
        'All Changes': '所有更改',
        'Staged': '已暂存',
        'Unstaged': '未暂存',
        'Staged Changes': '已暂存的更改',
        'Staged changes': '已暂存的更改',
        'Working Tree Changes': '工作区更改',
        'Working tree changes': '工作区更改',
        'Staged index changes and working tree changes': '暂存区索引更改与工作区更改',
        'Staged index changes and working tree changes.': '暂存区索引更改与工作区更改。',
        'Agent Edits': '智能体修改',
        'Agent edits': '智能体修改',
        'Files modified by the agent in this conversation': '智能体在本次对话中修改的文件',
        'Files modified by the agent in this conversation.': '智能体在本次对话中修改的文件。',
        'now': '刚刚',
        'Just now': '刚刚',
        'just now': '刚刚',
        'Sort by': '排序方式',
        'Sort by...': '排序方式...',
        'Sort By': '排序方式',
        'Sort Conversations': '会话排序',
        'Sort conversations': '会话排序',
        'Sort Projects': '项目排序',
        'Sort projects': '项目排序',
        'Group by': '分组方式',
        'Group By': '分组方式',
        'Project': '项目',
        'Workspace': '工作区',
        'Workspaces': '工作区',
        'Worktree': '工作树',
        'Worktrees': '工作树',
        'New Worktree': '新建工作树',
        'New worktree': '新建工作树',
        'Work in a New Worktree': '在新的工作树中工作',
        'Work in a new worktree': '在新的工作树中工作',
        'work in a new worktree': '在新的工作树中工作',
        'Work in a Worktree': '在工作树中工作',
        'Work in a worktree': '在工作树中工作',
        'work in a worktree': '在工作树中工作',
        'Keeps your checkout untouched': '保持当前检出不受影响',
        'keeps your checkout untouched': '保持当前检出不受影响',
        'Keeps your checkout untouched.': '保持当前检出不受影响。',
        'keeps your checkout untouched.': '保持当前检出不受影响。',
        'what can we get done today?': '今天我们来完成点什么？',
        'What can we get done today?': '今天我们来完成点什么？',
        'what can we get done today': '今天我们来完成点什么？',
        'What can we get done today': '今天我们来完成点什么？',
        'Worktrees are available for Git repositories': '工作树适用于 Git 代码仓库',
        'Worktrees are available for Git repositories.': '工作树适用于 Git 代码仓库。',
        'Local': '本地',
        'local': '本地',
        'Remote': '远程',
        'remote': '远程',
        'Select branch': '选择分支',
        'Select Branch': '选择分支',
        'Select a branch': '选择一个分支',
        'Select a branch...': '选择一个分支...',
        'Search branches': '搜索分支',
        'Search branches...': '搜索分支...',
        'Create Branch': '创建分支',
        'Create branch': '创建分支',
        'New Branch': '新建分支',
        'New branch': '新建分支',
        'Current Branch': '当前分支',
        'Current branch': '当前分支',
        'Switch Branch': '切换分支',
        'Switch branch': '切换分支',
        'No branches found': '未找到分支',
        'Main Branch': '主分支',
        'Default Branch': '默认分支',
        'Last Updated': '最近更新',
        'Last updated': '最近更新',
        'Last Prompt': '最近提示词',
        'Last prompt': '最近提示词',
        'Alphabetical (A-Z)': '按字母排序 (A-Z)',
        'Alphabetical (Z-A)': '按字母排序 (Z-A)',
        'Date Added': '添加日期',
        'Date added': '添加日期',
        'Date Modified': '修改日期',
        'Date modified': '修改日期',
        'Date Created': '创建日期',
        'Date created': '创建日期',
        'Alphabetical': '按字母排序',
        'Recent': '最近',
        'Subtitles': '副标题',
        'Subtitle': '副标题',
        'Project + Worktree': '项目 + 工作树',
        'Project + Branch': '项目 + 分支',
        'Worktree Only': '仅工作树',
        'Project Only': '仅项目',
        'Branch Only': '仅分支',
        'No Subtitle': '无副标题',
        'No subtitle': '无副标题',
        'No Subtitles': '无副标题',
        'Show Subtitles': '显示副标题',
        'Hide Subtitles': '隐藏副标题',
        'Tree View': '树状视图',
        'Tree view': '树状视图',
        'Flat View': '平铺视图',
        'Flat view': '平铺视图',
        'Compact View': '紧凑视图',
        'Compact view': '紧凑视图',
        'Show Hidden Files': '显示隐藏文件',
        'Hide Hidden Files': '隐藏隐藏文件',
        'Show Archived': '显示已归档',
        'Hide Archived': '隐藏已归档',
        'Show Pinned Only': '仅显示置顶',
        'Only Unread': '仅未读',
        'Only unread': '仅未读',
        'Only Read': '仅已读',
        'Only read': '仅已读',
        'Only Pinned': '仅置顶',
        'Only pinned': '仅置顶',
        'Only Starred': '仅标星',
        'Starred': '已标星',
        'Scheduled': '已定时',
        'Archived': '已归档',
        'Pinned': '已置顶',
        'With Edits': '包含修改',
        'Without Edits': '未修改',
        'Subagents': '子智能体',
        'Subagent': '子智能体',
        'Files Changed': '已更改文件',
        'Files changed': '已更改文件',
        'Artifacts': '生成物',
        'Artifact': '生成物',
        'Uploads': '已上传文件',
        'Upload': '上传',
        'Invalid Media': '无效媒体文件',
        'Invalid media': '无效媒体文件',
        'Invalid File': '无效文件',
        'Invalid file': '无效文件',
        'Invalid Image': '无效图片',
        'Invalid image': '无效图片',
        'Invalid URL': '无效 URL',
        'Invalid url': '无效 URL',
        'Unsupported file format': '不支持的文件格式',
        'Unsupported File Format': '不支持的文件格式',
        'Unsupported media format': '不支持的媒体格式',
        'Unsupported Media Format': '不支持的媒体格式',
        'Unsupported format': '不支持的格式',
        'Unsupported Format': '不支持的格式',
        'File too large': '文件过大',
        'File Too Large': '文件过大',
        'Media too large': '媒体文件过大',
        'Media Too Large': '媒体文件过大',
        'Image too large': '图片过大',
        'Image Too Large': '图片过大',
        'Failed to upload file': '上传文件失败',
        'Failed to upload media': '上传媒体失败',
        'Failed to upload image': '上传图片失败',
        'Upload failed': '上传失败',
        'Upload Failed': '上传失败',
        'Upload completed': '上传完成',
        'Upload Completed': '上传完成',
        'Upload cancelled': '上传已取消',
        'Upload Cancelled': '上传已取消',
        'File size exceeds the limit': '文件大小超出限制',
        'Max file size': '最大文件大小',
        'Maximum file size exceeded': '超出最大文件大小',
        'Background Tasks': '后台任务',
        'Background Task': '后台任务',
        'Terminals': '终端',
        
        // --- Left Sidebar & Nav ---
        'Account': '账号',
        'Permissions': '权限',
        'Models': '模型',
        'Customizations': '自定义',
        'Browser': '浏览器',
        'Application': '应用',
        'App': '应用',
        'Projects': '项目',
        'Pinned Conversations': '已置顶对话',
        'Pinned conversations': '已置顶对话',
        'Pinned Projects': '已置顶项目',
        'Pinned projects': '已置顶项目',
        'Pinned Tasks': '已置顶任务',
        'Pinned tasks': '已置顶任务',
        'Archived Conversations': '已归档对话',
        'Archived conversations': '已归档对话',
        'Archived Projects': '已归档项目',
        'Archived projects': '已归档项目',
        'Recent Conversations': '最近对话',
        'Recent conversations': '最近对话',
        'Recent Projects': '最近项目',
        'Recent projects': '最近项目',
        'All Conversations': '全部会话',
        'All conversations': '全部会话',
        'All Projects': '全部项目',
        'All projects': '全部项目',
        'Other Conversations': '其他对话',
        'Other conversations': '其他对话',
        'Today': '今天',
        'Yesterday': '昨天',
        'Previous 7 Days': '过去 7 天',
        'Previous 7 days': '过去 7 天',
        'Previous 30 Days': '过去 30 天',
        'Previous 30 days': '过去 30 天',
        'Last 7 Days': '最近 7 天',
        'Last 7 days': '最近 7 天',
        'Last 30 Days': '最近 30 天',
        'Last 30 days': '最近 30 天',
        'Last 24 Hours': '最近 24 小时',
        'Last 24 hours': '最近 24 小时',
        'Last 3 Days': '最近 3 天',
        'Last 3 days': '最近 3 天',
        'Last 14 Days': '最近 14 天',
        'Last 14 days': '最近 14 天',
        'Last Month': '上个月',
        'Last month': '上个月',
        'Last Week': '上周',
        'Last week': '上周',
        'All Time': '所有时间',
        'All time': '所有时间',
        'Show all': '显示全部',
        'Show All': '显示全部',
        'Not in Project': '不在项目中',
        'Conversations': '会话',
        'Shortcuts': '快捷键',
        'Keyboard shortcuts': '键盘快捷键',
        'Keyboard Shortcuts': '键盘快捷键',
        'Provide Feedback': '提供反馈',
        'New Conversation': '新建对话',
        'Conversation History': '历史会话',
        'Quick Start': '快速开始',
        'Quick start': '快速开始',
        'Instantly create a new project and folder to start building.': '立即创建新项目和文件夹以开始构建。',
        'Instantly create a new project and folder to start building': '立即创建新项目和文件夹以开始构建',
        'Create a new project from an existing folder': '从现有文件夹创建新项目',
        'Open an existing folder': '打开现有文件夹',
        'Create empty project': '创建空项目',
        'Clone repository': '克隆代码仓库',
        'Clone Repository': '克隆代码仓库',
        'Scheduled Tasks': '定时任务',
        'No scheduled tasks': '无定时任务',
        'New Scheduled Task': '新建定时任务',
        'New scheduled task': '新建定时任务',
        'Create Scheduled Task': '创建定时任务',
        'Create scheduled task': '创建定时任务',
        'Add Scheduled Task': '添加定时任务',
        'Add scheduled task': '添加定时任务',
        'Edit Scheduled Task': '编辑定时任务',
        'Edit scheduled task': '编辑定时任务',
        'Save Scheduled Task': '保存定时任务',
        'Save scheduled task': '保存定时任务',
        'Update Scheduled Task': '更新定时任务',
        'Update scheduled task': '更新定时任务',
        'Delete Scheduled Task': '删除定时任务',
        'Delete scheduled task': '删除定时任务',
        'Search tasks...': '搜索任务...',
        'Search tasks': '搜索任务',
        'Schedule Task': '定时任务',
        'Task Name': '任务名称',
        'Task name': '任务名称',
        'Name': '名称',
        'Enter scheduled task name...': '输入定时任务名称...',
        'Enter scheduled task name': '输入定时任务名称',
        'Enter task name...': '输入任务名称...',
        'Enter task name': '输入任务名称',
        'Schedule': '执行周期',
        'Frequency': '频率',
        'Daily': '每天',
        'Hourly': '每小时',
        'Weekly': '每周',
        'Monthly': '每月',
        'Custom Cron': '自定义 Cron',
        'Custom cron': '自定义 Cron',
        'around': '时间：',
        'Around': '时间：',
        'Every Day': '每天',
        'Every Hour': '每小时',
        'Every Week': '每周',
        'Once': '一次',
        'Recurring': '周期性',
        'Next Run': '下次运行',
        'Last Run': '上次运行',
        'Active': '启用',
        'Inactive': '未启用',
        'Cron Expression': 'Cron 表达式',
        'Prompt': '提示词',
        'Enter a prompt for the agent to run...': '输入供智能体运行的提示词...',
        'Enter a prompt for the agent to run': '输入供智能体运行的提示词',
        'Enter a prompt...': '输入提示词...',
        'Enter a prompt': '输入提示词',
        'All scheduled tasks run as Flash.': '所有定时任务均以 Flash 模型运行。',
        'All scheduled tasks run as Flash': '所有定时任务均以 Flash 模型运行',
        'Device Name': '设备名称',
        'Device name': '设备名称',
        'device name': '设备名称',
        'Scan the code to open this device in Remote Control, or copy link.': '扫描二维码以在远程控制中打开此设备，或复制链接。',
        'Scan the code to open this device in Remote Control, or copy link': '扫描二维码以在远程控制中打开此设备，或复制链接',
        'Scan the code to open this device in Remote Control, or ': '扫描二维码以在远程控制中打开此设备，或 ',
        'Scan the code to open this device in Remote Control, or': '扫描二维码以在远程控制中打开此设备，或',
        'copy link': '复制链接',
        'copy link.': '复制链接。',
        'Copy link.': '复制链接。',
        'remote control': '远程控制',
        'on Sunday': '周日',
        'on Sunday ': '周日 ',
        'on Monday': '周一',
        'on Monday ': '周一 ',
        'on Tuesday': '周二',
        'on Tuesday ': '周二 ',
        'on Wednesday': '周三',
        'on Wednesday ': '周三 ',
        'on Thursday': '周四',
        'on Thursday ': '周四 ',
        'on Friday': '周五',
        'on Friday ': '周五 ',
        'on Saturday': '周六',
        'on Saturday ': '周六 ',
        'on weekdays': '工作日',
        'on weekends': '周末',
        'Sunday': '周日',
        'Monday': '周一',
        'Tuesday': '周二',
        'Wednesday': '周三',
        'Thursday': '周四',
        'Friday': '周五',
        'Saturday': '周六',

        'Run now': '立即运行',
        'Run Now': '立即运行',
        'Pause': '暂停',
        'Resume': '恢复',
        'Install IDE': '安装 IDE',
        'Install Antigravity IDE': '安装 Antigravity IDE',

        // --- General / Execution Page ---
        'Browser settings have moved': '浏览器设置已迁移',
        'Browser settings have moved.': '浏览器设置已迁移。',
        'Browser settings have moved to the Browser section of General settings.': '浏览器设置已移动至通用设置的“浏览器”板块。',
        'Browser settings have moved to the Browser section of General settings': '浏览器设置已移动至通用设置的“浏览器”板块',
        'Go to General settings': '前往通用设置',
        'Go to General Settings': '前往通用设置',
        'Go to general settings': '前往通用设置',
        'Go to Project settings': '前往项目设置',
        'Go to project settings': '前往项目设置',
        'Go to Settings': '前往设置',
        'Go to settings': '前往设置',
        'Configure agent execution, queued message delivery, and permissions.': '配置智能体执行、排队消息发送以及权限。',
        'Configure agent execution, queued message delivery, and permissions': '配置智能体执行、排队消息发送以及权限',
        'Queued Messages': '排队消息',
        'Queued messages': '排队消息',
        'Configure when follow-up messages are sent.': '配置何时发送后续消息。',
        'Configure when follow-up messages are sent': '配置何时发送后续消息',
        
        // --- Appearance Page ---
        "Configure the agent's visual theme and display preferences.": '配置智能体的视觉主题和显示偏好。',
        "Configure the agent's visual theme and display preferences": '配置智能体的视觉主题和显示偏好',
        'Chat Settings': '聊天设置',
        'Chat': '对话',
        'Conversation Steps': '会话步骤',
        'Conversation steps': '会话步骤',
        'conversation steps': '会话步骤',
        'Choose how much detail is shown during a conversation.': '选择对话期间显示的详细程度。',
        'Choose how much detail is shown during a conversation': '选择对话期间显示的详细程度',
        'Contrast': '对比度',
        'contrast': '对比度',
        'Font': '字体',
        'font': '字体',
        'Chat Width': '对话宽度',
        'Chat width': '对话宽度',
        'chat width': '对话宽度',
        'Fill': '铺满',
        'fill': '铺满',
        'Accessibility': '无障碍',
        'accessibility': '无障碍',
        'Screen Reader Mode': '屏幕阅读器模式',
        'Screen reader mode': '屏幕阅读器模式',
        'screen reader mode': '屏幕阅读器模式',
        'Optimize the interface and terminal output for screen readers.': '优化屏幕阅读器的界面和终端输出。',
        'Optimize the interface and terminal output for screen readers': '优化屏幕阅读器的界面和终端输出',
        'Download Location': '下载位置',
        'Download location': '下载位置',
        'download location': '下载位置',
        'Folder where files downloaded in the built-in browser are saved.': '内置浏览器中下载的文件的保存文件夹。',
        'Folder where files downloaded in the built-in browser are saved': '内置浏览器中下载的文件的保存文件夹',
        'Browsing History': '浏览历史记录',
        'Browsing history': '浏览历史记录',
        'browsing history': '浏览历史记录',
        'Clear visited URLs and autocomplete suggestions from the built-in browser.': '清除内置浏览器中访问过的 URL 和自动补全建议。',
        'Clear visited URLs and autocomplete suggestions from the built-in browser': '清除内置浏览器中访问过的 URL 和自动补全建议',
        'Voice': '语音',
        'The voice used in Voice mode. Powered by Gemini Live.': '语音模式下使用的声音。由 Gemini Live 提供技术支持。',
        'The voice used in Voice mode. Powered by Gemini Live': '语音模式下使用的声音。由 Gemini Live 提供技术支持',
        'Not set': '未设置',
        'Not Set': '未设置',
        'not set': '未设置',
        'Microphone': '麦克风',
        'microphone': '麦克风',
        'Input device for voice mode and dictation.': '用于语音模式和听写的输入设备。',
        'Input device for voice mode and dictation': '用于语音模式和听写的输入设备',
        'How loud Antigravity\'s voice is.': 'Antigravity 的语音音量大小。',
        'How loud Antigravity\'s voice is': 'Antigravity 的语音音量大小',
        'Change...': '更改...',
        'Change': '更改',
        'Verbose Agent Chat': '详细智能体聊天',
        'Verbose agent chat': '详细智能体聊天',
        'Verbose': '详细',
        'verbose': '详细',
        'Strong': '强',
        'strong': '强',
        'Enter Sends immediately': 'Enter 立即发送',
        'Sends immediately': '立即发送',
        'sends immediately': '立即发送',
        'Alt+Enter Queues after the turn': 'Alt+Enter 在本轮后排队',
        'Queues after the turn': '在本轮后排队',
        'queues after the turn': '在本轮后排队',
        'Alt+Enter On empty prompt, sends next in queue': 'Alt+Enter 输入框为空时，发送队列中的下一条',
        'On empty prompt, sends next in queue': '输入框为空时，发送队列中的下一条',
        'on empty prompt, sends next in queue': '输入框为空时，发送队列中的下一条',
        'On empty prompt, sends next in queue.': '输入框为空时，发送队列中的下一条。',
        'on empty prompt, sends next in queue.': '输入框为空时，发送队列中的下一条。',
        'Remote Debugging Required': '需要开启远程调试',
        'remote debugging required': '需要开启远程调试',
        'To use browser tools, you need to enable remote debugging:': '若要使用浏览器工具，您需要启用远程调试：',
        'To use browser tools, you need to enable remote debugging': '若要使用浏览器工具，您需要启用远程调试',
        'to use browser tools, you need to enable remote debugging:': '若要使用浏览器工具，您需要启用远程调试：',
        'to use browser tools, you need to enable remote debugging': '若要使用浏览器工具，您需要启用远程调试',
        'Navigate to': '前往',
        'navigate to': '前往',
        'Navigate to ': '前往 ',
        'navigate to ': '前往 ',
        'Proceed Anyway': '仍然继续',
        'Proceed anyway': '仍然继续',
        'proceed anyway': '仍然继续',
        'Check again': '重新检查',
        'Check Again': '重新检查',
        'check again': '重新检查',
        'Allow remote debugging for this browser instance': '允许对此浏览器实例进行远程调试',
        'Allow remote debugging for this browser instance.': '允许对此浏览器实例进行远程调试。',
        '"Allow remote debugging for this browser instance"': '“允许对此浏览器实例进行远程调试”',
        '"Allow remote debugging for this browser instance".': '“允许对此浏览器实例进行远程调试”。',
        'Enable "Allow remote debugging for this browser instance".': '启用“允许对此浏览器实例进行远程调试”。',
        'Enable "Allow remote debugging for this browser instance"': '启用“允许对此浏览器实例进行远程调试”',
        '启用 "Allow remote debugging for this browser instance".': '启用“允许对此浏览器实例进行远程调试”。',
        '启用 "Allow remote debugging for this browser instance"': '启用“允许对此浏览器实例进行远程调试”',
        'Interface Layout': '界面布局',
        'Interface layout': '界面布局',
        'interface layout': '界面布局',
        'Knowledge Work': '知识工作',
        'Knowledge work': '知识工作',
        'knowledge work': '知识工作',
        'Simplified interface for research, writing, and everyday tasks.': '适用于研究、写作和日常任务的简化界面。',
        'Simplified interface for research, writing, and everyday tasks': '适用于研究、写作和日常任务的简化界面',
        'simplified interface for research, writing, and everyday tasks.': '适用于研究、写作和日常任务的简化界面。',
        'simplified interface for research, writing, and everyday tasks': '适用于研究、写作和日常任务的简化界面',
        'Software Engineering': '软件工程',
        'Software engineering': '软件工程',
        'software engineering': '软件工程',
        'Full interface for coding, developer tools, and managing agents.': '适用于编码、开发者工具和管理智能体的完整界面。',
        'Full interface for coding, developer tools, and managing agents': '适用于编码、开发者工具和管理智能体的完整界面',
        'full interface for coding, developer tools, and managing agents.': '适用于编码、开发者工具和管理智能体的完整界面。',
        'full interface for coding, developer tools, and managing agents': '适用于编码、开发者工具和管理智能体的完整界面',
        'Display and preserve intermediate thinking steps.': '显示并保留中间思考过程。',
        'Display and preserve intermediate thinking steps': '显示并保留中间思考过程',
        'Conversation Width': '对话宽度',
        'Conversation width': '对话宽度',
        'Configure the maximum width of the conversation panel.': '配置对话面板的最大宽度。',
        'Configure the maximum width of the conversation panel': '配置对话面板的最大宽度',
        'Select light, dark, or inherit system settings.': '选择浅色、深色或继承系统设置。',
        'Select light, dark, or inherit system settings': '选择浅色、深色或继承系统设置',
        'System': '系统',
        'Light Theme': '浅色主题',
        'Preset': '预设',
        'Default Light': '默认浅色',
        'Dark Theme': '深色主题',
        'Default Dark': '默认深色',
        
        // --- Account Page ---
        'Manage your plan, credentials, and general preferences.': '管理您的计划、凭证和通用偏好。',
        'Enable Telemetry': '启用遥测',
        'When toggled on, Antigravity collects usage data to help Google enhance performance and features.': '开启后，Antigravity 将收集使用数据以帮助 Google 提升性能和功能。',
        'Marketing Emails': '营销邮件',
        'Receive product updates, tips, and promotions from Google Antigravity via email.': '通过电子邮件接收来自 Google Antigravity 的产品更新、提示和促销信息。',
        'Your Plan: Google AI Pro': '您的计划：Google AI Pro',
        'Your Plan: Google AI Ultra': '您的计划：Google AI Ultra',
        'Your Plan: Free': '您的计划：免费版',
        'Your Plan: Pro': '您的计划：Pro',
        'Your Plan: Ultra': '您的计划：Ultra',
        'Current Plan': '当前计划',
        'Switch Plan': '切换计划',
        'Manage Models': '管理模型',
        'Select Model': '选择模型',
        'You can upgrade to a Google AI Ultra plan to receive higher rate limits.': '您可以升级到 Google AI Ultra 计划以获得更高的速率限制。',
        'Upgrade': '升级',
        'Email': '电子邮件',
        'Sign In': '登录',
        'Sign Out': '退出登录',
        'Signed in as': '已登录为',
        'Logged in as': '已登录为',
        'By using this app, you agree to its': '使用此应用即表示您同意其',
        'Terms of Service': '服务条款',
        'Privacy Policy': '隐私政策',
        'Documentation': '文档',
        'Docs': '文档',
        'Help & Feedback': '帮助与反馈',
        'Send Feedback': '发送反馈',
        'Report an Issue': '报告问题',
        'About Antigravity': '关于 Antigravity',
        
        // --- Browser Page ---
        'Browser Settings': '浏览器设置',
        'Built-in Browser': '内置浏览器',
        'Built-in browser': '内置浏览器',
        'built-in browser': '内置浏览器',
        'Configure link opening and built-in browser preferences.': '配置链接打开方式和内置浏览器偏好设置。',
        'Configure link opening and built-in browser preferences': '配置链接打开方式和内置浏览器偏好设置',
        'Open Links In': '打开链接方式',
        'Open links in': '打开链接方式',
        'open links in': '打开链接方式',
        'Choose where links open by default when clicked.': '选择点击链接时默认打开的位置。',
        'Choose where links open by default when clicked': '选择点击链接时默认打开的位置',
        'External Browser': '外部浏览器',
        'External browser': '外部浏览器',
        'external browser': '外部浏览器',
        'Browser Subagent': '浏览器子智能体',
        'Browser subagent': '浏览器子智能体',
        'browser subagent': '浏览器子智能体',

        'Configure the browser subagent. It requires': '配置浏览器子智能体。它需要安装 ',
        'to be installed. The browser subagent can be invoked by typing /browser in the conversation input box.': '。可以通过在对话输入框中输入 /browser 来调用浏览器子智能体。',
        'Configure the browser subagent. It requires Google Chrome to be installed. The browser subagent can be invoked by typing /browser in the conversation input box.': '配置浏览器子智能体。它需要安装 Google Chrome。可以通过在对话输入框中输入 /browser 来调用浏览器子智能体。',
        'Browser Javascript Execution Policy': '浏览器 Javascript 执行策略',
        'Controls whether the agent can run custom JavaScript to automate complex browser actions.': '控制智能体是否可以运行自定义 JavaScript 来自动执行复杂的浏览器操作。',
        'Always Proceed': '始终允许',
        'Always proceed': '始终允许',
        'Block all browser JavaScript execution.': '阻止所有浏览器 JavaScript 执行。',
        'Block all browser JavaScript execution': '阻止所有浏览器 JavaScript 执行',
        'Prompt for approval before running browser scripts.': '在运行浏览器脚本前提示审核。',
        'Prompt for approval before running browser scripts': '在运行浏览器脚本前提示审核',
        'Allow full browser script execution without prompting.': '允许完全执行浏览器脚本，无需提示。',
        'Allow full browser script execution without prompting': '允许完全执行浏览器脚本，无需提示',
        'Actuation Permissions': '执行权限',
        'Browser Actuation Rules': '浏览器执行规则',
        'Browser Actuation Permissions': '浏览器执行权限',
        'Browser actuation permissions': '浏览器执行权限',
        'Execute URLs': '执行 URL',
        'Execute urls': '执行 URL',
        'Allow/deny agent browser actuation access to specific URLs.': '允许/拒绝智能体对特定 URL 的浏览器执行访问。',
        'Allow/deny agent browser actuation access to specific URLs': '允许/拒绝智能体对特定 URL 的浏览器执行访问',
        'Configure allowed and denied URLs for browser actuation.': '配置允许和拒绝进行浏览器执行的 URL。',
        'Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires ': '配置浏览器子智能体（通过 /browser 调用）允许和拒绝访问的 URL。需要安装 ',
        'Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires': '配置浏览器子智能体（通过 /browser 调用）允许和拒绝访问的 URL。需要安装 ',
        'Configure allowed and denied URLs for the browser subagent (invoked with /browser).': '配置浏览器子智能体（通过 /browser 调用）允许和拒绝访问的 URL。',
        'Configure allowed and denied URLs for the browser subagent (invoked with /browser)': '配置浏览器子智能体（通过 /browser 调用）允许和拒绝访问的 URL',
        'Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires Google Chrome.': '配置浏览器子智能体（通过 /browser 调用）允许和拒绝访问的 URL。需要安装 Google Chrome。',
        'Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires Google Chrome': '配置浏览器子智能体（通过 /browser 调用）允许和拒绝访问的 URL。需要安装 Google Chrome',
        'File Access Permissions': '文件访问权限',
        'File Reads': '文件读取',
        'File reads': '文件读取',
        'file reads': '文件读取',
        'File Read': '文件读取',
        'File read': '文件读取',
        'file read': '文件读取',
        'File Writes': '文件写入',
        'File writes': '文件写入',
        'file writes': '文件写入',
        'File Write': '文件写入',
        'File write': '文件写入',
        'file write': '文件写入',
        'File Reads and Writes': '文件读写',
        'File reads and writes': '文件读写',
        'file reads and writes': '文件读写',
        'File Read/Write': '文件读写',
        'File read/write': '文件读写',
        'file read/write': '文件读写',
        'Allow/deny agent read access to specific files or directories.': '允许/拒绝智能体对特定文件或目录的读取访问权限。',
        'Allow/deny agent read access to specific files or directories': '允许/拒绝智能体对特定文件或目录的读取访问权限',
        'Allow/deny agent write access to specific files or directories.': '允许/拒绝智能体对特定文件或目录的写入访问权限。',
        'Allow/deny agent write access to specific files or directories': '允许/拒绝智能体对特定文件或目录的写入访问权限',
        'Allow/deny agent read and write access to specific files or directories.': '允许/拒绝智能体对特定文件或目录的读写访问权限。',
        'Allow/deny agent read and write access to specific files or directories': '允许/拒绝智能体对特定文件或目录的读写访问权限',
        'Allow/deny agent read/write access to specific files or directories.': '允许/拒绝智能体对特定文件或目录的读写访问权限。',
        'Allow/deny agent read/write access to specific files or directories': '允许/拒绝智能体对特定文件或目录的读写访问权限',
        'Allow/deny agent access to specific files or directories.': '允许/拒绝智能体对特定文件或目录的访问权限。',
        'Allow/deny agent access to specific files or directories': '允许/拒绝智能体对特定文件或目录的访问权限',

        'File access permissions': '文件访问权限',
        'Network Access Permissions': '网络访问权限',
        'Network access permissions': '网络访问权限',
        'Terminal Command Permissions': '终端命令权限',
        'Terminal command permissions': '终端命令权限',
        'Commands Outside Sandbox Permissions': '沙箱外命令权限',
        'Commands outside sandbox permissions': '沙箱外命令权限',
        'MCP Tool Permissions': 'MCP 工具权限',
        'MCP tool permissions': 'MCP 工具权限',
        'Read and Write Paths': '读写路径',
        'Read Paths': '只读路径',
        'Write Paths': '只写路径',
        'Read URLs': '读取 URL',
        'Allowed Paths': '允许的路径',
        'Denied Paths': '拒绝的路径',
        'Allowed URLs': '允许的 URL',
        'Denied URLs': '拒绝的 URL',
        'Allowed Commands': '允许的命令',
        'Denied Commands': '拒绝的命令',
        'Allow/deny agent file access to specific paths.': '允许/拒绝智能体访问特定路径的文件。',
        'Allow/deny agent file access to specific paths': '允许/拒绝智能体访问特定路径的文件',
        'Allow/deny agent network read access to specific URLs.': '允许/拒绝智能体读取特定 URL 的网络访问。',
        'Allow/deny agent network read access to specific URLs': '允许/拒绝智能体读取特定 URL 的网络访问',
        'Allow/deny agent terminal execution of specific commands.': '允许/拒绝智能体执行特定的终端命令。',
        'Allow/deny agent terminal execution of specific commands': '允许/拒绝智能体执行特定的终端命令',
        'Allow/deny execution of specific commands outside the sandbox.': '允许/拒绝在沙箱外执行特定命令。',
        'Allow/deny execution of specific commands outside the sandbox': '允许/拒绝在沙箱外执行特定命令',
        'Edit': '编辑',
        
        // --- App / Application Page ---
        'App Settings': '应用设置',
        'Application Settings': '应用设置',
        'Manage Antigravity app settings.': '管理 Antigravity 应用程序设置。',
        'Manage Antigravity app settings': '管理 Antigravity 应用程序设置',
        'Manage application settings.': '管理应用程序设置。',
        'Manage application settings': '管理应用程序设置',
        'Prevent Sleep': '防止休眠',
        'Prevent sleep': '防止休眠',
        'Prevent the computer from sleeping while the app is running.': '在应用程序运行时防止电脑休眠。',
        'Prevent the computer from sleeping while the app is running': '在应用程序运行时防止电脑休眠',
        'Keep In Menu Bar': '保留在菜单栏/系统托盘中',
        'Keep in Menu Bar': '保留在菜单栏/系统托盘中',
        'Keep in menu bar': '保留在菜单栏/系统托盘中',
        'Keep In System Tray': '保留在系统托盘中',
        'Keep in System Tray': '保留在系统托盘中',
        'Keep in system tray': '保留在系统托盘中',
        'Keep the app accessible from the menu bar and running in the background when all windows are closed.': '关闭所有窗口时，保持应用在菜单栏/系统托盘中可访问并在后台运行。',
        'Keep the app accessible from the menu bar and running in the background when all windows are closed': '关闭所有窗口时，保持应用在菜单栏/系统托盘中可访问并在后台运行',
        'The app will be accessible from the menu bar and will keep running in the background when all windows are closed.': '当所有窗口关闭时，应用程序将保持在后台运行，并可从菜单栏/系统托盘中访问。',
        'The app will be accessible from the menu bar and will keep running in the background when all windows are closed': '当所有窗口关闭时，应用程序将保持在后台运行，并可从菜单栏/系统托盘中访问',
        'Remote Control': '远程控制',
        'Remote control': '远程控制',
        'Enable Remote Control': '启用远程控制',
        'Enable remote control': '启用远程控制',
        'Work with local agents from another device.': '从另一台设备使用本地智能体。',
        'Work with local agents from another device': '从另一台设备使用本地智能体',
        'Notifications': '通知',
        'Notification Settings': '通知设置',
        'Notification settings': '通知设置',
        'Manage your notification preferences.': '管理您的通知偏好设置。',
        'Manage your notification preferences': '管理您的通知偏好设置',
        'Enable Notifications for Agent': '启用智能体通知',
        'Enable notifications for agent': '启用智能体通知',
        'Show system notifications when your action is needed or the agent finishes.': '当需要您执行操作或智能体完成任务时显示系统通知。',
        'Show system notifications when your action is needed or the agent finishes': '当需要您执行操作或智能体完成任务时显示系统通知',
        'Sound': '声音',
        'sound': '声音',
        'Sounds': '声音',
        'sounds': '声音',
        'Enable Sounds for Agent': '启用智能体提示音',
        'Enable sounds for agent': '启用智能体提示音',
        'Play a sound when your action is needed or the agent finishes.': '当需要您执行操作或智能体完成任务时播放提示音。',
        'Play a sound when your action is needed or the agent finishes': '当需要您执行操作或智能体完成任务时播放提示音',
        'Volume': '音量',
        'volume': '音量',
        'Set the volume of agent sounds.': '设置智能体提示音的音量。',
        'Set the volume of agent sounds': '设置智能体提示音的音量',
        'Agent Notifications': '智能体通知',
        'Agent notifications': '智能体通知',
        'Agent Sounds': '智能体提示音',
        'Agent sounds': '智能体提示音',

        'To modify notification settings, open your operating system\'s system preferences.': '要修改通知设置，请打开您操作系统的系统设置。',
        'To modify notification settings, open your operating system\'s system settings.': '要修改通知设置，请打开您操作系统的系统设置。',
        'Open System Preferences': '打开系统设置',
        'Open System Settings': '打开系统设置',
        'Open system preferences': '打开系统设置',
        'Open system settings': '打开系统设置',
        'Advanced Settings': '高级设置',
        'Advanced Settings >': '高级设置 >',
        'Advanced Settings ›': '高级设置 ›',
        'Advanced Settings ˇ': '高级设置 ˇ',
        'Advanced Settings ˅': '高级设置 ˅',
        'Advanced Settings v': '高级设置 v',
        'Advanced Settings ▼': '高级设置 ▼',
        'Advanced settings': '高级设置',
        'Advanced settings >': '高级设置 >',
        'Advanced settings ›': '高级设置 ›',
        'Advanced settings ˇ': '高级设置 ˇ',
        'Advanced settings ˅': '高级设置 ˅',
        'Advanced settings v': '高级设置 v',
        'Advanced settings ▼': '高级设置 ▼',
        'Version': '版本',
        'version': '版本',
        'App version': '应用版本',
        'App Version': '应用版本',
        'app version': '应用版本',
        'Automatic Check for Updates': '自动检查更新',
        'Automatic check for updates': '自动检查更新',
        'Automatically Check for Updates': '自动检查更新',
        'Automatically check for updates': '自动检查更新',
        'Auto check for updates': '自动检查更新',
        'Auto Check for Updates': '自动检查更新',
        'Automatically prompt you to restart the app when a new update is available. When disabled, you can check for updates manually from the app menu.': '当有新更新可用时，自动提示您重启应用。禁用后，您可以从应用菜单手动检查更新。',
        'Automatically prompt you to restart the app when a new update is available. When disabled, you can check for updates manually from the app menu': '当有新更新可用时，自动提示您重启应用。禁用后，您可以从应用菜单手动检查更新',
        'Hardware Acceleration': '硬件加速',
        'Use hardware acceleration when available': '在可用时使用硬件加速',
        'Proxy Settings': '代理设置',
        'Log Level': '日志级别',
        'Open Log Directory': '打开日志目录',
        'Reset All Settings': '重置所有设置',
        'Reset all settings to default': '将所有设置重置为默认值',
        'Clear Cache': '清除缓存',
        
        // --- Permissions Page ---
        'Configure global allowed and denied resource permissions.': '配置全局允许和拒绝的资源权限。',
        'Configure global allowed and denied resource permissions. Learn more.': '配置全局允许和拒绝的资源权限。了解更多。',
        'Learn more': '了解更多',
        'Learn more.': '了解更多。',
        'Project-Specific Settings': '特定于项目的设置',
        'Modify scoped permissions, folders, and agent settings like Sandbox and Terminal Command Execution.': '修改作用域权限、文件夹以及沙箱和终端命令执行等智能体设置。',
        'Go To Projects': '转到项目',
        'Go to Projects': '转到项目',
        'File Permissions': '文件权限',
        'File Access Rules': '文件访问规则',
        'Configure allowed and denied paths for file reads and writes.': '配置允许和拒绝文件读写的路径。',
        'Configure allowed and denied paths for file reads and writes': '配置允许和拒绝文件读写的路径',
        'Open': '打开',
        'Network Permissions': '网络权限',
        'Network Access Rules': '网络访问规则',
        'Configure allowed and denied URLs for reading.': '配置允许和拒绝读取的 URL。',
        'Configure allowed and denied URLs for reading': '配置允许和拒绝读取的 URL',
        'Terminal & Tooling Permissions': '终端与工具权限',
        'Terminal Commands': '终端命令',
        'Configure allowed terminal commands.': '配置允许的终端命令。',
        'Commands Outside Sandbox': '沙箱外的命令',
        'Configure allowed commands outside the sandbox.': '配置允许在沙箱外运行的命令。',
        'MCP Tools': 'MCP 工具',
        'Configure external tools via Model Context Protocol.': '通过模型上下文协议配置外部工具。',
        'Requesting your permission in Terminal:': '正在终端中请求您的权限：',
        'Requesting your permission in Terminal': '正在终端中请求您的权限',
        'Requesting your permission to open URL:': '正在请求打开网址的权限：',
        'Requesting your permission to open URL': '正在请求打开网址的权限',
        'Requesting your permission to execute JavaScript:': '正在请求执行 JavaScript 的权限：',
        'Requesting your permission to execute JavaScript': '正在请求执行 JavaScript 的权限',
        'Requesting your permission:': '正在请求您的权限：',
        'Requesting your permission': '正在请求您的权限',
        'Command:': '命令：',
        
        // --- Models & Usage Page ---
        'Plan': '订阅计划',
        'Models & Usage': '模型与使用量',
        'Models & usage': '模型与使用量',
        'Manage your model quota and credits.': '管理您的模型配额与额度。',
        'Manage your model quota and credits': '管理您的模型配额与额度',
        'Claude and GPT models': 'Claude 与 GPT 模型',
        'Claude and GPT Models': 'Claude 与 GPT 模型',
        'Weekly Limit Remaining': '剩余每周限制',
        'Weekly limit remaining': '剩余每周限制',
        'Five Hour Limit Remaining': '剩余 5 小时限制',
        'Five hour limit remaining': '剩余 5 小时限制',
        '5-Hour Limit Remaining': '剩余 5 小时限制',
        '5-hour limit remaining': '剩余 5 小时限制',
        'Monthly Limit Remaining': '剩余每月限制',
        'Monthly limit remaining': '剩余每月限制',
        'Daily Limit Remaining': '剩余每日限制',
        'Daily limit remaining': '剩余每日限制',
        'You have not used any of your weekly limit.': '您尚未消耗每周限制。',
        'You have not used any of your 5-hour limit.': '您尚未消耗 5 小时限制。',
        'Model Credits': '模型额度',
        'Enable AI Credit Overages': '启用超出额度使用 AI 积分',
        'When toggled on, Antigravity will use your AI credits to fulfill model requests once you\'re out of model quota. Antigravity will always use your model quota first before using AI credits.': '开启后，当您的模型配额用尽时，Antigravity 将使用您的 AI 积分来满足模型请求。Antigravity 将始终优先使用您的模型配额。',
        'Model Quota': '模型配额',
        'Within each group, models share a weekly limit and a 5-hour limit. Quota is consumed proportionally to the cost of the tokens. Thus, limits will last longer with shorter tasks or using more cost-effective models. The 5-hour limit smooths out aggregate demand to fairly distribute global capacity across all users, while your weekly limit is tied directly to your individual tier.': '在每个组中，模型共享每周限制和 5 小时限制。配额的消耗与 Token 的成本成正比。因此，任务越短或使用性价比更高的模型，限制持续时间越长。5 小时限制可以平滑总体需求，以便在所有用户之间分配全局容量，而您的每周限制直接与您的个人等级绑定。',
        'Gemini Models': 'Gemini 模型',
        'Weekly Limit': '每周限制',
        'Weekly limit': '每周限制',
        'weekly limit': '每周限制',
        'Five Hour Limit': '5小时限制',
        'Five hour limit': '5小时限制',
        '5-Hour Limit': '5小时限制',
        '5-hour limit': '5小时限制',
        '5h limit': '5小时限制',
        '5h Limit': '5小时限制',
        '5H limit': '5小时限制',
        '5H Limit': '5小时限制',
        'Daily limit': '每日限制',
        'Daily Limit': '每日限制',
        'daily limit': '每日限制',
        'Monthly limit': '每月限制',
        'Monthly Limit': '每月限制',
        'monthly limit': '每月限制',
        'left': '剩余',
        '% left': '% 剩余',
        '%left': '% 剩余',
        'Recommended': '推荐',
        'recommended': '推荐',
        '(Recommended)': '(推荐)',
        '(recommended)': '(推荐)',
        'Other': '其他',
        'other': '其他',
        'Compact the conversation now (summarize history to free up the context window).': '立即压缩当前对话（总结历史记录以释放上下文窗口空间）。',
        'Compact the conversation now (summarize history to free up the context window)': '立即压缩当前对话（总结历史记录以释放上下文窗口空间）',
        'Compact the conversation now': '立即压缩当前对话',
        'summarize history to free up the context window': '总结历史记录以释放上下文窗口空间',
        'No matching results': '无匹配结果',
        'no matching results': '无匹配结果',
        'No matching results.': '无匹配结果。',
        'no matching results.': '无匹配结果。',
        'No matching result': '无匹配结果',
        'no matching result': '无匹配结果',
        'No matching commands': '无匹配命令',
        'no matching commands': '无匹配命令',
        'Trigger': '触发器',
        'trigger': '触发器',
        'Time Zone': '时区',
        'Time zone': '时区',
        'time zone': '时区',
        'Add Automation': '添加自动化',
        'Add automation': '添加自动化',
        'add automation': '添加自动化',
        'Enter automation name...': '输入自动化名称...',
        'Enter automation name': '输入自动化名称',
        'enter automation name...': '输入自动化名称...',
        'enter automation name': '输入自动化名称',
        'This project was created for the': '此项目是为',
        'this project was created for the': '此项目是为',
        'automation and its agents have permissions specific to this automation': '自动化创建的，其智能体拥有专门针对此自动化的权限',
        'Side Question:': '补充提问:',
        'Side question:': '补充提问:',
        'Side Question': '补充提问',
        'Side question': '补充提问',
        'side question': '补充提问',
        'Unread': '未读',
        'unread': '未读',
        'Read': '已读',
        'read': '已读',
        'turn': '轮',
        'turns': '轮对话',
        'Turn': '轮',
        'Turns': '轮对话',
        'image attachment': '个图片附件',
        'image attachments': '个图片附件',
        'Image attachment': '个图片附件',
        'Image attachments': '个图片附件',
        'attachment': '个附件',
        'attachments': '个附件',
        'Attachment': '附件',
        'Attachments': '附件',
        'file attachment': '个文件附件',
        'file attachments': '个文件附件',
        'Timeline': '时间线',
        'timeline': '时间线',
        'Side Questions': '补充提问',
        'Side questions': '补充提问',
        'side questions': '补充提问',
        'Next question': '下一个问题',
        'next question': '下一个问题',
        'Next Question': '下一个问题',
        'Previous question': '上一个问题',
        'previous question': '上一个问题',
        'Previous Question': '上一个问题',
        'View side questions': '查看补充提问',
        'View side question': '查看补充提问',
        'view side questions': '查看补充提问',
        'view side question': '查看补充提问',
        'write-in': '自主填写',
        '(write-in)': '(自主填写)',
        'Write-in': '自主填写',
        '(Write-in)': '(自主填写)',
        'question': '个问题',
        'questions': '个问题',
        'Refresh': '刷新',
        
        // --- Customizations Page ---
        'Configure default behaviors, skills, and MCP servers.': '配置默认行为、技能和 MCP 服务。',
        'Configure default behaviors, skills, and MCP servers. Learn more.': '配置默认行为、技能和 MCP 服务。了解更多。',
        'Token Usage': '令牌使用量',
        'The breakdown below shows token usage from customizations like skills, rules, and MCP. If the budget is exceeded, large customizations will be truncated automatically.': '以下明细显示了技能、规则和 MCP 等自定义项的 Token 使用量。如果超出预算，大型自定义项将自动截断。',
        'The breakdown below shows token usage from customizations like skills, rules, and MCP. If the budget is exceeded, large customizations will be truncated automatically': '以下明细显示了技能、规则和 MCP 等自定义项的 Token 使用量。如果超出预算，大型自定义项将自动截断。',
        'Hide breakdown': '隐藏明细',
        'Hide Breakdown': '隐藏明细',
        'Show breakdown': '显示明细',
        'Show Breakdown': '显示明细',
        'Hide breakdowns': '隐藏明细',
        'Hide Breakdowns': '隐藏明细',
        'Show breakdowns': '显示明细',
        'Show Breakdowns': '显示明细',
        'Global': '全局',
        'global': '全局',
        'Plugin:': '插件：',
        'Builtin': '内置',
        'Built-in': '内置',
        'Customization Budget': '自定义额度',
        'Customization budget': '自定义额度',
        'Skills': '技能',
        'Rules': '规则',
        'Plugins': '插件',
        'Hooks': '钩子',
        'Sidecars': 'Sidecars',
        'Add Skill': '添加技能',
        'Add Rule': '添加规则',
        'Add Plugin': '添加插件',
        'Enable Skill': '启用技能',
        'Disable Skill': '禁用技能',
        'Installed Skills': '已安装技能',
        'Installed Plugins': '已安装插件',
        'Installed Rules': '已配置规则',
        'Configure': '配置',
        'Browse Plugins': '浏览插件',
        'Official Plugins': '官方插件',
        'Community Plugins': '社区插件',
        'Plugin Details': '插件详情',
        'Author': '作者',
        'Version': '版本',
        'Installed MCP Servers': '已安装的 MCP 服务',
        'Add MCP': '添加 MCP',
        'Add MCP Server': '添加 MCP 服务',
        'No MCP Servers': '无 MCP 服务',
        'You currently don\'t have any MCP Servers installed. Add an MCP server above': '您目前没有安装任何 MCP 服务。请在上方添加一个 MCP 服务',
        'Build With Google Plugins': '使用 Google 插件构建',
        'Build with Google Plugins': '使用 Google 插件构建',
        'Customize': '自定义',
        
        // --- Project Settings Page ---
        'Folders': '文件夹',
        'Add Folder': '添加文件夹',
        'Agent Settings': '智能体设置',
        'Permission Preset': '权限预设',
        'Permission Presets': '权限预设',
        'Permission preset': '权限预设',
        'Permission presets': '权限预设',
        'permission preset': '权限预设',
        'permission presets': '权限预设',
        'Security Preset': '安全预设',
        'Security Presets': '安全预设',
        'Execution Preset': '执行预设',
        'Execution preset': '执行预设',
        'Execution Presets': '执行预设',
        'Execution presets': '执行预设',
        'Request Review': '请求审查',
        'Request review': '请求审查',
        'request review': '请求审查',
        'Every command requires approval.': '所有命令均需批准。',
        'Every command requires approval': '所有命令均需批准',
        'Ask before sensitive operations.': '执行敏感操作前进行提示。',
        'Ask before sensitive operations': '执行敏感操作前进行提示',
        'Run all commands without restrictions.': '无限制运行所有命令。',
        'Auto (Preview)': '自动（预览）',
        'Auto (preview)': '自动（预览）',
        'Auto(Preview)': '自动（预览）',
        'Auto(preview)': '自动（预览）',
        'Auto': '自动',
        'Automatically decide if commands run.': '自动决定是否运行命令。',
        'Automatically decide if commands run': '自动决定是否运行命令',
        'Run all commands without restrictions': '无限制运行所有命令',
        'Controls the actions the agent can take.': '控制智能体可以执行的操作。',
        'Controls the actions the agent can take': '控制智能体可以执行的操作',
        'Controls terminal execution and file access.': '控制终端执行和文件访问。',
        'Controls terminal execution and file access': '控制终端执行和文件访问',
        'Choose a predefined security preset for the agent. This controls terminal auto-execution policy, and file access policy.': '为智能体选择预定义的安全预设。这控制了终端自动执行策略和文件访问策略。',
        'Choose a predefined security preset for the agent. This controls terminal auto-execution policy, and file access policy': '为智能体选择预定义的安全预设。这控制了终端自动执行策略和文件访问策略',
        'Learn more about Turbo mode': '了解有关无限制模式的更多信息',
        'Turbo Mode': '无限制模式',
        'Turbo mode': '无限制模式',
        'Turbo': '无限制',
        'This project overrides your global permission settings.': '此项目覆盖了您的全局权限设置。',
        'This project overrides your global permission settings': '此项目覆盖了您的全局权限设置',
        'This conversation overrides your global permission settings.': '此对话覆盖了您的全局权限设置。',
        'This conversation overrides your global permission settings': '此对话覆盖了您的全局权限设置',
        'This workspace overrides your global permission settings.': '此工作区覆盖了您的全局权限设置。',
        'This workspace overrides your global permission settings': '此工作区覆盖了您的全局权限设置',
        '极速': '无限制',
        '极速模式': '无限制模式',
        '极速 ^': '无限制 ^',
        '极速 ⌃': '无限制 ⌃',
        '极速 ˄': '无限制 ˄',
        '极速 ˅': '无限制 ˅',
        '极速 ⌄': '无限制 ⌄',
        '极速 v': '无限制 v',
        '极速 ▼': '无限制 ▼',
        '极速 ▾': '无限制 ▾',
        'Turbo ^': '无限制 ^',
        'Turbo ⌃': '无限制 ⌃',
        'Turbo ˄': '无限制 ˄',
        'Turbo ˅': '无限制 ˅',
        'Turbo ⌄': '无限制 ⌄',
        'Turbo v': '无限制 v',
        'Turbo ▼': '无限制 ▼',
        'Turbo ▾': '无限制 ▾',

        'turbo': '无限制',
        'Turbo Mode': '无限制模式',
        'turbo mode': '无限制模式',
        'Agent Behavior': '智能体行为',
        'Artifact Review Policy': '生成物审查策略',
        'Whether the agent asks you to review its documents.': '智能体是否请求您审查其文档。',
        'Whether the agent asks you to review its documents': '智能体是否请求您审查其文档',
        'Whether the agent asks to review its documents.': '智能体是否请求审查其文档。',
        'Whether the agent asks to review its documents': '智能体是否请求审查其文档',
        'Whether the agent asks you to review its artifacts.': '智能体是否请求您审查其生成物。',
        'Whether the agent asks you to review its artifacts': '智能体是否请求您审查其生成物',
        'Specifies Agent\'s behavior when asking for review on artifacts, which are documents it creates to enable a richer conversation experience.': '指定智能体在请求审查生成物（智能体创建的旨在实现更丰富对话体验的文档）时的行为。',
        'Specifies Agent\'s behavior': '指定智能体的行为',
        'Always Ask': '总是询问',
        'Always ask': '总是询问',
        'Always Allow': '总是允许',
        'Always allow': '总是允许',
        'Ask Every Time': '每次询问',
        'Never': '从不',
        'Never Ask': '从不询问',
        'Permission Settings': '权限设置',
        'Permission settings': '权限设置',
        'permission settings': '权限设置',
        'Permission Setting': '权限设置',
        'Permission setting': '权限设置',
        'Local Permissions': '本地权限',
        'Inherits from': '继承自',
        'global settings': '全局设置',
        '. Local permissions have higher priority.': '。本地权限具有更高的优先级。',
        'Manage project folders, agent settings, and permissions.': '管理项目文件夹、智能体设置和权限。',
        'Manage project folders, agent settings, and permissions': '管理项目文件夹、智能体设置和权限',
        'Manage project folders and settings.': '管理项目文件夹与设置。',
        'Manage project folders and settings': '管理项目文件夹与设置',
        'manage project folders and settings.': '管理项目文件夹与设置。',
        'manage project folders and settings': '管理项目文件夹与设置',
        'Manage workspace folders and settings.': '管理工作区文件夹与设置。',
        'Manage workspace folders and settings': '管理工作区文件夹与设置',
        'manage workspace folders and settings.': '管理工作区文件夹与设置。',
        'manage workspace folders and settings': '管理工作区文件夹与设置',
        'Agent settings and permissions for conversations outside of projects.': '项目外对话的智能体设置和权限。',
        'Agent settings and permissions for conversations outside of projects': '项目外对话的智能体设置和权限',
        'Settings for conversations outside of projects.': '项目外对话的设置。',
        'Settings for conversations outside of projects': '项目外对话的设置',
        'settings for conversations outside of projects.': '项目外对话的设置。',
        'settings for conversations outside of projects': '项目外对话的设置',
        'Settings for conversations outside of workspaces.': '工作区外对话的设置。',
        'Settings for conversations outside of workspaces': '工作区外对话的设置',
        'settings for conversations outside of workspaces.': '工作区外对话的设置。',
        'settings for conversations outside of workspaces': '工作区外对话的设置',
        'Unlock the power of agent swarms.': '释放智能体蜂群的强大能力。',
        'Unlock the power of agent swarms': '释放智能体蜂群的强大能力',
        'unlock the power of agent swarms.': '释放智能体蜂群的强大能力。',
        'unlock the power of agent swarms': '释放智能体蜂群的强大能力',
        'Unlock the power of swarms.': '释放蜂群的强大能力。',
        'Unlock the power of swarms': '释放蜂群的强大能力',
        'Outside of Project': '未关联项目',
        'Outside of project': '未关联项目',
        'outside of project': '未关联项目',
        'Outside of Projects': '未关联项目',
        'Outside of projects': '未关联项目',
        'outside of projects': '未关联项目',
        'Outside of Workspace': '未关联工作区',
        'Outside of workspace': '未关联工作区',
        'outside of workspace': '未关联工作区',
        'Outside of Workspaces': '未关联工作区',
        'Outside of workspaces': '未关联工作区',
        'outside of workspaces': '未关联工作区',
        'Outside of Folders': '文件夹外',
        'Outside of folders': '文件夹外',
        'outside of folders': '文件夹外',
        'Modified in': '已在',
        'Modified in ': '已在 ',
        'Also includes': '同时包含',
        'Also includes ': '同时包含 ',
        'when working': '工作时生效于',
        'when working ': '工作时生效于 ',
        'When working': '工作时生效于',
        'When working ': '工作时生效于 ',
        'when working in this project.': '（在此项目中工作时）。',
        'when working in this project': '（在此项目中工作时）',
        'when working in this conversation.': '（在此对话中工作时）。',
        'when working in this conversation': '（在此对话中工作时）',
        'when working outside of projects.': '（在项目外工作时）。',
        'when working outside of projects': '（在项目外工作时）',
        '% of the customization budget is available.': '% 的自定义额度可用。',
        
        // --- Security Preset Dropdown & Custom Options ---
        'Use Global Settings': '使用全局设置',
        'Use global settings': '使用全局设置',
        'use global settings': '使用全局设置',
        'Using Global Settings': '正在使用全局设置',
        'Using global settings': '正在使用全局设置',
        'Use Project Settings': '使用项目设置',
        'Use project settings': '使用项目设置',
        'Use Workspace Settings': '使用工作区设置',
        'Use workspace settings': '使用工作区设置',
        'Use Local Settings': '使用本地设置',
        'Use local settings': '使用本地设置',
        'Use Default Settings': '使用默认设置',
        'Use default settings': '使用默认设置',
        'Use Custom Settings': '使用自定义设置',
        'Use custom settings': '使用自定义设置',
        'Reset to Global Settings': '重置为全局设置',
        'Reset to global settings': '重置为全局设置',
        'Global Settings': '全局设置',
        'Global settings': '全局设置',
        'Local Settings': '本地设置',
        'Local settings': '本地设置',
        'Inherit General': '继承通用设置',
        'Inherit general': '继承通用设置',
        'Inherits your General settings when working in this project.': '在此项目中工作时继承您的通用设置。',
        'Inherits your General settings when working in this project': '在此项目中工作时继承您的通用设置',
        'Inherits your General settings when working in this conversation.': '在此对话中工作时继承您的通用设置。',
        'Inherits your General settings when working in this conversation': '在此对话中工作时继承您的通用设置',
        'Inherits your General settings when working outside of projects.': '在项目外工作时继承您的通用设置。',
        'Inherits your General settings when working outside of projects': '在项目外工作时继承您的通用设置',
        'Default': '默认',
        'Full machine': '整机',
        'Full Machine': '整机',
        'Turbo mode': '无限制模式',
        'Custom': '自定义',
        'Requires manual review for all terminal commands and file accesses outside of the working folders.': '对工作文件夹之外的所有终端命令和文件访问进行人工审查。',
        'All terminal commands require review. The agent can read or write to any file in the machine.': '所有终端命令都需要审核。智能体可以读写机器上的任何文件。',
        'Disables all safety barriers for maximal iteration velocity.': '禁用所有安全屏障以获得最大的迭代速度。',
        'Learn more about': '了解更多关于',
        'Outside of folders file access policy': '工作文件夹外的文件访问策略',
        'Configures how the agent tries to access files outside of its working folders.': '配置智能体如何访问其工作文件夹外部的文件。',
        'Terminal Command Auto Execution': '终端命令自动执行',
        'Controls whether terminal commands require your approval before running.': '控制终端命令在运行前是否需要您的批准。',
        'Require Review': '需要审核',
        'Auto-run': '自动运行',
        'Manual review': '人工审查',
        'Manual Review': '人工审查',
        'Manually customize individual settings.': '手动自定义各项独立设置。',
        'Allow read access to this path?': '允许读取此路径？',
        'Allow read access to these paths?': '允许读取这些路径？',
        'Allow write access to this path?': '允许写入此路径？',
        'Allow write access to these paths?': '允许写入这些路径？',
        'Allow read/write access to this path?': '允许读写此路径？',
        'Allow read and write access to this path?': '允许读写此路径？',
        'Allow access to this path?': '允许访问此路径？',
        'Allow using this MCP tool?': '允许使用此 MCP 工具？',
        'Allow using this MCP tool': '允许使用此 MCP 工具',
        'Allow using these MCP tools?': '允许使用这些 MCP 工具？',
        'Allow using these MCP tools': '允许使用这些 MCP 工具',
        'Allow this MCP tool?': '允许此 MCP 工具？',
        'Allow this MCP tool': '允许此 MCP 工具',
        'Allow using this tool?': '允许使用此工具？',
        'Allow using this tool': '允许使用此工具',
        'Allow using these tools?': '允许使用这些工具？',
        'Allow using these tools': '允许使用这些工具',
        'Tool Permissions': '工具权限',
        'Tool permissions': '工具权限',
        'tool permissions': '工具权限',
        'Tool Permission': '工具权限',
        'Modify permissions for file, terminal, and MCP tools.': '修改文件、终端和 MCP 工具的权限。',
        'Modify permissions for file, terminal, and MCP tools': '修改文件、终端和 MCP 工具的权限',
        'Modify permissions for file, terminal, and tool access.': '修改文件、终端和工具访问权限。',
        'Modify permissions for file, terminal, and tool access': '修改文件、终端和工具访问权限',
        'Enable Sandbox Mode (Preview)': '启用沙箱模式（预览）',
        'Enable Sandbox Mode': '启用沙箱模式',
        'Enable sandbox mode (Preview)': '启用沙箱模式（预览）',
        'Enable sandbox mode': '启用沙箱模式',
        'Sandbox Mode (Preview)': '沙箱模式（预览）',
        'Sandbox Mode': '沙箱模式',
        'Sandbox mode': '沙箱模式',
        'Restricts agent tools to a secure, isolated local sandbox.': '将智能体工具限制在安全隔离的本地沙箱中。',
        'Restricts agent tools to a secure, isolated local sandbox': '将智能体工具限制在安全隔离的本地沙箱中',
        'Restricts tools to a secure, isolated local sandbox.': '将工具限制在安全隔离的本地沙箱中。',
        'Restricts tools to a secure, isolated local sandbox': '将工具限制在安全隔离的本地沙箱中',
        'Allow terminal command?': '允许执行终端命令？',
        'Allow running this command?': '允许运行此命令？',
        'Allow running these commands?': '允许运行这些命令？',
        'Allow reading this URL?': '允许读取此 URL？',
        'Allow reading this URL': '允许读取此 URL',
        'Allow reading these URLs?': '允许读取这些 URL？',
        'Allow reading these URLs': '允许读取这些 URL',
        'Allow access to this URL?': '允许访问此 URL？',
        'Allow access to this URL': '允许访问此 URL',
        'Allow accessing this URL?': '允许访问此 URL？',
        'Allow accessing this URL': '允许访问此 URL',
        'Allow opening this URL?': '允许打开此 URL？',
        'Allow opening this URL': '允许打开此 URL',
        'Allow fetching this URL?': '允许获取此 URL？',
        'Allow fetching this URL': '允许获取此 URL',
        'Allow network access to this URL?': '允许网络访问此 URL？',
        'Allow browser actuation access to this URL?': '允许对该 URL 进行浏览器操作？',
        'Submit ↵': '提交 ↵',
        'Submit \u21b5': '提交 ↵',
        'Submit\u21b5': '提交 ↵',
        'Yes, allow this time': '是，仅本次允许',
        'Yes, allow once': '是，仅允许一次',
        'Yes, and always allow in this conversation': '是，且在此对话中始终允许',
        'Yes, and always allow in this project': '是，且在此项目中始终允许',
        'Yes, and always allow in this workspace': '是，且在此工作区中始终允许',
        'Yes, and always allow when not in a project': '是，且未在项目中时始终允许',
        'Yes, and always allow when not in a workspace': '是，且未在工作区中时始终允许',
        'Yes, and always allow': '是，且始终允许',
        'Yes, always allow in this conversation': '是，且在此对话中始终允许',
        'Yes, always allow in this project': '是，且在此项目中始终允许',
        'Yes, always allow in this workspace': '是，且在此工作区中始终允许',
        'Yes, always allow when not in a project': '是，且未在项目中时始终允许',
        'Yes, always allow when not in a workspace': '是，且未在工作区中时始终允许',
        'Yes, always allow': '是，始终允许',
        'No, deny this time': '否，本次拒绝',
        'No, and always deny in this conversation': '否，且在此对话中始终拒绝',
        'No, and always deny in this project': '否，且在此项目中始终拒绝',
        'No, and always deny in this workspace': '否，且在此工作区中始终拒绝',
        'No, and always deny when not in a project': '否，且未在项目中时始终拒绝',
        'No, and always deny when not in a workspace': '否，且未在工作区中时始终拒绝',
        'No, and always deny': '否，且始终拒绝',
        'No, always deny in this conversation': '否，且在此对话中始终拒绝',
        'No, always deny in this project': '否，且在此项目中始终拒绝',
        'No, always deny when not in a project': '否，且未在项目中时始终拒绝',
        'No, always deny': '否，始终拒绝',
        'when not in a project': '未在项目中时',
        'When not in a project': '未在项目中时',
        'when not in a workspace': '未在工作区中时',
        'When not in a workspace': '未在工作区中时',
        'not in a project': '未在项目中',
        'not in a workspace': '未在工作区中',
        'Yes, and always allow': '是，且始终允许',
        'Yes, always allow in this conversation': '是，且在此对话中始终允许',
        'Yes, always allow in this project': '是，且在此项目中始终允许',
        'Yes, always allow': '是，始终允许',
        'No, deny this time': '否，本次拒绝',
        'No, and always deny in this conversation': '否，且在此对话中始终拒绝',
        'No, and always deny in this project': '否，且在此项目中始终拒绝',
        'No, and always deny': '否，且始终拒绝',
        'No, always deny': '否，始终拒绝',
        'No (tell the agent what to do instead)': '否（告诉智能体替代操作）',
        '否 (tell the agent what to do instead)': '否（告诉智能体替代操作）',
        '(tell the agent what to do instead)': '（告诉智能体替代操作）',
        'tell the agent what to do instead': '告诉智能体替代操作',
        'in this conversation': '在当前对话中',
        'in this project': '在当前项目中',
        'in this workspace': '在当前工作区中',
        'in this folder': '在此文件夹中',
        'Allow': '允许',
        'allow': '允许',
        'ALLOW': '允许',
        'Deny': '拒绝',
        'deny': '拒绝',
        'DENY': '拒绝',
        'Ask': '询问',
        'ask': '询问',
        'ASK': '询问',
        'Write': '只写',
        'write': '只写',
        'Read and write': '读写',
        'Read and Write': '读写',
        'read and write': '读写',
        'Read/write': '读写',
        'Read/Write': '读写',
        'read/write': '读写',
        'Read only': '只读',
        'Read Only': '只读',
        'read only': '只读',
        'Write only': '只写',
        'Write Only': '只写',
        'write only': '只写',
    };

    const lowerTranslationMap = {};
    for (const [key, value] of Object.entries(translationMap)) {
        lowerTranslationMap[key.toLowerCase()] = value;
    }

    const dynamicRegexRules = [];

    // Hot-reload dynamic external rules (supports Ctrl + R and focus hot-reload)
    function loadDynamicRules() {
        try {
            const dynamicRules = electron_1.ipcRenderer.sendSync('i18n:get-dynamic-rules-sync');
            if (dynamicRules && typeof dynamicRules === 'object') {
                dynamicRegexRules.length = 0;
                for (const [key, value] of Object.entries(dynamicRules)) {
                    if (key.startsWith('^') || key.endsWith('$')) {
                        try {
                            dynamicRegexRules.push({ regex: new RegExp(key, 'i'), replacement: value });
                        } catch (_) {
                            translationMap[key] = value;
                            lowerTranslationMap[key.toLowerCase()] = value;
                        }
                    } else {
                        translationMap[key] = value;
                        lowerTranslationMap[key.toLowerCase()] = value;
                    }
                }
            }
        } catch (_) {}
    }
    __agyTranslateText = translateText;
    loadDynamicRules();

    function translateDuration(str) {
        if (!str || typeof str !== 'string') return '';
        return str
            .replace(/(\d+)\s*days?/gi, '$1 天 ')
            .replace(/(\d+)\s*d(?![a-zA-Z])/gi, '$1 天 ')
            .replace(/(\d+)\s*hours?/gi, '$1 小时 ')
            .replace(/(\d+)\s*h(?![a-zA-Z])/gi, '$1 小时 ')
            .replace(/(\d+)\s*minutes?/gi, '$1 分钟 ')
            .replace(/(\d+)\s*mins?(?![a-zA-Z])/gi, '$1 分钟 ')
            .replace(/(\d+)\s*m(?![a-zA-Z])/gi, '$1 分钟 ')
            .replace(/(\d+)\s*seconds?/gi, '$1 秒 ')
            .replace(/(\d+)\s*secs?(?![a-zA-Z])/gi, '$1 秒 ')
            .replace(/(\d+)\s*s(?![a-zA-Z])/gi, '$1 秒 ')
            .replace(/,\s*/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function translateDate(dateStr) {
        const months = {
            'january': '1', 'february': '2', 'march': '3', 'april': '4',
            'may': '5', 'june': '6', 'july': '7', 'august': '8',
            'september': '9', 'october': '10', 'november': '11', 'december': '12',
            'jan': '1', 'feb': '2', 'mar': '3', 'apr': '4',
            'jun': '6', 'jul': '7', 'aug': '8',
            'sep': '9', 'oct': '10', 'nov': '11', 'dec': '12'
        };
        const m = dateStr.match(/([A-Za-z]+)\s+(\d+),\s*(\d{4})/);
        if (m) {
            const mon = months[m[1].toLowerCase()] || m[1];
            return `${m[3]} 年 ${mon} 月 ${m[2]} 日`;
        }
        return dateStr;
    }

    function isPlaceholderNode(node) {
        if (!node) return false;
        const text = (node.nodeValue || node.textContent || '').trim();
        if (/Ask anything|Message Antigravity|Type a message/i.test(text)) {
            return true;
        }
        const el = node.nodeType === 1 ? node : node.parentElement;
        try {
            if (el && el.closest && el.closest('.placeholder, .editor-placeholder, .monaco-placeholder, [data-placeholder], [aria-placeholder], .empty-editor, [data-ph], [data-empty-text]')) {
                return true;
            }
        } catch (_) {}
        return false;
    }

    function shouldSkipElement(el) {
        if (!el || el.nodeType !== 1) return false;
        const tag = el.tagName ? el.tagName.toLowerCase() : '';
        if (tag === 'script' || tag === 'style' || tag === 'noscript') {
            return true;
        }
        if (tag === 'input' || tag === 'textarea') {
            return true;
        }
        return false;
    }

    function shouldSkipTranslation(node) {
        if (isPlaceholderNode(node)) return false;
        const parent = node.parentElement;
        if (!parent) return false;
        try {
            if (parent.closest('pre:not(.placeholder):not(.editor-placeholder), code:not(.placeholder):not(.editor-placeholder), .code-block, .font-mono.leading-relaxed, script, style')) {
                return true;
            }
        } catch (_) {}
        return false;
    }

    function translateText(text) {
        if (!text || typeof text !== 'string') return null;
        const normalized = text
            .replace(/[\u00a0\u200b\u2009\u3000]/g, ' ')
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[\u201C\u201D]/g, '"');
        const trimmed = normalized.trim();
        if (!trimmed) return null;

        const leadingSpace = text.match(/^\s*/)[0];
        const trailingSpace = text.match(/\s*$/)[0];

        if (translationMap[trimmed]) {
            return leadingSpace + translationMap[trimmed] + trailingSpace;
        }
        const lowerTrimmed = trimmed.toLowerCase();
        if (translationMap[lowerTrimmed]) {
            return leadingSpace + translationMap[lowerTrimmed] + trailingSpace;
        }
        if (lowerTranslationMap[lowerTrimmed]) {
            return leadingSpace + lowerTranslationMap[lowerTrimmed] + trailingSpace;
        }

        // Multiline tooltip or text node handler
        if (trimmed.includes('\n')) {
            const lines = trimmed.split('\n');
            let anyChanged = false;
            const transLines = lines.map(line => {
                const lTrim = line.trim();
                if (!lTrim) return line;
                const tr = translateText(lTrim);
                if (tr !== null && tr.trim() !== lTrim) {
                    anyChanged = true;
                    return line.replace(lTrim, tr.trim());
                }
                return line;
            });
            if (anyChanged) {
                return leadingSpace + transLines.join('\n') + trailingSpace;
            }
        }

        // Conversation shortcuts
        if (/^Submit Prompt\s*\(Alternate to Enter\)$/i.test(trimmed)) {
            return leadingSpace + '提交提示词（Enter 备用快捷键）' + trailingSpace;
        }
        if (/^Enter always submits\.\s*This adds a second shortcut\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? 'Enter 始终为提交。此处可添加第二个快捷键。' : 'Enter 始终为提交。此处可添加第二个快捷键') + trailingSpace;
        }
        if (/^Jump to Previous Prompt$/i.test(trimmed)) {
            return leadingSpace + '跳转到上一个提示词' + trailingSpace;
        }
        if (/^Jump to Next Prompt$/i.test(trimmed)) {
            return leadingSpace + '跳转到下一个提示词' + trailingSpace;
        }
        if (/^Pin\s*[/／]\s*Unpin\s+Conversation$/i.test(trimmed)) {
            return leadingSpace + '置顶 / 取消置顶对话' + trailingSpace;
        }

        // Conversations outside of projects settings description
        if (/^Settings for conversations outside of (?:projects|workspaces)\.?$/i.test(trimmed)) {
            const isWorkspace = /workspaces/i.test(trimmed);
            return leadingSpace + (trimmed.endsWith('.') ? (isWorkspace ? '工作区外对话的设置。' : '项目外对话的设置。') : (isWorkspace ? '工作区外对话的设置' : '项目外对话的设置')) + trailingSpace;
        }

        // Swarm description
        if (/^Unlock the power of (?:agent )?swarms\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '释放智能体蜂群的强大能力。' : '释放智能体蜂群的强大能力') + trailingSpace;
        }

        // Select folder/file dialog headers
        if (/^Select\s+Folders?(?:\(s\))?:?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith(':') ? '选择文件夹：' : '选择文件夹') + trailingSpace;
        }
        if (/^Select\s+Files?(?:\(s\))?:?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith(':') ? '选择文件：' : '选择文件') + trailingSpace;
        }

        // Manage project/workspace folders and settings
        if (/^Manage (?:project|workspace)?\s*folders and settings\.?$/i.test(trimmed)) {
            const isWorkspace = /workspace/i.test(trimmed);
            const zhNoun = isWorkspace ? '工作区' : '项目';
            return leadingSpace + (trimmed.endsWith('.') ? `管理${zhNoun}文件夹与设置。` : `管理${zhNoun}文件夹与设置`) + trailingSpace;
        }

        // Remote debugging required dialog
        if (/^Remote Debugging Required$/i.test(trimmed)) {
            return leadingSpace + '需要开启远程调试' + trailingSpace;
        }
        if (/^To use browser tools,\s*you need to enable remote debugging:?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith(':') ? '若要使用浏览器工具，您需要启用远程调试：' : '若要使用浏览器工具，您需要启用远程调试') + trailingSpace;
        }
        if (/^(?:(\d+)[.、]\s*)?Navigate to:?$/i.test(trimmed)) {
            const num = trimmed.match(/^(\d+)[.、]\s*/);
            const prefix = num ? `${num[1]}. ` : '';
            return leadingSpace + prefix + '前往' + trailingSpace;
        }
        if (/Allow remote debugging for this browser instance/i.test(trimmed)) {
            let res = trimmed;
            res = res.replace(/Enable\s+/gi, '启用 ');
            res = res.replace(/["“]Allow remote debugging for this browser instance["”]\.?/gi, '“允许对此浏览器实例进行远程调试”。');
            res = res.replace(/Allow remote debugging for this browser instance\.?/gi, '允许对此浏览器实例进行远程调试');
            return leadingSpace + res + trailingSpace;
        }
        if (/^Proceed Anyway$/i.test(trimmed)) {
            return leadingSpace + '仍然继续' + trailingSpace;
        }
        if (/^Check again$/i.test(trimmed)) {
            return leadingSpace + '重新检查' + trailingSpace;
        }

        // Interface Layout settings
        if (/^Interface Layout$/i.test(trimmed)) {
            return leadingSpace + '界面布局' + trailingSpace;
        }
        if (/^Knowledge Work$/i.test(trimmed)) {
            return leadingSpace + '知识工作' + trailingSpace;
        }
        if (/^Simplified interface for research,\s*writing,\s*and everyday tasks\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '适用于研究、写作和日常任务的简化界面。' : '适用于研究、写作和日常任务的简化界面') + trailingSpace;
        }
        if (/^Software Engineering$/i.test(trimmed)) {
            return leadingSpace + '软件工程' + trailingSpace;
        }
        if (/^Full interface for coding,\s*developer tools,\s*and managing agents\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '适用于编码、开发者工具和管理智能体的完整界面。' : '适用于编码、开发者工具和管理智能体的完整界面') + trailingSpace;
        }

        // Browser subagent execution rules description
        if (/Configure allowed and denied URLs for the browser subagent/i.test(trimmed)) {
            if (/Requires\s*Google Chrome\.?$/i.test(trimmed)) {
                return leadingSpace + '配置浏览器子智能体（通过 /browser 调用）允许和拒绝访问的 URL。需要安装 Google Chrome。' + trailingSpace;
            }
            if (/Requires:?$/i.test(trimmed)) {
                return leadingSpace + '配置浏览器子智能体（通过 /browser 调用）允许和拒绝访问的 URL。需要安装 ' + trailingSpace;
            }
            return leadingSpace + (trimmed.endsWith('.') ? '配置浏览器子智能体（通过 /browser 调用）允许和拒绝访问的 URL。' : '配置浏览器子智能体（通过 /browser 调用）允许和拒绝访问的 URL') + trailingSpace;
        }


        // Builtin skills dynamic matchers
        if (/^Interactive guide to design and create a scheduled background automation/i.test(trimmed)) {
            return leadingSpace + '设计并创建计划后台自动化的交互式指南。' + trailingSpace;
        }
        if (/^Migrates the user's MCP servers,\s*skills,\s*slash commands/i.test(trimmed)) {
            return leadingSpace + '将用户来自其他编码智能体的 MCP 服务、技能、斜杠命令等迁移到新插件中。' + trailingSpace;
        }
        if (/^\(Preview & Quota Heavy\)\s*Run a swarm/i.test(trimmed) || /^Run a swarm:\s*several agents working in parallel/i.test(trimmed)) {
            return leadingSpace + '（预览版）运行蜂群智能体：多个智能体在同一任务上并行工作，通过共享留言板进行协作。' + trailingSpace;
        }
        if (/^Guidelines for interacting with GitHub and request permissions/i.test(trimmed)) {
            return leadingSpace + '与 GitHub 交互的指引准则，当命令因智能体环境限制而失败时向用户申请权限。' + trailingSpace;
        }
        if (/^How to manage and create plugins/i.test(trimmed)) {
            return leadingSpace + '如何管理和创建插件——包含技能、智能体、规则、MCP 服务与钩子的命名空间套件。' + trailingSpace;
        }
        if (/^How to write and run a dynamic workflow script/i.test(trimmed)) {
            return leadingSpace + '如何使用 run_workflow 工具编写并运行动态工作流脚本。' + trailingSpace;
        }
        if (/^ONLY for the native-swarm worker whose brief says it is the monitor/i.test(trimmed)) {
            return leadingSpace + '仅供任务指令指定为监控员（monitor）的原生蜂群工作者使用。' + trailingSpace;
        }
        if (/^ONLY for the native-swarm worker whose brief says it is the narrator/i.test(trimmed)) {
            return leadingSpace + '仅供任务指令指定为解说员（narrator）的原生蜂群工作者使用。' + trailingSpace;
        }
        if (/^Discover UI plugin panels relevant to the current task/i.test(trimmed)) {
            return leadingSpace + '发现与当前任务相关的 UI 插件面板，并在对话中呈现一键打开胶囊按钮。' + trailingSpace;
        }

        // Slash command dynamic recommendation matchers
        if (/^Recommend this when the user wants to run a long-running task/i.test(trimmed)) {
            return leadingSpace + '当用户希望运行长时间任务（如通宵运行），要求智能体格外彻底且在完全达成目标前不停止时推荐使用。' + trailingSpace;
        }
        if (/^Recommend this when the conversation is getting long/i.test(trimmed)) {
            return leadingSpace + '当对话过长且用户希望压缩或总结上下文以释放上下文窗口时推荐使用。' + trailingSpace;
        }
        if (/^Recommend this when the user wants to run an instruction on a recurring schedule/i.test(trimmed)) {
            return leadingSpace + '当用户希望按循环计划运行指令或设置单次定时器时推荐使用。' + trailingSpace;
        }
        if (/^Recommend this when the (?:user's )?task involves web browsing/i.test(trimmed)) {
            return leadingSpace + '当任务涉及网页浏览、网络搜索或与 Web 应用交互时推荐使用。' + trailingSpace;
        }
        if (/^Recommend this when the task is complex and requires careful step-by-step planning/i.test(trimmed)) {
            return leadingSpace + '当任务复杂且需要在执行前进行细致的逐步规划时推荐使用此命令。' + trailingSpace;
        }
        if (/^Recommend this when the user wants to align on a plan through an interactive interview/i.test(trimmed)) {
            return leadingSpace + '当用户希望通过交互式访谈对齐方案以解决设计决策时推荐使用。' + trailingSpace;
        }
        if (/^Recommend this when the user has a large project that would benefit from a team of autonomous agents/i.test(trimmed)) {
            return leadingSpace + '当用户有大型项目且适合多个自主智能体分工协同完成时推荐使用。' + trailingSpace;
        }
        if (/^Recommend this when the user has corrected the agent or solved a complex setup/i.test(trimmed)) {
            return leadingSpace + '当用户对智能体做出修正或完成了复杂配置，希望持久化该行为以供未来任务使用时推荐使用。' + trailingSpace;
        }
        if (/^Recommend this when the user has a complex coding or research project/i.test(trimmed)) {
            return leadingSpace + '当用户面临复杂的编码或研究项目，需要深入思考、战略规划、多视角审视和严格验证时推荐使用。' + trailingSpace;
        }


        // --- Marketplace Shelves & Plugins Dynamic Prefix Rules ---
        // Button "+ See X more"
        if (/^\+?\s*See\s+(\d+)\s+more$/i.test(trimmed)) {
            const num = trimmed.match(/\d+/)[0];
            return leadingSpace + (trimmed.startsWith('+') ? ('+ 查看更多 (' + num + ')') : ('查看更多 (' + num + ')')) + trailingSpace;
        }

        // Shelves
        if (/^Productivity & Project Management$/i.test(trimmed)) {
            return leadingSpace + '生产力与项目管理' + trailingSpace;
        }
        if (/^Cloud Hosting & Deployment$/i.test(trimmed)) {
            return leadingSpace + '云托管与部署' + trailingSpace;
        }
        if (/^Developer Tools$/i.test(trimmed)) {
            return leadingSpace + '开发者工具' + trailingSpace;
        }
        if (/^Design, Creative & Media$/i.test(trimmed)) {
            return leadingSpace + '设计、创意与媒体' + trailingSpace;
        }
        if (/^Business$/i.test(trimmed)) {
            return leadingSpace + '商业与业务管理' + trailingSpace;
        }
        if (/^More Plugins$/i.test(trimmed)) {
            return leadingSpace + '更多插件' + trailingSpace;
        }

        // Shelves descriptions (prefix match)
        if (/^Plan work,\s*track issues,\s*sign documents/i.test(trimmed)) {
            return leadingSpace + '规划工作、跟踪事务、签署文档并管理笔记与文件。' + trailingSpace;
        }
        if (/^Deploy and host your apps,\s*sites,\s*and their backends/i.test(trimmed)) {
            return leadingSpace + '部署并托管应用、网站及其后端。' + trailingSpace;
        }
        if (/^APIs,\s*services,\s*and tools to build,\s*test,\s*secure/i.test(trimmed)) {
            return leadingSpace + '用于构建、测试、保障安全和运行应用的 API、服务与工具。' + trailingSpace;
        }
        if (/^Design,\s*creative,\s*and media tools/i.test(trimmed)) {
            return leadingSpace + '设计、创意与媒体工具。' + trailingSpace;
        }
        if (/^Payments,\s*CRM,\s*accounting,\s*data,\s*identity/i.test(trimmed)) {
            return leadingSpace + '支付、客户关系管理（CRM）、财务会计、数据、身份认证、客户支持、营销及工作流自动化。' + trailingSpace;
        }
        if (/^Connect to Google Workspace,\s*including Docs/i.test(trimmed)) {
            return leadingSpace + '连接到 Google Workspace，包括 Docs、Sheets、Slides、Drive、Calendar 和 Gmail。' + trailingSpace;
        }
        if (/^Explore other marketplace customizations/i.test(trimmed)) {
            return leadingSpace + '探索其他插件市场自定义项。' + trailingSpace;
        }

        // Detail Tabs & Headings
        if (/^UI Extensions$/i.test(trimmed)) {
            return leadingSpace + 'UI 扩展' + trailingSpace;
        }
        if (/^MCP Servers?$/i.test(trimmed)) {
            return leadingSpace + 'MCP 服务' + trailingSpace;
        }
        if (/^MCP Tools?$/i.test(trimmed)) {
            return leadingSpace + 'MCP 工具' + trailingSpace;
        }

        // Plugin Card Descriptions (Robust Prefix Matching)
        if (/^The product development system for teams/i.test(trimmed)) {
            return leadingSpace + '面向团队与智能体的产品研发管理系统。' + trailingSpace;
        }
        if (/^Plan and track work in monday\.com/i.test(trimmed)) {
            return leadingSpace + '在 Antigravity 中规划并跟踪 monday.com 的工作。' + trailingSpace;
        }
        if (/^Connect Antigravity to your Notion workspace/i.test(trimmed)) {
            return leadingSpace + '将 Antigravity 连接到您的 Notion 工作区以读写和检索文档与数据库。' + trailingSpace;
        }
        if (/^Create and send proposals,\s*quotes/i.test(trimmed)) {
            return leadingSpace + '直接在 Antigravity 中创建并发送商业提案、报价单与合同。' + trailingSpace;
        }
        if (/^Build and deploy on Netlify/i.test(trimmed)) {
            return leadingSpace + '在 Netlify 上构建与部署：云函数、边缘函数、Blobs、数据库、身份认证、表单、图像 CDN、缓存及 AI 网关。' + trailingSpace;
        }
        if (/^Deploy,\s*configure,\s*monitor,\s*and troubleshoot apps/i.test(trimmed)) {
            return leadingSpace + '在 Railway 上部署、配置、监控并排查应用、数据库与基础设施。' + trailingSpace;
        }
        if (/^Build and deploy web apps and AI agents on Vercel/i.test(trimmed)) {
            return leadingSpace + '在 Vercel 上构建与部署 Web 应用和 AI 智能体，包含 Next.js、AI SDK 和云服务技能。' + trailingSpace;
        }
        if (/^Build Wix apps and headless sites/i.test(trimmed)) {
            return leadingSpace + '借助 Wix CLI 技能和官方 Wix MCP 服务，构建 Wix 应用与无头网站，管理 Wix 商店、预订、CMS 等。' + trailingSpace;
        }
        if (/^Build,\s*publish,\s*and manage WordPress/i.test(trimmed)) {
            return leadingSpace + '构建、发布和管理 WordPress.com 与 Jetpack 关联网站。起草文章、编辑区块、查看流量统计并管理插件。' + trailingSpace;
        }
        if (/^Add Auth0 authentication to any app/i.test(trimmed)) {
            return leadingSpace + '为任何应用添加 Auth0 身份认证：登录认证、MFA、SSO、组织架构、RBAC 与自定义域名。' + trailingSpace;
        }
        if (/^Build and deploy Base44 full-stack apps/i.test(trimmed)) {
            return leadingSpace + '构建并部署 Base44 全栈应用：CLI 项目管理、JavaScript/TypeScript SDK 开发与生产环境故障排查技能。' + trailingSpace;
        }
        if (/^Give your agent a real browser/i.test(trimmed)) {
            return leadingSpace + '为您的智能体赋予真实浏览器：在本地或 Browserbase 云端浏览器上导航、点击、输入、截屏并从任意网站提取数据。' + trailingSpace;
        }
        if (/^Databricks skills for the CLI,\s*Apps,\s*Lakebase/i.test(trimmed)) {
            return leadingSpace + '用于 CLI、应用、Lakebase、模型服务、Lakeflow 任务、Spark 声明式管道、DABs 与持续运维的 Databricks 技能。' + trailingSpace;
        }
        if (/^Manage your Bigin CRM from Antigravity/i.test(trimmed)) {
            return leadingSpace + '在 Antigravity 中管理 Bigin CRM：查看业务商机管道、查找联系人与交易、记录通话、规划跟进并向客户发送邮件。' + trailingSpace;
        }
        if (/^Accept payments and grow your business/i.test(trimmed)) {
            return leadingSpace + '接入支付并拓展业务。Stripe 官方 MCP 服务使 AI 智能体能够管理客户、产品、价格、支付链接、发票、订阅和退款。' + trailingSpace;
        }
        if (/^Create,\s*edit,\s*review,\s*resize,\s*and brand-check Canva/i.test(trimmed)) {
            return leadingSpace + '借助 Canva MCP 服务创建、编辑、审查、调整尺寸并进行品牌规范检查。' + trailingSpace;
        }
        if (/^Turn Figma designs into production code/i.test(trimmed)) {
            return leadingSpace + '将 Figma 设计转化为生产级代码，通过 Code Connect 映射组件，并在 Antigravity 中创建或编辑 Figma 文件。' + trailingSpace;
        }
        if (/^Give your AI agent 600,000\+ real app screens/i.test(trimmed)) {
            return leadingSpace + '为您的 AI 智能体提供 600,000+ 真实应用屏幕及配套检索技能，赋能 UI 设计与产品研发。' + trailingSpace;
        }
        if (/^Teamwork Graph CLI is Atlassian's agent-first interface/i.test(trimmed)) {
            return leadingSpace + 'Teamwork Graph CLI 是 Atlassian 面向智能体的上下文接口：覆盖 Jira 任务、Confluence 页面、Bitbucket PR 等全方位协作。' + trailingSpace;
        }
        if (/^Connect Antigravity to Dropbox/i.test(trimmed)) {
            return leadingSpace + '将 Antigravity 连接到 Dropbox，用于搜索、检查、总结、共享文件、收集上传内容并整理文件夹。' + trailingSpace;
        }
        if (/^Discover and choose Cloudflare products/i.test(trimmed)) {
            return leadingSpace + '发现并选择适用于应用、API、存储、AI 智能体及安全防护的 Cloudflare 全套产品与云服务。' + trailingSpace;
        }
        if (/^Query Arize AX projects,\s*traces/i.test(trimmed)) {
            return leadingSpace + '在 Antigravity 中查询 Arize AX 项目、跟踪链路、数据集与实验，涵盖链路追踪、评估与提示词优化技能。' + trailingSpace;
        }
        if (/^Connect 9,000\+ apps to your AI workflow/i.test(trimmed)) {
            return leadingSpace + '将 9,000+ 应用程序连接到您的 AI 工作流。直接发现、启用并执行 Zapier 自动化操作。' + trailingSpace;
        }
        if (/^Unity's official plugin for Antigravity/i.test(trimmed)) {
            return leadingSpace + 'Unity 官方插件，提供针对游戏开发、商业化变现与性能优化的专业技能。' + trailingSpace;
        }
        if (/^Investigate files,\s*URLs,\s*domains and IP addresses with VirusTotal/i.test(trimmed)) {
            return leadingSpace + '利用 VirusTotal 威胁情报、文件/URL/IP 分析与安全报告，在执行前评估可疑文件和风险链接。' + trailingSpace;
        }
        if (/^Search and read your Wispr Flow meeting notes/i.test(trimmed)) {
            return leadingSpace + '搜索并查阅您的 Wispr Flow 会议笔记、录音转录、临时便签与日程活动。' + trailingSpace;
        }
        if (/^Build on Zoho CRM v8/i.test(trimmed)) {
            return leadingSpace + '基于 Zoho CRM v8 构建应用：REST API、Deluge 函数、ClientScript、小部件及实时 CRM 数据交互。' + trailingSpace;
        }
        if (/^Zoho Desk plugin for Antigravity/i.test(trimmed)) {
            return leadingSpace + '直接在 Antigravity 中审核、划分优先级并更新 Zoho Desk 客户支持服务工单。' + trailingSpace;
        }
        if (/^Connect Zoho Projects to Antigravity/i.test(trimmed)) {
            return leadingSpace + '将 Zoho Projects 任务和缺陷与代码仓库关联，在开发过程中访问项目上下文并更新工时与进度。' + trailingSpace;
        }
        if (/^Run Zoho Books from Antigravity/i.test(trimmed)) {
            return leadingSpace + '在 Antigravity 中运行 Zoho Books：发票管理、账单、银行对账、会计凭证、税务及自动化财务流。' + trailingSpace;
        }
        if (/^This plugin provides a specialized suite of skills for data engineers/i.test(trimmed)) {
            return leadingSpace + '数据工程与数据库专家的技能套件。使用自然语言构建复杂数据管道，通过 dbt 转换数据，并在 GCP 中编排端到端工作流。' + trailingSpace;
        }
        if (/^Robotics skills for any robot:\s*3D perception/i.test(trimmed)) {
            return leadingSpace + '适用于机器人的综合技能套件：3D 感知、无碰撞运动规划、视觉伺服、机器人快速联调、Sim2Real、仿真与实时 MuJoCo Studio 3D 协作。' + trailingSpace;
        }
        if (/^Advancing accessible robotics/i.test(trimmed)) {
            return leadingSpace + '推动普惠可及的机器人技术' + trailingSpace;
        }
        if (/^The Robotics plugin brings frontier spatial reasoning/i.test(trimmed)) {
            return leadingSpace + 'Robotics 机器人插件将前沿的空间推理、多模态感知和代码生成直接引入实时机器人控制闭环中。智能体负责编写控制器，在 MuJoCo 仿真环境中进行测试，并将相同的代码部署到真实机械臂上运行。您也可以仅在仿真中工作，无需任何真实硬件。这使得闭环控制、硬件快速部署以及持续机器人应用变得简单高效且成本亲民。' + trailingSpace;
        }
        if (/^Robotics plugin for Antigravity/i.test(trimmed)) {
            return leadingSpace + 'Antigravity 机器人插件' + trailingSpace;
        }
        if (/^From one prompt to a working robot/i.test(trimmed)) {
            return leadingSpace + '从一句提示词到真正运转的机器人：感知、规划、执行、验证。' + trailingSpace;
        }

        // Disclaimer Banner
        if (/^Google does not control the availability or functionality of third party developer tools/i.test(trimmed)) {
            return leadingSpace + 'Google 不控制第三方开发者工具的可用性或功能。连接到 Antigravity 实例的第三方开发者工具产生的数据可能会与 Google 共享。Google 将根据 Google 隐私权政策保护此类数据，详情请参阅：https://policies.google.com/privacy' + trailingSpace;
        }

        // Expanded Plugins (Prefix Matching for Cards & Details)
        if (/^Investigate incidents,\s*check who's on call/i.test(trimmed)) {
            return leadingSpace + '排查故障事件、查看当前值班人员并查询 Better Stack 遥测数据。' + trailingSpace;
        }
        if (/^Query Grafana Cloud metrics/i.test(trimmed)) {
            return leadingSpace + '查询 Grafana Cloud 指标、日志、链路追踪及 Sentry 错误，创建仪表盘小部件并排查故障。' + trailingSpace;
        }
        if (/^The AI notepad for meetings/i.test(trimmed)) {
            return leadingSpace + 'AI 会议记事本。连接到您的 Granola 工作区，搜索、阅读并起草会议纪要与录音转录。' + trailingSpace;
        }
        if (/^Respond to and investigate incidents,\s*manage/i.test(trimmed)) {
            return leadingSpace + '响应并排查故障事件，管理值班升级流程，并在 incident.io 中创建后续跟进事项。' + trailingSpace;
        }
        if (/^Connect your agent to invideo's AI-native/i.test(trimmed)) {
            return leadingSpace + '将您的智能体连接到 invideo AI 原生视频创作引擎以生成并迭代成品视频。' + trailingSpace;
        }
        if (/^Real salaries and company levels from Levels\.fyi/i.test(trimmed)) {
            return leadingSpace + '来自 Levels.fyi 的真实薪资和职级数据。按职级、地区和职位查询总薪酬，并对比公司间的职级映射。' + trailingSpace;
        }
        if (/^Agent skills for Neo4j graph database/i.test(trimmed)) {
            return leadingSpace + 'Neo4j 图数据库的智能体技能：编写 Cypher 查询、探索图模式、加载数据并运行图算法。' + trailingSpace;
        }
        if (/^SonarQube is the AI code quality and security/i.test(trimmed)) {
            return leadingSpace + 'SonarQube 是行业权威的 AI 代码质量与安全分析工具，可直接在提示工作流中提供可落地的代码修复建议。' + trailingSpace;
        }
        if (/^Turn an idea into a website,\s*dashboard/i.test(trimmed)) {
            return leadingSpace + '使用 Spacefast 将创意迅速转化为网站、数据仪表盘、分析报告或幻灯片演示文稿。' + trailingSpace;
        }
        if (/^Web search,\s*content extraction,\s*website crawli/i.test(trimmed)) {
            return leadingSpace + '专为 AI 智能体打造的网页搜索、内容提取、网站抓取和深度研究 API。' + trailingSpace;
        }
        if (/^Official Trello plugin with the Trello MCP server/i.test(trimmed)) {
            return leadingSpace + '官方 Trello 插件，包含 Trello MCP 服务以管理看板、列表和卡片。' + trailingSpace;
        }
        if (/^AI-powered code review,\s*review-comment auto/i.test(trimmed)) {
            return leadingSpace + '基于 AI 的代码审查、自动生成评审批注，并为 GitHub PR 和 GitLab MR 提供问题修复方案。' + trailingSpace;
        }
        if (/^Up-to-date documentation lookup/i.test(trimmed)) {
            return leadingSpace + '最新的开发文档检索。将现代软件库特定版本的参考文档和即插即用的代码示例引入提示词上下文中。' + trailingSpace;
        }
        if (/^Use the official CrowdStrike-hosted MCP server/i.test(trimmed)) {
            return leadingSpace + '使用 CrowdStrike 官方托管的 MCP 服务排查安全威胁检测、搜索与查询安全事件并获取设备详情。' + trailingSpace;
        }
        if (/^Use Datadog directly in Antigravity/i.test(trimmed)) {
            return leadingSpace + '通过预置可观测性工具和工作流的命令行界面，直接在 Antigravity 中使用 Datadog。' + trailingSpace;
        }
        if (/^Investigate production issues with real Dynatrace/i.test(trimmed)) {
            return leadingSpace + '借助真实 Dynatrace 数据排查生产环境故障：分析日志、链路追踪、错误及性能指标。' + trailingSpace;
        }
        if (/^Packaged workflows for SCA remediation/i.test(trimmed)) {
            return leadingSpace + '利用 Endor Labs 提供的打包工作流进行软件依赖（SCA）修复、AI SAST 静态分析分流与开源风险评估。' + trailingSpace;
        }
        if (/^Triage Exabeam New-Scale alerts/i.test(trimmed)) {
            return leadingSpace + '分流处理富集自动化威胁情报的 Exabeam New-Scale 警报与安全案例，并在上下文管理中查询原始事件日志。' + trailingSpace;
        }
        if (/^Build and debug pipelines,\s*manage deployment/i.test(trimmed)) {
            return leadingSpace + '在 Harness 平台上构建与调试流水线、管理部署环境并审计执行日志。' + trailingSpace;
        }
        if (/^Search the web and read any page as clean mar/i.test(trimmed)) {
            return leadingSpace + '搜索网络并将任意网页读取为清爽干净的 Markdown 格式。专为 AI 智能体打造的极速免费检索与抓取工具。' + trailingSpace;
        }
        if (/^Ask a question of the live web and get a table/i.test(trimmed)) {
            return leadingSpace + '向实时网络提出问题并直接获取结构化数据表格，由 Keenable SELECT 强力驱动。' + trailingSpace;
        }
        if (/^Create,\s*run and debug Leapwork Play tests/i.test(trimmed)) {
            return leadingSpace + '直接在 Antigravity 中创建、运行和调试 Leapwork Play 可视化自动化测试工作流。' + trailingSpace;
        }
        if (/^Official Antigravity plugin for MongoDB Atlas/i.test(trimmed)) {
            return leadingSpace + 'MongoDB Atlas 官方 Antigravity 插件（托管 MCP 服务），支持使用自然语言管理集群、数据库、集合并执行数据库查询。' + trailingSpace;
        }
        if (/^Search the live web and fetch page content/i.test(trimmed)) {
            return leadingSpace + '使用专为 AI 智能体打造的 Parallel 搜索与提取 API 检索实时网络并提取网页内容。' + trailingSpace;
        }
        if (/^Agent plugin for PingOne multi-tenant/i.test(trimmed)) {
            return leadingSpace + 'PingOne 多租户智能体插件，包含用于租户引导、环境配置和单点登录（SSO）策略管理的命令行工具。' + trailingSpace;
        }
        if (/^Equip Antigravity with specialized Postman skill/i.test(trimmed)) {
            return leadingSpace + '为 Antigravity 配备专业的 Postman 技能，跨工作区检查、运行、模拟（Mock）和监控各类 API。' + trailingSpace;
        }
        if (/^Set up Qodo,\s*explore code and repository histo/i.test(trimmed)) {
            return leadingSpace + '配置 Qodo、探索代码库历史、运行测试驱动（TDD）开发工作流并审查拉取请求（PR）。' + trailingSpace;
        }
        if (/^Query your SentinelOne Singularity Console/i.test(trimmed)) {
            return leadingSpace + '在 Antigravity 中查询 SentinelOne Singularity 控制台：搜索安全威胁、检查警报并获取分析师级别的汇总报告。' + trailingSpace;
        }
        if (/^Set up Sentry monitoring,\s*investigate productio/i.test(trimmed)) {
            return leadingSpace + '配置 Sentry 监控、排查生产环境错误和性能瓶颈，并在 Sentry 中对未解决问题进行分流排查。' + trailingSpace;
        }
        if (/^Official Supabase plugin for Antigravity with Su/i.test(trimmed)) {
            return leadingSpace + 'Supabase 官方 Antigravity 插件，包含 Supabase CLI 技能、数据库迁移工作流和官方 Supabase MCP 服务。' + trailingSpace;
        }
        if (/^Make your coding agent a better engineer\.?$/i.test(trimmed)) {
            return leadingSpace + '让您的编程智能体成为更卓越的软件工程师。' + trailingSpace;
        }
        if (/^Search Intercom conversations,\s*contacts/i.test(trimmed)) {
            return leadingSpace + '通过官方 Intercom MCP 服务搜索客户对话、联系人和企业信息，发送回复并管理支持工单。' + trailingSpace;
        }
        if (/^SEO workflows on live Semrush data/i.test(trimmed)) {
            return leadingSpace + '基于实时 Semrush 数据的 SEO 工作流：关键词挖掘、域名竞争分析、反向链接审计、网站审计报告和页面优化。' + trailingSpace;
        }



        // Connect to SSH Host
        if (/^Connect to SSH Host(?:\.{3}|\u2026)?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('...') || trimmed.endsWith('\u2026') ? '连接到 SSH 主机...' : '连接到 SSH 主机') + trailingSpace;
        }

        // Cancel Generation
        if (/^Cancel Generation$/i.test(trimmed)) {
            return leadingSpace + '取消生成' + trailingSpace;
        }

        // Comment on Selection & Side Question on Selection
        if (/^Comment on Selection$/i.test(trimmed)) {
            return leadingSpace + '对选区进行批注' + trailingSpace;
        }
        if (/^(?:Side\s+Question[:：]|补充提问[:：])\s*Selection$/i.test(trimmed)) {
            return leadingSpace + '对选区进行补充提问' + trailingSpace;
        }

        // Terminal shortcuts
        if (/^Terminal:\s*Add to Chat$/i.test(trimmed)) {
            return leadingSpace + '终端：添加到聊天' + trailingSpace;
        }
        if (/^Terminal:\s*Select All$/i.test(trimmed)) {
            return leadingSpace + '终端：全选' + trailingSpace;
        }

        // Browser Settings description & Change button
        if (/^Configure built-in browser,\s*link opening/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '配置内置浏览器、链接打开方式以及浏览器子智能体偏好。' : '配置内置浏览器、链接打开方式以及浏览器子智能体偏好') + trailingSpace;
        }
        if (/^Change(?:\.{3}|\u2026)?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('...') || trimmed.endsWith('\u2026') ? '更改...' : '更改') + trailingSpace;
        }

        // Leaked icon restore_page
        if (/^restore_page\s+(.+)$/i.test(trimmed)) {
            const rest = trimmed.replace(/^restore_page\s+/i, '');
            const tr = translateText(rest) || rest;
            return leadingSpace + tr + trailingSpace;
        }

        // Greeting headlines e.g. "what can we get done today?"
        if (/^what can we get done today[?？]?$/i.test(trimmed)) {
            return leadingSpace + '今天我们来完成点什么？' + trailingSpace;
        }

        
        // At Mention Code Block / Mention
        if (/^At[- ]Mention(?:s+Codes+Block)?$/i.test(trimmed)) {
            return leadingSpace + (/codes+block/i.test(trimmed) ? '@提及代码块' : '@提及') + trailingSpace;
        }
        if (/^Mentions+Codes+Block$/i.test(trimmed)) {
            return leadingSpace + '提及代码块' + trailingSpace;
        }

        // Side Question headers, tab buttons & empty state
        if (/^(?:News+)?Sides+Questions?$/i.test(trimmed)) {
            return leadingSpace + (/^New/i.test(trimmed) ? '新建补充提问' : '补充提问') + trailingSpace;
        }
        if (/^Ask a side question without interrupting the main conversation.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '在不中断主对话的情况下提出补充问题。' : '在不中断主对话的情况下提出补充问题') + trailingSpace;
        }
        if (/^Ask a side question(?:.{3}|…)?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('...') || trimmed.endsWith('…') ? '提出补充问题...' : '提出补充问题') + trailingSpace;
        }
        if (/^(?:Open|Close)s+Sides+Question$/i.test(trimmed)) {
            return leadingSpace + (/^Open/i.test(trimmed) ? '打开补充提问' : '关闭补充提问') + trailingSpace;
        }

        // Browser address bar & URL search input
        if (/^Search or (?:enter|type)(?:s+(?:a|an))?s+(?:URL|address|webs+address)$/i.test(trimmed)) {
            return leadingSpace + (/address/i.test(trimmed) && !/web/i.test(trimmed) ? '搜索或输入地址' : '搜索或输入网址') + trailingSpace;
        }
        if (/^Enter(?:s+(?:a|an))?s+(?:URL|webs+address)$/i.test(trimmed)) {
            return leadingSpace + '输入网址' + trailingSpace;
        }

        
        // Input Box settings & chat composer keys
        if (/^Input\s+Box$/i.test(trimmed)) {
            return leadingSpace + '输入框' + trailingSpace;
        }
        if (/^Choose which key sends a message in the (?:chat |prompt )?composer\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '选择在聊天输入框中发送消息的按键。' : '选择在聊天输入框中发送消息的按键') + trailingSpace;
        }

        
        // Agent termination alert
        if (/^Agent terminated due to error$/i.test(trimmed)) {
            return leadingSpace + '智能体因错误终止' + trailingSpace;
        }
        if (/^You can prompt the model to try again or start a new conversation if the error persists\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '如果错误持续出现，您可以提示模型重试或开启新对话。' : '如果错误持续出现，您可以提示模型重试或开启新对话') + trailingSpace;
        }
        if (/^See our\s+troubleshooting\s+guide\s+for\s+more\s+help\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '请参阅我们的排查指南以获取更多帮助。' : '请参阅我们的排查指南以获取更多帮助') + trailingSpace;
        }
        if (/^Copy\s+debug\s+info(?:rmation)?$/i.test(trimmed)) {
            return leadingSpace + '复制调试信息' + trailingSpace;
        }

        // Insert into main conversation & Promote to conversation
        if (/^Insert into (?:the )?main conversation\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '插入到主对话。' : '插入到主对话') + trailingSpace;
        }
        if (/^Promote to (?:main )?conversation$/i.test(trimmed)) {
            return leadingSpace + '提升为主对话' + trailingSpace;
        }

        
        // SSH Host menu item & command
        if (/^SSH\s+Hosts?(?:\.{3}|\u2026)?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('...') || trimmed.endsWith('\u2026') ? 'SSH 主机...' : 'SSH 主机') + trailingSpace;
        }

        // Project creation tooltips
        if (/^Select a (?:folder|directory)\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '选择文件夹。' : '选择文件夹') + trailingSpace;
        }
        if (/^Create a project on a machine you reach over SSH\.\s*It opens in that host\'s own window\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '在通过 SSH 连接的机器上创建项目。它将在该主机独立的窗口中打开。' : '在通过 SSH 连接的机器上创建项目。它将在该主机独立的窗口中打开') + trailingSpace;
        }

        
        // Display options menu items (Custom Order, Display, Auto Pin, Archived Only)
        if (/^Custom\s+Order(?:s*([>›»]))?$/i.test(trimmed)) {
            const m = trimmed.match(/^Custom\s+Order(?:s*([>›»]))?$/i);
            const arrow = m && m[1] ? ' ' + m[1] : '';
            return leadingSpace + '自定义排序' + arrow + trailingSpace;
        }
        if (/^Display(?:s*([>›»]))?$/i.test(trimmed)) {
            const m = trimmed.match(/^Display(?:s*([>›»]))?$/i);
            const arrow = m && m[1] ? ' ' + m[1] : '';
            return leadingSpace + '显示' + arrow + trailingSpace;
        }
        if (/^Auto[- ]Pin$/i.test(trimmed)) {
            return leadingSpace + '自动置顶' + trailingSpace;
        }
        if (/^(?:Show\s+)?Archived\s+Only$/i.test(trimmed)) {
            return leadingSpace + (/^Show/i.test(trimmed) ? '仅显示已归档' : '仅已归档') + trailingSpace;
        }
        if (/^(?:项目排序|Sort\s+projects?)\s+Custom\s+Order(?:s*([>›»]))?$/i.test(trimmed)) {
            const m = trimmed.match(/(?:项目排序|Sort\s+projects?)\s+Custom\s+Order(?:s*([>›»]))?/i);
            const arrow = m && m[1] ? ' ' + m[1] : '';
            return leadingSpace + '项目排序 自定义排序' + arrow + trailingSpace;
        }

        
        // Tab context menu and list decorations
        if (/^Decorations?$/i.test(trimmed)) {
            return leadingSpace + '徽标' + trailingSpace;
        }
        if (/^Close Tab$/i.test(trimmed)) {
            return leadingSpace + '关闭标签页' + trailingSpace;
        }
        if (/^Close Other Tabs$/i.test(trimmed)) {
            return leadingSpace + '关闭其他标签页' + trailingSpace;
        }
        if (/^Close Tabs to the Right$/i.test(trimmed)) {
            return leadingSpace + '关闭右侧标签页' + trailingSpace;
        }
        if (/^Close Tabs to the Left$/i.test(trimmed)) {
            return leadingSpace + '关闭左侧标签页' + trailingSpace;
        }
        if (/^Close All Tabs$/i.test(trimmed)) {
            return leadingSpace + '关闭全部标签页' + trailingSpace;
        }
        if (/^Duplicate Tab$/i.test(trimmed)) {
            return leadingSpace + '复制标签页' + trailingSpace;
        }
        if (/^Pin Tab$/i.test(trimmed)) {
            return leadingSpace + '固定标签页' + trailingSpace;
        }
        if (/^Unpin Tab$/i.test(trimmed)) {
            return leadingSpace + '取消固定标签页' + trailingSpace;
        }
        if (/^Mute Tab$/i.test(trimmed)) {
            return leadingSpace + '静音标签页' + trailingSpace;
        }
        if (/^Unmute Tab$/i.test(trimmed)) {
            return leadingSpace + '取消静音标签页' + trailingSpace;
        }
        if (/^Reload Tab$/i.test(trimmed)) {
            return leadingSpace + '重新加载标签页' + trailingSpace;
        }
        if (/^(?:Move|Add) Tab to New Window$/i.test(trimmed)) {
            return leadingSpace + '将标签页移动到新窗口' + trailingSpace;
        }

        
        // Customizations / Plugins UI strings
        if (/^Installed\s+Plugins?$/i.test(trimmed)) {
            return leadingSpace + '已安装插件' + trailingSpace;
        }
        if (/^Plugins?\s+Marketplace$/i.test(trimmed)) {
            return leadingSpace + '插件市场' + trailingSpace;
        }
        if (/^All\s+Plugins?$/i.test(trimmed)) {
            return leadingSpace + '全部插件' + trailingSpace;
        }
        if (/^Suggested\s+Prompts?$/i.test(trimmed)) {
            return leadingSpace + '推荐提示词' + trailingSpace;
        }
        if (/^No\s+plugins\s+found$/i.test(trimmed)) {
            return leadingSpace + '未找到插件' + trailingSpace;
        }
        if (/^Search\s+marketplace$/i.test(trimmed)) {
            return leadingSpace + '搜索插件市场' + trailingSpace;
        }

        // Worktree branch menu options
        if (/^work in a new worktree\.?$/i.test(trimmed)) {
            return leadingSpace + '在新的工作树中工作' + trailingSpace;
        }
        if (/^keeps your checkout untouched\.?$/i.test(trimmed)) {
            return leadingSpace + '保持当前检出不受影响' + trailingSpace;
        }

        // Undo and agent execution status
        if (/^User (?:cancelled|canceled) agent execution\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '用户取消了智能体执行。' : '用户取消了智能体执行') + trailingSpace;
        }
        if (/^Agent execution (?:cancelled|canceled)\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '智能体执行已取消。' : '智能体执行已取消') + trailingSpace;
        }
        if (/^Confirm Undo$/i.test(trimmed)) {
            return leadingSpace + '确认撤销' + trailingSpace;
        }
        if (/^This undo action will not make any code changes\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '此撤销操作不会产生任何代码更改。' : '此撤销操作不会产生任何代码更改') + trailingSpace;
        }
        if (/^This undo action will (?:revert|make) (?:any )?code changes\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '此撤销操作将修改代码文件。' : '此撤销操作将修改代码文件') + trailingSpace;
        }
        if (/^Revert (?:all )?file changes$/i.test(trimmed)) {
            return leadingSpace + (/all/i.test(trimmed) ? '还原所有文件更改' : '还原文件更改') + trailingSpace;
        }
        if (/^Confirm(?:\s*[↵⏎\u21b5\u23ce\u21a9])?$/i.test(trimmed)) {
            const hasEnter = /[↵⏎\u21b5\u23ce\u21a9]/.test(trimmed);
            return leadingSpace + (hasEnter ? '确认 ↵' : '确认') + trailingSpace;
        }

        // Side panel shortcut commands
        if (/^Toggle (?:Maximize )?Side Panel$/i.test(trimmed)) {
            return leadingSpace + (/maximize/i.test(trimmed) ? '切换最大化侧边面板' : '切换侧边面板') + trailingSpace;
        }

        // Queued message shortcut tooltips
        if (/(?:Enter|Return)\s+Sends immediately/i.test(trimmed)) {
            return leadingSpace + trimmed.replace(/(?:Enter|Return)\s+Sends immediately/gi, 'Enter 立即发送') + trailingSpace;
        }
        if (/((?:Alt|Cmd|Option|Ctrl)\+Enter)\s+Queues after the turn/i.test(trimmed)) {
            return leadingSpace + trimmed.replace(/((?:Alt|Cmd|Option|Ctrl)\+Enter)\s+Queues after the turn/gi, '$1 在本轮后排队') + trailingSpace;
        }
        if (/((?:Alt|Cmd|Option|Ctrl)\+Enter)\s+On empty prompt,\s*sends next in queue\.?/i.test(trimmed)) {
            return leadingSpace + trimmed.replace(/((?:Alt|Cmd|Option|Ctrl)\+Enter)\s+On empty prompt,\s*sends next in queue\.?/gi, '$1 输入框为空时，发送队列中的下一条') + trailingSpace;
        }

        // Voice mode tooltips and controls
        if (/^(?:Start|Stop|End|Exit|Pause|Resume)\s+Voice\s+mode$/i.test(trimmed)) {
            const actMap = {
                'start': '开启',
                'stop': '停止',
                'end': '结束',
                'exit': '退出',
                'pause': '暂停',
                'resume': '恢复'
            };
            const act = trimmed.split(/\s+/)[0].toLowerCase();
            const zhAct = actMap[act] || '开启';
            return leadingSpace + `${zhAct}语音模式` + trailingSpace;
        }
        if (/^Voice\s+mode$/i.test(trimmed)) {
            return leadingSpace + '语音模式' + trailingSpace;
        }

        // "Outside of Project" / "Outside of Workspace" / "Outside of Folders"
        if (/^Outside of (?:Projects?|Workspaces?|Folders?)$/i.test(trimmed)) {
            const m = trimmed.toLowerCase();
            if (m.includes('project')) return leadingSpace + '未关联项目' + trailingSpace;
            if (m.includes('workspace')) return leadingSpace + '未关联工作区' + trailingSpace;
            if (m.includes('folder')) return leadingSpace + '文件夹外' + trailingSpace;
        }

        // "X turns" / "1 turn"
        const turnsMatch = trimmed.match(/^(\d+)\s+turns?$/i);
        if (turnsMatch) {
            return leadingSpace + `${turnsMatch[1]} 轮对话` + trailingSpace;
        }

        // "Turn X" / "turn X"
        const turnNumMatch = trimmed.match(/^Turn\s+(\d+)$/i);
        if (turnNumMatch) {
            return leadingSpace + `第 ${turnNumMatch[1]} 轮` + trailingSpace;
        }

        // "(X image attachment(s))" e.g. "12:54  汉化 (1 image attachment)" or "(1 image attachment)"
        if (/\((\d+)\s+image\s+attachments?\)/i.test(trimmed)) {
            return leadingSpace + trimmed.replace(/\((\d+)\s+image\s+attachments?\)/gi, (_, c) => `(${c} 个图片附件)`) + trailingSpace;
        }

        // "(X file attachment(s))"
        if (/\((\d+)\s+file\s+attachments?\)/i.test(trimmed)) {
            return leadingSpace + trimmed.replace(/\((\d+)\s+file\s+attachments?\)/gi, (_, c) => `(${c} 个文件附件)`) + trailingSpace;
        }

        // "(X attachment(s))"
        if (/\((\d+)\s+attachments?\)/i.test(trimmed)) {
            return leadingSpace + trimmed.replace(/\((\d+)\s+attachments?\)/gi, (_, c) => `(${c} 个附件)`) + trailingSpace;
        }

        // "(X image(s))"
        if (/\((\d+)\s+images?\)/i.test(trimmed)) {
            return leadingSpace + trimmed.replace(/\((\d+)\s+images?\)/gi, (_, c) => `(${c} 张图片)`) + trailingSpace;
        }

        // "(X file(s))"
        if (/\((\d+)\s+files?\)/i.test(trimmed)) {
            return leadingSpace + trimmed.replace(/\((\d+)\s+files?\)/gi, (_, c) => `(${c} 个文件)`) + trailingSpace;
        }

        // "X image attachment(s)" / "X image attachments"
        const imgAttachMatch = trimmed.match(/^(\d+)\s+image\s+attachments?$/i);
        if (imgAttachMatch) {
            return leadingSpace + `${imgAttachMatch[1]} 个图片附件` + trailingSpace;
        }

        // "X file attachment(s)" / "X file attachments"
        const fileAttachMatch = trimmed.match(/^(\d+)\s+file\s+attachments?$/i);
        if (fileAttachMatch) {
            return leadingSpace + `${fileAttachMatch[1]} 个文件附件` + trailingSpace;
        }

        // "X attachment(s)" / "1 attachment"
        const attachCountMatch = trimmed.match(/^(\d+)\s+attachments?$/i);
        if (attachCountMatch) {
            return leadingSpace + `${attachCountMatch[1]} 个附件` + trailingSpace;
        }

        // Time with Turn: e.g. "11:09 Turn 62"
        const timeTurnMatch = trimmed.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+Turn\s+(\d+)$/i);
        if (timeTurnMatch) {
            return leadingSpace + `${timeTurnMatch[1]} 第 ${timeTurnMatch[2]} 轮` + trailingSpace;
        }

        // Time with image attachment: e.g. "11:22 1 image attachment"
        const timeImgMatch = trimmed.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(\d+)\s+image\s+attachments?$/i);
        if (timeImgMatch) {
            return leadingSpace + `${timeImgMatch[1]} ${timeImgMatch[2]} 个图片附件` + trailingSpace;
        }

        // Time with file attachment: e.g. "11:22 1 file attachment"
        const timeFileMatch = trimmed.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(\d+)\s+file\s+attachments?$/i);
        if (timeFileMatch) {
            return leadingSpace + `${timeFileMatch[1]} ${timeFileMatch[2]} 个文件附件` + trailingSpace;
        }

        // Time with general attachment: e.g. "11:22 1 attachment"
        const timeAttMatch = trimmed.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(\d+)\s+attachments?$/i);
        if (timeAttMatch) {
            return leadingSpace + `${timeAttMatch[1]} ${timeAttMatch[2]} 个附件` + trailingSpace;
        }

        // Time range with turns: e.g. "10月8日周四, 11:09 – 17:30 · 14 turns"
        if (/·\s*(\d+)\s+turns?/i.test(trimmed)) {
            return leadingSpace + trimmed.replace(/·\s*(\d+)\s+turns?/i, '· $1 轮对话') + trailingSpace;
        }
        if (/^[·•]\s*(\d+)\s+turns?$/i.test(trimmed)) {
            const m = trimmed.match(/^[·•]\s*(\d+)\s+turns?$/i);
            return leadingSpace + `· ${m[1]} 轮对话` + trailingSpace;
        }

        // "X of Y" e.g. "113 of 113" -> "113 / 113"
        const xOfYMatch = trimmed.match(/^(\d+)\s+of\s+(\d+)$/i);
        if (xOfYMatch) {
            return leadingSpace + `${xOfYMatch[1]} / ${xOfYMatch[2]}` + trailingSpace;
        }

        // "View X side questions" / "View side questions" / "View side question"
        const viewSqMatch = trimmed.match(/^View\s+(\d+)\s+side\s+questions?$/i);
        if (viewSqMatch) {
            return leadingSpace + `查看 ${viewSqMatch[1]} 个补充提问` + trailingSpace;
        }
        if (/^View\s+side\s+questions?$/i.test(trimmed)) {
            return leadingSpace + '查看补充提问' + trailingSpace;
        }

        // "X side questions" / "1 side question"
        const sqCountMatch = trimmed.match(/^(\d+)\s+side\s+questions?$/i);
        if (sqCountMatch) {
            return leadingSpace + `${sqCountMatch[1]} 个补充提问` + trailingSpace;
        }

        // "Next question" / "Previous question"
        if (/^Next\s+question$/i.test(trimmed)) {
            return leadingSpace + '下一个问题' + trailingSpace;
        }
        if (/^Previous\s+question$/i.test(trimmed)) {
            return leadingSpace + '上一个问题' + trailingSpace;
        }

        // "Side Question: <rest>" or "Side Questions" or "Side Question"
        if (/^Side\s+Questions?[:：]?/i.test(trimmed)) {
            const m = trimmed.match(/^Side\s+Questions?[:：]?\s*([\s\S]*)$/i);
            const rest = m && m[1] ? m[1].trim() : '';
            const trRest = rest ? (translateText(rest) || rest) : '';
            const label = trimmed.includes(':') || trimmed.includes('：') ? '补充提问：' : '补充提问';
            return leadingSpace + (trRest ? `${label} ${trRest}` : label) + trailingSpace;
        }

        // "(Recommended) ..." or "Recommended: ..." option prefixes
        const recPrefixMatch = trimmed.match(/^(\(?Recommended\)?\s*[:：\-]?\s*)([\s\S]+)$/i);
        if (recPrefixMatch) {
            const rest = recPrefixMatch[2];
            const transRest = translateText(rest) || rest;
            return leadingSpace + `(推荐) ${transRest.trim()}` + trailingSpace;
        }

        // "... (write-in)" option suffixes or standalone "write-in"
        if (/^\(?write-in\)?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.startsWith('(') ? '(自主填写)' : '自主填写') + trailingSpace;
        }
        const writeInSuffixMatch = trimmed.match(/^([\s\S]+?)\s*\(write-in\)$/i);
        if (writeInSuffixMatch) {
            const rest = writeInSuffixMatch[1];
            const transRest = translateText(rest) || rest;
            return leadingSpace + `${transRest.trim()} (自主填写)` + trailingSpace;
        }

        // "question(s)" standalone or child-split node e.g. "1" + " question"
        if (/^questions?$/i.test(trimmed)) {
            return leadingSpace + '个问题' + trailingSpace;
        }
        const qMatch = trimmed.match(/^(\d+)\s*questions?$/i);
        if (qMatch) {
            return leadingSpace + `${qMatch[1]} 个问题` + trailingSpace;
        }

        // Numbered list items / prompt options (e.g. "1 Yes, allow this time", "5 No (tell the agent what to do instead)")
        const nm = trimmed.match(/^(?:(?:\(|\[)?(\d+)(?:\)|\]|([.、]))?)\s+([\s\S]+)$/);
        if (nm) {
            const tr = translateText(nm[3]);
            if (tr && tr !== nm[3]) {
                const sep = nm[2] ? `${nm[2]} ` : ' ';
                const prefix = trimmed.startsWith('(') ? `(${nm[1]}) ` : (trimmed.startsWith('[') ? `[${nm[1]}] ` : `${nm[1]}${sep}`);
                return leadingSpace + prefix + tr.trim() + trailingSpace;
            }
        }

        // Enter / Return symbol handler (e.g. "Submit ↵", "Submit ⏎")
        const em = trimmed.match(/^(.+?)\s*([↵⏎\u21b5\u23ce\u21a9])$/);
        if (em) {
            const tb = translateText(em[1]);
            if (tb && tb !== em[1]) {
                return leadingSpace + tb.trim() + ' ' + em[2] + trailingSpace;
            }
        }

        // URL Permission prompt: "Allow reading/accessing/opening/fetching this/these URL(s)?"
        const urlMatch = trimmed.match(/^Allow\s+(reading|accessing|access\s+to|opening|fetching)\s+(this|these)\s+URLs?\??$/i);
        if (urlMatch) {
            const act = urlMatch[1].toLowerCase().replace(/\s+/g, ' ');
            const plural = urlMatch[2].toLowerCase() === 'these';
            const actMap = {
                'reading': '读取',
                'accessing': '访问',
                'access to': '访问',
                'opening': '打开',
                'fetching': '获取'
            };
            const actionText = actMap[act] || '读取';
            return leadingSpace + `允许${actionText}${plural ? '这些' : '此'} URL？` + trailingSpace;
        }

        // "Type / and select plan to have the agent generate a plan" (or partial node)
        if (/^(?:Type|类型)\s*\/?\s*and select\s+plan\s+to have the agent (?:generate a plan|propose a structured plan before executing)\.?$/i.test(trimmed)) {
            return leadingSpace + '输入 / 并选择 plan 让智能体生成计划。' + trailingSpace;
        }
        if (/^and select\s+plan\s+to have the agent (?:generate a plan|propose a structured plan before executing)\.?$/i.test(trimmed)) {
            return leadingSpace + '并选择 plan 让智能体生成计划。' + trailingSpace;
        }
        if (/^to have the agent (?:generate a plan|propose a structured plan before executing)\.?$/i.test(trimmed)) {
            return leadingSpace + '让智能体生成计划。' + trailingSpace;
        }

        // "Modified in X projects/workspaces/conversations [chevron]"
        if (/Modified in\s+(\d+)\s+projects?/i.test(trimmed)) {
            const m = trimmed.match(/Modified in\s+(\d+)\s+projects?(.*)$/i);
            return leadingSpace + '已在 ' + (m ? m[1] : '') + ' 个项目中修改' + (m ? m[2] : '') + trailingSpace;
        }
        if (/Modified in\s+(\d+)\s+workspaces?/i.test(trimmed)) {
            const m = trimmed.match(/Modified in\s+(\d+)\s+workspaces?(.*)$/i);
            return leadingSpace + '已在 ' + (m ? m[1] : '') + ' 个工作区中修改' + (m ? m[2] : '') + trailingSpace;
        }
        if (/Modified in\s+(\d+)\s+conversations?/i.test(trimmed)) {
            const m = trimmed.match(/Modified in\s+(\d+)\s+conversations?(.*)$/i);
            return leadingSpace + '已在 ' + (m ? m[1] : '') + ' 个对话中修改' + (m ? m[2] : '') + trailingSpace;
        }
        
        // --- Dynamic String Translation ---
        
        // "Resets in X" or "将在 X 后重置"
        const resetsInMatch = trimmed.match(/^Resets\s+in\s+([\s\S]+?)$/i);
        if (resetsInMatch) {
            return leadingSpace + `将在 ${translateDuration(resetsInMatch[1])}后重置` + trailingSpace;
        }
        const resetsZhMatch = trimmed.match(/^将在\s+([\s\S]+?)\s*后重置$/i);
        if (resetsZhMatch) {
            return leadingSpace + `将在 ${translateDuration(resetsZhMatch[1])}后重置` + trailingSpace;
        }

        // "Worked for X [>]"
        const workedForEarlyMatch = trimmed.match(/^Worked\s+for\s+([\s\S]+?)(?:\s*([>›»]))?$/i);
        if (workedForEarlyMatch) {
            const dur = translateDuration(workedForEarlyMatch[1]);
            const arrow = workedForEarlyMatch[2] ? ' ' + workedForEarlyMatch[2] : '';
            return leadingSpace + `耗时 ${dur}${arrow}` + trailingSpace;
        }

        // "% left" / "X% left" / "left"
        if (/^%?\s*left$/i.test(trimmed)) {
            return leadingSpace + (trimmed.startsWith('%') ? '% 剩余' : '剩余') + trailingSpace;
        }
        const pctLeftMatch = trimmed.match(/^([\d.]+%?)\s+left$/i);
        if (pctLeftMatch) {
            return leadingSpace + `${pctLeftMatch[1]} 剩余` + trailingSpace;
        }

        // "Xh/Xd/Xw limit"
        const limitMatch = trimmed.match(/^(\d+)\s*(h|d|w|m)\s+limit$/i);
        if (limitMatch) {
            const unitMap = { 'h': '小时', 'd': '天', 'w': '周', 'm': '分钟' };
            const u = unitMap[limitMatch[2].toLowerCase()] || limitMatch[2];
            return leadingSpace + `${limitMatch[1]}${u}限制` + trailingSpace;
        }

        // Check dynamic regex rules from dynamic_rules.json
        for (let i = 0; i < dynamicRegexRules.length; i++) {
            const rule = dynamicRegexRules[i];
            if (rule.regex.test(trimmed)) {
                return leadingSpace + trimmed.replace(rule.regex, rule.replacement) + trailingSpace;
            }
        }

        // "Updated <time/date>"
        const updatedMatch = trimmed.match(/^Updated\s+(.+)$/i);
        if (updatedMatch) {
            return text.replace(trimmed, `更新于 ${updatedMatch[1]}`);
        }

        // "Created <time/date>"
        const createdMatch = trimmed.match(/^Created\s+(.+)$/i);
        if (createdMatch) {
            return text.replace(trimmed, `创建于 ${createdMatch[1]}`);
        }

        // "Started <time/date>"
        const startedMatch = trimmed.match(/^Started\s+(.+)$/i);
        if (startedMatch) {
            return text.replace(trimmed, `开始于 ${startedMatch[1]}`);
        }

        // Handle tooltips and labels with keyboard shortcuts: "Action Name [Ctrl+Key]", "Action Name Ctrl+Key", "Action Name Enter", "Action Name (Ctrl+D)"
        const shortcutMatch = trimmed.match(/^(.+?)\s+(\(?\b(?:(?:Ctrl|Alt|Shift|Cmd|Meta)(?:\+[A-Za-z0-9]+)+|Enter|Return|Esc|Escape|Tab|Space|Backspace|Delete)\b\)?)$/i);
        if (shortcutMatch) {
            const action = shortcutMatch[1];
            const shortcut = shortcutMatch[2];
            const translatedAction = translationMap[action];
            if (translatedAction) {
                return text.replace(trimmed, `${translatedAction} ${shortcut}`);
            }
        }
        
        // "Thought for Xs" / "Thought for Xms"
        const thoughtMatch = trimmed.match(/^Thought for (\d+(?:\.\d+)?)\s*(s|ms)$/i);
        if (thoughtMatch) {
            const unit = thoughtMatch[2].toLowerCase() === 's' ? '秒' : '毫秒';
            return `思考耗时 ${thoughtMatch[1]} ${unit}`;
        }

        // --- Inspector Panel & Sidebar Items ---
        // "Custom Agents [X] [chevrons]"
        const customAgentsMatch = trimmed.match(/^Custom\s+Agents?\s*(\d*)\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c4\u02c5\u02c6\u2303\u2304\u25b2\u25b4\u25b5\u25bc\u25be\ufe40\u2228\u23f7\u25bd]?)$/i);
        if (customAgentsMatch) {
            return `自定义智能体${customAgentsMatch[1] ? ' ' + customAgentsMatch[1] : ''}${customAgentsMatch[2] ? ' ' + customAgentsMatch[2] : ''}`;
        }

        // "Built-in Agents [X] [chevrons]"
        const builtInAgentsMatch = trimmed.match(/^Built-?in\s+Agents?\s*(\d*)\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c4\u02c5\u02c6\u2303\u2304\u25b2\u25b4\u25b5\u25bc\u25be\ufe40\u2228\u23f7\u25bd]?)$/i);
        if (builtInAgentsMatch) {
            return `内置智能体${builtInAgentsMatch[1] ? ' ' + builtInAgentsMatch[1] : ''}${builtInAgentsMatch[2] ? ' ' + builtInAgentsMatch[2] : ''}`;
        }

        // "Subagents [X] [chevrons]"
        const subagentsMatch = trimmed.match(/^Subagents?\s*(\d*)\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c4\u02c5\u02c6\u2303\u2304\u25b2\u25b4\u25b5\u25bc\u25be\ufe40\u2228\u23f7\u25bd]?)$/i);
        if (subagentsMatch) {
            return `子智能体${subagentsMatch[1] ? ' ' + subagentsMatch[1] : ''}${subagentsMatch[2] ? ' ' + subagentsMatch[2] : ''}`;
        }

        // "Files Changed [X] [>›v∨]"
        const filesChangedSectionMatch = trimmed.match(/^Files\s+Changed\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (filesChangedSectionMatch) {
            return `已更改文件${filesChangedSectionMatch[1] ? ' ' + filesChangedSectionMatch[1] : ''}${filesChangedSectionMatch[2] ? ' ' + filesChangedSectionMatch[2] : ''}`;
        }

        // "Artifacts [X] [>›v∨]"
        const artifactsMatch = trimmed.match(/^Artifacts\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (artifactsMatch) {
            return `生成物${artifactsMatch[1] ? ' ' + artifactsMatch[1] : ''}${artifactsMatch[2] ? ' ' + artifactsMatch[2] : ''}`;
        }

        // "Uploads [X] [>›v∨]"
        const uploadsMatch = trimmed.match(/^Uploads\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (uploadsMatch) {
            return `已上传文件${uploadsMatch[1] ? ' ' + uploadsMatch[1] : ''}${uploadsMatch[2] ? ' ' + uploadsMatch[2] : ''}`;
        }

        // "Background Tasks [X] [>›v∨]"
        const bgTasksMatch = trimmed.match(/^Background\s+Tasks\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (bgTasksMatch) {
            return `后台任务${bgTasksMatch[1] ? ' ' + bgTasksMatch[1] : ''}${bgTasksMatch[2] ? ' ' + bgTasksMatch[2] : ''}`;
        }

        // "Terminals [X] [>›v∨]"
        const terminalsMatch = trimmed.match(/^Terminals\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (terminalsMatch) {
            return `终端${terminalsMatch[1] ? ' ' + terminalsMatch[1] : ''}${terminalsMatch[2] ? ' ' + terminalsMatch[2] : ''}`;
        }

        // "Pull Requests [X] [>›v∨]"
        const prSectionMatch = trimmed.match(/^Pull\s+Requests?\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (prSectionMatch) {
            return `拉取请求${prSectionMatch[1] ? ' ' + prSectionMatch[1] : ''}${prSectionMatch[2] ? ' ' + prSectionMatch[2] : ''}`;
        }

        // "Goals [X] [>›v∨]"
        const goalsSectionMatch = trimmed.match(/^Goals?\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (goalsSectionMatch) {
            return `目标${goalsSectionMatch[1] ? ' ' + goalsSectionMatch[1] : ''}${goalsSectionMatch[2] ? ' ' + goalsSectionMatch[2] : ''}`;
        }

        // "Documents [X] [>›v∨]"
        const docsSectionMatch = trimmed.match(/^Documents?\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (docsSectionMatch) {
            return `文档${docsSectionMatch[1] ? ' ' + docsSectionMatch[1] : ''}${docsSectionMatch[2] ? ' ' + docsSectionMatch[2] : ''}`;
        }

        // "Links [X] [>›v∨]"
        const linksSectionMatch = trimmed.match(/^Links?\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (linksSectionMatch) {
            return `链接${linksSectionMatch[1] ? ' ' + linksSectionMatch[1] : ''}${linksSectionMatch[2] ? ' ' + linksSectionMatch[2] : ''}`;
        }

        // "Modified Files [X] [>›v∨]"
        const modFilesSectionMatch = trimmed.match(/^Modified\s+Files?\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (modFilesSectionMatch) {
            return `修改的文件${modFilesSectionMatch[1] ? ' ' + modFilesSectionMatch[1] : ''}${modFilesSectionMatch[2] ? ' ' + modFilesSectionMatch[2] : ''}`;
        }

        // "Skills Used [X] [>›v∨]"
        const skillsUsedSectionMatch = trimmed.match(/^Skills?\s+Used\s*(\d*)\s*([>›v∨˅]?)$/i);
        if (skillsUsedSectionMatch) {
            return `已使用的技能${skillsUsedSectionMatch[1] ? ' ' + skillsUsedSectionMatch[1] : ''}${skillsUsedSectionMatch[2] ? ' ' + skillsUsedSectionMatch[2] : ''}`;
        }

        // Schedule time: "9:00 AM GMT+8" or "10:30 PM GMT+8" or "9:00 AM"
        const schedTimeMatch = trimmed.match(/^(\d{1,2}:\d{2})\s*(AM|PM)(?:\s*(GMT[+-]\d+))?$/i);
        if (schedTimeMatch) {
            const time = schedTimeMatch[1];
            const ampm = schedTimeMatch[2].toUpperCase() === 'AM' ? '上午' : '下午';
            const tz = schedTimeMatch[3] ? ' ' + schedTimeMatch[3] : '';
            return leadingSpace + ampm + ' ' + time + tz + trailingSpace;
        }

        // "Send feedback as <email>"
        const sendFeedbackMatch = trimmed.match(/^Send\s+feedback\s+as\s+(.+)$/i);
        if (sendFeedbackMatch) {
            return leadingSpace + '以 ' + sendFeedbackMatch[1] + ' 身份发送反馈' + trailingSpace;
        }

        // "See all (X)"
        const seeAllMatch = trimmed.match(/^See\s+all\s*\((.+?)\)$/i);
        if (seeAllMatch) {
            return `查看全部 (${seeAllMatch[1]})`;
        }

        // "Media (Today/Yesterday X:XX PM/AM)"
        const mediaMatch = trimmed.match(/^Media\s*\((.+?)\)$/i);
        if (mediaMatch) {
            const timeStr = mediaMatch[1].replace(/Today/i, '今天').replace(/Yesterday/i, '昨天');
            return `媒体 (${timeStr})`;
        }

        // --- Tool Call Steps ---
        // "Ran X commands [>›v∨]"
        const ranCommandsMatch = trimmed.match(/^Ran\s+(\d+)\s+commands?\s*([>›v∨˅]?)$/i);
        if (ranCommandsMatch) {
            return `运行了 ${ranCommandsMatch[1]} 条命令${ranCommandsMatch[2] ? ' ' + ranCommandsMatch[2] : ''}`;
        }

        // "Explored X files [>›v∨]"
        const exploredMatch = trimmed.match(/^Explored\s+(\d+)\s+files?\s*([>›v∨˅]?)$/i);
        if (exploredMatch) {
            return `已探索 ${exploredMatch[1]} 个文件${exploredMatch[2] ? ' ' + exploredMatch[2] : ''}`;
        }

        // "Exploring X files [>›v∨]"
        const exploringMatch = trimmed.match(/^Exploring\s+(\d+)\s+files?\s*([>›v∨˅]?)$/i);
        if (exploringMatch) {
            return `正在探索 ${exploringMatch[1]} 个文件${exploringMatch[2] ? ' ' + exploringMatch[2] : ''}`;
        }

        // "Edited filename [+X -Y]"
        const editedMatch = trimmed.match(/^Edited\s+(.+?)(?:\s+([+-]\d+.*))?$/i);
        if (editedMatch) {
            return `已编辑 ${editedMatch[1]}${editedMatch[2] ? ' ' + editedMatch[2] : ''}`;
        }

        // "Editing filename"
        const editingMatch = trimmed.match(/^Editing\s+(.+)$/i);
        if (editingMatch) {
            return `正在编辑 ${editingMatch[1]}`;
        }

        // "Analyzed filename [#L...]"
        const analyzedMatch = trimmed.match(/^Analyzed\s+(.+)$/i);
        if (analyzedMatch) {
            return `已分析 ${analyzedMatch[1]}`;
        }

        // "Analyzing filename"
        const analyzingMatch = trimmed.match(/^Analyzing\s+(.+)$/i);
        if (analyzingMatch) {
            return `正在分析 ${analyzingMatch[1]}`;
        }

        // "Running command [>›v∨]"
        const runningCmdMatch = trimmed.match(/^Running\s+command\s*([>›v∨˅]?)$/i);
        if (runningCmdMatch) {
            return `正在运行命令${runningCmdMatch[1] ? ' ' + runningCmdMatch[1] : ''}`;
        }

        // "Ran command [>›v∨]"
        const ranCmdMatch = trimmed.match(/^Ran\s+command\s*([>›v∨˅]?)$/i);
        if (ranCmdMatch) {
            return `运行命令${ranCmdMatch[1] ? ' ' + ranCmdMatch[1] : ''}`;
        }

        // "Executed command [>›v∨]"
        const execCmdMatch = trimmed.match(/^Executed\s+command\s*([>›v∨˅]?)$/i);
        if (execCmdMatch) {
            return `已执行命令${execCmdMatch[1] ? ' ' + execCmdMatch[1] : ''}`;
        }

        // "Searching codebase [>›v∨]"
        const searchingCbMatch = trimmed.match(/^Searching\s+codebase\s*([>›v∨˅]?)$/i);
        if (searchingCbMatch) {
            return `正在搜索代码库${searchingCbMatch[1] ? ' ' + searchingCbMatch[1] : ''}`;
        }

        // "Searched codebase [>›v∨]"
        const searchedCbMatch = trimmed.match(/^Searched\s+codebase\s*([>›v∨˅]?)$/i);
        if (searchedCbMatch) {
            return `已搜索代码库${searchedCbMatch[1] ? ' ' + searchedCbMatch[1] : ''}`;
        }

        // "Viewing file [>›v∨]"
        const viewingFileMatch = trimmed.match(/^Viewing\s+file\s*([>›v∨˅]?)$/i);
        if (viewingFileMatch) {
            return `正在查看文件${viewingFileMatch[1] ? ' ' + viewingFileMatch[1] : ''}`;
        }

        // "Viewed file [>›v∨]"
        const viewedFileMatch = trimmed.match(/^Viewed\s+file\s*([>›v∨˅]?)$/i);
        if (viewedFileMatch) {
            return `已查看文件${viewedFileMatch[1] ? ' ' + viewedFileMatch[1] : ''}`;
        }

        // "X files changed"
        const filesChangedMatch = trimmed.match(/^(\d+)\s+files?\s+changed$/i);
        if (filesChangedMatch) {
            return `${filesChangedMatch[1]} 个文件已更改`;
        }

        // "X insertions(+)" / "X deletions(-)"
        const insMatch = trimmed.match(/^(\d+)\s+insertions?\(\+\)$/i);
        if (insMatch) {
            return `${insMatch[1]} 处添加(+)`;
        }
        const delMatch = trimmed.match(/^(\d+)\s+deletions?\(-\)$/i);
        if (delMatch) {
            return `${delMatch[1]} 处删除(-)`;
        }
        
        // "Learn more about X"
        const learnMoreMatch = trimmed.match(/^Learn more about\s+(.+)$/i);
        if (learnMoreMatch) {
            const target = learnMoreMatch[1].trim();
            const translatedTarget = translationMap[target] || target;
            return `了解更多关于 ${translatedTarget}`;
        }

        // "Advanced Settings [>›]"
        const advMatch = trimmed.match(/^Advanced [Ss]ettings\s*([>›]?)$/);
        if (advMatch) {
            return `高级设置${advMatch[1] ? ' ' + advMatch[1] : ''}`;
        }

        // "X agents running"
        const agentsMatch = trimmed.match(/^(\d+)\s+agents?\s+running$/i);
        if (agentsMatch) {
            return `${agentsMatch[1]} 个智能体运行中`;
        }

        // "X scheduled tasks"
        const tasksMatch = trimmed.match(/^(\d+)\s+scheduled\s+tasks?$/i);
        if (tasksMatch) {
            return `${tasksMatch[1]} 个定时任务`;
        }

        // "X projects"
        const projMatch = trimmed.match(/^(\d+)\s+projects?$/i);
        if (projMatch) {
            return `${projMatch[1]} 个项目`;
        }

        // "Modified in X projects / Modified in X workspaces"
        if (/Modified in\s+\d+\s+projects?/i.test(trimmed)) {
            return trimmed.replace(/Modified in\s+(\d+)\s+projects?/gi, '已在 $1 个项目中修改');
        }
        if (/Modified in\s+\d+\s+workspaces?/i.test(trimmed)) {
            return trimmed.replace(/Modified in\s+(\d+)\s+workspaces?/gi, '已在 $1 个工作区中修改');
        }
        if (/^Modified in this project$/i.test(trimmed)) {
            return '已在此项目中修改';
        }
        if (/^Modified in this workspace$/i.test(trimmed)) {
            return '已在此工作区中修改';
        }

        // "X conversations"
        const convMatch = trimmed.match(/^(\d+)\s+conversations?$/i);
        if (convMatch) {
            return `${convMatch[1]} 个对话`;
        }

        // "X comments"
        const commentsMatch = trimmed.match(/^(\d+)\s+comments?$/i);
        if (commentsMatch) {
            return `${commentsMatch[1]} 条评论`;
        }

        // "X tools enabled / disabled / available"
        const toolsEnabledMatch = trimmed.match(/^(\d+)\s+tools?\s+(enabled|disabled|available)$/i);
        if (toolsEnabledMatch) {
            const statusMap = { 'enabled': '已启用', 'disabled': '已禁用', 'available': '可用' };
            const status = statusMap[toolsEnabledMatch[2].toLowerCase()] || toolsEnabledMatch[2];
            return `${status} ${toolsEnabledMatch[1]} 个工具`;
        }

        // "Last run: X"
        const lastRunMatch = trimmed.match(/^Last run:\s*(.+)$/i);
        if (lastRunMatch) {
            return `上次运行：${lastRunMatch[1]}`;
        }

        // "Next run: X"
        const nextRunMatch = trimmed.match(/^Next run:\s*(.+)$/i);
        if (nextRunMatch) {
            return `下次运行：${nextRunMatch[1]}`;
        }

        // "Updated X days/hours/minutes ago"
        const updDaysMatch = trimmed.match(/^Updated\s+(\d+)\s+days?\s+ago$/i);
        if (updDaysMatch) return `${updDaysMatch[1]} 天前更新`;
        const updHoursMatch = trimmed.match(/^Updated\s+(\d+)\s+hours?\s+ago$/i);
        if (updHoursMatch) return `${updHoursMatch[1]} 小时前更新`;
        const updMinsMatch = trimmed.match(/^Updated\s+(\d+)\s+minutes?\s+ago$/i);
        if (updMinsMatch) return `${updMinsMatch[1]} 分钟前更新`;

        // "Created X days/hours/minutes ago"
        const crtDaysMatch = trimmed.match(/^Created\s+(\d+)\s+days?\s+ago$/i);
        if (crtDaysMatch) return `${crtDaysMatch[1]} 天前创建`;
        const crtHoursMatch = trimmed.match(/^Created\s+(\d+)\s+hours?\s+ago$/i);
        if (crtHoursMatch) return `${crtHoursMatch[1]} 小时前创建`;
        const crtMinsMatch = trimmed.match(/^Created\s+(\d+)\s+minutes?\s+ago$/i);
        if (crtMinsMatch) return `${crtMinsMatch[1]} 分钟前创建`;

        // "Xmo" / "Xd" / "Xh" / "Xm" / "Xs" ago abbreviations
        const relTimeMatch = trimmed.match(/^(\d+)\s*(mo|d|h|m|s)$/i);
        if (relTimeMatch) {
            const unitMap = { 'mo': '个月前', 'd': '天前', 'h': '小时前', 'm': '分钟前', 's': '秒前' };
            const u = unitMap[relTimeMatch[2].toLowerCase()];
            if (u) return `${relTimeMatch[1]} ${u}`;
        }
        
        // "(Thinking)" / "(Medium)" / "(High)" / "(Low)" / "(Max)" inside model names
        if (/\((?:Thinking|Medium|High|Low|Fast|Max)\)/i.test(trimmed)) {
            return trimmed
                .replace(/\(Thinking\)/gi, '(思考)')
                .replace(/\(Medium\)/gi, '(中)')
                .replace(/\(High\)/gi, '(高)')
                .replace(/\(Low\)/gi, '(低)')
                .replace(/\(Fast\)/gi, '(快速)')
                .replace(/\(Max\)/gi, '(最大)');
        }

        // "(Preview)" tag handling
        if (/\((?:Preview|preview)\)/i.test(trimmed)) {
            const base = trimmed.replace(/\s*\((?:Preview|preview)\)/i, '').trim();
            const transBase = translationMap[base] || base;
            return `${transBase}（预览）`;
        }

        // Update button variants (with or without arrow/dots)
        if (/^Update Available(?:\s*[-—→>]+)?$/i.test(trimmed)) {
            const hasArrow = /[-—→>]/.test(trimmed);
            return `有可用更新${hasArrow ? ' →' : ''}`;
        }
        if (/^Restart to Update(?:\s*[-—→>]+)?$/i.test(trimmed)) {
            const hasArrow = /[-—→>]/.test(trimmed);
            return `重启以应用更新${hasArrow ? ' →' : ''}`;
        }
        if (/^Downloading Update(?:\.{3}|…)?$/i.test(trimmed)) {
            return '正在下载更新...';
        }
        if (/^Checking for Updates(?:\.{3}|…)?$/i.test(trimmed)) {
            return '正在检查更新...';
        }

        // Permission prompt & MCP translations
        if (/\b(?:when not in a project|when not in a workspace|not in a project|not in a workspace)\b/i.test(trimmed)) {
            return trimmed
                .replace(/when not in a project/gi, '未在项目中时')
                .replace(/when not in a workspace/gi, '未在工作区中时')
                .replace(/not in a project/gi, '未在项目中')
                .replace(/not in a workspace/gi, '未在工作区中');
        }
        if (/^Allow using this MCP tool\??$/i.test(trimmed)) {
            return '允许使用此 MCP 工具？';
        }
        if (/^Allow using these MCP tools\??$/i.test(trimmed)) {
            return '允许使用这些 MCP 工具？';
        }
        if (/^Allow using this tool\??$/i.test(trimmed)) {
            return '允许使用此工具？';
        }
        if (/^Allow using these tools\??$/i.test(trimmed)) {
            return '允许使用这些工具？';
        }

        // Model suffix "High" / "Low" / "Medium" / "Fast" / "Max" (e.g. "Gemini 3.7 Flash High" or "Claude 5.5 Sonnet Max")
        const modelSuffixMatch = trimmed.match(/^(.+?)\s+(High|Low|Medium|Fast|Max)(?:\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c5\u2304\u25bc\u25be\ufe40\u2228\u23f7\u25bd]))?$/i);
        if (modelSuffixMatch && !trimmed.startsWith('Learn more')) {
            const levelMap = { 'high': '高', 'low': '低', 'medium': '中', 'fast': '快速', 'max': '最大' };
            const lvl = levelMap[modelSuffixMatch[2].toLowerCase()] || modelSuffixMatch[2];
            const chevron = modelSuffixMatch[3] ? ' ' + modelSuffixMatch[3] : '';
            return `${modelSuffixMatch[1]} ${lvl}${chevron}`;
        }

        // Slash commands & Planning mode banner
        if (/^Planning mode has moved to\s*(\S+)\.?$/i.test(trimmed)) {
            const m = trimmed.match(/^Planning mode has moved to\s*(\S+)\.?$/i);
            return `规划模式已迁移至 ${m[1]}`;
        }
        if (/^Use\s+(\S+)\s+to explicitly ask your agent to generate a structured plan before implementation\.?$/i.test(trimmed)) {
            const m = trimmed.match(/^Use\s+(\S+)\s+to explicitly ask your agent to generate a structured plan before implementation\.?$/i);
            return `使用 ${m[1]} 明确要求智能体在实现前生成结构化规划。`;
        }
        if (/^Plan carefully before executing a task\.?$/i.test(trimmed)) {
            return '在执行任务前仔细规划。';
        }

        // Slash commands popup dynamic match (e.g. "btw Ask a quick question..." or "goal Run until...")
        if (/^(?:\/)?(?:btw|goal|schedule|browser|grill-me|teamwork-preview|learn|boost|plan|compact)\b/i.test(trimmed)) {
            let res = trimmed
                .replace(/^(\/?btw\s+)Ask a quick question without interrupting the main conversation\.?/i, '$1在不中断主对话的情况下快速提问。')
                .replace(/^(\/?goal\s+)Run until the specified goal is completely finished\.?/i, '$1持续运行直至指定目标完全达成。')
                .replace(/^(\/?schedule\s+)Run an instruction on a recurring schedule or as a one-time timer\.?/i, '$1按循环计划运行指令或作为单次定时器。')
                .replace(/^(\/?browser\s+)Invoke a browser agent for web tasks\.?/i, '$1调用浏览器智能体执行网页任务。')
                .replace(/^(\/?grill-me\s+)Interview me to align on a plan\.?/i, '$1通过交互式问答对齐计划。')
                .replace(/^(\/?teamwork-preview\s+)Invoke a team of agents to autonomously tackle large projects\.?/i, '$1调用智能体团队自主处理大型项目。')
                .replace(/^(\/?learn\s+)Reflect on recent successes or corrections to capture reusable skills or rules\.?/i, '$1总结近期经验或修正，沉淀为可复用的技能或规则。')
                .replace(/^(\/?boost\s+)Invoke the Boost multi-agent orchestrator for complex tasks\.?/i, '$1调用 Boost 多智能体编排器处理复杂任务。')
                .replace(/^(\/?plan\s+)Plan carefully before executing a task\.?/i, '$1在执行任务前仔细规划。')
                .replace(/^(\/?compact\s+)Compact the conversation now \(summarize history to free up the context window\)\.?/i, '$1立即压缩当前对话（总结历史记录以释放上下文窗口空间）。')
                .replace(/^(\/?compact\s+)Compact the conversation now\.?/i, '$1立即压缩当前对话。');
            if (res !== trimmed) return res;
        }

                        // Skills & Agents descriptions dynamic matching (full text, truncated with ... / …, or with /command)
        const SKILL_RULES = [
        {
                "prefix": "Uses Chrome DevTools MCP for inspecting",
                "zh": "使用 Chrome DevTools MCP 检查、调试和测试 Cookie、会话状态、身份验证问题以及 Cookie 权限合规性。在诊断 401/403 错误或 SameSite 警告时使用。"
        },
        {
                "prefix": "Instructions for the Android Compose Preview sidecar",
                "zh": "Android Compose Preview 辅助工具说明：用于独立渲染 Jetpack Compose 预览并处理交互事件。"
        },
        {
                "prefix": "Instructions for working with the Android Device Hub sidecar",
                "zh": "Android Device Hub 辅助工具说明：用于列出、启动、停止和管理连接的 Android 设备与模拟器。"
        },
        {
                "prefix": "How to write and run a dynamic workflow script with the",
                "zh": "如何使用 run_workflow 工具编写并运行动态工作流脚本：通过 Python 脚本使用 agent、parallel、pipeline 和 phase 编排多个智能体。当任务需要拆分为许多独立或分阶段的子任务时使用。"
        },
        {
                "prefix": "Uses Chrome DevTools MCP for inspecting, debugging, and testing cookies",
                "zh": "使用 Chrome DevTools MCP 检查、调试和测试 Cookie、会话状态、身份验证问题以及 Cookie 权限合规性。在诊断 401/403 错误或 SameSite 警告时使用。"
        },
        {
                "prefix": "Uses Chrome DevTools MCP for accessibility",
                "zh": "基于 web.dev 指南，使用 Chrome DevTools MCP 进行无障碍功能（a11y）调试与审核。在测试语义化 HTML、ARIA 标签、焦点状态、键盘导航、点击目标和色彩对比度时使用。"
        },
        {
                "prefix": "Interactive guide to design and create a scheduled background automation",
                "zh": "设计和创建定时后台自动化的交互式指南。当用户需要创建自动化或定期计划任务（例如“每天早上汇总我的邮件”、“每周一发送待办清单”）时使用。也可通过 /automation 斜杠指令触发。"
        },
        {
                "prefix": "Uses Chrome DevTools via MCP for efficient debugging",
                "zh": "通过 MCP 使用 Chrome DevTools 实现高效调试、故障排查及浏览器自动化。在调试网页、自动化浏览器交互、分析性能或检查网络请求时使用。此技能不适用于 --slim 模式。"
        },
        {
                "prefix": "Build and publish Chrome Extensions using Manifest V3 best practices",
                "zh": "使用 Manifest V3 最佳实践构建和发布 Chrome 扩展程序。每当需要创建、修改、调试或理解 Chrome 浏览器扩展、插件或涉及 Chrome Extensions API 的任何内容时使用。"
        },
        {
                "prefix": "Guides debugging and optimizing Largest Contentful Paint",
                "zh": "指导使用 Chrome DevTools MCP 工具调试与优化最大内容绘制（LCP）。当涉及 LCP 性能、页面加载缓慢、Core Web Vitals 优化，或需要排查主页面内容渲染过慢时使用。"
        },
        {
                "prefix": "Skill for converting an installed Firebase Extension",
                "zh": "用于将已安装的 Firebase Extension（或扩展源码）转换为独立的 Cloud Functions for Firebase 代码库或可发布的 npm 包，包含 V1 到 V2 触发器升级、生命周期钩子及声明式安全策略。"
        },
        {
                "prefix": "Official skill for integrating Firebase AI Logic",
                "zh": "将 Firebase AI Logic (Gemini API) 集成到 Web 应用程序的官方技能。涵盖环境搭建、多模态推理、结构化输出与安全性。"
        },
        {
                "prefix": "Deploys and manages full-stack web applications",
                "zh": "使用 Firebase App Hosting 部署和管理具有服务端渲染（SSR）的全栈 Web 应用（Next.js、Angular）。用于部署应用、配置 apphosting.yaml、管理密钥及 CI/CD。"
        },
        {
                "prefix": "Guide for setting up and using Firebase Authentication",
                "zh": "设置和使用 Firebase Authentication 的指南。当应用需要用户登录、用户管理或基于身份验证规则的安全数据访问时使用。"
        },
        {
                "prefix": "Provides foundational Firebase CLI setup",
                "zh": "提供 Firebase CLI 基础设置、CLI 安装与版本检查、CLI 登录、项目创建与切换，以及应用配置文件（google-services.json、GoogleService-Info.plist）下载。"
        },
        {
                "prefix": "Comprehensive guide for Firebase Crashlytics",
                "zh": "Firebase Crashlytics 全面指南，涵盖环境配置及 SDK 使用。当需要在应用中配置 Crashlytics、添加崩溃报告或使用 Crashlytics SDK 时使用。"
        },
        {
                "prefix": "Builds and deploys Firebase SQL Connect",
                "zh": "安全构建和部署基于 PostgreSQL 的 Firebase SQL Connect（又名 Firebase Data Connect）后端。用于设计表结构与关系、编写授权查询与变更、配置实时数据更新及生成类型安全 SDK。"
        },
        {
                "prefix": "Sets up, manages, queries, and configures Cloud Firestore databases",
                "zh": "设置、管理、查询和配置 Cloud Firestore 数据库（标准版/企业版），包括数据建模、安全规则、索引以及 SDK 集成（Web、Python、iOS、Android、Flutter）。"
        },
        {
                "prefix": "Deploys and configures classic Firebase Hosting for static websites",
                "zh": "为静态网站、单页应用（SPA）和微服务部署并配置传统 Firebase Hosting。用于静态站点部署、自定义域名配置、重定向与重写规则设置及预览通道管理。"
        },
        {
                "prefix": "Manages Firebase Remote Config templates",
                "zh": "管理 Firebase Remote Config 模板、功能开关（Feature Flags）、加载策略及 SDK（Android、iOS）。用于配置模板、版本管理、应用内默认值及实时监听。"
        },
        {
                "prefix": "Audits Firebase (Firestore, Cloud Storage) security rules",
                "zh": "审核 Firebase（Firestore、Cloud Storage）安全规则的潜在漏洞、特权提升、角色绕过、创建与更新不一致、资源耗尽、类型安全及所有权检查。"
        },
        {
                "prefix": "Designs, authors, refactors, and hardens production-grade Cloud Firestore Security Rules",
                "zh": "设计、编写、重构并加固生产级 Cloud Firestore 安全规则（firestore.rules）。"
        },
        {
                "prefix": "Read, create, and manage Google Calendar events",
                "zh": "读取、创建和管理 Google 日历日程。当用户分享日历链接、查询日程安排、查找/创建/修改/删除/移动日程、RSVP 回复、排查日程冲突或设置勿扰/外出时间时使用。"
        },
        {
                "prefix": "Read, create, edit, and manage Google Docs",
                "zh": "读取、创建、编辑和管理 Google Docs 文档。当用户分享文档链接、提取/总结文档内容、起草或排版文档、添加评论、插入表格与图像、导入 Markdown 或导出文档时使用。"
        },
        {
                "prefix": "Browse, search, and manage Google Drive files and folders",
                "zh": "浏览、搜索和管理 Google 云端硬盘（Google Drive）文件与文件夹。用于查找、下载、上传、重命名、移动、管理共享权限及导出文件（PDF、Markdown、CSV 等）。"
        },
        {
                "prefix": "Use this skill when writing code that calls the Gemini API",
                "zh": "在编写调用 Gemini API 的代码时使用，涵盖文本生成、多轮对话、多模态理解、图像/视频/语音生成、流式响应、函数调用、结构化输出及 SDK 最佳实践（Python/TypeScript）。"
        },
        {
                "prefix": "Use this skill when building real-time, bidirectional streaming applications with the Gemini Live API",
                "zh": "在使用 Gemini Live API 构建实时双向流式传输应用或迁移 Live 模型时使用。涵盖基于 WebSocket 的音视频/文本流式传输、语音活动检测（VAD）、扩展思考推理、实时转录与翻译。"
        },
        {
                "prefix": "Use this skill for generative video editing, text-to-video",
                "zh": "使用 Gemini Omni 1.1 Flash 进行生成式视频编辑、文本生成视频、参考图生成视频、首尾帧过渡及视频拓展。包含 ffmpeg 预处理优化及逐轮视频编辑工作流。"
        },
        {
                "prefix": "Design, implement, and debug autonomous AI agents and multi-agent systems using the Google Antigravity",
                "zh": "使用 Google Antigravity (AGY) SDK 设计、实现和调试自主 AI 智能体与多智能体系统。当需要创建、配置或编排 Antigravity 智能体时使用。"
        },
        {
                "prefix": "Read, write, format, and manage Google Sheets",
                "zh": "读取、写入、格式化和管理 Google 表格（Google Sheets）。用于读取分析表格数据、单元格读写排版、数据排序过滤、数据透视表与图表制作、CSV 导入及表格导出。"
        },
        {
                "prefix": "Read, create, and edit Google Slides presentations",
                "zh": "读取、创建和编辑 Google 幻灯片演示文稿（Google Slides）。用于新建演示文稿、提取汇总幻灯片内容、起草或修改幻灯片页面及导出演示文稿。"
        },
        {
                "prefix": "Diagnoses and resolves memory leaks in JavaScript",
                "zh": "诊断并解决 JavaScript/Node.js 应用程序中的内存泄漏问题。当遇到高内存占用、OOM 内存溢出错误，或需要分析堆快照（Heap Snapshot）及使用 memlab 检测时使用。"
        },
        {
                "prefix": "Search tool for modern web development best practices",
                "zh": "现代 Web 开发最佳实践检索工具。涵盖最新的 HTML/CSS 及客户端 JavaScript 规范、Web API、布局、动画与性能优化建议。"
        },
        {
                "prefix": "Guidelines for interacting with GitHub and request permissions",
                "zh": "与 GitHub 交互的指导规范。当命令因智能体环境限制失败时，向用户申请执行权限。"
        },
        {
                "prefix": "How to manage and create plugins",
                "zh": "如何管理和创建插件 —— 将技能、智能体、规则、MCP 服务和钩子打包为可作为整体安装、启用和禁用的命名空间单元。也可通过 /plugin 指令触发。"
        },
        {
                "prefix": "Uses Chrome DevTools MCP and documentation to troubleshoot connection",
                "zh": "使用 Chrome DevTools MCP 和文档排查连接与目标问题。当 list_pages、new_page、navigate_page 失败或服务器初始化异常时触发。"
        },
        {
                "prefix": "Discover UI plugin panels relevant to the current task",
                "zh": "发现与当前任务相关的 UI 插件面板，并在对话中呈现一键点击按钮以在侧边栏打开（切换）该面板。"
        },
        {
                "prefix": "Safely modifies Xcode projects",
                "zh": "安全修改 Xcode 项目（.pbxproj）以添加 Swift 软件包及关联文件。当 iOS 项目需要安装依赖项（如 Firebase、Alamofire）时使用。"
        },
        {
                "prefix": "Comprehensive guide and reference for the Antigravity Customization System",
                "zh": "Antigravity 自定义系统的全面指南与参考。用于解释自定义工作机制、加载优先级、发现机制，并指导技能、规则、插件、钩子及 MCP 服务的创建。"
        },
        {
                "prefix": "Provides instructions for installing and using the",
                "zh": "提供安装和使用 android CLI 的说明。该命令行工具是 Android 开发的关键工具，可帮助创建新项目、在设备上运行应用、管理与交互虚拟设备、管理 SDK 组件等。"
        },
        {
                "prefix": "Provides a comprehensive guide, quick reference, and sitemap for Google Antigravity",
                "zh": "提供 Google Antigravity (AGY) 的全面指南、快速参考与站点地图，包括 CLI (agy)、2.0、IDE、Python SDK、斜杠指令、快捷键及自定义配置。"
        },
        {
                "prefix": "How to render rich interactive HTML widgets inline in the chat",
                "zh": "如何在对话内嵌或独立工件中渲染丰富的交互式 HTML 小部件。用于向用户展示图表、数据可视化、交互控件等富视觉内容。"
        },
        {
                "prefix": "Automatically migrate legacy workflows to modern skills",
                "zh": "自动将全局和工作区配置中的旧版工作流迁移为现代技能。扫描现有工作流，创建目标 SKILL.md 并安全归档旧文件。"
        },
        {
                "prefix": "Guide agents to use",
                "zh": "指导智能体使用 package:ffigen 自动生成 FFI 绑定，而不是手动编写。在涉及编写新 FFI 绑定、扩展 C/Objective-C/Swift 集成时使用。"
        },
        {
                "prefix": "Use switch expressions and pattern matching where appropriate",
                "zh": "在合适的地方使用 switch 表达式和模式匹配（Pattern Matching）。"
        },
        {
                "prefix": "Rules and formatting guidelines for writing Dart",
                "zh": "编写 Dart /// API 文档和文档注释的规则与格式指南。"
        },
        {
                "prefix": "Configures Flutter Driver for app interaction",
                "zh": "配置用于应用交互的 Flutter Driver，并将 MCP 操作转换为持久化集成测试。"
        },
        {
                "prefix": "Adds interactive widget previews to the project",
                "zh": "使用 previews.dart 系统向项目中添加交互式 Widget 组件预览。"
        },
        {
                "prefix": "Implement a component-level test using",
                "zh": "使用 WidgetTester 实现组件级测试，以验证 UI 渲染和用户交互（点击、滚动、文本输入）。"
        },
        {
                "prefix": "Architects a Flutter application using the recommended layered approach",
                "zh": "使用官方推荐的分层架构方法（UI、业务逻辑、数据层）构建 Flutter 应用程序。"
        },
        {
                "prefix": "create a layout that adapts to different screen sizes",
                "zh": "使用 LayoutBuilder、MediaQuery 或 Expanded/Flexible 创建适应不同屏幕尺寸的响应式布局。"
        },
        {
                "prefix": "Fixes Flutter layout errors",
                "zh": "使用 Dart 和 Flutter MCP 工具修复 Flutter 布局错误（溢出、无界约束）。"
        },
        {
                "prefix": "Create model classes with",
                "zh": "使用 dart:convert 创建带有 fromJson 和 toJson 方法的模型类，进行简单数据结构的 JSON 映射。"
        },
        {
                "prefix": "advanced URL-based navigation",
                "zh": "使用类似 go_router 的软件包配置 MaterialApp.router，实现高级基于 URL 的导航与深度链接。"
        },
        {
                "prefix": "flutter_localizations",
                "zh": "添加 flutter_localizations 和 intl 依赖项，启用多语言本地化配置。"
        },
        {
                "prefix": "package to execute GET, POST, PUT, or DELETE requests",
                "zh": "使用 http 软件包执行 GET、POST、PUT 或 DELETE 网络请求以连接 REST API。"
        },
        {
                "prefix": "MANDATORY specialist subagent for Cloud Firestore Security Rules",
                "zh": "Cloud Firestore 安全规则（firestore.rules）的强制专家级子智能体。每当您的任务需要创建、编写或修改 Firestore 安全规则（firestore.rules）时，您必须将规则编写委托给该子智能体，而不是在主智能体中直接编写 firestore.rules。"
        },
        {
                "prefix": "Expert at reviewing Flutter code for accessibility",
                "zh": "审查 Flutter 代码无障碍功能（a11y）问题的专家。调用此智能体对代码库、待定更改或 PR 执行无障碍审查。"
        }
];
        for (let i = 0; i < SKILL_RULES.length; i++) {
            const rule = SKILL_RULES[i];
            if (trimmed.includes(rule.prefix)) {
                if (trimmed.startsWith('/')) {
                    const m = trimmed.match(/^(\s*\/[a-zA-Z0-9_.-]+\s+)/);
                    return leadingSpace + (m ? m[1] : '') + rule.zh + trailingSpace;
                }
                return leadingSpace + rule.zh + trailingSpace;
            }
        }

        // Custom Agents descriptions dynamic matching (full or truncated with ... / …)
        if (/MANDATORY specialist subagent for Cloud Firestore Security Rules/i.test(trimmed)) {
            return 'Cloud Firestore 安全规则（firestore.rules）的强制专家级子智能体。每当您的任务需要创建、编写或修改 Firestore 安全规则（firestore.rules）时，您必须将规则编写委托给该子智能体，而不是在主智能体中直接编写 firestore.rules。';
        }
        if (/Expert at reviewing Flutter code for accessibility/i.test(trimmed)) {
            return '审查 Flutter 代码无障碍功能（a11y）问题的专家。调用此智能体对代码库、待定更改或 PR 执行无障碍审查。';
        }

        // Plugin catalog descriptions dynamic matching (full or truncated with ... / …)
        if (/Build applications with the Gemini Interaction/i.test(trimmed)) {
            return '使用 Gemini 交互 API 构建应用程序。';
        }
        if (/Reliable automation, in-depth debugging/i.test(trimmed)) {
            return '针对网页提供可靠的自动化、深度调试和全面检查。';
        }
        if (/Core tools and knowledge required to develo/i.test(trimmed)) {
            return '开发 Android 所需的核心工具和知识。';
        }
        if (/Prototype, build & run modern apps that user/i.test(trimmed)) {
            return '使用 Firebase 进行原型设计、构建并运行深受用户喜爱的现代应用。';
        }
        if (/Curated collection of agent skills for science/i.test(trimmed)) {
            return '精选的适用于科学任务的智能体技能合集。';
        }
        if (/Using the Google Antigravity Python SDK/i.test(trimmed)) {
            return '使用 Google Antigravity Python SDK 构建自定义扩展。';
        }
        if (/Keep your coding agent up to date with the la/i.test(trimmed)) {
            return '让您的编码智能体紧跟最新的现代 Web 标准。';
        }
        if (/Integration skill and tools for Google Maps/i.test(trimmed)) {
            return 'Google Maps 平台的集成技能与工具。';
        }
        if (/Official plugin for Dart and Flutter that installs/i.test(trimmed)) {
            return 'Dart 和 Flutter 官方插件，用于安装 SDK 及开发工具。';
        }
        if (/This plugin provides a specialized suite of skill/i.test(trimmed)) {
            return '此插件提供用于数据分析与探索的专用技能套件。';
        }
        if (/Connect to Google Workspace, including Docs, Sheets, Slides, Drive/i.test(trimmed)) {
            return '连接到 Google Workspace，包括 Docs、Sheets、Slides、Drive 和 Calendar。';
        }
        if (/Build on Google's developer platforms, including Android, Chrome, Gemini/i.test(trimmed)) {
            return '在 Google 开发者平台上构建应用，包括 Android、Chrome、Gemini 和 Google Cloud。';
        }

        // Third-party model notices & tooltips
        const tpModelMatch = trimmed.match(/^([\s\S]+?)\s+is now available on paid Pro and Ultra plans\.\s*Third-party model access will no longer be available on your current plan starting on\s+([A-Za-z]+\s+\d+,\s+\d{4})\.?$/i);
        if (tpModelMatch) {
            return `${tpModelMatch[1]} 现已面向付费的 Pro 和 Ultra 计划推出。自 ${translateDate(tpModelMatch[2])} 起，您当前的计划将不再提供第三方模型访问权限。`;
        }

        const tpModelMatch2 = trimmed.match(/^([\s\S]+?)\s+(?:is|are) now available (?:on|in) paid Pro and Ultra plans\.?\s*Starting (?:on\s+)?([A-Za-z]+\s+\d+,\s+\d{4}),\s*your current plan will no longer (?:provide|include) (?:access to )?third-party models?\.?$/i);
        if (tpModelMatch2) {
            return `${tpModelMatch2[1]} 现在可在付费的 Pro 和 Ultra 计划中使用。从 ${translateDate(tpModelMatch2[2])} 起，您当前计划将不再提供第三方模型访问权限。`;
        }

        if (/Opus.*Sonnet.*(?:Pro|Ultra)/i.test(trimmed) || /第三方模型访问变更/i.test(trimmed)) {
            return trimmed
                .replace(/\s+([，。！？；：])/g, '$1')
                .replace(/([（《])\s+/g, '$1');
        }

        // Model plan subscriber availability tooltips
        const modelAvailMatch = trimmed.match(/^([\s\S]+?)\s+is (?:currently\s+|only\s+)?available to\s+([\s\S]+?)\s+(?:plan\s+)?subscribers\.?$/i);
        if (modelAvailMatch) {
            let plan = modelAvailMatch[2].trim();
            plan = plan.replace(/Ultra and paid Pro/i, 'Ultra 和付费 Pro')
                       .replace(/paid Pro and Ultra/i, '付费 Pro 和 Ultra')
                       .replace(/paid Pro/i, '付费 Pro')
                       .replace(/Ultra/i, 'Ultra')
                       .replace(/Pro/i, 'Pro');
            const period = trimmed.endsWith('.') ? '。' : '';
            return `${modelAvailMatch[1]} 目前面向 ${plan} 计划订阅用户开放${period}`;
        }

        // Automation enabled/disabled notifications & modals
        const autoEnableMatch = trimmed.match(/^Enabled\s+"([^"]+)"\.?$/i);
        if (autoEnableMatch) {
            return `已启用“${autoEnableMatch[1]}”。`;
        }
        const autoDisableMatch = trimmed.match(/^Disabled\s+"([^"]+)"\.?$/i);
        if (autoDisableMatch) {
            return `已停用“${autoDisableMatch[1]}”。`;
        }
        if (/^Agents created by this automation run in a dedicated project with its own permissions/i.test(trimmed)) {
            return '此自动化任务创建的智能体将在具有独立权限的专用项目中运行。您可以在项目设置页面中修改权限。';
        }

        // "Review permissions for <name>"
        const revPermMatch = trimmed.match(/^Review permissions for\s+([\s\S]+?)$/i);
        if (revPermMatch) {
            return `审查 ${revPermMatch[1]} 的权限`;
        }

        // "Agents created by <name> run in a dedicated project with its own permissions, which you can change anytime in the project settings page. On top of those defaults, <name> requests the access below."
        const autoPermDescMatch = trimmed.match(/^Agents created by\s+([\s\S]+?)\s+run in a dedicated project with its own permissions,\s*which you can change (?:anytime )?in the project settings page\.\s*On top of those defaults,\s*[\s\S]+?\s+requests the access below\.?$/i);
        if (autoPermDescMatch) {
            return `由 ${autoPermDescMatch[1]} 创建的智能体将在具有独立权限的专用项目中运行，您可以随时在项目设置页面中进行修改。在这些默认权限的基础上，该任务还需要申请以下访问权限。`;
        }

        // "This project was created for the <name> automation and its agents have permissions specific to this automation"
        const projAutoPermMatch = trimmed.match(/^This project was created for the\s+([\s\S]+?)\s+automation and its agents have permissions specific to this automation(?:\s*\(在此项目中工作时\))?\.?\s*(?:了解更多。?)?$/i);
        if (projAutoPermMatch) {
            return `此项目是为 ${projAutoPermMatch[1]} 自动化创建的，其智能体拥有专门针对此自动化的权限（在此项目中工作时）。了解更多。`;
        }

        // "Project already exists" modal and body
        const projAlreadyExistsFullMatch = trimmed.match(/^Project\s+([\s\S]+?)\s+already exists for this folder\.\s*Would you like to continue using it or (?:make|create) a new one\??$/i);
        if (projAlreadyExistsFullMatch) {
            return `项目 ${projAlreadyExistsFullMatch[1]} 已存在于此文件夹。您想继续使用它还是新建一个？`;
        }
        if (/^already exists for this folder\.\s*Would you like to continue using it or (?:make|create) a new one\??$/i.test(trimmed)) {
            return '已存在于此文件夹。您想继续使用它还是新建一个？';
        }
        if (/^already exists for this folder\.?$/i.test(trimmed)) {
            return '已存在于此文件夹。';
        }
        if (/^Would you like to continue using it or (?:make|create) a new one\??$/i.test(trimmed)) {
            return '您想继续使用它还是新建一个？';
        }

        // "Ask anything, @ to mention, / for actions"
        if (/^Ask anything,\s*@\s*to mention,\s*\/\s*for actions\.?$/i.test(trimmed)) {
            return '输入任何问题，输入 @ 提及，输入 / 执行操作';
        }
        if (/^Ask anything,?\s*@\s*to mention/i.test(trimmed)) {
            return trimmed
                .replace(/Ask anything,?/gi, '输入任何问题，')
                .replace(/@\s*to mention,?/gi, '输入 @ 提及，')
                .replace(/\/\s*for actions\.?/gi, '输入 / 执行操作');
        }

        // "No X yet" or "No X"
        if (/^No\s+([A-Za-z\s]+?)\s+yet\.?$/i.test(trimmed)) {
            const m = trimmed.match(/^No\s+([A-Za-z\s]+?)\s+yet\.?$/i);
            const nounMap = {
                'conversations': '对话',
                'conversation': '对话',
                'projects': '项目',
                'project': '项目',
                'tasks': '任务',
                'task': '任务',
                'skills': '技能',
                'skill': '技能',
                'rules': '规则',
                'rule': '规则',
                'comments': '评论',
                'comment': '评论',
                'tools': '工具',
                'tool': '工具',
                'automations': '自动化',
                'automation': '自动化',
            };
            const noun = nounMap[m[1].toLowerCase()];
            if (noun) {
                return `暂无${noun}`;
            }
        }

        // "No automations configured"
        if (/^No automations configured(?:\s+yet)?\.?$/i.test(trimmed)) {
            return '未配置任何自动化。';
        }

        // "Automations [shortcut]"
        if (/^Automations(?:\s+(?:Ctrl\+U|\(Ctrl\+U\)))?$/i.test(trimmed)) {
            const hasShortcut = /Ctrl\+U/i.test(trimmed);
            return hasShortcut ? '自动化 Ctrl+U' : '自动化';
        }

        // "CLI Project(s)"
        if (/^CLI\s+Projects?$/i.test(trimmed)) {
            return 'CLI 项目';
        }

        // "No Project(s)"
        if (/^No\s+Projects?$/i.test(trimmed)) {
            return '未选择项目';
        }

        // "Main Agent"
        if (/^Main\s+Agent$/i.test(trimmed)) {
            return '主智能体';
        }

        // "Guide me through creating an automated task / automation"
        if (/^Guide me through creating an (?:automated task|automation)\.?$/i.test(trimmed)) {
            return '引导我创建自动化任务';
        }

        // "You have hit your 5-hour/weekly limit..."
        if (/^You have hit your/i.test(trimmed)) {
            // Case 1: "You have hit your 5-hour limit, so the weekly limit does not currently apply. Your 5-hour limit will refresh in 4 hours, 52 minutes."
            let m = trimmed.match(/^You have hit your ([\w-]+) limit,\s*so the ([\w-]+) limit does not currently apply\.\s*Your ([\w-]+) limit will refresh in (.+?)\.?$/i);
            if (m) {
                const lim1 = m[1].toLowerCase().includes('weekly') ? '每周' : (m[1].toLowerCase().includes('5') ? '5 小时' : m[1]);
                const lim2 = m[2].toLowerCase().includes('weekly') ? '每周' : (m[2].toLowerCase().includes('5') ? '5 小时' : m[2]);
                const dur = translateDuration(m[4]);
                return leadingSpace + `您已达到 ${lim1}限制，因此当前不适用 ${lim2}限制。您的 ${lim1}限制将在 ${dur}后刷新。` + trailingSpace;
            }
            // Case 2: "You have hit your 5-hour limit, it will refresh in 4 hours, 52 minutes. If on a supported paid plan, you can use AI credits in the interim."
            m = trimmed.match(/^You have hit your ([\w-]+) limit,\s*it will refresh in (.+?)\.\s*If on a supported paid plan,\s*you can use AI credits in the interim\.?$/i);
            if (m) {
                const lim1 = m[1].toLowerCase().includes('weekly') ? '每周' : (m[1].toLowerCase().includes('5') ? '5 小时' : m[1]);
                const dur = translateDuration(m[2]);
                return leadingSpace + `您已达到 ${lim1}限制，将在 ${dur}后刷新。如果您使用的是受支持的付费计划，期间可以使用 AI 积分。` + trailingSpace;
            }
            // Case 3: "You have hit your 5-hour limit, it will refresh in 4 hours, 52 minutes."
            m = trimmed.match(/^You have hit your ([\w-]+) limit,\s*it will refresh in (.+?)\.?$/i);
            if (m) {
                const lim1 = m[1].toLowerCase().includes('weekly') ? '每周' : (m[1].toLowerCase().includes('5') ? '5 小时' : m[1]);
                const dur = translateDuration(m[2]);
                return leadingSpace + `您已达到 ${lim1}限制，将在 ${dur}后刷新。` + trailingSpace;
            }
            // Case 4: "You have hit your 5-hour limit."
            m = trimmed.match(/^You have hit your ([\w-]+) limit\.?$/i);
            if (m) {
                const lim1 = m[1].toLowerCase().includes('weekly') ? '每周' : (m[1].toLowerCase().includes('5') ? '5 小时' : m[1]);
                return leadingSpace + `您已达到 ${lim1}限制。` + trailingSpace;
            }
        }

        // "You have used some of your weekly limit..." (with or without ellipsis/duration)
        if (/^You have used some of your (?:weekly limit|wee)/i.test(trimmed)) {
            const m = trimmed.match(/^You have used some of your weekly limit,\s*it will fully refresh in\s+(.+?)\.?$/i);
            if (m) {
                return `您已使用了部分每周限制，将在 ${translateDuration(m[1])} 后完全刷新。`;
            }
            return '您已使用了部分每周限制...';
        }
        
        // "You have used some of your 5-hour limit..." (with or without ellipsis/duration)
        if (/^You have used some of your (?:5-hour limit|5-h)/i.test(trimmed)) {
            const m = trimmed.match(/^You have used some of your 5-hour limit,\s*it will fully refresh in\s+(.+?)\.?$/i);
            if (m) {
                return `您已使用了部分 5 小时限制，将在 ${translateDuration(m[1])} 后完全刷新。`;
            }
            return '您已使用了部分 5 小时限制...';
        }
        
        // "X% of the customization budget is available."
        const budgetMatch = trimmed.match(/([\d.]+)%\s+of the customization budget is available\./);
        if (budgetMatch) {
            return `剩余可用自定义额度为 ${budgetMatch[1]}%。`;
        }

        // "Skills (X)"
        const skillsMatch = trimmed.match(/^Skills\s*\((\d+)\)$/i);
        if (skillsMatch) {
            return `技能 (${skillsMatch[1]})`;
        }

// (Resets in X and Worked for X handled earlier before dynamic regex)

        // "X finished [>]"
        const finishedMatch = trimmed.match(/^([\s\S]+?)\s+finished(?:\s*([>›»]))?$/i);
        if (finishedMatch && !trimmed.startsWith('Not finished')) {
            const base = finishedMatch[1].trim();
            const transBase = translationMap[base] || base;
            const arrow = finishedMatch[2] ? ' ' + finishedMatch[2] : '';
            return `${transBase} 已完成${arrow}`;
        }

        // Relative timestamps e.g. "3m ago", "10s ago", "just now"
        if (/^just\s+now$/i.test(trimmed)) {
            return '刚刚';
        }
        const timeAgoMatch = trimmed.match(/^(\d+)\s*([smhdwy]|seconds?|minutes?|mins?|hours?|days?|weeks?|years?)\s+ago$/i);
        if (timeAgoMatch) {
            const dur = translateDuration(`${timeAgoMatch[1]}${timeAgoMatch[2]}`);
            return `${dur}前`;
        }

        // "Category (X tokens) Y%" / "(X tokens)"
        const tokenBreakdownMatch = trimmed.match(/^(.+?)\s*\(([\d,]+)\s+tokens?\)\s*([\d.]+%?)$/i);
        if (tokenBreakdownMatch) {
            const catMap = {
                'Skills': '技能', 'skills': '技能',
                'Rules': '规则', 'rules': '规则',
                'Plugins': '插件', 'plugins': '插件',
                'Subagents': '子智能体', 'subagents': '子智能体',
                'Mcp Tools': 'MCP 工具', 'mcp tools': 'MCP 工具', 'MCP Tools': 'MCP 工具', 'MCP tools': 'MCP 工具',
                'MCP': 'MCP', 'mcp': 'MCP'
            };
            const cat = catMap[tokenBreakdownMatch[1]] || translationMap[tokenBreakdownMatch[1]] || tokenBreakdownMatch[1];
            return `${cat} (${tokenBreakdownMatch[2]} 个 Token) ${tokenBreakdownMatch[3]}`;
        }
        const tokensOnlyMatch = trimmed.match(/^\(([\d,]+)\s+tokens?\)$/i);
        if (tokensOnlyMatch) {
            return `(${tokensOnlyMatch[1]} 个 Token)`;
        }

        // "Local Checkout [chevrons]" (with optional leading icon/symbol)
        const localCheckoutMatch = trimmed.match(/^([^\w\s\u4e00-\u9fa5]*\s*)Local\s+Checkout(?:\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c5\u2304\u25bc\u25be\ufe40\u2228\u23f7\u25bd]))?$/i);
        if (localCheckoutMatch) {
            const icon = localCheckoutMatch[1] || '';
            const chevron = localCheckoutMatch[2] ? ' ' + localCheckoutMatch[2] : '';
            return leadingSpace + `${icon}本地检出${chevron}`.trim() + trailingSpace;
        }

        // Select / Switch / Change Environment with optional shortcut like (Ctrl+.)
        if (/^(?:Select|Switch|Change|Choose)\s+Environment(?:\s*\(([^)]+)\)|\.{3}|\u2026)?$/i.test(trimmed)) {
            const m = trimmed.match(/^(Select|Switch|Change|Choose)\s+Environment(?:\s*\(([^)]+)\)|\.{3}|\u2026)?$/i);
            const actMap = {
                'select': '选择环境',
                'switch': '切换环境',
                'change': '更改环境',
                'choose': '选择环境'
            };
            const act = actMap[m[1].toLowerCase()] || '选择环境';
            if (m && m[2]) {
                return leadingSpace + `${act} (${m[2]})` + trailingSpace;
            }
            return leadingSpace + (trimmed.endsWith('...') || trimmed.endsWith('\u2026') ? `${act}...` : act) + trailingSpace;
        }

        // "Local [chevrons]"
        const localMatch = trimmed.match(/^Local(?:\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c5\u2304\u25bc\u25be\ufe40\u2228\u23f7\u25bd]))?$/i);
        if (localMatch) {
            return `本地${localMatch[1] ? ' ' + localMatch[1] : ''}`;
        }

        // "Main Agent [chevrons]"
        const mainAgentMatch = trimmed.match(/^Main\s+Agent(?:\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c5\u2304\u25bc\u25be\ufe40\u2228\u23f7\u25bd]))?$/i);
        if (mainAgentMatch) {
            return `主智能体${mainAgentMatch[1] ? ' ' + mainAgentMatch[1] : ''}`;
        }

        // "New Worktree [chevrons]"
        const newWorktreeMatch = trimmed.match(/^New\s+Worktree(?:\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c5\u2304\u25bc\u25be\ufe40\u2228\u23f7\u25bd]))?$/i);
        if (newWorktreeMatch) {
            return `新建工作树${newWorktreeMatch[1] ? ' ' + newWorktreeMatch[1] : ''}`;
        }

        // "Select branch [chevrons]"
        const selectBranchMatch = trimmed.match(/^Select\s+branch(?:\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c5\u2304\u25bc\u25be\ufe40\u2228\u23f7\u25bd]))?$/i);
        if (selectBranchMatch) {
            return `选择分支${selectBranchMatch[1] ? ' ' + selectBranchMatch[1] : ''}`;
        }

        // "Commit/Push/Pull/Sync [chevrons]"
        const gitBtnMatch = trimmed.match(/^(Commit|Push|Pull|Sync)(?:\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c5\u2304\u25bc\u25be\ufe40\u2228\u23f7\u25bd]))?$/i);
        if (gitBtnMatch) {
            const actMap = { 'Commit': '提交', 'Push': '推送', 'Pull': '拉取', 'Sync': '同步' };
            const act = actMap[gitBtnMatch[1]] || gitBtnMatch[1];
            return act + (gitBtnMatch[2] ? ' ' + gitBtnMatch[2] : '');
        }

        // General chevron suffix handler
        const chevronMatch = trimmed.match(/^(.+?)\s*([▼▾⌄⌵ˇv∨˅\^∧>›\u02c4\u02c5\u02c6\u2303\u2304\u25b2\u25b4\u25b5\u25bc\u25be\ufe40\u2228\u23f7\u25bd])$/);
        if (chevronMatch) {
            const base = chevronMatch[1].trim();
            if (!/[▼▾⌄⌵ˇv∨˅\^∧>›\u02c4\u02c5\u02c6\u2303\u2304\u25b2\u25b4\u25b5\u25bc\u25be\ufe40\u2228\u23f7\u25bd]$/.test(base)) {
                const transBase = translateText(base);
                if (transBase && transBase !== base) {
                    return `${transBase} ${chevronMatch[2]}`;
                }
            }
        }

        // "Show X breakdowns"
        const breakdownMatch = trimmed.match(/^Show\s+(\d+)\s+breakdowns?$/i);
        if (breakdownMatch) {
            return `显示 ${breakdownMatch[1]} 项明细`;
        }

        // "Mark all X conversations as read/unread"
        const markAllConvMatch = trimmed.match(/^Mark\s+all\s+(\d+)\s+conversations?\s+as\s+(read|unread)$/i);
        if (markAllConvMatch) {
            const status = markAllConvMatch[2].toLowerCase() === 'read' ? '已读' : '未读';
            return `将全部 ${markAllConvMatch[1]} 个对话标记为${status}`;
        }
        // "Mark all as read/unread"
        const markAllMatch = trimmed.match(/^Mark\s+all\s+as\s+(read|unread)$/i);
        if (markAllMatch) {
            const status = markAllMatch[1].toLowerCase() === 'read' ? '已读' : '未读';
            return `全部标记为${status}`;
        }

        // "Plugin: plugin_name"
        const pluginMatch = trimmed.match(/^Plugin:\s*(.+)$/i);
        if (pluginMatch) {
            return `插件：${pluginMatch[1]}`;
        }

        // "e.g., example.com"
        const egMatch = trimmed.match(/^e\.g\.,?\s*(.+)$/i);
        if (egMatch) {
            return `例如：${egMatch[1]}`;
        }

        // "(tell the agent what to do instead)"
        if (/^(?:No|否)\s*\((?:tell the agent what to do instead)\)$/i.test(trimmed)) {
            return '否（告诉智能体替代操作）';
        }

        // "Yes, and always allow '<command/path>' in this conversation/project/workspace"
        const allowCmdScopeMatch = trimmed.match(/^Yes,\s+(?:and\s+)?always\s+allow\s+([\s\S]+?)\s+in\s+this\s+(conversation|project|workspace)$/i);
        if (allowCmdScopeMatch) {
            const sMap = { 'conversation': '对话', 'project': '项目', 'workspace': '工作区' };
            const scope = sMap[allowCmdScopeMatch[2].toLowerCase()] || allowCmdScopeMatch[2];
            return `是，且在此${scope}中始终允许 ${allowCmdScopeMatch[1]}`;
        }

        // "Yes, and always allow in this conversation/project/workspace"
        const permScopeMatch = trimmed.match(/^Yes,\s+(?:and\s+)?always\s+allow\s+in\s+this\s+(conversation|project|workspace)$/i);
        if (permScopeMatch) {
            const sMap = { 'conversation': '对话', 'project': '项目', 'workspace': '工作区' };
            return `是，且在此${sMap[permScopeMatch[1].toLowerCase()] || permScopeMatch[1]}中始终允许`;
        }

        // "Yes, and always allow '<command/path>'"
        const allowCmdMatch = trimmed.match(/^Yes,\s+(?:and\s+)?always\s+allow\s+([\s\S]+)$/i);
        if (allowCmdMatch) {
            return `是，且始终允许 ${allowCmdMatch[1]}`;
        }

        // "No, and always deny '<command/path>' in this conversation/project/workspace"
        const denyCmdScopeMatch = trimmed.match(/^No,\s+(?:and\s+)?always\s+deny\s+([\s\S]+?)\s+in\s+this\s+(conversation|project|workspace)$/i);
        if (denyCmdScopeMatch) {
            const sMap = { 'conversation': '对话', 'project': '项目', 'workspace': '工作区' };
            const scope = sMap[denyCmdScopeMatch[2].toLowerCase()] || denyCmdScopeMatch[2];
            return `否，且在此${scope}中始终拒绝 ${denyCmdScopeMatch[1]}`;
        }

        // "No, and always deny '<command/path>'"
        const denyCmdMatch = trimmed.match(/^No,\s+(?:and\s+)?always\s+deny\s+([\s\S]+)$/i);
        if (denyCmdMatch) {
            return `否，且始终拒绝 ${denyCmdMatch[1]}`;
        }

        // "Are you sure you want to delete the project <name>?"
        const delProjMatch = trimmed.match(/^Are you sure you want to delete the project\s+([\s\S]+?)\??$/i);
        if (delProjMatch) {
            return `您确定要删除项目 ${delProjMatch[1]} 吗？`;
        }

        // "Permanently delete <name> including <count> active/archived conversations"
        const permDelMatch = trimmed.match(/^Permanently delete\s+([\s\S]+?)\s+including\s+([\s\S]+?)\.?$/i);
        if (permDelMatch) {
            return `永久删除 ${permDelMatch[1]}，包括 ${permDelMatch[2]}。`;
        }
        if (/^Permanently delete\s+([\s\S]+?)\.?$/i.test(trimmed)) {
            const m = trimmed.match(/^Permanently delete\s+([\s\S]+?)\.?$/i);
            return `永久删除 ${m[1]}`;
        }
        if (/^including\s+([\s\S]+?)\.?$/i.test(trimmed)) {
            const m = trimmed.match(/^including\s+([\s\S]+?)\.?$/i);
            return `包括 ${m[1]}`;
        }

        // "This will permanently delete X active/archived conversations within it."
        const delCountMatch = trimmed.match(/^This will permanently delete\s+(\d+)\s+(active|archived)?\s*conversations?\s+within\s+it\.?$/i);
        if (delCountMatch) {
            const type = delCountMatch[2] ? (delCountMatch[2].toLowerCase() === 'active' ? '活跃' : '已归档') : '';
            return `这将永久删除其中的 ${delCountMatch[1]} 个${type}对话。`;
        }

        // "X active/archived conversations"
        const activeConvMatch = trimmed.match(/^(\d+)\s+(active|archived)\s+conversations?$/i);
        if (activeConvMatch) {
            const type = activeConvMatch[2].toLowerCase() === 'active' ? '活跃' : '已归档';
            return `${activeConvMatch[1]} 个${type}对话`;
        }

        // "to be installed. The browser subagent can be invoked by typing /browser in the conversation input box."
        if (/^to be installed\.?\s*(?:The browser subagent can be invoked by typing\s*\/browser\s*in the conversation input box\.?)?$/i.test(trimmed)) {
            if (/browser subagent/i.test(trimmed)) {
                return '。可以通过在对话输入框中输入 /browser 来调用浏览器子智能体。';
            }
            return '。';
        }
        // "X question(s)"
        const questionMatch = trimmed.match(/^(\d+)\s+questions?$/i);
        if (questionMatch) {
            return `${questionMatch[1]} 个问题`;
        }

        // Arrow suffix handler e.g. "Action Name >" or "Action Name ›"
        const arrowMatch = trimmed.match(/^(.+?)\s*([>›»])$/);
        if (arrowMatch) {
            const innerText = arrowMatch[1].trim();
            if (!/[>›»]$/.test(innerText)) {
                const innerTrans = translateText(innerText);
                if (innerTrans && innerTrans !== innerText) {
                    return `${innerTrans} ${arrowMatch[2]}`;
                }
            }
        }

        // Compound step actions like "Ran commands, edited file", "Running commands, editing file"
        if (trimmed.includes(',')) {
            const parts = trimmed.split(/\s*,\s*/);
            if (parts.length >= 2) {
                const stepActionMap = {
                    'running command': '正在运行命令',
                    'running commands': '正在运行命令',
                    'ran command': '已运行命令',
                    'ran commands': '已运行命令',
                    'executed command': '已执行命令',
                    'executed commands': '已执行命令',
                    'editing file': '正在编辑文件',
                    'editing files': '正在编辑文件',
                    'edited file': '已编辑文件',
                    'edited files': '已编辑文件',
                    'creating file': '正在创建文件',
                    'creating files': '正在创建文件',
                    'created file': '已创建文件',
                    'created files': '已创建文件',
                    'viewing file': '正在查看文件',
                    'viewing files': '正在查看文件',
                    'viewed file': '已查看文件',
                    'viewed files': '已查看文件',
                    'reading file': '正在读取文件',
                    'reading files': '正在读取文件',
                    'read file': '已读取文件',
                    'read files': '已读取文件',
                    'searching code': '正在搜索代码',
                    'searched code': '已搜索代码',
                    'searching web': '正在搜索网页',
                    'searched web': '已搜索网页',
                    'listing directory': '正在列出目录',
                    'listed directory': '已列出目录'
                };
                let allMatched = true;
                const transParts = [];
                for (const p of parts) {
                    const low = p.toLowerCase();
                    if (stepActionMap[low]) {
                        transParts.push(stepActionMap[low]);
                    } else {
                        const direct = translationMap[p] || translationMap[low];
                        if (direct) {
                            transParts.push(direct);
                        } else {
                            allMatched = false;
                            break;
                        }
                    }
                }
                if (allMatched) {
                    return transParts.join('，');
                }
            }
        }

        if (/^The browser subagent can be invoked by typing\s*\/browser\s*in the conversation input box\.?$/i.test(trimmed)) {
            return '可以通过在对话输入框中输入 /browser 来调用浏览器子智能体。';
        }

        
        // === Batch 13: Screenshots 1-10 Dynamic Translations ===
        // 1. Marketplace plugin cards prefix & truncated fallback
        if (/^Investigate incidents,\s*check who(?:'|’)?s on call/i.test(trimmed)) {
            return leadingSpace + '排查故障事件、查看当前值班人员并查询 Better Stack 遥测数据。' + trailingSpace;
        }
        if (/^Query Grafana Cloud metrics,\s*logs,\s*traces/i.test(trimmed)) {
            return leadingSpace + '通过托管 MCP 服务查询 Grafana Cloud 指标、日志、追踪与性能剖析，管理仪表盘与告警。' + trailingSpace;
        }
        if (/^The AI notepad for meetings\.\s*Connect to your/i.test(trimmed)) {
            return leadingSpace + 'AI 会议记事本。连接到您的会议历史记录，借助对话上下文高效完成各项任务。' + trailingSpace;
        }
        if (/^Respond to and investigate incidents,\s*manage/i.test(trimmed)) {
            return leadingSpace + '响应并排查故障事件，管理值班排班与升级流程，并在 incident.io 中创建后续跟进事项。' + trailingSpace;
        }
        if (/^Connect your agent to invideo(?:'|’)?s AI-native video/i.test(trimmed)) {
            return leadingSpace + '将智能体连接到 invideo AI 原生视频编辑器，在实时时间线上剪辑与调色。' + trailingSpace;
        }
        if (/^Real salaries and company levels from Levels\.fyi/i.test(trimmed)) {
            return leadingSpace + '来自 Levels.fyi 的真实薪资和公司职级：评估薪酬公平度并对比不同 Offer。' + trailingSpace;
        }
        if (/^Agent skills for Neo4j graph database/i.test(trimmed)) {
            return leadingSpace + 'Neo4j 图数据库智能体技能：编写 Cypher 查询、设计图模型并运行算法。' + trailingSpace;
        }
        if (/^SonarQube is the AI code quality and security/i.test(trimmed)) {
            return leadingSpace + 'SonarQube AI 代码质量与安全分析平台，检测 Bug、漏洞与泄露密钥。' + trailingSpace;
        }
        if (/^Turn an idea into a website,\s*dashboard/i.test(trimmed)) {
            return leadingSpace + '使用 Spacefast 将创意迅速转化为可分享的网站、数据仪表盘或报告。' + trailingSpace;
        }
        if (/^Web search,\s*content extraction,\s*website crawl/i.test(trimmed)) {
            return leadingSpace + '通过 Tavily 托管的 MCP 服务与技能，为 Antigravity 提供网络搜索与深度调研能力。' + trailingSpace;
        }
        if (/^Google does not control the availability or functionality of third party developer tools/i.test(trimmed)) {
            if (/https:\/\/policies\.google\.com\/privacy/i.test(trimmed)) {
                return leadingSpace + 'Google 不控制第三方开发者工具的可用性或功能。连接到 Antigravity 实例的第三方开发者工具产生的数据可能会与 Google 共享。Google 将根据 Google 隐私权政策保护此类数据，详情请参阅：https://policies.google.com/privacy' + trailingSpace;
            }
            return leadingSpace + 'Google 不控制第三方开发者工具的可用性或功能。连接到 Antigravity 实例的第三方开发者工具产生的数据可能会与 Google 共享。Google 将根据 Google 隐私权政策保护此类数据，详情请参阅：' + trailingSpace;
        }

        // 2. Command palette & leaked icons
        if (/^Connect to SSH Host(?:\.{3}|\u2026)?$/i.test(trimmed)) {
            return leadingSpace + '连接到 SSH 主机...' + trailingSpace;
        }
        if (/^restore_page(?:\s+(.*))?$/i.test(trimmed)) {
            const m = trimmed.match(/^restore_page(?:\s+(.*))?$/i);
            const rest = m && m[1] ? m[1].trim() : '';
            if (rest) {
                const tr = translateText(rest) || rest;
                return leadingSpace + tr + trailingSpace;
            }
            return leadingSpace + '↺' + trailingSpace;
        }

        // 3. At Mention Code Block tooltip
        if (/^At[- ]Mention Code Block$/i.test(trimmed)) {
            return leadingSpace + '@提及代码块' + trailingSpace;
        }

        // 4. Local Checkout & Select Environment
        if (/^Local\s+Checkout$/i.test(trimmed)) {
            return leadingSpace + '本地检出' + trailingSpace;
        }
        if (/^Select\s+Environment(?:\s*\((?:Ctrl|Cmd)\+\.\))?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.includes('(') ? '选择环境 (Ctrl+.)' : '选择环境') + trailingSpace;
        }

        // 5. Input Box & Send Message Key
        if (/^Input\s+Box$/i.test(trimmed)) {
            return leadingSpace + '输入框' + trailingSpace;
        }
        if (/^Choose which key sends a message in the chat composer\.?$/i.test(trimmed)) {
            return leadingSpace + '选择在聊天输入框中发送消息的按键。' + trailingSpace;
        }

        // 6. Insert into main conversation
        if (/^Insert into main conversation\.?$/i.test(trimmed)) {
            return leadingSpace + '插入到主对话' + trailingSpace;
        }

        // 7. SSH Host... & Select a folder.
        if (/^SSH\s+Host(?:\.{3}|\u2026)?$/i.test(trimmed)) {
            return leadingSpace + 'SSH 主机...' + trailingSpace;
        }
        if (/^Select a folder\.?$/i.test(trimmed)) {
            return leadingSpace + '选择文件夹。' + trailingSpace;
        }

        // 8. Custom Order, Display, Auto Pin, Archived Only
        if (/^Custom\s+Order(?:\s*([>›»]))?$/i.test(trimmed)) {
            const arrow = trimmed.match(/[>›»]/) ? ' >' : '';
            return leadingSpace + '自定义排序' + arrow + trailingSpace;
        }
        if (/^Display(?:\s*([>›»]))?$/i.test(trimmed)) {
            const arrow = trimmed.match(/[>›»]/) ? ' >' : '';
            return leadingSpace + '显示' + arrow + trailingSpace;
        }
        if (/^Auto[- ]Pin$/i.test(trimmed)) {
            return leadingSpace + '自动置顶' + trailingSpace;
        }
        if (/^(?:Show\s+)?Archived\s+Only$/i.test(trimmed)) {
            return leadingSpace + '仅已归档' + trailingSpace;
        }

        // 9. Subtitle decorations
        if (/^Decorations?$/i.test(trimmed)) {
            return leadingSpace + '徽标修饰' + trailingSpace;
        }

        // 10. Browser tab title: Google -> 谷歌
        if (/^Google$/i.test(trimmed)) {
            return leadingSpace + '谷歌' + trailingSpace;
        }

                // === Batch 14: Installed Skills & Rules Descriptions ===
        if (/^Provides workflows to optimize BigQuery environments/i.test(trimmed)) {
            return leadingSpace + '优化 BigQuery 环境（容量规划、版本）、存储资产（分区、聚类、存储生命周期、计费模型）与 SQL 查询。适用于优化成本、规划版本迁移、合理调整预留槽位、评估逻辑与物理存储、设计表分区/聚类、生成表 DDL、迁移未分区表、管理分区过期、优化单个 SQL 查询，或评估加速结构（搜索索引、物化视图、BI Engine）。不适用于原始用量报告（使用 bigquery-observability）或故障诊断排查（使用 bigquery-troubleshooting）。' + trailingSpace;
        }
        if (/^Guidance for writing,\s*reviewing,\s*or configuring Cloudflare Workers/i.test(trimmed)) {
            return leadingSpace + '编写、审查或配置 Cloudflare Workers 以及部署到 Workers 的应用程序的指导准则。' + trailingSpace;
        }
        if (/^Proactively connect to running Dart\/Flutter apps/i.test(trimmed)) {
            return leadingSpace + '主动连接到运行中的 Dart/Flutter 应用程序，并在编辑 lib/ 目录下的 .dart 文件时触发热重载（Hot Reload）或热重启（Hot Restart）。' + trailingSpace;
        }
        if (/^\*\*STOP AND VERIFY\*\*:\s*Before running any command/i.test(trimmed)) {
            return leadingSpace + '【高危操作阻断与确认规则】在执行任何会导致不可逆数据丢失的命令或工具前，必须获得用户明确授权。如有疑问必须暂停确认，宁可等待也不可误删生产数据或关键资产。适用于：SQL（DROP、TRUNCATE、无条件 DELETE）、Cloud Storage（针对生产桶的 rm 命令）、基础设施（删除 GCP 项目、Spanner/BigQuery/Dataproc 资源、密钥或销毁 KMS 密钥）。' + trailingSpace;
        }
        if (/^Discovers and inspects BigQuery Data Transfer Service/i.test(trimmed)) {
            return leadingSpace + '发现并检查 BigQuery 数据传输服务 (DTS) 配置。用于识别现有数据摄取管道，并为数据管道提取数据源或传输配置元数据。适用于构建或管理数据管道时的数据摄取场景，或用户要求“摄取”/“添加”可能已由 DTS 管理的数据时。' + trailingSpace;
        }
        if (/^Build modern data apps,\s*dashboards/i.test(trimmed)) {
            return leadingSpace + '使用 React + Vite 或 Streamlit 构建现代化数据应用、仪表盘和交互式报告。包含针对性模板、数据库客户端集成（BigQuery、PostgreSQL、DuckDB 等），以及连接数据和部署到 Cloud Run 的逐步指南。适用于：构建仪表盘或数据可视化应用、为业务方创建交互式报告、搭建全栈数据应用（UI + 数据库）、获取部署到 Cloud Run 的指导，或在 Python/Streamlit 与 React/TypeScript 方案间做选型。' + trailingSpace;
        }
        if (/^Automated data quality and transformation capabilities for Dataform/i.test(trimmed)) {
            return leadingSpace + '适用于 Dataform/dbt/BigQuery 管道的自动化数据质量与清洗转换能力。处理来自 BigQuery 或 Cloud Storage (GCS) 的数据，应用数据摄取、流转、模式映射和端到端数据清洗的最佳实践。' + trailingSpace;
        }
        if (/^Expertise in generating clean,\s*correct,\s*and efficient Dataform/i.test(trimmed)) {
            return leadingSpace + '为 BigQuery ELT 生成规范、正确且高效的 Dataform 管道代码。适用于创建或修改 Dataform 管道、操作动作（Actions）或数据源声明，在数据转换中涉及 Dataform、SQLX 或 BigQuery，通过 Dataform 将 GCS 数据摄取到 BigQuery，或初始化 Dataform 项目与配置 workflow_settings.yaml。' + trailingSpace;
        }
        if (/^Expert guidance for creating,\s*modifying,\s*and optimizing dbt pipelines/i.test(trimmed)) {
            return leadingSpace + '为 BigQuery 创建、修改和优化 dbt 管道的专业指南。适用于：用户要求生成或修改 dbt 模型或项目、创建/排查 dbt 模型与管道、优化 dbt 项目中的 SQL 查询，或初始化/配置 dbt 项目。' + trailingSpace;
        }
        if (/^Finds and inspects data assets within Google Cloud/i.test(trimmed)) {
            return leadingSpace + '在 Google Cloud 中查找与检查数据资产。适用于：1. 查找或探索 GCP 中的数据资产（BigQuery 数据集/表/视图、BigLake 目录/表、Spanner 实例/数据库/表等）；2. 获取 GCP 数据资产的架构（Schema）、元数据或治理策略；3. 拥有关键词或主题（如“销售数据”）但缺少具体表名或资源 ID；4. 试图使用 bq ls 查找数据时（本技能提供更优方法）。不适用于 Google Cloud 外部资产。' + trailingSpace;
        }
        if (/^Provides expert guidance for troubleshooting Cloud Composer/i.test(trimmed)) {
            return leadingSpace + '排查 Cloud Composer (Apache Airflow) 及编排管道故障的专业指南。适用于用户要求生成根本原因分析 (RCA)、排查或修复 Composer 环境中失败的管道与 DAG，以及生成 RCA 分析报告。' + trailingSpace;
        }
        if (/^Primary entry point for building,\s*managing,\s*and orchestrating data pipelines/i.test(trimmed)) {
            return leadingSpace + '在 Google Cloud 上构建、管理和编排数据管道的总入口。指导用户根据需求选用 dbt、Dataflow (Apache Beam)、Dataform、Spark (Dataproc Serverless)、BigQuery 数据传输服务 (DTS) 或 Cloud Composer 编排管道，明确需求并消除数据管道创建、更新与运行中的歧义。' + trailingSpace;
        }
        if (/^Guides writing,\s*packaging,\s*executing,\s*and troubleshooting Apache Beam/i.test(trimmed)) {
            return leadingSpace + '在 Dataflow 上编写、打包、执行和排查 Apache Beam 管道的指南。适用于创建新管道、修改现有 Beam 代码、配置管道执行参数、诊断失败作业、优化管道性能与成本，或实现流式/批处理模式。不适用于常规 BigQuery 查询、Dataproc/Spark 作业或 Cloud Composer DAG 编写。' + trailingSpace;
        }
        if (/^Provides recommendations and best practices for creating,\s*configuring/i.test(trimmed)) {
            return leadingSpace + '创建、配置、调优和优化 Managed Service for Apache Airflow (MSAA, Cloud Composer) 环境的建议与最佳实践。适用于用户咨询有关配置 Cloud Composer、扩展 Airflow 环境、防止工作负载重启或分析系统运行健康状况的指导与最佳实践。' + trailingSpace;
        }
        if (/^Upgrades Spark workloads on Google Cloud Managed Service for Apache Spark/i.test(trimmed)) {
            return leadingSpace + '将 Google Cloud Managed Service for Apache Spark（原 Dataproc）集群和 Serverless 上的 Spark 工作负载升级到较新的镜像或运行时版本。支持静态兼容性分析、代码升级、针对目标版本的构建检查，以及可选的验证运行。' + trailingSpace;
        }
        if (/^This skill helps the agent generate or update orchestration pipeline/i.test(trimmed)) {
            return leadingSpace + '帮助智能体为 Google Cloud Composer 生成或更新编排管道定义，用于初始化或更新各类数据管道的编排流程，包括 dbt 管道、Notebook、Spark 作业、Dataform、Python 脚本、Vertex AI 自定义作业、机器学习训练或内联 BigQuery SQL 查询。同时支持部署与触发编排管道。' + trailingSpace;
        }
        if (/^Automates declarative resource creation and provisioning for data pipelines/i.test(trimmed)) {
            return leadingSpace + '自动化声明式数据管道资源创建与调配，支持 BigQuery、Dataform、Dataproc、BigQuery 数据传输服务 (DTS) 等资源。通过 deployment.yaml 文件管理不同环境（开发环境 dev、预发环境 staging、生产环境 prod）的专用配置。' + trailingSpace;
        }
        if (/^Authors,\s*optimizes,\s*and runs PySpark and Spark code/i.test(trimmed)) {
            return leadingSpace + '在 Google Cloud Managed Spark（Dataproc Serverless、集群或对接 GCP 数据服务的本地开发）上编写、优化和运行 PySpark 及 Spark 代码。适用于编写 PySpark 数据转换、调优 Spark 内存/执行器配置、使用 Spark 读写 BigQuery 或 GCS 数据集，或提交 Dataproc Serverless 批处理与集群作业。不适用于非 Spark 的普通 Python 数据处理、BigQuery 纯 SQL 或 Beam/Dataflow。' + trailingSpace;
        }
        if (/^Monitors,\s*inventories,\s*and assesses Google Cloud Managed Service for Apache/i.test(trimmed)) {
            return leadingSpace + '监控、清点和评估 Google Cloud Managed Service for Apache Spark（Dataproc Serverless 及运行在 GCE/GKE 上的 Dataproc）工作负载。检索批处理、集群、作业和会话；提取指标、状态和健康指示器；导出结构化资源清单。适用于监控 Spark 环境、收集评估遥测数据、跨区域列出批处理/作业，或发现集群配置。不适用于失败或变慢作业的根本原因诊断（请使用 gcp-spark-troubleshooting）。' + trailingSpace;
        }
        if (/^Assesses the security posture of Google Cloud Storage/i.test(trimmed)) {
            return leadingSpace + '评估 Google Cloud Storage (GCS) 存储桶和项目的安全状况。基于从 gcloud、gsutil 和 GCP API 收集的实际证据审查：IAM 绑定、存储桶级权限、统一存储桶级访问控制、公共访问防护、加密策略（CMEK 对比 Google 托管）、保留策略、对象版本控制和生命周期管理。输出按严重级别排序的风险评估报告、修复步骤及 gcloud CLI 修复命令。' + trailingSpace;
        }
        if (/^Stores,\s*retrieves,\s*and manages data as objects in Cloud Storage/i.test(trimmed)) {
            return leadingSpace + '在 Google Cloud Storage (GCS) 中以对象形式存储、检索和管理数据。适用于：上传、下载或同步文件到 GCS；创建与组织新存储桶（存储类型、区域位置、命名规范）；读取或检查 GCS 对象内容及元数据；管理对象生命周期（TTL、归档、分片清理）；配置存储桶安全策略（IAM、统一存储桶级访问、公共访问防护）；使用 Autoclass 或分级存储优化成本；排查拒绝访问 (403)、未找到 (404) 或上传错误。' + trailingSpace;
        }
        if (/^Creates Cloud Storage \(Google Cloud Storage,\s*or GCS\) buckets/i.test(trimmed)) {
            return leadingSpace + '设计与创建 Cloud Storage (GCS) 存储桶架构。分析业务负载（敏感数据、媒体托管、数据湖、备份、法规合规），组合配置存储类别、双/多区域位置、统一存储桶级访问 (UBLA)、公共访问防护 (PAP)、软删除 (Soft Delete)、对象保留策略、对象版本控制、生命周期规则和 CMEK 自定义密钥加密。输出具体的 gcloud 命令或 Terraform 配置。适用于创建存储桶或设计存储架构。' + trailingSpace;
        }
        if (/^Mounts Cloud Storage buckets as a POSIX file system/i.test(trimmed)) {
            return leadingSpace + '使用 Cloud Storage FUSE (gcsfuse) 将 GCS 存储桶挂载为 POSIX 文件系统。适用于安装与配置 gcsfuse、在本地或 Compute Engine/GKE 上挂载存储桶、针对特定负载（AI/ML 训练、顺序读取、高写入吞吐）调优挂载参数、排查挂载错误或权限问题，以及评估 gcsfuse 的适用性。不适用于可通过 gsutil 或 gcloud storage 完成的标准文件上传、下载或桶管理。' + trailingSpace;
        }
        if (/^Ensures proper Python dependency management/i.test(trimmed)) {
            return leadingSpace + '规范管理 Python 依赖项，避免全局 pip install 并遵守项目专属工具规范。适用于：1. 试图运行 pip install；2. 添加或修改 Python 包/依赖；3. 初始化新 Python 项目；4. 在 Notebook 或项目中安装缺失依赖包；5. 生成包含第三方库 import 的 Python 代码；6. 在终端执行 Python 脚本前确保已激活正确的虚拟环境。' + trailingSpace;
        }
        if (/^(?:CRITICAL RULE:\s*)?You MUST use this skill whenever the task involves any machine learning/i.test(trimmed)) {
            return leadingSpace + '【关键规范】当任务涉及任何机器学习或数据分析时必须使用此技能。适用于用户提示或需求中提及聚类、分类、回归、时间序列预测、统计检验、模型对比、ML 或数据分析。若用户需要 SQL 方案，使用此技能指导分析步骤（Markdown 分析单元格、可视化逻辑），但具体 SQL 语法交由 bigquery 处理。' + trailingSpace;
        }
        if (/^This skill guides the use of Jupyter notebooks for data analysis/i.test(trimmed)) {
            return leadingSpace + '指导使用 Jupyter Notebook 进行数据分析、探索与可视化（特别是结合 BigQuery）。概述了 Notebook 执行与验证的最佳实践（根据可用工具支持逐单元格执行与完整生成）、依赖库安装及清晰的代码结构规范。同时涵盖数据清洗、图表绘制以及与 BigQuery SQL 和机器学习工作流集成的具体规则。' + trailingSpace;
        }
        if (/^Replace the usage of `expect` and similar functions/i.test(trimmed)) {
            return leadingSpace + '将 package:matcher 中的 expect 及类似匹配函数替换为 package:checks 的等效语法。' + trailingSpace;
        }
        if (/^Guides agents in compiling and packaging C\/C\+\+ source code/i.test(trimmed)) {
            return leadingSpace + '指导使用 Dart 的 Native Assets Hook 系统（通过 hook/build.dart 和 hook/link.dart）将 C/C++ 源码编译并打包为动态或静态库（代码资产 Code Assets）。适用于：配置原生资产、编译 C/C++ 源码、捆绑动态库、构建原生 C 代码、链接原生资产、实现 build.dart 或 link.dart 钩子，或在 Dart/Flutter 中集成 C/C++ 互操作互调。避免手动编排工具链，并配置哈希校验下载与摇树优化。' + trailingSpace;
        }
        if (/^How to inject external code examples into Dartdoc/i.test(trimmed)) {
            return leadingSpace + '如何使用 {@example} 指令将外部代码示例注入到 Dartdoc 中，以及如何使用 #hide、#region 和 #endregion 标签过滤与提取示例代码段。' + trailingSpace;
        }
        if (/^Applies Dart 3 pattern matching,\s*switch expressions/i.test(trimmed)) {
            return leadingSpace + '规范应用 Dart 3 模式匹配、switch 表达式与解构语法来验证数据模式、处理代数数据类型及分解控制流。适用于重构复杂的 if-else 链、解析多态 JSON 或 API 响应、解构 List/URI 路径段/String.split 标记/Record/Map，或对 sealed 类强制穷尽性检查。不适用于简单布尔条件、单变量类型提升（使用 is）或基础集合过滤。' + trailingSpace;
        }
        if (/^Manage local Antigravity conversations programmatically over HTTP\+JSON/i.test(trimmed)) {
            return leadingSpace + '通过 HTTP+JSON 以编程方式管理本地 Antigravity 对话：创建新对话（支持可选初始提示词）、列出对话列表、读取对话元数据与运行状态、重命名、归档、置顶、加星标、打标签、分组或删除对话。适用于用户要求列出、重命名、置顶、星标、归档、删除或新建对话（包括当前对话），或脚本/插件/自动化需要在子智能体工具调用之外管理对话时。' + trailingSpace;
        }
        if (/^Build,\s*package,\s*and debug MCP Apps for Antigravity/i.test(trimmed)) {
            return leadingSpace + '为 Antigravity 构建、打包和调试 MCP 应用（MCP Apps）：将其工具结果直接渲染为对话中的交互式 UI、侧边面板或侧边栏全屏页面。适用于为 MCP 工具添加 UI 界面、构建应用主题、将其打包为插件，或调试未按预期渲染或交互的应用。' + trailingSpace;
        }
        if (/^ONLY for the coordinator of an active \/swarm session/i.test(trimmed)) {
            return leadingSpace + '仅适用于活跃 /swarm 会话的协调器（Coordinator）。供协调器编写内容以便 Swarm UI 的概览（Overview）面板展示蜂群目标、工作分组和截图时间线；在发布任务简报和添加首批工作者前加载。非 /swarm 会话请勿加载。' + trailingSpace;
        }
        
        // === Batch 15: Right Panel Buttons & Actions ===
        // Preview / Raw toggle buttons
        if (/^Preview$/i.test(trimmed)) {
            return leadingSpace + '预览' + trailingSpace;
        }
        if (/^Raw$/i.test(trimmed)) {
            return leadingSpace + '源码' + trailingSpace;
        }

        // Toggle Word Wrap / Line Wrapping (icon ¶⟵)
        if (/^(?:Toggle\s+)?(?:Word|Line|Text)\s+Wrap(?:p?ing)?(?:\s*\([^)]*\))?$/i.test(trimmed)) {
            const hasToggle = /^toggle/i.test(trimmed);
            const shortcutMatch = trimmed.match(/\(([^)]+)\)$/);
            const shortcut = shortcutMatch ? ' (' + shortcutMatch[1] + ')' : '';
            return leadingSpace + (hasToggle ? '切换自动换行' : '自动换行') + shortcut + trailingSpace;
        }
        if (/^(?:Toggle\s+)?Wrap\s+Lines?(?:\s*\([^)]*\))?$/i.test(trimmed)) {
            const hasToggle = /^toggle/i.test(trimmed);
            const shortcutMatch = trimmed.match(/\(([^)]+)\)$/);
            const shortcut = shortcutMatch ? ' (' + shortcutMatch[1] + ')' : '';
            return leadingSpace + (hasToggle ? '切换自动换行' : '自动换行') + shortcut + trailingSpace;
        }
        if (/^(?:Toggle\s+)?Soft\s+Wrap(?:p?ing)?(?:\s*\([^)]*\))?$/i.test(trimmed)) {
            const hasToggle = /^toggle/i.test(trimmed);
            const shortcutMatch = trimmed.match(/\(([^)]+)\)$/);
            const shortcut = shortcutMatch ? ' (' + shortcutMatch[1] + ')' : '';
            return leadingSpace + (hasToggle ? '切换软换行' : '软换行') + shortcut + trailingSpace;
        }

        // Refresh / Reload Preview (icon ↻)
        if (/^(?:Refresh|Reload)(?:\s+(?:Preview|Artifact|View))?(?:\s*\([^)]*\))?$/i.test(trimmed)) {
            const isReload = /^reload/i.test(trimmed);
            const hasPreview = /preview/i.test(trimmed);
            const hasArtifact = /artifact/i.test(trimmed);
            const shortcutMatch = trimmed.match(/\(([^)]+)\)$/);
            const shortcut = shortcutMatch ? ' (' + shortcutMatch[1] + ')' : '';
            let text = '刷新';
            if (isReload) text = '重新加载';
            if (hasPreview) text += '预览';
            if (hasArtifact) text += '工件';
            return leadingSpace + text + shortcut + trailingSpace;
        }

        // Outline / Table of Contents (icon ≡:)
        if (/^(?:(?:Show|Hide|Toggle)\s+)?(?:Document\s+)?Outline(?:\s*\([^)]*\))?$/i.test(trimmed)) {
            const isShow = /^show/i.test(trimmed);
            const isHide = /^hide/i.test(trimmed);
            const isToggle = /^toggle/i.test(trimmed);
            const shortcutMatch = trimmed.match(/\(([^)]+)\)$/);
            const shortcut = shortcutMatch ? ' (' + shortcutMatch[1] + ')' : '';
            let prefix = '';
            if (isShow) prefix = '显示';
            else if (isHide) prefix = '隐藏';
            else if (isToggle) prefix = '切换';
            return leadingSpace + (prefix ? prefix + '大纲' : '大纲') + shortcut + trailingSpace;
        }
        if (/^(?:(?:Show|Hide|Toggle)\s+)?Table\s+of\s+Contents(?:\s*\([^)]*\))?$/i.test(trimmed)) {
            const isShow = /^show/i.test(trimmed);
            const isHide = /^hide/i.test(trimmed);
            const isToggle = /^toggle/i.test(trimmed);
            const shortcutMatch = trimmed.match(/\(([^)]+)\)$/);
            const shortcut = shortcutMatch ? ' (' + shortcutMatch[1] + ')' : '';
            let prefix = '';
            if (isShow) prefix = '显示';
            else if (isHide) prefix = '隐藏';
            else if (isToggle) prefix = '切换';
            return leadingSpace + (prefix ? prefix + '目录' : '目录') + shortcut + trailingSpace;
        }

        // More options / More actions (icon ⋮)
        if (/^More\s+(?:Actions|Options)$/i.test(trimmed)) {
            const isActions = /actions/i.test(trimmed);
            return leadingSpace + (isActions ? '更多操作' : '更多选项') + trailingSpace;
        }


        // === Batch 16: Model Popover, Paid Pro, Thinking Effort & Screenshots Hardening ===
        // 1. Paid Pro badge & plan tiers
        if (/^Paid\s+Pro$/i.test(trimmed)) {
            return leadingSpace + '付费 Pro' + trailingSpace;
        }
        if (/^Free\s+Tier$/i.test(trimmed)) {
            return leadingSpace + '免费层级' + trailingSpace;
        }
        if (/^(?:Paid\s+)?(?:Pro|Ultra)\s+Plan$/i.test(trimmed)) {
            return leadingSpace + trimmed.replace(/Paid\s+/i, '付费 ').replace(/Pro\s+Plan/i, 'Pro 方案').replace(/Ultra\s+Plan/i, 'Ultra 方案') + trailingSpace;
        }

        // 2. Thinking Effort & Submenu Levels
        if (/^(?:Thinking\s+(?:Effort|Level|Budget)|Reasoning\s+Budget)$/i.test(trimmed)) {
            const hasEffort = /effort/i.test(trimmed);
            const hasLevel = /level/i.test(trimmed);
            if (hasLevel) return leadingSpace + '思考级别' + trailingSpace;
            if (hasEffort) return leadingSpace + '思考力度' + trailingSpace;
            return leadingSpace + '思考预算' + trailingSpace;
        }
        if (/^Max\s+reasoning\s+tokens$/i.test(trimmed)) {
            return leadingSpace + '最大推理 Token' + trailingSpace;
        }
        if (/^Reasoning\s+tokens$/i.test(trimmed)) {
            return leadingSpace + '推理 Token' + trailingSpace;
        }
        // Submenu items like "Gemini 4 Hydrogen (Low)"
        if (/^(Gemini\s+4\s+(?:Hydrogen|Carbon|Argon|Neon)|Gemini\s+3\.8\s+Flash)\s*\((Low|Medium|High|XHigh|Max|Off)\)$/i.test(trimmed)) {
            const m = trimmed.match(/^(Gemini\s+[0-9.]+\s+[A-Za-z]+)\s*\((Low|Medium|High|XHigh|Max|Off)\)$/i);
            if (m) {
                const model = m[1];
                const level = m[2].toLowerCase();
                const levelMap = { 'low': '低', 'medium': '中', 'high': '高', 'xhigh': '极高', 'max': '最大', 'off': '关闭' };
                return leadingSpace + `${model} (${levelMap[level] || m[2]})` + trailingSpace;
            }
        }

        // 3. Model Descriptions & Tooltips
        if (/^Our most capable model for general-purpose agentic reasoning/i.test(trimmed)) {
            return leadingSpace + '面向通用智能体推理、多模态任务与复杂工作流的旗舰大模型。' + trailingSpace;
        }
        if (/^Fast,?\s*versatile model for everyday tasks/i.test(trimmed)) {
            return leadingSpace + '快速而全能的模型，适用于日常任务、高频工具调用与快速代码生成。' + trailingSpace;
        }
        if (/^Anthropic['\u2019]s advanced model with extended thinking/i.test(trimmed)) {
            return leadingSpace + 'Anthropic 的高阶推理模型，具备深度思考能力，专为高难度问题求解与复杂编程设计。' + trailingSpace;
        }
        if (/^Anthropic['\u2019]s most powerful reasoning model/i.test(trimmed)) {
            return leadingSpace + 'Anthropic 性能最强悍的推理模型，专为大规模系统架构、深度分析与顶层规划设计。' + trailingSpace;
        }
        if (/^Open-weight 120B parameter model/i.test(trimmed)) {
            return leadingSpace + '开源 120B 参数大模型，针对复杂指令遵循、代码编写与智能体工作流全面优化。' + trailingSpace;
        }
        if (/^High-performance reasoning model designed for complex agentic/i.test(trimmed)) {
            return leadingSpace + '高性能推理模型，专为复杂智能体任务与深度逻辑校验设计。' + trailingSpace;
        }
        if (/^Balanced workhorse model offering optimal speed/i.test(trimmed)) {
            return leadingSpace + '均衡型主力模型，兼顾极致响应速度、推理深度与多步工具执行能力。' + trailingSpace;
        }
        if (/^Specialized multi-agent orchestrator model/i.test(trimmed)) {
            return leadingSpace + '轻量敏捷的智能体编排模型，适用于高速并发任务执行与工具调度。' + trailingSpace;
        }
        if (/^Available on (?:paid )?Pro and Ultra plans\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '仅适用于付费 Pro 及 Ultra 订阅方案。' : '仅适用于付费 Pro 及 Ultra 订阅方案') + trailingSpace;
        }
        if (/^Available to (?:paid )?Pro and Ultra (?:plan )?subscribers\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '仅面向付费 Pro 及 Ultra 订阅用户开放。' : '仅面向付费 Pro 及 Ultra 订阅用户开放') + trailingSpace;
        }
        if (/^This model will be deprecated soon\.?\s*Please migrate to Gemini 4 models\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '此模型即将下线，请尽快迁移至 Gemini 4 系列模型。' : '此模型即将下线，请尽快迁移至 Gemini 4 系列模型') + trailingSpace;
        }
        if (/^Select a model to use for this conversation\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '选择当前对话使用的模型。' : '选择当前对话使用的模型') + trailingSpace;
        }

        // 4. Image 1: Local Checkout & Select Environment
        if (/^Local\s+Checkout$/i.test(trimmed)) {
            return leadingSpace + '本地检出' + trailingSpace;
        }
        if (/^Select\s+Environment(?:\s*\((?:Ctrl|⌘|Cmd)\s*\+\s*[\.·]\))?$/i.test(trimmed)) {
            const hasShortcut = /\((?:Ctrl|⌘|Cmd)\s*\+\s*[\.·]\)/i.test(trimmed);
            return leadingSpace + (hasShortcut ? '选择环境 (Ctrl+.)' : '选择环境') + trailingSpace;
        }
        if (trimmed.includes('Local Checkout') && trimmed.includes('Select Environment')) {
            return leadingSpace + trimmed.replace(/Local\s+Checkout/gi, '本地检出').replace(/Select\s+Environment/gi, '选择环境') + trailingSpace;
        }

        // 5. Image 2: Input Box & Message Key
        if (/^Input\s+Box$/i.test(trimmed)) {
            return leadingSpace + '输入框' + trailingSpace;
        }
        if (/^Choose\s+which\s+key\s+sends\s+a\s+message\s+in\s+the\s+(?:chat\s+|prompt\s+)?composer\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '选择在聊天输入框中发送消息的按键。' : '选择在聊天输入框中发送消息的按键') + trailingSpace;
        }

        // 6. Image 3: Insert into main conversation
        if (/^Insert\s+into\s+(?:the\s+)?main\s+conversation\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '插入到主对话。' : '插入到主对话') + trailingSpace;
        }

        // 7. Image 4: Select a folder
        if (/^Select\s+a\s+(?:folder|directory)\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '选择文件夹。' : '选择文件夹') + trailingSpace;
        }

        // 8. Image 5: SSH Host & Tooltip
        if (/^SSH\s+Host(?:\.{3}|\u2026)?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.includes('…') ? 'SSH 主机…' : 'SSH 主机...') + trailingSpace;
        }
        if (/^Create\s+a\s+project\s+on\s+a\s+machine\s+you\s+reach\s+over\s+SSH\.\s*It\s+opens\s+in\s+that\s+host(?:'s|\u2019s)\s+own\s+window\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '在通过 SSH 连接的机器上创建项目。将在该主机专属的独立窗口中打开。' : '在通过 SSH 连接的机器上创建项目。将在该主机专属的独立窗口中打开') + trailingSpace;
        }

        // 9. Image 6: Custom Order, Display, Auto Pin, Archived Only
        if (/^Custom\s+Order(?:\s*([>›]))?$/i.test(trimmed)) {
            const arrow = trimmed.match(/[>›]/);
            return leadingSpace + (arrow ? '自定义排序 ' + arrow[0] : '自定义排序') + trailingSpace;
        }
        if (/^Display(?:\s*([>›]))?$/i.test(trimmed)) {
            const arrow = trimmed.match(/[>›]/);
            return leadingSpace + (arrow ? '显示 ' + arrow[0] : '显示') + trailingSpace;
        }
        if (/^Auto[- ]?Pin$/i.test(trimmed)) {
            return leadingSpace + '自动置顶' + trailingSpace;
        }
        if (/^(?:Show\s+)?Archived\s+Only$/i.test(trimmed)) {
            return leadingSpace + (trimmed.toLowerCase().startsWith('show') ? '仅显示已归档' : '仅已归档') + trailingSpace;
        }

        // 10. Image 7: Decorations (Git Subtitle)
        if (/^Decorations?$/i.test(trimmed)) {
            return leadingSpace + '状态徽标' + trailingSpace;
        }


        // === Batch 17: v2.37.0 Upgrade Prompts, Usage Quotas, Marketplace Policy & Swarm ===
        if (/^Upgrade$/i.test(trimmed)) {
            return leadingSpace + '升级' + trailingSpace;
        }
        if (/^Upgrade\s+Plan$/i.test(trimmed)) {
            return leadingSpace + '升级方案' + trailingSpace;
        }
        if (/^Upgrade\s+Now$/i.test(trimmed)) {
            return leadingSpace + '立即升级' + trailingSpace;
        }
        if (/^Upgrade\s+to\s+(.+)$/i.test(trimmed)) {
            const m = trimmed.match(/^Upgrade\s+to\s+(.+)$/i);
            if (m) return leadingSpace + `升级至 ${m[1]}` + trailingSpace;
        }
        if (/^Current\s+plan[:：]?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith(':') || trimmed.endsWith('：') ? '当前方案：' : '当前方案') + trailingSpace;
        }
        if (/^Current\s+plan[:：]\s*(.+)$/i.test(trimmed)) {
            const m = trimmed.match(/^Current\s+plan[:：]\s*(.+)$/i);
            if (m) return leadingSpace + `当前方案：${m[1]}` + trailingSpace;
        }
        if (/^Not\s+included\s+in\s+your\s+(?:current\s+)?plan\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '未包含在您当前的订阅方案中。' : '未包含在当前方案中') + trailingSpace;
        }
        if (/^View\s+Usage$/i.test(trimmed)) {
            return leadingSpace + '查看用量' + trailingSpace;
        }
        if (/^(\d+(?:\.\d+)?%)\s+(?:remaining|left)\.?$/i.test(trimmed)) {
            const m = trimmed.match(/^(\d+(?:\.\d+)?%)\s+(?:remaining|left)\.?$/i);
            if (m) return leadingSpace + `剩余 ${m[1]}` + trailingSpace;
        }
        if (/^(?:Quota\s+)?[Rr]unning\s+low\.?$/i.test(trimmed)) {
            const hasQuota = /quota/i.test(trimmed);
            return leadingSpace + (hasQuota ? '额度即将耗尽' : '即将耗尽') + trailingSpace;
        }
        if (/^Try\s+again$/i.test(trimmed)) {
            return leadingSpace + '重试' + trailingSpace;
        }
        if (/^(?:The\s+)?Marketplace\s+(?:is\s+)?disabled\s+by\s+(?:your\s+)?organization(?:\s+administrator)?\.?$/i.test(trimmed)) {
            return leadingSpace + '应用市场已被您的组织管理员禁用。' + trailingSpace;
        }
        if (/^Reconnecting(?:\.{3}|\u2026)?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.includes('…') ? '正在重连…' : (trimmed.includes('...') ? '正在重连...' : '正在重连')) + trailingSpace;
        }
        if (/^Live$/i.test(trimmed)) {
            return leadingSpace + '实时连接' + trailingSpace;
        }


        // === Batch 18: v2.38.0 Continuing Automations, Privacy Toggle, Quota Indicator, Cookies & Frost ===
        if (/^Runs\s+in$/i.test(trimmed)) {
            return leadingSpace + '运行对话' + trailingSpace;
        }
        if (/^Same\s+conversation\s+each\s+run$/i.test(trimmed)) {
            return leadingSpace + '每次均在同一对话中继续' + trailingSpace;
        }
        if (/^New\s+conversation\s+each\s+run$/i.test(trimmed)) {
            return leadingSpace + '每次均新建对话' + trailingSpace;
        }
        if (/^Hide\s+name\s+and\s+email$/i.test(trimmed)) {
            return leadingSpace + '隐藏姓名和邮箱' + trailingSpace;
        }
        if (/^Mask\s+your\s+display\s+name,\s*email\s+address,?\s+and\s+profile\s+photo/i.test(trimmed)) {
            return leadingSpace + '在屏幕共享或直播时隐藏您的显示名称、电子邮箱和头像。' + trailingSpace;
        }
        if (/^(?:Message\s+box\s+)?context\s+(?:and|&)\s+quota\s+indicator$/i.test(trimmed)) {
            const hasBox = /^message\s+box/i.test(trimmed);
            return leadingSpace + (hasBox ? '输入框上下文与配额指示器' : '上下文与配额指示器') + trailingSpace;
        }
        if (/^Show\s+context\s+(?:and|&)\s+quota\s+indicator$/i.test(trimmed)) {
            return leadingSpace + '显示上下文与配额指示器' + trailingSpace;
        }
        if (/^Clear\s+all\s+(?:built-in\s+)?browser\s+data$/i.test(trimmed)) {
            return leadingSpace + '清除所有内置浏览器数据' + trailingSpace;
        }
        if (/^Clear\s+cookies$/i.test(trimmed)) {
            return leadingSpace + '清除 Cookie' + trailingSpace;
        }
        if (/^Manage\s+cookies$/i.test(trimmed)) {
            return leadingSpace + '管理 Cookie' + trailingSpace;
        }
        if (/^Import\s+(?:cookies\s+)?from\s+Chrome$/i.test(trimmed)) {
            return leadingSpace + '从 Chrome 导入 Cookie' + trailingSpace;
        }
        if (/^(?:Clear|Delete)\s+cookies\s+for\s+(.+)$/i.test(trimmed)) {
            const m = trimmed.match(/^(?:Clear|Delete)\s+cookies\s+for\s+(.+)$/i);
            if (m) return leadingSpace + `清除 ${m[1]} 的 Cookie` + trailingSpace;
        }
        if (/^(\d+)\s+cookies?$/i.test(trimmed)) {
            const m = trimmed.match(/^(\d+)\s+cookies?$/i);
            if (m) return leadingSpace + `${m[1]} 个 Cookie` + trailingSpace;
        }
        if (/^(\d+)\s+sites?$/i.test(trimmed)) {
            const m = trimmed.match(/^(\d+)\s+sites?$/i);
            if (m) return leadingSpace + `${m[1]} 个站点` + trailingSpace;
        }
        if (/^Frost\s+(?:and|&)\s+Snow\s+Dust$/i.test(trimmed)) {
            return leadingSpace + '冰霜与雪尘特效' + trailingSpace;
        }
        if (/^Hide\s+snow$/i.test(trimmed)) {
            return leadingSpace + '隐藏飘雪' + trailingSpace;
        }
        if (/^Send\s+Immediately$/i.test(trimmed)) {
            return leadingSpace + '立即发送' + trailingSpace;
        }
        if (/^Queued\s+Messages$/i.test(trimmed)) {
            return leadingSpace + '排队消息' + trailingSpace;
        }
        if (/^Sends?\s+after\s+(?:the\s+)?current\s+tool\s+call\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '在当前工具调用结束后发送。' : '在当前工具调用结束后发送') + trailingSpace;
        }
        if (/^Showing\s+(\d+)\s+of\s+(\d+)(?:\s+files?)?$/i.test(trimmed)) {
            const m = trimmed.match(/^Showing\s+(\d+)\s+of\s+(\d+)(?:\s+files?)?$/i);
            if (m) return leadingSpace + `已显示 ${m[1]} / ${m[2]}` + trailingSpace;
        }
        if (/^Reconnect$/i.test(trimmed)) {
            return leadingSpace + '重新连接' + trailingSpace;
        }
        if (/^Disconnect$/i.test(trimmed)) {
            return leadingSpace + '断开连接' + trailingSpace;
        }
        if (/^Rate\s+(?:this|the)\s+call$/i.test(trimmed) || /^How\s+was\s+this\s+call\??$/i.test(trimmed)) {
            return leadingSpace + '评价本次语音通话' + trailingSpace;
        }

        // === Batch 19: Settings - Appearance Page Complete Localization ===
        // 1. Font & Seasonal touches
        if (/^System\s+UI$/i.test(trimmed)) {
            return leadingSpace + '系统 UI' + trailingSpace;
        }
        if (/^Appears\s+larger\s+on\s+mobile$/i.test(trimmed)) {
            return leadingSpace + '在移动设备上显示更大' + trailingSpace;
        }
        if (/^Seasonal\s+touches$/i.test(trimmed)) {
            return leadingSpace + '节日氛围装饰' + trailingSpace;
        }
        if (/^Small\s+holiday\s+details\s+through\s+Jan\s+1\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '在 1 月 1 日前展示节日小彩蛋细节。' : '在 1 月 1 日前展示节日小彩蛋细节') + trailingSpace;
        }

        // 2. Theme Presets, Color Pickers, Contrast Warning & Code Preview
        if (/^Legacy\s+Light$/i.test(trimmed)) {
            return leadingSpace + '经典浅色' + trailingSpace;
        }
        if (/^Legacy\s+Dark$/i.test(trimmed)) {
            return leadingSpace + '经典深色' + trailingSpace;
        }
        if (/^Reset\s+to\s+preset$/i.test(trimmed)) {
            return leadingSpace + '重置为预设' + trailingSpace;
        }
        if (/^From\s+a\s+plugin$/i.test(trimmed)) {
            return leadingSpace + '来自插件' + trailingSpace;
        }
        if (/^,\s*from\s+a\s+plugin$/i.test(trimmed)) {
            return leadingSpace + '，来自插件' + trailingSpace;
        }
        if (/^(Background|Foreground|Accent)\s+color\s+picker$/i.test(trimmed)) {
            const cMap = { 'background': '背景颜色选择器', 'foreground': '前景颜色选择器', 'accent': '强调色选择器' };
            const key = trimmed.split(/\s+/)[0].toLowerCase();
            return leadingSpace + (cMap[key] || '颜色选择器') + trailingSpace;
        }
        if (/^Low\s+contrast\s+ratio\s*\(([\d.]+:1)\)\.\s*Text\s+may\s+be\s+hard\s+to\s+read\.?$/i.test(trimmed)) {
            const m = trimmed.match(/^Low\s+contrast\s+ratio\s*\(([\d.]+:1)\)\.\s*Text\s+may\s+be\s+hard\s+to\s+read\.?$/i);
            if (m) {
                return leadingSpace + `低对比度 (${m[1]})，文本可能难以阅读` + (trimmed.endsWith('.') ? '。' : '') + trailingSpace;
            }
        }
        if (/^Code\s+Preview$/i.test(trimmed)) {
            return leadingSpace + '代码预览' + trailingSpace;
        }

        // 3. Appearance -> Advanced Settings (Chat Layout, Terminal, Accessibility)
        if (/^Chat\s+Layout$/i.test(trimmed)) {
            return leadingSpace + '对话布局' + trailingSpace;
        }
        if (/^Markdown\s+artifact\s+width$/i.test(trimmed)) {
            return leadingSpace + 'Markdown 生成物宽度' + trailingSpace;
        }
        if (/^Configure\s+the\s+default\s+width\s+of\s+markdown\s+artifacts\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '配置 Markdown 生成物的默认宽度。' : '配置 Markdown 生成物的默认宽度') + trailingSpace;
        }
        if (/^Show\s+how\s+full\s+the\s+context\s+window\s+is\s+next\s+to\s+the\s+send\s+button/i.test(trimmed)) {
            return leadingSpace + '在发送按钮旁显示上下文窗口的占用比例。点击可查看详细构成及您的模型配额。' + trailingSpace;
        }
        if (/^Terminal\s+placement$/i.test(trimmed)) {
            return leadingSpace + '终端显示位置' + trailingSpace;
        }
        if (/^Choose\s+where\s+terminal\s+sessions\s+appear\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '选择终端会话显示的位置。' : '选择终端会话显示的位置') + trailingSpace;
        }
        if (/^Bottom\s+Panel$/i.test(trimmed)) {
            return leadingSpace + '底部面板' + trailingSpace;
        }
        if (/^Custom\s+context\s+menus$/i.test(trimmed)) {
            return leadingSpace + '自定义右键菜单' + trailingSpace;
        }
        if (/^Replace\s+the\s+default\s+browser\s+right-click\s+menu\s+with\s+quick\s+actions\.?$/i.test(trimmed)) {
            return leadingSpace + (trimmed.endsWith('.') ? '使用快捷操作菜单替代浏览器默认右键菜单。' : '使用快捷操作菜单替代浏览器默认右键菜单') + trailingSpace;
        }

        // 4. Related links, Admin-disabled options & Settings Search
        if (/^Pick\s+one\s+of\s+these\s+themes\s+under\s+Preset\s+in\s+Settings\s*>\s*Appearance\.?$/i.test(trimmed)) {
            return leadingSpace + '请在 设置 > 外观 的“预设”中选择以下主题之一' + (trimmed.endsWith('.') ? '。' : '') + trailingSpace;
        }
        if (/^Open\s+Appearance$/i.test(trimmed)) {
            return leadingSpace + '打开外观设置' + trailingSpace;
        }
        if (/^(.+?)\s*\(disabled\s+by\s+admin\)$/i.test(trimmed)) {
            const m = trimmed.match(/^(.+?)\s*\(disabled\s+by\s+admin\)$/i);
            if (m) {
                const inner = m[1].trim();
                const trInner = translateText(inner);
                return leadingSpace + `${(trInner && trInner.trim()) || inner} (管理员已禁用)` + trailingSpace;
            }
        }
        if (/^(\d+)\s+results?$/i.test(trimmed)) {
            const m = trimmed.match(/^(\d+)\s+results?$/i);
            if (m) return leadingSpace + `${m[1]} 个结果` + trailingSpace;
        }
        if (/^No\s+settings\s+match\s+["']?$/i.test(trimmed)) {
            return leadingSpace + '未找到匹配 “' + trailingSpace;
        }
        if (/^Clear\s+search$/i.test(trimmed)) {
            return leadingSpace + '清除搜索' + trailingSpace;
        }
        if (/^Settings\s+search\s+results$/i.test(trimmed)) {
            return leadingSpace + '设置搜索结果' + trailingSpace;
        }
        // Settings search breadcrumbs like "Appearance › Chat Layout"
        if (/^([^›\n]{2,30})\s*\u203a\s*([^›\n]{2,40})$/.test(trimmed)) {
            const m = trimmed.match(/^([^›\n]{2,30})\s*\u203a\s*([^›\n]{2,40})$/);
            if (m) {
                const leftTr = translateText(m[1].trim());
                const rightTr = translateText(m[2].trim());
                if ((leftTr && leftTr.trim() !== m[1].trim()) || (rightTr && rightTr.trim() !== m[2].trim())) {
                    return leadingSpace + `${(leftTr && leftTr.trim()) || m[1].trim()} \u203a ${(rightTr && rightTr.trim()) || m[2].trim()}` + trailingSpace;
                }
            }
        }

        return null;
    }

    function translateAttributes(el) {
        if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
        const attrs = ['title', 'aria-label', 'data-tooltip', 'placeholder', 'data-placeholder', 'aria-placeholder', 'data-ph', 'data-empty-text', 'data-text'];
        for (let i = 0; i < attrs.length; i++) {
            const attr = attrs[i];
            if (el.hasAttribute(attr)) {
                const val = el.getAttribute(attr);
                if (val) {
                    const trans = translateText(val);
                    if (trans !== null && val !== trans) {
                        el.setAttribute(attr, trans);
                    }
                }
            }
        }
    }

    function observeShadow(root) {
        if (!root || root.__i18n_observed) return;
        root.__i18n_observed = true;
        try {
            translateNode(root);
            const shadowObs = new MutationObserver((mutations) => {
                for (let i = 0; i < mutations.length; i++) {
                    const mutation = mutations[i];
                    if (mutation.type === 'childList') {
                        for (let j = 0; j < mutation.addedNodes.length; j++) {
                            translateNode(mutation.addedNodes[j]);
                        }
                    } else if (mutation.type === 'characterData') {
                        const target = mutation.target;
                        if (!target || shouldSkipTranslation(target)) continue;
                        const currentVal = target.nodeValue;
                        if (!currentVal) continue;
                        const translated = translateText(currentVal);
                        if (translated !== null && currentVal !== translated) {
                            target.nodeValue = translated;
                        }
                    } else if (mutation.type === 'attributes') {
                        const target = mutation.target;
                        if (!target) continue;
                        translateAttributes(target);
                    }
                }
            });
            shadowObs.observe(root, {
                childList: true,
                subtree: true,
                characterData: true,
                attributes: true,
                attributeFilter: ['title', 'aria-label', 'data-tooltip', 'placeholder', 'data-placeholder', 'aria-placeholder', 'data-ph', 'data-empty-text', 'data-text']
            });
        } catch (_) {}
    }

    try {
        if (typeof Element !== 'undefined' && Element.prototype && Element.prototype.attachShadow) {
            const origAttachShadow = Element.prototype.attachShadow;
            Element.prototype.attachShadow = function(init) {
                const shadow = origAttachShadow.call(this, init);
                observeShadow(shadow);
                return shadow;
            };
        }
    } catch (_) {}

    try {
        if (typeof HTMLInputElement !== 'undefined' && HTMLInputElement.prototype) {
            const origInpPh = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'placeholder');
            if (origInpPh && origInpPh.set) {
                Object.defineProperty(HTMLInputElement.prototype, 'placeholder', {
                    get: origInpPh.get,
                    set: function(val) {
                        const tr = (typeof val === 'string' && typeof translateText === 'function') ? (translateText(val) || val) : val;
                        return origInpPh.set.call(this, tr);
                    },
                    configurable: true,
                    enumerable: true
                });
            }
        }
        if (typeof HTMLTextAreaElement !== 'undefined' && HTMLTextAreaElement.prototype) {
            const origTaPh = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'placeholder');
            if (origTaPh && origTaPh.set) {
                Object.defineProperty(HTMLTextAreaElement.prototype, 'placeholder', {
                    get: origTaPh.get,
                    set: function(val) {
                        const tr = (typeof val === 'string' && typeof translateText === 'function') ? (translateText(val) || val) : val;
                        return origTaPh.set.call(this, tr);
                    },
                    configurable: true,
                    enumerable: true
                });
            }
        }
    } catch (_) {}

    function checkAndTranslateAutomationBanner(el) {
        if (!el || !el.textContent || !/This project was created for the/i.test(el.textContent)) {
            return false;
        }
        const textNodes = [];
        for (let i = 0; i < el.childNodes.length; i++) {
            const c = el.childNodes[i];
            if (c.nodeType === Node.TEXT_NODE && c.nodeValue && c.nodeValue.trim()) {
                textNodes.push(c);
            }
        }
        if (textNodes.length > 0) {
            for (let i = 0; i < textNodes.length; i++) {
                const tn = textNodes[i];
                if (/This project was created for the/i.test(tn.nodeValue)) {
                    tn.nodeValue = tn.nodeValue.replace(/This project was created for the/gi, '此项目是为');
                }
                if (/automation and its agents have permissions specific to this automation/i.test(tn.nodeValue)) {
                    tn.nodeValue = tn.nodeValue.replace(/automation and its agents have permissions specific to this automation/gi, '自动化创建的，其智能体拥有专门针对此自动化的权限');
                }
                if (/^\s*automation\s*$/i.test(tn.nodeValue)) {
                    tn.nodeValue = tn.nodeValue.replace(/automation/gi, '自动化');
                }
            }
            return true;
        }
        return false;
    }

    function checkAndTranslateAgentTerminated(el) {
        if (!el || !el.textContent || !/troubleshooting\s+guide/i.test(el.textContent)) {
            return false;
        }
        for (let i = 0; i < el.childNodes.length; i++) {
            const c = el.childNodes[i];
            if (c.nodeType === Node.TEXT_NODE && c.nodeValue) {
                if (/^\s*See our\s*$/i.test(c.nodeValue)) {
                    c.nodeValue = '请参阅我们的 ';
                } else if (/^\s*for more help\.?\s*$/i.test(c.nodeValue)) {
                    c.nodeValue = ' 以获取更多帮助。';
                }
            }
        }
        return true;
    }

    function checkAndTranslateModifiedInElement(el) {
        if (!el || !el.textContent || !/Modified in\s+\d+\s+(?:projects?|workspaces?|conversations?)/i.test(el.textContent)) {
            return false;
        }
        const textNodes = [];
        for (let i = 0; i < el.childNodes.length; i++) {
            const c = el.childNodes[i];
            if (c.nodeType === Node.TEXT_NODE && c.nodeValue && c.nodeValue.trim()) {
                textNodes.push(c);
            }
        }
        if (textNodes.length >= 2) {
            for (let i = 0; i < textNodes.length; i++) {
                const tn = textNodes[i];
                if (/Modified in/i.test(tn.nodeValue)) {
                    tn.nodeValue = tn.nodeValue.replace(/Modified in/gi, '已在');
                }
                if (/projects?/i.test(tn.nodeValue)) {
                    tn.nodeValue = tn.nodeValue.replace(/projects?/gi, '个项目中修改');
                }
                if (/workspaces?/i.test(tn.nodeValue)) {
                    tn.nodeValue = tn.nodeValue.replace(/workspaces?/gi, '个工作区中修改');
                }
                if (/conversations?/i.test(tn.nodeValue)) {
                    tn.nodeValue = tn.nodeValue.replace(/conversations?/gi, '个对话中修改');
                }
            }
            return true;
        }
        return false;
    }

    function translateNode(node) {
        if (!node) return;
        if (node.nodeType === Node.TEXT_NODE) {
            if (shouldSkipTranslation(node)) {
                return;
            }
            const currentVal = node.nodeValue;
            if (!currentVal) return;
            let translated = translateText(currentVal);
            if (translated === null && node.parentElement) {
                try {
                    const p = node.parentElement;
                    if (p.closest('[role="tooltip"], .react-tooltip, .sr-only')) {
                        const t = currentVal.trim();
                        if (/^From\s+(.+)$/.test(t) && t.length <= 60) {
                            translated = currentVal.replace(t, '来自 ' + t.slice(5).trim());
                        } else if (/^,\s*from\s+(.+)$/.test(t) && t.length <= 60) {
                            translated = currentVal.replace(t, '，来自 ' + t.replace(/^,\s*from\s+/, '').trim());
                        }
                    }
                } catch (_) {}
            }
            if (translated !== null && currentVal !== translated) {
                node.nodeValue = translated;
            }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            translateAttributes(node);
            checkAndTranslateAutomationBanner(node);
            checkAndTranslateModifiedInElement(node);
            checkAndTranslateAgentTerminated(node);
            const tag = node.tagName ? node.tagName.toLowerCase() : '';
            if (tag === 'iframe' || tag === 'webview') {
                try {
                    const doc = node.contentDocument || (node.contentWindow && node.contentWindow.document);
                    if (doc && doc.body) {
                        translateNode(doc.body);
                    }
                    node.addEventListener('load', () => {
                        try {
                            const d = node.contentDocument || (node.contentWindow && node.contentWindow.document);
                            if (d && d.body) {
                                translateNode(d.body);
                            }
                        } catch (_) {}
                    }, { once: true });
                } catch (_) {}
            }
            if (node.shadowRoot) {
                try {
                    observeShadow(node.shadowRoot);
                } catch (_) {}
            }
            if (shouldSkipElement(node)) {
                return;
            }
            for (let child = node.firstChild; child; child = child.nextSibling) {
                translateNode(child);
            }
        }
    }

    const observer = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i++) {
            const mutation = mutations[i];
            if (mutation.type === 'childList') {
                for (let j = 0; j < mutation.addedNodes.length; j++) {
                    translateNode(mutation.addedNodes[j]);
                }
            } else if (mutation.type === 'characterData') {
                const target = mutation.target;
                if (!target || shouldSkipTranslation(target)) continue;
                const currentVal = target.nodeValue;
                if (!currentVal) continue;
                const translated = translateText(currentVal);
                if (translated !== null && currentVal !== translated) {
                    target.nodeValue = translated;
                }
            } else if (mutation.type === 'attributes') {
                const target = mutation.target;
                if (!target) continue;
                translateAttributes(target);
            }
        }
    });

    function startTranslation() {
        loadDynamicRules();
        if (!document.body) {
            window.addEventListener('DOMContentLoaded', startTranslation, { once: true });
            return;
        }
        translateNode(document.body);
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['title', 'aria-label', 'data-tooltip', 'placeholder', 'data-placeholder', 'aria-placeholder', 'data-ph', 'data-empty-text', 'data-text']
        });
    }

    try {
        window.addEventListener('focus', () => {
            loadDynamicRules();
            if (document.body) {
                translateNode(document.body);
            }
        });
    } catch (_) {}

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startTranslation, { once: true });
    } else {
        startTranslation();
    }
})();
