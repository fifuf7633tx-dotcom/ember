package app.ember.browser

import android.annotation.SuppressLint
import android.graphics.Bitmap
import android.os.Bundle
import android.view.KeyEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.ProgressBar
import android.widget.TextView
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import java.net.URLEncoder

class MainActivity : AppCompatActivity() {
    private lateinit var web: WebView
    private lateinit var omni: EditText
    private lateinit var progress: ProgressBar
    private lateinit var shieldText: TextView
    private var blocked = 0
    private val home = "file:///android_asset/newtab.html"
    private val trackers = listOf("doubleclick.net", "googlesyndication.com", "google-analytics.com", "googletagmanager.com",
        "facebook.net", "hotjar.com", "scorecardresearch.com", "taboola.com", "outbrain.com", "adnxs.com", "criteo.com", "amazon-adsystem.com")

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        web = findViewById(R.id.web); omni = findViewById(R.id.omni)
        progress = findViewById(R.id.progress); shieldText = findViewById(R.id.shield)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest): WebResourceResponse? {
                val h = r.url.host ?: return null
                if (!r.isForMainFrame && trackers.any { h == it || h.endsWith(".$it") }) {
                    blocked++; runOnUiThread { shieldText.text = "⛨ $blocked" }
                    return WebResourceResponse("text/plain", "utf-8", null)
                }
                return null
            }
            override fun onPageStarted(v: WebView, url: String, f: Bitmap?) { progress.visibility = View.VISIBLE }
            override fun onPageFinished(v: WebView, url: String) {
                progress.visibility = View.GONE
                if (!omni.hasFocus()) omni.setText(if (url.startsWith("file:")) "" else url)
            }
        }
        omni.setOnEditorActionListener { _, id, e ->
            if (id == EditorInfo.IME_ACTION_GO || e?.keyCode == KeyEvent.KEYCODE_ENTER) { go(omni.text.toString()); true } else false
        }
        findViewById<View>(R.id.back).setOnClickListener { if (web.canGoBack()) web.goBack() }
        findViewById<View>(R.id.fwd).setOnClickListener { if (web.canGoForward()) web.goForward() }
        findViewById<View>(R.id.reload).setOnClickListener { web.reload() }
        findViewById<View>(R.id.home).setOnClickListener { web.loadUrl(home) }
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() { if (web.canGoBack()) web.goBack() else finish() }
        })
        val start = intent?.dataString
        web.loadUrl(start ?: home)
    }

    private fun go(raw: String) {
        val v = raw.trim(); if (v.isEmpty()) return
        val url = when {
            Regex("^https?://.*", RegexOption.IGNORE_CASE).matches(v) -> v
            Regex("^[\\w-]+(\\.[\\w-]+)+(/.*)?$").matches(v) -> "https://$v"
            else -> "https://duckduckgo.com/?q=" + URLEncoder.encode(v, "UTF-8")
        }
        web.loadUrl(url); omni.clearFocus()
        (getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager).hideSoftInputFromWindow(omni.windowToken, 0)
    }
}
