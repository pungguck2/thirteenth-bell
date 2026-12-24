package game.thirteenthbell.app;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;

/** 게임(웹)을 전체 화면으로 띄우는 껍데기. 시작할 때 새 버전을 확인한다. */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net", UPDATE = "https://raw.githubusercontent.com/pungguck2/thirteenth-bell/main/game/";
    static final int APP = 1; // AndroidManifest의 versionCode와 같아야 한다 (tools/build-apk.sh가 확인)
    static final long WAIT = 25000; // 이보다 오래 걸리면 기존 버전으로 시작하고, 받은 것은 다음 실행에 쓴다

    private final Handler ui = new Handler(Looper.getMainLooper());
    private WebView web; private TextView note; private FrameLayout box; private Updater up; private volatile File dir; private boolean started, shown; private long back;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state); box = new FrameLayout(this); box.setBackgroundColor(Color.rgb(28, 13, 40));
        note = new TextView(this); note.setTextColor(Color.rgb(251, 238, 210)); note.setTextSize(17); note.setGravity(Gravity.CENTER); note.setText("종소리에 귀를 기울이는 중…"); box.addView(note, new FrameLayout.LayoutParams(-1, -1)); setContentView(box);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) { // 카메라 구멍을 피해 그린다
            WindowManager.LayoutParams a = getWindow().getAttributes(); a.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES; getWindow().setAttributes(a);
            box.setOnApplyWindowInsetsListener((v, in) -> { DisplayCutout c = in.getDisplayCutout(); if (c == null) v.setPadding(0, 0, 0, 0); else v.setPadding(c.getSafeInsetLeft(), c.getSafeInsetTop(), c.getSafeInsetRight(), c.getSafeInsetBottom()); return in; });
        }
        full(); up = new Updater(UPDATE, new File(getFilesDir(), "game"), p -> getAssets().open("game/" + p), APP); up.root.mkdirs();
        ui.postDelayed(this::start, WAIT);
        new Thread(() -> {
            int r = 0; up.clean(); try { r = up.update(p -> ui.post(() -> note.setText("새로운 이야기를 받는 중… " + p + "%"))); } catch (Exception e) { android.util.Log.w("bell", "update skipped: " + e); }
            final int res = r; ui.post(() -> { if (res < 0) Toast.makeText(this, "새 앱이 나왔습니다. 앱을 다시 받아 설치해 주세요.", Toast.LENGTH_LONG).show(); start(); });
        }).start();
    }

    private void start() {
        if (started || isFinishing()) return; started = true; dir = up.installed();
        web = new WebView(this); web.setBackgroundColor(Color.rgb(28, 13, 40)); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false); web.setHapticFeedbackEnabled(false); web.setOnLongClickListener(v -> true);
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setTextZoom(100); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setCacheMode(WebSettings.LOAD_NO_CACHE); s.setSupportZoom(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) { return serve(q.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) { return !HOST.equals(q.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        box.addView(web, new FrameLayout.LayoutParams(-1, -1)); web.loadUrl("https://" + HOST + "/index.html"); ui.postDelayed(this::check, 8000); full();
    }

    /** 받은 버전이 켜지지 않으면 그 버전을 버리고 앱에 든 버전으로 돌아간다 */
    private void check() {
        if (web == null || dir == null) return;
        if (!shown) { ui.postDelayed(this::check, 8000); return; } // 화면이 꺼져 있으면 판단을 미룬다
        web.evaluateJavascript("typeof G==='object'&&typeof newGame==='function'&&G.t>0", v -> { if ("true".equals(v)) return; try { new File(dir, "bad").createNewFile(); } catch (IOException e) { return; } dir = up.installed(); web.reload(); });
    }

    private WebResourceResponse serve(Uri u) {
        String p = u.getPath() == null ? "" : u.getPath().replaceFirst("^/", ""); InputStream in = null;
        if (HOST.equals(u.getHost()) && !p.contains("..")) try { in = dir != null ? new FileInputStream(new File(dir, p)) : getAssets().open("game/" + p); } catch (IOException e) { in = null; }
        String t = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".woff2") ? "font/woff2" : p.endsWith(".css") ? "text/css" : p.endsWith(".png") ? "image/png" : "application/octet-stream", enc = t.startsWith("text/") ? "utf-8" : null;
        return in != null ? new WebResourceResponse(t, enc, 200, "OK", Collections.singletonMap("Cache-Control", "no-store"), in) : new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private void full() {
        if (Build.VERSION.SDK_INT >= 30) { getWindow().setDecorFitsSystemWindows(false); WindowInsetsController c = getWindow().getDecorView().getWindowInsetsController(); if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); } }
        else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) full(); }
    @Override protected void onPause() { super.onPause(); shown = false; if (web != null) { web.onPause(); web.pauseTimers(); } }
    @Override protected void onResume() { super.onResume(); shown = true; if (web != null) { web.resumeTimers(); web.onResume(); } }
    @Override protected void onDestroy() { ui.removeCallbacksAndMessages(null); if (web != null) { box.removeView(web); web.destroy(); web = null; } super.onDestroy(); }
    @Override public void onBackPressed() { if (web == null) { finish(); return; } web.evaluateJavascript("!!(window.appBack&&appBack())", v -> { if ("true".equals(v)) return; long n = SystemClock.uptimeMillis(); if (n - back < 2200) finish(); else { back = n; Toast.makeText(this, "한 번 더 누르면 종료합니다", Toast.LENGTH_SHORT).show(); } }); }
}
