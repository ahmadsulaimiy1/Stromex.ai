package ai.stromex.wallet;

import android.app.Activity;
import android.graphics.Color;
import android.view.View;

final class StatusBarTask implements Runnable {
    private final Activity activity; private final String color; private final boolean light;
    StatusBarTask(Activity a, String c, boolean l) { activity = a; color = c; light = l; }
    @Override public void run() {
        activity.getWindow().setStatusBarColor(Color.parseColor(color));
        View d = activity.getWindow().getDecorView();
        int f = d.getSystemUiVisibility();
        if (light) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR; else f &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        d.setSystemUiVisibility(f);
    }
}
