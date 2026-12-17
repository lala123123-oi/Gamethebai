import java.io.FileInputStream;
import java.nio.file.*;
import java.security.*;

/** Ký một dòng chữ bằng khóa của app, in chữ ký dạng hex. Dùng bởi capnhat.mjs: java Ky.java <keystore> <file mật khẩu> <dòng chữ> */
public class Ky {
  public static void main(String[] a) throws Exception {
    char[] pass = new String(Files.readAllBytes(Paths.get(a[1])), "utf-8").trim().toCharArray();
    KeyStore k = KeyStore.getInstance("PKCS12");
    try (FileInputStream in = new FileInputStream(a[0])) { k.load(in, pass); }
    Signature s = Signature.getInstance("SHA256withRSA");
    s.initSign((PrivateKey) k.getKey("tanlua", pass));
    s.update(a[2].getBytes("utf-8"));
    StringBuilder o = new StringBuilder();
    for (byte b : s.sign()) o.append(String.format("%02x", b));
    System.out.println(o);
  }
}
