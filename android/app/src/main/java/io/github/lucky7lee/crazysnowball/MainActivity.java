package io.github.lucky7lee.crazysnowball;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.IntentSender;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.Toast;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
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
 * Crazy Snowball — Native Android Wrapper Activity
 * Includes:
 * 1) Permanent Dual Automatic Update Check on every launch (Google Play IMMEDIATE + remote version.json)
 * 2) Full Google AdMob Integration:
 *    - Adaptive Banner Ad (dedicated bottom container, never overlaps game UI)
 *    - Interstitial Ad (preloaded, shown at natural match breaks with safe JS callback)
 *    - Rewarded Ad (preloaded, grants 5s Invincible + 5s Unlimited Snowball boost in Single Mode)
 */
public class MainActivity extends Activity {

    private static final String APP_START_URL = "https://appassets.androidplatform.net/assets/index.html";
    private static final String VERSION_CHECK_URL = "https://lucky7lee.github.io/crazy_snowball/version.json";
    private static final String FALLBACK_RELEASE_URL = "https://github.com/lucky7lee/crazy_snowball/releases/tag/latest-apk";
    private static final int REQ_CODE_PLAY_UPDATE = 2048;

    private WebView webView;
    private FrameLayout bannerContainer;
    private AdView bannerAdView;
    private InterstitialAd interstitialAd;
    private RewardedAd rewardedAd;
    private boolean isLoadingInterstitial = false;
    private boolean isLoadingRewarded = false;

