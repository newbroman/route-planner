package io.github.newbroman.routeplanner

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import java.io.File

/**
 * Wraps the Whichway web app (bundled in assets/) in a WebView.
 * The page is served from a stable https origin so its saved journeys in
 * localStorage persist. Map tiles, routing and search go to the network.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView

    private val assetLoader by lazy {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Android 15+ draws apps edge to edge. Do the same on older versions and
        // pad the page by the system bars, cutout and keyboard ourselves.
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val match = ViewGroup.LayoutParams.MATCH_PARENT
        val root = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor(BAR_COLOUR))
            layoutParams = ViewGroup.LayoutParams(match, match)
        }
        webView = WebView(this).apply {
            setBackgroundColor(Color.WHITE)
            layoutParams = FrameLayout.LayoutParams(match, match)
        }
        root.addView(webView)
        setContentView(root)
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val i = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or
                    WindowInsetsCompat.Type.displayCutout() or
                    WindowInsetsCompat.Type.ime()
            )
            v.setPadding(i.left, i.top, i.right, i.bottom)
            WindowInsetsCompat.CONSUMED
        }
        WindowCompat.getInsetsController(window, root).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
        }

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            useWideViewPort = true
            loadWithOverviewMode = true
            cacheMode = WebSettings.LOAD_DEFAULT
            // Map and routing servers ask apps to identify themselves.
            userAgentString = "$userAgentString Whichway/${BuildConfig.VERSION_NAME} " +
                "(+https://github.com/newbroman/route-planner)"
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)

            // Anything that is not the bundled page (the Google Maps hand-off,
            // map credits) opens in the phone's own app for that link.
            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val url = request.url
                if (url.host == APP_HOST) return false
                return try {
                    startActivity(Intent(Intent.ACTION_VIEW, url)); true
                } catch (e: Exception) { true }
            }
        }

        // The page calls WhichwayNative.shareGpx(...) for "Send to another app".
        // Only the bundled page ever loads in this WebView; other links open outside it.
        webView.addJavascriptInterface(Bridge(), "WhichwayNative")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) webView.goBack() else finish()
            }
        })

        if (savedInstanceState == null) {
            webView.loadUrl("https://$APP_HOST/assets/index.html")
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState); webView.saveState(outState)
    }

    override fun onRestoreInstanceState(savedInstanceState: Bundle) {
        super.onRestoreInstanceState(savedInstanceState); webView.restoreState(savedInstanceState)
    }

    private inner class Bridge {
        /** Writes the route to a GPX file and offers it to the phone's navigation apps. */
        @JavascriptInterface
        fun shareGpx(fileName: String, xml: String) {
            if (xml.length > MAX_GPX_CHARS) return
            val safe = fileName.replace(Regex("[^\\p{L}\\p{N} ._-]"), " ").trim().take(80)
                .ifEmpty { "Whichway route.gpx" }
                .let { if (it.endsWith(".gpx", ignoreCase = true)) it else "$it.gpx" }
            runOnUiThread {
                try {
                    val dir = File(cacheDir, "routes").apply { mkdirs() }
                    dir.listFiles()?.forEach { it.delete() }
                    val file = File(dir, safe).apply { writeText(xml, Charsets.UTF_8) }
                    val uri = FileProvider.getUriForFile(this@MainActivity, "$packageName.files", file)
                    val grant = Intent.FLAG_GRANT_READ_URI_PERMISSION
                    val send = Intent(Intent.ACTION_SEND).apply {
                        type = GPX_MIME
                        putExtra(Intent.EXTRA_STREAM, uri)
                        clipData = android.content.ClipData.newRawUri(safe, uri)
                        addFlags(grant)
                    }
                    val open = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(uri, GPX_MIME)
                        addFlags(grant)
                    }
                    val chooser = Intent.createChooser(send, null).apply {
                        putExtra(Intent.EXTRA_ALTERNATE_INTENTS, arrayOf(open))
                    }
                    startActivity(chooser)
                } catch (e: Exception) { /* nothing to hand over; the page stays as it was */ }
            }
        }
    }

    companion object {
        private const val GPX_MIME = "application/gpx+xml"
        private const val MAX_GPX_CHARS = 5_000_000
        private const val APP_HOST = "appassets.androidplatform.net"
        private const val BAR_COLOUR = "#16233a"
    }
}
