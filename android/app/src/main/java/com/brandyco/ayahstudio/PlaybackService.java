package com.brandyco.ayahstudio;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.SystemClock;
import android.support.v4.media.MediaMetadataCompat;
import android.support.v4.media.session.MediaSessionCompat;
import android.support.v4.media.session.PlaybackStateCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;

/**
 * Keeps the recitation playing when the user leaves the app or the screen goes off (owner report
 * 2026-11-11: Android closed the app after a while and the recitation stopped). The audio is still
 * played by the WebView (src/ui/player.ts); this foreground service of type mediaPlayback tells Android
 * the app is playing media, holds a partial wake lock and a Wi-Fi lock while it plays (the recording
 * streams), and shows the notification with previous / play-pause / next / stop.
 *
 * The media card (owner request 2026-12-07, "premium, like Spotify and Anghami, that always works"): a media session
 * of its own (the WebView gives none to Android) with the surah, the reciter, the cover drawn by the page
 * (src/ui/nowArt.ts), the length and the place, so Android draws its full media card in the notification shade and on
 * the lock screen, with a seek bar, previous / play-pause / next and stop, and headphone / Bluetooth / watch buttons.
 */
public class PlaybackService extends Service {
    static final String CHANNEL = "listening";
    static final int ID = 7302;
    static final String ACTION_SHOW = "ayahstudio.play.SHOW";
    static final String ACTION_BUTTON = "ayahstudio.play.BUTTON";
    /** Longest the locks are held in one go (renewed on every update while playing). */
    private static final long MAX_WAKE_MS = 3L * 60 * 60 * 1000;

    /** Set by PlaybackServicePlugin: a button was used ("prev", "toggle", "play", "pause", "next", "stop", "seek" + ms). */
    static java.util.function.BiConsumer<String, Long> onButton = null;

    /** What the card shows, set by the plugin before every show / update; kept so a restarted service shows it too. */
    static final class Card {
        String title = "", text = "", album = "", channel = "";
        boolean playing = false;
        String[] labels = { "Previous", "Play", "Pause", "Next", "Stop" };
        Bitmap art = null;
        int color = 0xFF5B3FBF; // the card's colour: the theme's (src/ui/nowArt.ts cardColor)
        long pos = -1, dur = -1;
        float rate = 1f;
    }
    static volatile Card card = new Card();

    /** The running service (main thread only). Updates go to it directly: asking Android to start the foreground
     *  service again for every ayah (as before) can be refused while the app is in the background, and a stop that
     *  overtook such a start made Android close the app ("did not then call startForeground"). */
    private static PlaybackService current = null;
    /** hide() came while the service was still starting: it stops as soon as it is in the foreground. */
    private static boolean stopWhenStarted = false;

    static boolean isRunning() { return current != null; }

    /** Main thread. True when the running service took the new card (no service start needed). */
    static boolean update() {
        PlaybackService s = current;
        if (s == null) return false;
        stopWhenStarted = false;
        s.refresh();
        return true;
    }

    private void refresh() {
        channel();
        safeSession();
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        nm.notify(ID, build());
        locks(card.playing);
    }

    /** Main thread. Ends the service safely, also one that is still starting. */
    static void end(Context c) {
        PlaybackService s = current;
        if (s != null) {
            s.stopForeground(true);
            s.stopSelf();
        } else {
            stopWhenStarted = true; // started but not in the foreground yet (or not running: harmless, cleared on the next show)
        }
    }

    static void starting() { stopWhenStarted = false; }

    private PowerManager.WakeLock wake;
    private WifiManager.WifiLock wifi;
    private MediaSessionCompat media;
    private Bitmap shownArt = null;
    /** The app's own cover (res/drawable-nodpi/media_cover.png: the app icon's character on the brand's violet and gold),
     *  shown from the card's first frame and whenever the page's cover (the user's own character) has not come: Android
     *  13+ colours the whole card from the cover, so without one the card was plain grey (Marwan 2026-12-07). */
    private static Bitmap builtIn;
    static Bitmap builtInCover(Context ctx) {
        if (builtIn == null) {
            try {
                BitmapFactory.Options o = new BitmapFactory.Options();
                o.inPreferredConfig = Bitmap.Config.RGB_565;
                Bitmap b = BitmapFactory.decodeResource(ctx.getResources(), R.drawable.media_cover, o);
                builtIn = b == null ? null : fit(b);
            } catch (RuntimeException | OutOfMemoryError ignored) { /* no cover: the card still plays */ }
        }
        return builtIn;
    }
    /** At most 512 px square: big enough for a card that lays the cover edge to edge (skins that ignore small covers
     *  for that), under the session's own limit (320 dp); RGB_565, ~0.5 MB at most. */
    static Bitmap fit(Bitmap b) {
        int m = Math.max(b.getWidth(), b.getHeight());
        if (m <= 512) return b;
        Bitmap s = Bitmap.createScaledBitmap(b, Math.round(b.getWidth() * 512f / m), Math.round(b.getHeight() * 512f / m), true);
        if (s != b) b.recycle();
        return s;
    }
    private Bitmap cover() { return card.art != null ? card.art : builtInCover(this); }
    private String shownMeta = "";

