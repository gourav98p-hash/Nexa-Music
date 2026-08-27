package com.nexamusic.app.bridge

import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.nexamusic.app.MainActivity
import com.nexamusic.app.playback.NexaMediaPlaybackService

class NexaMediaBridge(
    private val activity: MainActivity,
    private val webView: WebView
) {

    private var playbackService: NexaMediaPlaybackService? = null

    fun setPlaybackService(service: NexaMediaPlaybackService?) {
        this.playbackService = service
        service?.mediaActionListener = { action, param ->
            activity.runOnUiThread {
                val script = if (param != null) {
                    "window.onAndroidMediaAction && window.onAndroidMediaAction('$action', $param);"
                } else {
                    "window.onAndroidMediaAction && window.onAndroidMediaAction('$action');"
                }
                webView.evaluateJavascript(script, null)
            }
        }
    }

    @JavascriptInterface
    fun notifyPlaybackState(
        isPlaying: Boolean,
        currentTime: Double,
        duration: Double,
        title: String,
        artist: String,
        album: String,
        artworkUrl: String,
        songId: String,
        isYouTube: Boolean
    ) {
        activity.runOnUiThread {
            playbackService?.updateTrackInfo(
                title = title,
                artist = artist,
                album = album,
                artworkUrl = artworkUrl,
                playing = isPlaying,
                positionSec = currentTime.toLong(),
                durationSec = duration.toLong()
            )
        }
    }

    @JavascriptInterface
    fun updatePlaybackState(
        isPlaying: Boolean,
        currentTime: Double,
        duration: Double
    ) {
        activity.runOnUiThread {
            playbackService?.updateTrackInfo(
                title = playbackService?.currentTitle ?: "NEXA MUSIC",
                artist = playbackService?.currentArtist ?: "",
                album = playbackService?.currentAlbum ?: "",
                artworkUrl = playbackService?.currentArtworkUrl ?: "",
                playing = isPlaying,
                positionSec = currentTime.toLong(),
                durationSec = duration.toLong()
            )
        }
    }

    @JavascriptInterface
    fun requestAudioFocus(): Boolean {
        return playbackService?.requestAudioFocus() ?: true
    }

    @JavascriptInterface
    fun abandonAudioFocus() {
        playbackService?.abandonAudioFocus()
    }

    @JavascriptInterface
    fun stopService() {
        activity.runOnUiThread {
            playbackService?.stopSelf()
        }
    }

    // Native TV Remote Key dispatches
    fun notifyTogglePlayPause() {
        activity.runOnUiThread {
            webView.evaluateJavascript("window.onAndroidMediaAction && window.onAndroidMediaAction('toggle');", null)
        }
    }

    fun notifyPlay() {
        activity.runOnUiThread {
            webView.evaluateJavascript("window.onAndroidMediaAction && window.onAndroidMediaAction('play');", null)
        }
    }

    fun notifyPause() {
        activity.runOnUiThread {
            webView.evaluateJavascript("window.onAndroidMediaAction && window.onAndroidMediaAction('pause');", null)
        }
    }

    fun notifyNext() {
        activity.runOnUiThread {
            webView.evaluateJavascript("window.onAndroidMediaAction && window.onAndroidMediaAction('next');", null)
        }
    }

    fun notifyPrev() {
        activity.runOnUiThread {
            webView.evaluateJavascript("window.onAndroidMediaAction && window.onAndroidMediaAction('prev');", null)
        }
    }

    fun notifyMute() {
        activity.runOnUiThread {
            webView.evaluateJavascript("window.onAndroidMediaAction && window.onAndroidMediaAction('toggleMute');", null)
        }
    }
}