    private AppUpdateManager appUpdateManager;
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
        } else if ("es".equals(appLang)) {
            if ("back_exit".equals(key)) return "Pulsa Atrás otra vez para salir del juego.";
            if ("update_title".equals(key)) return "Nueva actualización disponible";
            if ("update_body".equals(key)) return "¡Hay una nueva versión de Crazy Snowball disponible! ¿Quieres actualizar ahora antes de jugar?";
            if ("update_go".equals(key)) return "Actualizar ahora";
            if ("update_later".equals(key)) return "Más tarde";
        } else {
            if ("back_exit".equals(key)) return "Press Back again to exit the game.";
            if ("update_title".equals(key)) return "New Update Available";
            if ("update_body".equals(key)) return "A newer version of Crazy Snowball is available! Would you like to update now before playing?";
            if ("update_go".equals(key)) return "Update Now";
            if ("update_later".equals(key)) return "Later";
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

    // ==================== GOOGLE ADMOB (BANNER / INTERSTITIAL / REWARDED) ====================

    private void initAdMob() {
        try {
            MobileAds.initialize(this, initializationStatus -> runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                loadBannerAd();
                loadInterstitialAd();
                loadRewardedAd();
            }));
        } catch (Exception ignored) {
        }
    }

    private AdSize getAdaptiveBannerSize() {
        DisplayMetrics dm = getResources().getDisplayMetrics();
        float density = dm.density > 0 ? dm.density : 1.0f;
        int adWidth = Math.max(320, (int) (dm.widthPixels / density));
        return AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(this, adWidth);
    }

    private void loadBannerAd() {
        if (bannerContainer == null || isFinishing() || isDestroyed()) return;
        try {
            if (bannerAdView != null) {
                bannerContainer.removeAllViews();
                bannerAdView.destroy();
            }
            bannerAdView = new AdView(this);
            bannerAdView.setAdUnitId(BuildConfig.ADMOB_BANNER_ID);
            bannerAdView.setAdSize(getAdaptiveBannerSize());

            FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT,
                    Gravity.CENTER_HORIZONTAL
            );
            bannerContainer.removeAllViews();
            bannerContainer.addView(bannerAdView, params);
            bannerAdView.loadAd(new AdRequest.Builder().build());
        } catch (Exception ignored) {
        }
    }

    private void loadInterstitialAd() {
        if (isLoadingInterstitial || interstitialAd != null || isFinishing() || isDestroyed()) return;
        isLoadingInterstitial = true;
        try {
            InterstitialAd.load(
                    this,
                    BuildConfig.ADMOB_INTERSTITIAL_ID,
                    new AdRequest.Builder().build(),
                    new InterstitialAdLoadCallback() {
                        @Override
                        public void onAdLoaded(InterstitialAd ad) {
                            isLoadingInterstitial = false;
                            interstitialAd = ad;
                        }

                        @Override
                        public void onAdFailedToLoad(LoadAdError error) {
                            isLoadingInterstitial = false;
                            interstitialAd = null;
                        }
                    }
            );
        } catch (Exception ignored) {
            isLoadingInterstitial = false;
        }
    }

    private void loadRewardedAd() {
        if (isLoadingRewarded || rewardedAd != null || isFinishing() || isDestroyed()) return;
        isLoadingRewarded = true;
        try {
            RewardedAd.load(
                    this,
                    BuildConfig.ADMOB_REWARDED_ID,
                    new AdRequest.Builder().build(),
                    new RewardedAdLoadCallback() {
                        @Override
                        public void onAdLoaded(RewardedAd ad) {
                            isLoadingRewarded = false;
                            rewardedAd = ad;
                        }

                        @Override
                        public void onAdFailedToLoad(LoadAdError error) {
                            isLoadingRewarded = false;
                            rewardedAd = null;
                        }
                    }
            );
        } catch (Exception ignored) {
            isLoadingRewarded = false;
        }
    }

    private void notifyJs(final String script) {
        runOnUiThread(() -> {
            if (webView != null && !isFinishing() && !isDestroyed()) {
                webView.evaluateJavascript(script, null);
            }
        });
    }

    private void showInterstitialInternal() {
        runOnUiThread(() -> {
            if (isFinishing() || isDestroyed()) return;
            if (interstitialAd == null) {
                loadInterstitialAd();
                notifyJs("window.__onNativeInterstitialDone && window.__onNativeInterstitialDone(false);");
                return;
            }
            final InterstitialAd adToShow = interstitialAd;
            interstitialAd = null;
            adToShow.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override
                public void onAdShowedFullScreenContent() {
                    notifyJs("window.__onNativeInterstitialOpened && window.__onNativeInterstitialOpened();");
                }

                @Override
                public void onAdDismissedFullScreenContent() {
                    loadInterstitialAd();
                    notifyJs("window.__onNativeInterstitialDone && window.__onNativeInterstitialDone(true);");
                }

                @Override
                public void onAdFailedToShowFullScreenContent(AdError adError) {
                    loadInterstitialAd();
                    notifyJs("window.__onNativeInterstitialDone && window.__onNativeInterstitialDone(false);");
                }
            });
            try {
                adToShow.show(MainActivity.this);
            } catch (Exception e) {
                loadInterstitialAd();
                notifyJs("window.__onNativeInterstitialDone && window.__onNativeInterstitialDone(false);");
            }
        });
    }

    private void showRewardedInternal() {
        runOnUiThread(() -> {
            if (isFinishing() || isDestroyed()) return;
            if (rewardedAd == null) {
                loadRewardedAd();
                notifyJs("window.__onNativeRewardedResult && window.__onNativeRewardedResult(false, 'not_ready');");
                return;
            }
            final RewardedAd adToShow = rewardedAd;
            rewardedAd = null;
            final boolean[] rewardEarned = new boolean[]{false};

            adToShow.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override
                public void onAdDismissedFullScreenContent() {
                    loadRewardedAd();
                    final String status = rewardEarned[0] ? "rewarded" : "dismissed";
                    notifyJs("window.__onNativeRewardedResult && window.__onNativeRewardedResult("
                            + (rewardEarned[0] ? "true" : "false") + ", '" + status + "');");
                }

                @Override
                public void onAdFailedToShowFullScreenContent(AdError adError) {
                    loadRewardedAd();
                    notifyJs("window.__onNativeRewardedResult && window.__onNativeRewardedResult(false, 'error');");
                }
            });

            try {
                adToShow.show(MainActivity.this, rewardItem -> rewardEarned[0] = true);
            } catch (Exception e) {
                loadRewardedAd();
                notifyJs("window.__onNativeRewardedResult && window.__onNativeRewardedResult(false, 'error');");
            }
        });
    }

    // ==================== PERMANENT AUTOMATIC APP UPDATE ====================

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

    // ==================== ACTIVITY LIFECYCLE & WEBVIEW ====================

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
                window.getDecorView().setBackgroundColor(Color.parseColor("#8FD3FF"));
            }
        } catch (Exception ignored) {
        }

        // Vertical container: Game WebView (weight=1) on top + Dedicated AdMob Banner bar at bottom
        LinearLayout rootLayout = new LinearLayout(this);
        rootLayout.setOrientation(LinearLayout.VERTICAL);
        rootLayout.setBackgroundColor(Color.parseColor("#152B4A"));
        rootLayout.setFitsSystemWindows(true);
        rootLayout.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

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

        webView.setWebChromeClient(new WebChromeClient());

        rootLayout.addView(webView, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                0,
                1.0f
        ));

        bannerContainer = new FrameLayout(this);
        bannerContainer.setBackgroundColor(Color.parseColor("#152B4A"));
        rootLayout.addView(bannerContainer, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        setContentView(rootLayout);

        // 1) Initialize Google AdMob (Banner + Preload Interstitial & Rewarded)
        initAdMob();

        // 2) Permanently check for newer app updates on every launch!
        checkForAppUpdateOnLaunch();

        // 3) Launch bundled game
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

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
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

    public class CrazySnowballBridge {
        @JavascriptInterface
        public boolean isNativeApp() {
            return true;
        }

        @JavascriptInterface
        public boolean isAdMobEnabled() {
            return true;
        }

        @JavascriptInterface
        public boolean isRewardedAdReady() {
            return rewardedAd != null;
        }

        @JavascriptInterface
        public boolean isInterstitialAdReady() {
            return interstitialAd != null;
        }

        @JavascriptInterface
        public void showInterstitialAd() {
            showInterstitialInternal();
        }

        @JavascriptInterface
        public void showRewardedAd() {
            showRewardedInternal();
        }

        @JavascriptInterface
        public void preloadAds() {
            runOnUiThread(() -> {
                loadInterstitialAd();
                loadRewardedAd();
            });
        }

        @JavascriptInterface
        public void setBannerVisible(final boolean visible) {
            runOnUiThread(() -> {
                if (bannerContainer != null) {
                    bannerContainer.setVisibility(visible ? View.VISIBLE : View.GONE);
                }
            });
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
        if (bannerAdView != null) bannerAdView.pause();
        if (webView != null) webView.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (bannerAdView != null) bannerAdView.resume();
        if (webView != null) webView.onResume();
        resumeInProgressPlayUpdate();
    }

    @Override
    protected void onDestroy() {
        if (bannerAdView != null) {
            bannerAdView.destroy();
            bannerAdView = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