    static Intent intent(Context c, String action) {
        return new Intent(c, PlaybackService.class).setAction(action);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        ExitsPlugin.catchCrashes(this);
        String action = intent == null ? null : intent.getAction();
        if (ACTION_BUTTON.equals(action)) {
            String b = intent.getStringExtra("b");
            press(b, 0);
            java.util.function.BiConsumer<String, Long> f = onButton;
            if ("stop".equals(b) && f == null) stopSelf();
            return START_NOT_STICKY;
        }
        channel();
        safeSession();
        int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK : 0;
        try {
            // Always first: Android requires it within seconds of the start, even when the service is about to stop.
            ServiceCompat.startForeground(this, ID, build(), type);
        } catch (RuntimeException e) {
            // Android 12+ can refuse (app in the background): end quietly instead of taking the app down.
            stopSelf();
            return START_NOT_STICKY;
        }
        current = this;
        if (stopWhenStarted) {
            stopWhenStarted = false;
            end(this);
            return START_NOT_STICKY;
        }
        locks(card.playing);
        return START_NOT_STICKY;
    }

    private static void press(String b, long ms) {
        java.util.function.BiConsumer<String, Long> f = onButton;
        if (f != null && b != null) f.accept(b, ms);
    }

    /** Never lets the media card take the service down: without a session the plain notification still plays on. */
    private void safeSession() {
        try { session(); } catch (RuntimeException e) {
            try { if (media != null) media.release(); } catch (RuntimeException ignored) { /* gone */ }
            media = null;
            shownMeta = null; shownArt = null; // a new session gets the card again
        }
    }

