package ai.stromex.wallet;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.webkit.JavascriptInterface;

/** JS bridge: haptic tick for the (simulated) unlock and status-bar colour switching. */
final class Bridge {
    private final Activity activity;
    Bridge(Activity a) { activity = a; }

    @JavascriptInterface
    public void vibrate(int ms) {
        Vibrator v = (Vibrator) activity.getSystemService(Context.VIBRATOR_SERVICE);
        if (v == null) return;
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
        else v.vibrate(ms);
    }

    @JavascriptInterface
    public void copy(String text) {
        android.content.ClipboardManager cm = (android.content.ClipboardManager) activity.getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm != null) cm.setPrimaryClip(android.content.ClipData.newPlainText("text", text));
    }

    @JavascriptInterface
    public void shareText(String title, String text) {
        android.content.Intent i = new android.content.Intent(android.content.Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(android.content.Intent.EXTRA_SUBJECT, title);
        i.putExtra(android.content.Intent.EXTRA_TEXT, text);
        activity.startActivity(android.content.Intent.createChooser(i, title));
    }

    @JavascriptInterface
    public void exit() { activity.finish(); }

    @JavascriptInterface
    public void setStatusBar(String color, boolean light) {
        activity.runOnUiThread(new StatusBarTask(activity, color, light));
    }
}
