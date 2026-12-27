package com.ilgazfindik.ilnura;

import android.content.Intent;
import android.net.Uri;
import android.util.AtomicFile;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Files the web view cannot handle itself, the Android side of FilesPlugin in ios/App/App/NativeTabBar.swift:
 *   share({ name, text })  -> {}         writes a small text file and opens the share sheet
 *   saveBackup({ data })   -> {}         keeps one copy of the learner's progress in the app's own folder
 *   loadBackup()           -> { data? }  the copy, used when the web view's storage was cleared
 */
@CapacitorPlugin(name = "DeenFiles")
public class FilesPlugin extends Plugin {

    private AtomicFile backup() {
        return new AtomicFile(new File(getContext().getFilesDir(), "progress-backup.json"));
    }

    @PluginMethod
    public void saveBackup(PluginCall call) {
        String text = call.getString("data");
        if (text == null) {
            call.reject("nothing to save");
            return;
        }
        AtomicFile file = backup();
        FileOutputStream out = null;
        try {
            out = file.startWrite();
            out.write(text.getBytes(StandardCharsets.UTF_8));
            file.finishWrite(out);
            call.resolve();
        } catch (IOException e) {
            if (out != null) file.failWrite(out);
            call.reject("save failed");
        }
    }

    @PluginMethod
    public void loadBackup(PluginCall call) {
        JSObject result = new JSObject();
        try {
            result.put("data", new String(backup().readFully(), StandardCharsets.UTF_8));
        } catch (IOException e) {
            // no copy yet
        }
        call.resolve(result);
    }

    @PluginMethod
    public void share(PluginCall call) {
        String text = call.getString("text");
        String name = call.getString("name");
        if (text == null || name == null || name.isEmpty() || name.contains("/") || name.startsWith(".")) {
            call.reject("name and text are required");
            return;
        }
        File folder = new File(getContext().getCacheDir(), "shared");
        File file = new File(folder, name);
        folder.mkdirs();
        try (FileOutputStream out = new FileOutputStream(file)) {
            out.write(text.getBytes(StandardCharsets.UTF_8));
        } catch (IOException e) {
            call.reject("write failed");
            return;
        }
        Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
        Intent send = new Intent(Intent.ACTION_SEND)
            .setType(name.endsWith(".json") ? "application/json" : "text/plain")
            .putExtra(Intent.EXTRA_STREAM, uri)
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        getActivity().startActivity(Intent.createChooser(send, null));
        call.resolve();
    }
}
