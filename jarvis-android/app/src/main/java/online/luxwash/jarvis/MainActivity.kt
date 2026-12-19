package online.luxwash.jarvis

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.view.WindowManager
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat

/**
 * Fase 1 MVP: dunne schil rond de bestaande JARVIS-productie.
 *
 * Geen eigen backend, chatlogica of opslag: de pagina (hologram,
 * dagbriefing, agent) blijft de enige bron. Fase 2 voegt een
 * WakeWordService toe (Vosk offline, foreground service) die via
 * een JS-bridge de spraakstand activeert na "Hey Jarvis".
 */
class MainActivity : ComponentActivity() {

    private lateinit var webView: WebView

    // WebView vraagt microfoontoegang via onPermissionRequest; daarvoor
    // moet de app zelf eerst de RECORD_AUDIO-runtime-permissie hebben.
    private var pendingPermissionRequest: PermissionRequest? = null

    private val micPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            val request = pendingPermissionRequest
            pendingPermissionRequest = null
            if (request != null) {
                if (granted) {
                    request.grant(request.resources)
                } else {
                    request.deny()
                    Toast.makeText(
                        this,
                        "Microfoon geweigerd: spraak en Hey Jarvis werken dan niet.",
                        Toast.LENGTH_LONG
                    ).show()
                }
            }
        }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // JARVIS is een gespreksscherm; scherm aan houden zolang de app open is.
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            settings.safeBrowsingEnabled = true

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest
                ): Boolean {
                    val url = request.url
                    // JARVIS zelf blijft in de app; externe links gaan naar de browser.
                    return if (url.host == JARVIS_HOST) {
                        false
                    } else {
                        startActivity(Intent(Intent.ACTION_VIEW, url))
                        true
                    }
                }

                override fun onReceivedError(
                    view: WebView,
                    request: WebResourceRequest,
                    error: WebResourceError
                ) {
                    if (request.isForMainFrame) {
                        view.loadDataWithBaseURL(
                            null,
                            offlinePage(error.description?.toString().orEmpty()),
                            "text/html",
                            "UTF-8",
                            null
                        )
                    }
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onPermissionRequest(request: PermissionRequest) {
                    val wantsAudio = request.resources.contains(
                        PermissionRequest.RESOURCE_AUDIO_CAPTURE
                    )
                    val fromJarvis = request.origin?.host == JARVIS_HOST
                    when {
                        !wantsAudio || !fromJarvis -> request.deny()
                        ContextCompat.checkSelfPermission(
                            this@MainActivity,
                            Manifest.permission.RECORD_AUDIO
                        ) == PackageManager.PERMISSION_GRANTED ->
                            request.grant(request.resources)
                        else -> {
                            pendingPermissionRequest = request
                            micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                        }
                    }
                }
            }

            loadUrl(JARVIS_URL)
        }
        setContentView(webView)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            webView.destroy()
        }
        super.onDestroy()
    }

    private fun offlinePage(detail: String): String = """
        <!DOCTYPE html>
        <html lang="nl"><head><meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>JARVIS offline</title>
        <style>
          body{background:#04121f;color:#d7f3ff;font-family:sans-serif;
               display:flex;min-height:100vh;align-items:center;justify-content:center;
               margin:0;padding:24px;box-sizing:border-box;text-align:center}
          a{color:#35d3ff}
        </style></head><body><div>
        <h1>JARVIS is niet bereikbaar</h1>
        <p>Controleer je verbinding en probeer opnieuw.</p>
        <p><small>$detail</small></p>
        <p><a href="$JARVIS_URL">Opnieuw laden</a></p>
        </div></body></html>
    """.trimIndent()

    companion object {
        const val JARVIS_HOST = "jarvis-gertjan-personal.redant-gj.workers.dev"
        const val JARVIS_URL = "https://$JARVIS_HOST/"
    }
}
