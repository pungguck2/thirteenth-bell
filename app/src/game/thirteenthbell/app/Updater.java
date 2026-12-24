package game.thirteenthbell.app;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.*;

/**
 * 저장소의 game/ 폴더에서 새 버전을 받는다. 안드로이드에 의존하지 않아 PC에서도 시험할 수 있다.
 * manifest.txt: 첫 줄 "build 번호 minApp 번호", 다음 줄부터 "sha256 크기 경로".
 * 모든 파일의 해시가 맞을 때만 새 버전으로 인정하므로, 받다가 끊겨도 기존 버전은 안전하다.
 */
final class Updater {
    static final class Entry { String hash, path; long size; }
    static final class Manifest { int build, minApp; String text; final List<Entry> files = new ArrayList<>(); }
    interface Assets { InputStream open(String path) throws IOException; }
    interface Progress { void at(int percent); }

    final String base; final File root; final Assets assets; final int app;
    Updater(String base, File root, Assets assets, int app) { this.base = base; this.root = root; this.assets = assets; this.app = app; }

    static Manifest parse(String text) throws IOException {
        Manifest m = new Manifest(); m.text = text; String[] lines = text.trim().split("\n"), h = lines[0].trim().split(" ");
        if (h.length != 4 || !h[0].equals("build") || !h[2].equals("minApp")) throw new IOException("bad manifest");
        try {
            m.build = Integer.parseInt(h[1]); m.minApp = Integer.parseInt(h[3]);
            for (int i = 1; i < lines.length; i++) {
                String[] p = lines[i].trim().split(" ", 3); Entry e = new Entry(); e.hash = p[0]; e.size = Long.parseLong(p[1]); e.path = p[2];
                if (!e.hash.matches("[0-9a-f]{64}") || !e.path.matches("[A-Za-z0-9_-]+(\\.[A-Za-z0-9_-]+)*(/[A-Za-z0-9_-]+(\\.[A-Za-z0-9_-]+)*)*") || e.size > 32L << 20) throw new IOException("bad entry");
                m.files.add(e);
            }
        } catch (RuntimeException x) { throw new IOException("bad manifest", x); }
        if (m.files.isEmpty()) throw new IOException("empty manifest");
        return m;
    }

    Manifest bundled() throws IOException { try (InputStream in = assets.open("manifest.txt")) { return parse(new String(all(in, 1 << 20), "UTF-8")); } }

    /** 이미 받아 둔 버전 가운데 앱에 든 것보다 새 버전. 없으면 null */
    File installed() {
        try {
            int best = bundled().build; File dir = null; File[] l = root.listFiles();
            if (l != null) for (File f : l) if (f.getName().matches("v\\d{1,9}") && !new File(f, "bad").exists() && new File(f, "manifest.txt").exists()) { int b = Integer.parseInt(f.getName().substring(1)); if (b > best) { best = b; dir = f; } }
            return dir;
        } catch (IOException e) { return null; }
    }

    int current() throws IOException { File d = installed(); return d == null ? bundled().build : Integer.parseInt(d.getName().substring(1)); }

    /** 새 버전이 있으면 받는다. 1 = 받음, 0 = 이미 최신, -1 = 앱 자체를 새로 설치해야 함 */
    int update(Progress progress) throws IOException {
        Manifest m = parse(new String(fetch("manifest.txt", 1 << 20), "UTF-8"));
        if (m.build <= current()) return 0;
        if (m.minApp > app) return -1;
        File to = new File(root, "v" + m.build); if (new File(to, "bad").exists()) return 0;
        File tmp = new File(root, "tmp"); wipe(tmp); File old = installed(); long total = 0, done = 0; for (Entry e : m.files) total += e.size;
        for (Entry e : m.files) {
            byte[] b = reuse(old, e); if (b == null) b = fetch(e.path, e.size);
            if (!sha(b).equals(e.hash)) throw new IOException("hash mismatch " + e.path);
            File f = new File(tmp, e.path); f.getParentFile().mkdirs(); try (FileOutputStream o = new FileOutputStream(f)) { o.write(b); o.getFD().sync(); }
            done += e.size; if (progress != null) progress.at((int) (done * 100 / Math.max(1, total)));
        }
        try (FileOutputStream o = new FileOutputStream(new File(tmp, "manifest.txt"))) { o.write(m.text.getBytes("UTF-8")); o.getFD().sync(); }
        wipe(to); if (!tmp.renameTo(to)) throw new IOException("rename failed"); return 1;
    }

    /** 쓰지 않는 옛 버전 정리. 문제가 있던 버전은 표시만 남긴다 */
    void clean() { File keep = installed(); File[] l = root.listFiles(); if (l != null) for (File f : l) if (!f.equals(keep) && !new File(f, "bad").exists()) wipe(f); }

    private byte[] reuse(File old, Entry e) {
        for (int i = 0; i < 2; i++) try (InputStream in = i == 0 ? (old == null ? null : new FileInputStream(new File(old, e.path))) : assets.open(e.path)) { if (in == null) continue; byte[] b = all(in, e.size); if (sha(b).equals(e.hash)) return b; } catch (IOException x) { /* 바뀐 파일은 새로 받는다 */ }
        return null;
    }
    private byte[] fetch(String path, long max) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(base + path).openConnection(); c.setConnectTimeout(3500); c.setReadTimeout(6000); c.setUseCaches(false);
        try { if (c.getResponseCode() != 200) throw new IOException("http " + c.getResponseCode()); try (InputStream in = c.getInputStream()) { return all(in, max); } } finally { c.disconnect(); }
    }
    static byte[] all(InputStream in, long max) throws IOException { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > max) throw new IOException("too large"); } return o.toByteArray(); }
    static String sha(byte[] b) throws IOException { try { StringBuilder s = new StringBuilder(); for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format(Locale.ROOT, "%02x", x)); return s.toString(); } catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); } }
    static void wipe(File f) { File[] l = f.listFiles(); if (l != null) for (File x : l) wipe(x); f.delete(); }
}
