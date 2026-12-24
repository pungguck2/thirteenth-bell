package game.thirteenthbell.app;
import java.io.*; import java.nio.file.*;
/** 실행: tools/test-updater.sh */
public class UpdaterTest {
    static void ok(boolean b, String s) { System.out.println((b ? "ok   " : "FAIL ") + s); if (!b) System.exit(1); }
    static String err(Updater u) { try { u.update(null); return ""; } catch (IOException e) { return e.getMessage(); } }
    static void man(Path d, int build, int min) throws Exception { StringBuilder s = new StringBuilder("build " + build + " minApp " + min + "\n"); for (String f : new String[]{"index.html", "a/b.js"}) { byte[] b = Files.readAllBytes(d.resolve(f)); s.append(Updater.sha(b)).append(' ').append(b.length).append(' ').append(f).append('\n'); } Files.write(d.resolve("manifest.txt"), s.toString().getBytes()); }
    public static void main(String[] v) throws Exception {
        Path srv = Files.createTempDirectory("srv"), apk = Files.createTempDirectory("apk"), root = Files.createTempDirectory("root");
        for (Path d : new Path[]{srv, apk}) { Files.createDirectories(d.resolve("a")); Files.write(d.resolve("index.html"), "one".getBytes()); Files.write(d.resolve("a/b.js"), "same".getBytes()); man(d, 1, 1); }
        com.sun.net.httpserver.HttpServer h = com.sun.net.httpserver.HttpServer.create(new java.net.InetSocketAddress("127.0.0.1", 0), 0); java.util.List<String> hits = new java.util.ArrayList<>();
        h.createContext("/", x -> { String p = x.getRequestURI().getPath().substring(1); hits.add(p); Path f = srv.resolve(p); if (!Files.exists(f)) { x.sendResponseHeaders(404, -1); return; } byte[] b = Files.readAllBytes(f); x.sendResponseHeaders(200, b.length); x.getResponseBody().write(b); x.close(); }); h.start();
        Updater u = new Updater("http://127.0.0.1:" + h.getAddress().getPort() + "/", root.toFile(), p -> Files.newInputStream(apk.resolve(p)), 1);
        ok(u.update(null) == 0 && u.installed() == null, "같은 버전이면 받지 않는다");
        Files.write(srv.resolve("index.html"), "two".getBytes()); ok(u.update(null) == 0, "build 번호가 그대로면 받지 않는다");
        man(srv, 2, 1); hits.clear(); ok(u.update(null) == 1 && u.current() == 2, "새 버전을 받는다"); ok(!hits.contains("a/b.js"), "안 바뀐 파일은 다시 받지 않는다"); ok(new String(Files.readAllBytes(u.installed().toPath().resolve("index.html"))).equals("two"), "새 내용으로 바뀐다");
        Files.write(srv.resolve("index.html"), "three".getBytes()); man(srv, 3, 1); Files.write(srv.resolve("index.html"), "thrXe".getBytes()); ok(err(u).startsWith("hash mismatch") && u.current() == 2, "깨진 파일이면 기존 버전을 지킨다");
        Files.write(srv.resolve("index.html"), "three".getBytes()); man(srv, 3, 9); ok(u.update(null) == -1 && u.current() == 2, "새 앱이 필요하면 알린다");
        man(srv, 3, 1); ok(u.update(null) == 1 && u.current() == 3, "다시 받으면 성공한다"); new File(u.installed(), "bad").createNewFile(); ok(u.update(null) == 0 && u.current() == 2, "켜지지 않는 버전은 버리고 다시 받지 않는다");
        man(apk, 5, 1); ok(u.installed() == null && u.current() == 5, "새 APK를 덮어 설치하면 그 내용이 우선한다"); u.clean(); ok(!new File(root.toFile(), "v2").exists(), "옛 버전을 정리한다");
        Files.write(srv.resolve("manifest.txt"), ("build 9 minApp 1\n" + "0".repeat(64) + " 3 ../evil\n").getBytes()); ok(err(u).contains("bad"), "이상한 경로는 거부한다"); h.stop(0); ok(!err(u).isEmpty() && u.current() == 5, "인터넷이 없어도 기존 버전을 쓴다");
        if (v.length > 0) { Path r2 = Files.createTempDirectory("live"); man(apk, 0, 1); Updater l = new Updater(v[0], r2.toFile(), p -> Files.newInputStream(apk.resolve(p)), 1); ok(l.update(null) == 1 && new File(l.installed(), "index.html").length() > 5000, "실제 저장소에서 받는다: build " + l.current()); }
    }
}
