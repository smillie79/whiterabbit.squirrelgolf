package au.com.whiterabbit.acornair;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.webkit.*;
import android.view.*;

public final class Golf extends Activity {
    private WebView game;
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        game = new WebView(this);
        game.setBackgroundColor(Color.rgb(12,49,55));
        WebSettings prefs = game.getSettings();
        prefs.setJavaScriptEnabled(true);
        prefs.setDomStorageEnabled(true);
        prefs.setAllowFileAccess(false);
        prefs.setAllowContentAccess(false);
        prefs.setBlockNetworkLoads(true);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) { return true; }
        });
        setContentView(game);
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::navigateBack);
        }
        game.loadUrl("file:///android_asset/index.html");
    }
    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override protected void onPause() {
        game.evaluateJavascript("window.suspendGame && suspendGame()",null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() { super.onResume(); game.onResume(); }
    @Override public boolean dispatchKeyEvent(KeyEvent event) {
        if (android.os.Build.VERSION.SDK_INT < 33 && event.getKeyCode() == KeyEvent.KEYCODE_BACK) {
            if (event.getAction() == KeyEvent.ACTION_UP && !event.isCanceled()) navigateBack();
            return true;
        }
        return super.dispatchKeyEvent(event);
    }
    private void navigateBack() {
        game.evaluateJavascript("window.gameBack ? gameBack() : false", r -> { if (!"true".equals(r)) finish(); });
    }
    @Override protected void onDestroy() { game.destroy(); super.onDestroy(); }
}