    /** The media session: made once, then given the card's words, cover, length and place. */
    private void session() {
        if (media == null) {
            media = new MediaSessionCompat(this, "AyahStudioListen");
            media.setCallback(new MediaSessionCompat.Callback() {
                @Override public void onPlay() { press("play", 0); }
                @Override public void onPause() { press("pause", 0); }
                @Override public void onSkipToNext() { press("next", 0); }
                @Override public void onSkipToPrevious() { press("prev", 0); }
                @Override public void onStop() { press("stop", 0); if (onButton == null) stopSelf(); }
                @Override public void onSeekTo(long ms) { press("seek", ms); }
                @Override public void onCustomAction(String action, android.os.Bundle extras) { if ("stop".equals(action)) onStop(); }
            });
            PendingIntent open = PendingIntent.getActivity(this, 6,
                new Intent(this, AppActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            media.setSessionActivity(open);
            media.setActive(true);
        }
        Card c = card;
        Bitmap art = cover();
        String meta = c.title + "|" + c.text + "|" + c.album + "|" + c.dur;
        if (!meta.equals(shownMeta) || art != shownArt) {
            try {
                media.setMetadata(metadata(c, art));
            } catch (RuntimeException e) {
                // A cover the system will not take never costs the card its words, length and buttons.
                if (art == null) throw e;
                media.setMetadata(metadata(c, null));
            }
            shownMeta = meta;
            shownArt = art;
        }
        long actions = PlaybackStateCompat.ACTION_PLAY | PlaybackStateCompat.ACTION_PAUSE | PlaybackStateCompat.ACTION_PLAY_PAUSE
            | PlaybackStateCompat.ACTION_SKIP_TO_NEXT | PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS | PlaybackStateCompat.ACTION_STOP;
        if (c.dur > 0) actions |= PlaybackStateCompat.ACTION_SEEK_TO;
        media.setPlaybackState(new PlaybackStateCompat.Builder()
            .setActions(actions)
            .setState(c.playing ? PlaybackStateCompat.STATE_PLAYING : PlaybackStateCompat.STATE_PAUSED,
                c.pos >= 0 ? c.pos : PlaybackStateCompat.PLAYBACK_POSITION_UNKNOWN, c.playing ? c.rate : 0f, SystemClock.elapsedRealtime())
            // No custom actions (owner 2026-12-07): a stop button took the row's first slot on his phone and pushed
            // previous / play / next off centre. Stop stays for headphones and watches (ACTION_STOP) and in the app's bar.
            .build());
    }

    private static MediaMetadataCompat metadata(Card c, Bitmap art) {
        MediaMetadataCompat.Builder m = new MediaMetadataCompat.Builder()
            .putString(MediaMetadataCompat.METADATA_KEY_TITLE, c.title)
            .putString(MediaMetadataCompat.METADATA_KEY_DISPLAY_TITLE, c.title)
            .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, c.text)
            .putString(MediaMetadataCompat.METADATA_KEY_DISPLAY_SUBTITLE, c.text)
            .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, c.album.isEmpty() ? "Monaya" : c.album);
        if (c.dur > 0) m.putLong(MediaMetadataCompat.METADATA_KEY_DURATION, c.dur);
        // The card's picture (ALBUM_ART is what the shade's player reads first, ART the older lock screens).
        if (art != null) {
            m.putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, art);
            m.putBitmap(MediaMetadataCompat.METADATA_KEY_ART, art);
        }
        return m.build();
    }

    private void locks(boolean on) {
        if (on) {
            if (wake == null) {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "ayahstudio:listen");
                wake.setReferenceCounted(false);
            }
            wake.acquire(MAX_WAKE_MS);
            try {
                if (wifi == null) {
                    WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
                    if (wm != null) {
                        wifi = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "ayahstudio:listen");
                        wifi.setReferenceCounted(false);
                    }
                }
                if (wifi != null && !wifi.isHeld()) wifi.acquire();
            } catch (RuntimeException ignored) { /* no Wi-Fi lock permission or service */ }
        } else {
            if (wake != null && wake.isHeld()) wake.release();
            if (wifi != null && wifi.isHeld()) wifi.release();
        }
    }

    private PendingIntent button(String b, int code) {
        return PendingIntent.getService(this, code, intent(this, ACTION_BUTTON).putExtra("b", b),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private Notification build() {
        Card c = card;
        PendingIntent open = PendingIntent.getActivity(this, 0,
            new Intent(this, AppActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder n = new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_crescent)
            .setContentTitle(c.title)
            .setContentText(c.text)
            .setSubText(c.album)
            .setOngoing(c.playing)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setShowWhen(false)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_TRANSPORT)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
            .setContentIntent(open)
            .setDeleteIntent(button("stop", 5))
            .addAction(R.drawable.ic_media_prev, c.labels[0], button("prev", 1))
            .addAction(c.playing ? R.drawable.ic_media_pause : R.drawable.ic_media_play, c.playing ? c.labels[2] : c.labels[1], button("toggle", 2))
            .addAction(R.drawable.ic_media_next, c.labels[3], button("next", 3))
            // The chosen theme's colour: phones that colour media cards from the notification use it (Android 8–12,
            // some makers' own skins); Android 13+ takes the cover's colours (src/ui/nowArt.ts, the same theme).
            .setColor(c.color)
            .setColorized(true);
        Bitmap art = cover();
        if (art != null) n.setLargeIcon(art);
        if (media != null) {
            n.setStyle(new androidx.media.app.NotificationCompat.MediaStyle()
                .setMediaSession(media.getSessionToken())
                .setShowActionsInCompactView(0, 1, 2)
                .setShowCancelButton(true)
                .setCancelButtonIntent(button("stop", 5)));
        }
        return n.build();
    }

    private void channel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        NotificationChannel had = nm.getNotificationChannel(CHANNEL);
        if (had != null) {
            // The name follows the app's language (shown in the phone's notification settings).
            String channelName = card.channel;
            if (!channelName.isEmpty() && !channelName.contentEquals(had.getName())) {
                had.setName(channelName);
                nm.createNotificationChannel(had);
            }
            return;
        }
        String channelName = card.channel;
        NotificationChannel ch = new NotificationChannel(CHANNEL, channelName.isEmpty() ? "Listening" : channelName, NotificationManager.IMPORTANCE_LOW);
        ch.setSound(null, null);
        ch.enableVibration(false);
        ch.setShowBadge(false);
        nm.createNotificationChannel(ch);
    }

    @Override
    public void onDestroy() {
        if (current == this) current = null;
        locks(false);
        if (media != null) {
            media.setActive(false);
            media.release();
            media = null;
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private static String orEmpty(String s) { return s == null ? "" : s; }
}
