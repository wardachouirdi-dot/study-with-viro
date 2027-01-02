package com.wardachouirdi.foxus;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import androidx.browser.customtabs.CustomTabsIntent;

public final class MainActivity extends Activity {
    // The real browser handles HTTPS, OAuth, storage and the existing service worker.
    private static final Uri FOXUS = Uri.parse("https://wardachouirdi-dot.github.io/study-with-viro/#foxus-native=android");

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) { finish(); return; }
        try {
            CustomTabsIntent tabs = new CustomTabsIntent.Builder().setShowTitle(true).build();
            tabs.launchUrl(this, FOXUS);
            finish();
        } catch (ActivityNotFoundException noCustomTabs) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, FOXUS));
                finish();
            } catch (ActivityNotFoundException noBrowser) {
                new AlertDialog.Builder(this)
                    .setTitle("Foxus")
                    .setMessage("A web browser is required to open Foxus.")
                    .setPositiveButton(android.R.string.ok, (dialog, which) -> finish())
                    .setOnCancelListener(dialog -> finish())
                    .show();
            }
        }
    }
}
