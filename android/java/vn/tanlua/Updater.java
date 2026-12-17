package vn.tanlua;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.util.zip.GZIPInputStream;

/**
 * Tải bản game mới về máy. Không dùng gì của Android để thử được trên máy tính (tools/thu-cap-nhat.mjs).
 * Trên mạng có hai file: ban.txt gồm 4 dòng (số bản, dung lượng, SHA-256 của game.gz, chữ ký) và game.gz là index.html nén lại.
 * Chữ ký làm bằng khóa ký app, nên dù ai đó chiếm được chỗ để file cũng không đưa được bản giả vào máy.
 */
public class Updater {
  static final long MAX = 80L << 20;
  private final File dir;
  private final PublicKey key;
  private final String[] sources;
  private final int bundled;

  public Updater(File dir, PublicKey key, String[] sources, int bundled) { this.dir = dir; this.key = key; this.sources = sources; this.bundled = bundled; }

  private File game(int code) { return new File(dir, "game-" + code + ".html"); }
  private File bad(int code) { return new File(dir, "hong-" + code); }

  /** Số bản đã tải mới nhất, 0 nếu nên dùng bản nằm sẵn trong app. Dọn luôn các bản cũ. */
  public synchronized int downloaded() {
    int best = 0;
    File[] all = dir.listFiles();
    if (all == null) return 0;
    for (File f : all) if (f.getName().matches("game-\\d{1,9}\\.html")) best = Math.max(best, Integer.parseInt(f.getName().replaceAll("\\D", "")));
    if (best <= bundled) best = 0;
    for (File f : all) if (f.getName().endsWith(".html") && !f.equals(game(best))) f.delete();
    return best;
  }

  public InputStream open(int code) throws IOException { return new FileInputStream(game(code)); }

  /** Bản này mở lên bị lỗi: bỏ đi và không tải lại nữa, chờ bản sau. */
  public synchronized void reject(int code) { try { new FileOutputStream(bad(code)).close(); } catch (IOException e) { /* lần sau tải lại rồi thử tiếp */ } game(code).delete(); }

  /** Kiểm và tải bản mới. Trả về số bản vừa tải xong, 0 nếu không có gì mới hoặc mạng hỏng. */
  public int check(int current) {
    for (String base : sources) {
      try {
        String[] m = new String(read(base + "ban.txt", 4096), "utf-8").trim().split("\\s+");
        if (m.length != 4 || !m[2].matches("[0-9a-f]{64}")) continue;
        int code = Integer.parseInt(m[0]);
        long size = Long.parseLong(m[1]);
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initVerify(key);
        s.update(("tanlua " + m[0] + " " + m[1] + " " + m[2]).getBytes("utf-8"));
        if (!s.verify(hex(m[3])) || size <= 0 || size > MAX) continue;
        if (code <= current || bad(code).exists()) return 0;
        if (fetch(base + "game.gz", size, m[2], code)) return code;
      } catch (Exception e) { /* mất mạng, chưa có file, file hỏng: thử chỗ kế tiếp, không được thì thôi */ }
    }
    return 0;
  }

  private boolean fetch(String url, long size, String sha, int code) throws Exception {
    File zip = new File(dir, "dang-tai.gz"), raw = new File(dir, "dang-tai.tmp");
    dir.mkdirs();
    try {
      MessageDigest d = MessageDigest.getInstance("SHA-256");
      long n = 0;
      byte[] b = new byte[65536];
      HttpURLConnection c = connect(url);
      try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(zip)) {
        for (int k; (k = in.read(b)) > 0;) { n += k; if (n > size) return false; d.update(b, 0, k); out.write(b, 0, k); }
      } finally { c.disconnect(); }
      if (n != size || !MessageDigest.isEqual(d.digest(), hex(sha))) return false;
      try (InputStream in = new GZIPInputStream(new FileInputStream(zip)); FileOutputStream out = new FileOutputStream(raw)) {
        for (int k; (k = in.read(b)) > 0;) out.write(b, 0, k);
        out.getFD().sync();
      }
      synchronized (this) { return raw.renameTo(game(code)); } // chỉ đổi tên khi đã đủ và đúng, nên không bao giờ mở phải bản tải dở
    } finally { zip.delete(); raw.delete(); }
  }

  private static HttpURLConnection connect(String url) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
    c.setConnectTimeout(8000); c.setReadTimeout(20000); c.setUseCaches(false);
    c.setRequestProperty("Accept-Encoding", "identity");
    if (c.getResponseCode() != 200) { c.disconnect(); throw new IOException("HTTP " + c.getResponseCode()); }
    return c;
  }

  private static byte[] read(String url, int max) throws IOException {
    HttpURLConnection c = connect(url);
    try (InputStream in = c.getInputStream()) {
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      byte[] b = new byte[1024];
      for (int k; (k = in.read(b)) > 0;) { out.write(b, 0, k); if (out.size() > max) throw new IOException("dài quá"); }
      return out.toByteArray();
    } finally { c.disconnect(); }
  }

  private static byte[] hex(String s) {
    byte[] o = new byte[s.length() / 2];
    for (int i = 0; i < o.length; i++) o[i] = (byte) Integer.parseInt(s.substring(i * 2, i * 2 + 2), 16);
    return o;
  }
}
