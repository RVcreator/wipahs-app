package tz.co.wipahs;

import android.graphics.Color;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        getWindow().getDecorView().setBackgroundColor(Color.rgb(31, 61, 43));
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setAppearanceLightStatusBars(false);
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setAppearanceLightNavigationBars(false);

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge() == null ? null : getBridge().getWebView();
                if (webView == null) {
                    dispatchDefaultBack();
                    return;
                }
                webView.evaluateJavascript(
                    "(function(){var overlay=document.querySelector('dialog.impact-viewer[open]')||document.querySelector('dialog.more-drawer[open]')||document.querySelector('dialog.quick-give-dialog[open]')||document.querySelector('dialog.newsletter-dialog[open]');"
                    + "if(!overlay)return false;overlay.close();return true;})()",
                    handled -> {
                        if (!"true".equals(handled) && !isFinishing()) dispatchDefaultBack();
                    }
                );
            }

            private void dispatchDefaultBack() {
                setEnabled(false);
                try {
                    getOnBackPressedDispatcher().onBackPressed();
                } finally {
                    setEnabled(true);
                }
            }
        });
    }
}
