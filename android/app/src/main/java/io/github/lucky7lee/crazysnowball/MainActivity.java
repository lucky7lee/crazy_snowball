package io.github.lucky7lee.crazysnowball;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.IntentSender;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;

/**
 * Crazy Snowball — Production Android Wrapper Activity (Ad-Free Closed Testing Build)
 * - Android 15/16 (targetSdk 36) Edge-to-Edge WindowInsets & Display Cutout safe padding
 * - Android 13-16 Predictive Back (OnBackInvokedCallback) + legacy onBackPressed support
 * - Clean native AlertDialogs for JS confirm/alert (hides internal appassets URL)
 * - Permanent Dual Automatic Update Checking (Google Play IMMEDIATE + remote version.json)
 */
public class MainActivity extends Activity {

    private static final String APP_START_URL = "https://appassets.androidplatform.net/assets/index.html";
    private static final String VERSION_CHECK_URL = "https://lucky7lee.github.io/crazy_snowball/version.json";
    private static final String FALLBACK_RELEASE_URL = "https://github.com/lucky7lee/crazy_snowball/releases/tag/latest-apk";
    private static final int REQ_CODE_PLAY_UPDATE = 2048;

    private WebView webView;
    private AppUpdateManager appUpdateManager;
    private Object backInvokedCallback; // OnBackInvokedCallback on API 33+ (stored as Object for minSdk 24 safety)
    private boolean updatePromptHandledThisSession = false;
    private long lastBackPressTime = 0;
    private String appLang = "en";

    private String getLocalizedMsg(String key) {
        if ("ko".equals(appLang)) {
            if ("back_exit".equals(key)) return "뒤로 버튼을 한 번 더 누르면 게임을 종료합니다.";
            if ("update_title".equals(key)) return "새 버전 업데이트 안내";
            if ("update_body".equals(key)) return "크레이지 스노우볼의 새로운 버전이 출시되었습니다! 지금 업데이트를 받고 게임을 진행할까요?";
            if ("update_go".equals(key)) return "지금 업데이트";
            if ("update_later".equals(key)) return "나중에";
            if ("btn_ok".equals(key)) return "확인";
            if ("btn_cancel".equals(key)) return "취소";
        } else if ("es".equals(appLang)) {
            if ("back_exit".equals(key)) return "Pulsa Atrás otra vez para salir del juego.";
            if ("update_title".equals(key)) return "Nueva actualización disponible";
            if ("update_body".equals(key)) return "¡Hay una nueva versión de Crazy Snowball disponible! ¿Quieres actualizar ahora antes de jugar?";
            if ("update_go".equals(key)) return "Actualizar ahora";
            if ("update_later".equals(key)) return "Más tarde";
            if ("btn_ok".equals(key)) return "Aceptar";
            if ("btn_cancel".equals(key)) return "Cancelar";
        } else {
            if ("back_exit".equals(key)) return "Press Back again to exit the game.";
            if ("update_title".equals(key)) return "New Update Available";
            if ("update_body".equals(key)) return "A newer version of Crazy Snowball is available! Would you like to update now before playing?";
            if ("update_go".equals(key)) return "Update Now";
            if ("update_later".equals(key)) return "Later";
            if ("btn_ok".equals(key)) return "OK";
            if ("btn_cancel".equals(key)) return "Cancel";
        }
        return "";
    }

    private void initDefaultAppLanguage() {
        try {
            String lang = Locale.getDefault().getLanguage();
            if (lang != null) {
                String lower = lang.toLowerCase(Locale.ROOT);
                if (lower.startsWith("ko")) appLang = "ko";
                else if (lower.startsWith("es")) appLang = "es";
                else appLang = "en";
            }
        } catch (Exception ignored) {
            appLang = "en";
        }
    }

    private boolean isInstalledFromGooglePlay() {
        try {
            String installer = getPackageManager().getInstallerPackageName(getPackageName());
            return "com.android.vending".equals(installer);
        } catch (Exception ignored) {
            return false;
        }
    }

