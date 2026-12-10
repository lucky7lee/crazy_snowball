# Keep WebView JS bridge methods intact
-keepclassmembers class io.github.lucky7lee.crazysnowball.MainActivity$CrazySnowballBridge {
    @android.webkit.JavascriptInterface <methods>;
}
