import java.io.*;
import java.security.KeyStore;
import vn.tanlua.Updater;

/** Một lần mở app giả: <keystore> <file mật khẩu> <thư mục> <số bản trong app> <loi: bỏ bản đang có, hoặc -> <địa chỉ...> */
public class ThuCapNhat {
  public static void main(String[] a) throws Exception {
    KeyStore k = KeyStore.getInstance("PKCS12");
    try (FileInputStream in = new FileInputStream(a[0])) { k.load(in, new String(java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(a[1])), "utf-8").trim().toCharArray()); }
    int app = Integer.parseInt(a[3]);
    Updater u = new Updater(new File(a[2]), k.getCertificate("tanlua").getPublicKey(), java.util.Arrays.copyOfRange(a, 5, a.length), app);
    if (a[4].equals("loi")) u.reject(u.downloaded());
    int got = u.check(Math.max(app, u.downloaded())), now = u.downloaded();
    String text = "";
    if (now > 0) try (InputStream in = u.open(now)) { text = new String(in.readAllBytes(), "utf-8"); }
    System.out.print(got + "|" + now + "|" + text);
  }
}
