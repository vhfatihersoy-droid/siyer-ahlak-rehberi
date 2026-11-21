package com.siyerahlak.portali;
import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
@CapacitorPlugin(name = "SiyerPrint")
public class SiyerPrintPlugin extends Plugin {
  private WebView printView;
  @PluginMethod public void print(PluginCall call) {
    String html = call.getString("html");
    if (html == null) { call.reject("Belge bulunamadı."); return; }
    getActivity().runOnUiThread(() -> {
      try {
        if (printView != null) printView.destroy();
        printView = new WebView(getActivity());
        printView.getSettings().setJavaScriptEnabled(false);
        printView.setWebViewClient(new WebViewClient() {
          @Override public void onPageFinished(WebView view, String url) {
            PrintManager manager = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
            if (manager == null) { call.reject("Yazdırma servisi bulunamadı."); return; }
            manager.print("Siyer ve Ahlak", view.createPrintDocumentAdapter("Siyer ve Ahlak"), new PrintAttributes.Builder().build());
            call.resolve();
          }
        });
        printView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
      } catch (Exception error) { call.reject("Yazdırma açılamadı.", error); }
    });
  }
}