    private void openUpdateTarget(String directUrlOverride) {
        final String pkg = getPackageName();
        if (directUrlOverride != null && !directUrlOverride.isEmpty() && !isInstalledFromGooglePlay()) {
            try {
                Intent directIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(directUrlOverride));
                directIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(directIntent);
                return;
            } catch (Exception ignored) {
            }
        }
        try {
            Intent marketIntent = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pkg));
            marketIntent.setPackage("com.android.vending");
            marketIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(marketIntent);
        } catch (Exception e1) {
            try {
                String fallback = (directUrlOverride != null && !directUrlOverride.isEmpty())
                        ? directUrlOverride
                        : "https://play.google.com/store/apps/details?id=" + pkg;
                Intent webIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(fallback));
                webIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(webIntent);
            } catch (Exception ignored) {
            }
        }
    }

    private void showUpdateDialog(final String directUrlOverride) {
        if (isFinishing() || isDestroyed()) return;
        runOnUiThread(() -> {
            if (isFinishing() || isDestroyed()) return;
            try {
                new AlertDialog.Builder(MainActivity.this)
                        .setTitle(getLocalizedMsg("update_title"))
                        .setMessage(getLocalizedMsg("update_body"))
                        .setCancelable(true)
                        .setPositiveButton(getLocalizedMsg("update_go"), (dialog, which) -> openUpdateTarget(directUrlOverride))
                        .setNegativeButton(getLocalizedMsg("update_later"), (dialog, which) -> dialog.dismiss())
                        .show();
            } catch (Exception ignored) {
            }
        });
    }

    private void checkForAppUpdateOnLaunch() {
        try {
            if (appUpdateManager == null) {
                appUpdateManager = AppUpdateManagerFactory.create(this);
            }
            appUpdateManager.getAppUpdateInfo()
                    .addOnSuccessListener(appUpdateInfo -> {
                        if (isFinishing() || isDestroyed()) return;
                        if (appUpdateInfo.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE) {
                            if (updatePromptHandledThisSession) return;
                            updatePromptHandledThisSession = true;
                            if (appUpdateInfo.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
                                try {
                                    appUpdateManager.startUpdateFlowForResult(
                                            appUpdateInfo,
                                            MainActivity.this,
                                            AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build(),
                                            REQ_CODE_PLAY_UPDATE
                                    );
                                } catch (IntentSender.SendIntentException e) {
                                    showUpdateDialog(null);
                                }
                            } else {
                                showUpdateDialog(null);
                            }
                        } else if (!isInstalledFromGooglePlay()) {
                            checkRemoteVersionFallback();
                        }
                    })
                    .addOnFailureListener(e -> checkRemoteVersionFallback());
        } catch (Exception ignored) {
            checkRemoteVersionFallback();
        }
    }

    private void checkRemoteVersionFallback() {
        if (updatePromptHandledThisSession) return;
        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                URL url = new URL(VERSION_CHECK_URL + "?t=" + System.currentTimeMillis());
                conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(4000);
                conn.setReadTimeout(4000);
                conn.setUseCaches(false);
                if (conn.getResponseCode() == 200) {
                    BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream(), "UTF-8"));
                    StringBuilder sb = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        sb.append(line);
                    }
                    reader.close();
                    JSONObject json = new JSONObject(sb.toString());
                    int remoteCode = json.optInt("versionCode", 0);
                    String targetUrl = isInstalledFromGooglePlay()
                            ? json.optString("playStoreUrl", "")
                            : json.optString("apkUrl", FALLBACK_RELEASE_URL);

                    if (remoteCode > BuildConfig.VERSION_CODE && !updatePromptHandledThisSession) {
                        updatePromptHandledThisSession = true;
                        showUpdateDialog(targetUrl);
                    }
                }
            } catch (Exception ignored) {
            } finally {
                if (conn != null) conn.disconnect();
            }
        }).start();
    }

    private void resumeInProgressPlayUpdate() {
        if (appUpdateManager == null) return;
        try {
            appUpdateManager.getAppUpdateInfo().addOnSuccessListener(appUpdateInfo -> {
                if (isFinishing() || isDestroyed()) return;
                if (appUpdateInfo.updateAvailability() == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS) {
                    try {
                        appUpdateManager.startUpdateFlowForResult(
                                appUpdateInfo,
                                MainActivity.this,
                                AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build(),
                                REQ_CODE_PLAY_UPDATE
                        );
                    } catch (IntentSender.SendIntentException ignored) {
                    }
                }
            });
        } catch (Exception ignored) {
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_CODE_PLAY_UPDATE && resultCode != RESULT_OK) {
            showUpdateDialog(null);
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        try {
            requestWindowFeature(Window.FEATURE_NO_TITLE);
        } catch (Exception ignored) {
        }
        super.onCreate(savedInstanceState);
        initDefaultAppLanguage();

        try {
            Window window = getWindow();
            if (window != null) {
                window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                window.setStatusBarColor(Color.parseColor("#152B4A"));
                window.setNavigationBarColor(Color.parseColor("#152B4A"));
                window.getDecorView().setBackgroundColor(Color.parseColor("#152B4A"));
            }
        } catch (Exception ignored) {
        }

        // Root layout with explicit Android 15/16 Edge-to-Edge & Display Cutout safe insets
        FrameLayout rootLayout = new FrameLayout(this);
        rootLayout.setBackgroundColor(Color.parseColor("#152B4A"));
        rootLayout.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            rootLayout.setOnApplyWindowInsetsListener((v, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                        WindowInsets.Type.systemBars()
                                | WindowInsets.Type.displayCutout()
                                | WindowInsets.Type.ime()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
        } else {
            rootLayout.setFitsSystemWindows(true);
        }

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#8FD3FF"));
        webView.setHorizontalScrollBarEnabled(false);
        webView.setVerticalScrollBarEnabled(false);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);

        webView.addJavascriptInterface(new CrazySnowballBridge(), "CrazySnowballAndroid");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (request == null) return null;
                Uri url = request.getUrl();
                if (url != null && "appassets.androidplatform.net".equals(url.getHost())) {
                    String path = url.getPath();
                    if (path != null && path.startsWith("/assets/")) {
                        String assetPath = path.substring("/assets/".length());
                        while (assetPath.startsWith("/")) {
                            assetPath = assetPath.substring(1);
                        }
                        if (assetPath.isEmpty() || assetPath.endsWith("/")) {
                            assetPath = "index.html";
                        }
                        try {
                            InputStream is = getAssets().open(assetPath);
                            String mime = getMimeType(assetPath);
                            String encoding = isBinaryMimeType(mime) ? null : "UTF-8";
                            return new WebResourceResponse(mime, encoding, is);
                        } catch (IOException e) {
                            return new WebResourceResponse("text/plain", "UTF-8", null);
                        }
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (request == null) return false;
                Uri url = request.getUrl();
                if (url != null && "appassets.androidplatform.net".equals(url.getHost())) {
                    return false;
                }
                if (!request.isForMainFrame()) return false;
                if (url != null) {
                    String scheme = url.getScheme();
                    if ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) {
                        try {
                            Intent browserIntent = new Intent(Intent.ACTION_VIEW, url);
                            startActivity(browserIntent);
                        } catch (Exception ignored) {
                        }
                    }
                }
                return true;
            }
        });

        // Clean native branded dialogs for JS confirm/alert (never exposes internal appassets URL!)
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onJsConfirm(WebView view, String url, String message, final JsResult result) {
                if (isFinishing() || isDestroyed()) {
                    result.cancel();
                    return true;
                }
                try {
                    new AlertDialog.Builder(MainActivity.this)
                            .setTitle(getString(R.string.app_name))
                            .setMessage(message)
                            .setCancelable(true)
                            .setPositiveButton(getLocalizedMsg("btn_ok"), (dialog, which) -> result.confirm())
                            .setNegativeButton(getLocalizedMsg("btn_cancel"), (dialog, which) -> result.cancel())
                            .setOnCancelListener(dialog -> result.cancel())
                            .show();
                } catch (Exception e) {
                    result.cancel();
                }
                return true;
            }

            @Override
            public boolean onJsAlert(WebView view, String url, String message, final JsResult result) {
                if (isFinishing() || isDestroyed()) {
                    result.confirm();
                    return true;
                }
                try {
                    new AlertDialog.Builder(MainActivity.this)
                            .setTitle(getString(R.string.app_name))
                            .setMessage(message)
                            .setCancelable(true)
                            .setPositiveButton(getLocalizedMsg("btn_ok"), (dialog, which) -> result.confirm())
                            .setOnCancelListener(dialog -> result.confirm())
                            .show();
                } catch (Exception e) {
                    result.confirm();
                }
                return true;
            }
        });

        rootLayout.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));
        setContentView(rootLayout);

        // Register Android 13-16 Predictive Back callback so Back works reliably on targetSdk 36!
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            OnBackInvokedCallback cb = this::handleBackNavigation;
            backInvokedCallback = cb;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    cb
            );
        }

        // Permanently check for newer app updates on every launch!
        checkForAppUpdateOnLaunch();

        webView.loadUrl(APP_START_URL);
    }

    private static boolean isBinaryMimeType(String mime) {
        if (mime == null) return true;
        return mime.startsWith("image/") || "application/octet-stream".equals(mime);
    }

    private static String getMimeType(String path) {
        String lower = path.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html";
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "application/javascript";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".json") || lower.endsWith(".webmanifest")) return "application/json";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".ico")) return "image/x-icon";
        return "application/octet-stream";
    }

    private void handleBackNavigation() {
        if (webView == null) {
            finish();
            return;
        }
        String currentUrl = webView.getUrl();
        if (currentUrl != null && currentUrl.contains("privacy.html")) {
            if (webView.canGoBack()) {
                webView.goBack();
            } else {
                webView.loadUrl(APP_START_URL);
            }
            return;
        }
        webView.evaluateJavascript(
                "(function(){ return !!(window.handleAndroidBack && window.handleAndroidBack()); })()",
                result -> {
                    if ("true".equals(result)) {
                        return;
                    }
                    long now = System.currentTimeMillis();
                    if (now - lastBackPressTime < 2000) {
                        finish();
                    } else {
                        lastBackPressTime = now;
                        Toast.makeText(
                                MainActivity.this,
                                getLocalizedMsg("back_exit"),
                                Toast.LENGTH_SHORT
                        ).show();
                    }
                }
        );
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        handleBackNavigation();
    }

    public class CrazySnowballBridge {
        @JavascriptInterface
        public boolean isNativeApp() {
            return true;
        }

        @JavascriptInterface
        public boolean isAdMobEnabled() {
            return false;
        }

        @JavascriptInterface
        public int getVersionCode() {
            return BuildConfig.VERSION_CODE;
        }

        @JavascriptInterface
        public String getVersionName() {
            return BuildConfig.VERSION_NAME;
        }

        @JavascriptInterface
        public String getDeviceLanguage() {
            try {
                return Locale.getDefault().toLanguageTag();
            } catch (Exception e) {
                return Locale.getDefault().getLanguage();
            }
        }

        @JavascriptInterface
        public void setAppLanguage(final String lang) {
            if ("ko".equals(lang) || "es".equals(lang) || "en".equals(lang)) {
                appLang = lang;
            } else {
                appLang = "en";
            }
        }

        @JavascriptInterface
        public void checkForUpdateNow() {
            runOnUiThread(() -> {
                updatePromptHandledThisSession = false;
                checkForAppUpdateOnLaunch();
            });
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) {
            try {
                webView.evaluateJavascript("window.SnowAudio && window.SnowAudio.setAppPaused(true);", null);
            } catch (Exception ignored) {
            }
            webView.onPause();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
            try {
                webView.evaluateJavascript("window.SnowAudio && window.SnowAudio.setAppPaused(false);", null);
            } catch (Exception ignored) {
            }
        }
        resumeInProgressPlayUpdate();
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && backInvokedCallback != null) {
            try {
                getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(
                        (OnBackInvokedCallback) backInvokedCallback
                );
            } catch (Exception ignored) {
            }
            backInvokedCallback = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
