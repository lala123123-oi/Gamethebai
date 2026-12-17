package vn.tanlua;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.security.PublicKey;
import java.security.cert.CertificateFactory;

/** Vỏ app: mở game (assets/index.html) toàn màn hình. Game chạy hẳn trong máy; app chỉ vào mạng để tải bản game mới (Updater). */
public class MainActivity extends Activity {
  // Địa chỉ giả, chỉ app này hiểu. Đừng đổi: tiến trình chơi được lưu theo địa chỉ này.
  private static final String HOME = "https://appassets.androidplatform.net/index.html";
  private static final int MIN_CHROME = 94;
  // Nơi để bản cập nhật, thử lần lượt từ trên xuống
  private static final String[] SOURCES = {
    "https://raw.githubusercontent.com/wangbao304/gamethebai/main/capnhat/",
    "https://raw.githubusercontent.com/wangbao304/gamethebai-capnhat/main/",
  };
  private static final long TRIAL = 15000; // bản tải về mà lỗi trong khoảng này thì quay về bản trong app
  private WebView web;
  private Updater updater; // null nếu không đọc được khóa của app: khi đó chỉ chơi bản trong app
  private int bundled, playing; // playing: số bản tải về đang chạy, 0 là bản nằm trong app
  private long started;
  private volatile boolean checking;
  private AlertDialog ask;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) { // tràn lên cả phần có lỗ camera
      WindowManager.LayoutParams look = getWindow().getAttributes();
      look.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(look);
    }
    prepare();
    open();
  }

  @SuppressWarnings("deprecation")
  private void prepare() {
    try {
      bundled = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
      byte[] cert = getPackageManager().getPackageInfo(getPackageName(), PackageManager.GET_SIGNATURES).signatures[0].toByteArray();
      PublicKey key = CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(cert)).getPublicKey();
      updater = new Updater(new File(getNoBackupFilesDir(), "game"), key, SOURCES, bundled);
    } catch (Exception e) { updater = null; }
  }

  // Kiểm bản mới ở luồng riêng, game vẫn chơi bình thường trong lúc tải
  private void check() {
    if (updater == null || checking) return;
    checking = true;
    new Thread(new Runnable() { @Override public void run() {
      final int code = updater.check(Math.max(bundled, updater.downloaded()));
      checking = false;
      if (code > 0) runOnUiThread(new Runnable() { @Override public void run() { offer(); } });
    } }).start();
  }

  private void offer() {
    if (isFinishing() || isDestroyed() || ask != null && ask.isShowing()) return;
    ask = new AlertDialog.Builder(this).setTitle("Có bản mới").setMessage("Đã tải xong. Tiến trình chơi vẫn giữ nguyên, nhưng trận đang đánh sẽ phải đánh lại.")
      .setPositiveButton("Mở bản mới", new DialogInterface.OnClickListener() { @Override public void onClick(DialogInterface d, int w) { reopen(); } })
      .setNegativeButton("Lần sau", null).create();
    ask.setOnDismissListener(new DialogInterface.OnDismissListener() { @Override public void onDismiss(DialogInterface d) { fullScreen(); } });
    ask.show();
  }

  private void reopen() { if (isFinishing() || isDestroyed()) return; web.destroy(); open(); }

  // Bản tải về vừa mở đã lỗi: bỏ nó, quay về bản nằm trong app
  private boolean fallBack() {
    if (playing == 0 || android.os.SystemClock.elapsedRealtime() - started > TRIAL) return false;
    updater.reject(playing);
    web.post(new Runnable() { @Override public void run() { reopen(); } });
    return true;
  }

  private void open() {
    playing = updater == null ? 0 : updater.downloaded();
    started = android.os.SystemClock.elapsedRealtime();
    final int version = playing;
    web = new WebView(this);
    web.setBackgroundColor(0xff0d0708);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setHapticFeedbackEnabled(false);
    web.setOnLongClickListener(new View.OnLongClickListener() { @Override public boolean onLongClick(View v) { return true; } });
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true); // nơi game lưu tiến trình
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100); // cỡ chữ của máy không làm vỡ bố cục
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setBlockNetworkLoads(true); // trang game không được vào mạng, chỉ Updater được
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        if (r.getUrl().toString().split("#")[0].equals(HOME)) {
          try { return new WebResourceResponse("text/html", "utf-8", page(version)); } catch (IOException e) { /* trả trang trống bên dưới */ }
        }
        return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
      // Máy thiếu bộ nhớ có thể tắt phần hiển thị: mở lại game thay vì để app văng
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { if (v != web) return true; if (playing > 0 && android.os.SystemClock.elapsedRealtime() - started < TRIAL) updater.reject(playing); v.destroy(); open(); return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      private boolean told;
      @Override public boolean onConsoleMessage(ConsoleMessage m) {
        if (!told && m.messageLevel() == ConsoleMessage.MessageLevel.ERROR && m.message().startsWith("Uncaught")) {
          told = true;
          if (fallBack()) return false;
          Toast.makeText(MainActivity.this, "Lỗi: " + m.message(), Toast.LENGTH_LONG).show();
        }
        return false;
      }
    });
    setContentView(web);
    fullScreen();
    int chrome = chromeVersion();
    if (chrome > 0 && chrome < MIN_CHROME) {
      web.loadDataWithBaseURL(null, "<meta name=viewport content='width=device-width'><body style='background:#0d0708;color:#f0d9a8;font:18px/1.6 sans-serif;padding:15vh 24px'>"
        + "Điện thoại đang dùng <b>Android System WebView</b> bản " + chrome + ", cũ quá nên game chưa chạy được.<br><br>Bạn mở CH Play, cập nhật <b>Android System WebView</b> và <b>Chrome</b>, rồi mở lại game.", "text/html", "utf-8", null);
    } else {
      // Đợi có kích thước thật rồi mới mở, vì game dựng khung theo màn hình. #top: bề cao lỗ camera, để thanh trên né ra
      final WebView page = web;
      page.post(new Runnable() { @Override public void run() { page.loadUrl(HOME + "#top=" + Math.round(cutout() / getResources().getDisplayMetrics().density)); } });
    }
  }

  private InputStream page(int version) throws IOException {
    if (version > 0) try { return updater.open(version); } catch (IOException e) { /* file mất: dùng bản trong app */ }
    return getAssets().open("index.html");
  }

  private int cutout() {
    if (Build.VERSION.SDK_INT < 28) return 0;
    WindowInsets in = getWindow().getDecorView().getRootWindowInsets();
    return in == null || in.getDisplayCutout() == null ? 0 : in.getDisplayCutout().getSafeInsetTop();
  }

  private int chromeVersion() {
    try {
      java.util.regex.Matcher m = java.util.regex.Pattern.compile("Chrome/(\\d+)").matcher(web.getSettings().getUserAgentString());
      return m.find() ? Integer.parseInt(m.group(1)) : 0;
    } catch (RuntimeException e) { return 0; }
  }

  @SuppressWarnings("deprecation")
  private void fullScreen() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) fullScreen(); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); check(); }
  // Nút quay lại: thu app xuống, không thoát giữa trận
  @Override public void onBackPressed() { moveTaskToBack(true); }
  @Override protected void onDestroy() { if (ask != null) ask.dismiss(); web.destroy(); super.onDestroy(); }
}
