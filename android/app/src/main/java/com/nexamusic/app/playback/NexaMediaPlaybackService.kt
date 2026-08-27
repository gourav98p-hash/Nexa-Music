package com.nexamusic.app.playback

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Binder
import android.os.Build
import android.os.IBinder
import android.support.v4.media.MediaMetadataCompat
import android.support.v4.media.session.MediaSessionCompat
import android.support.v4.media.session.PlaybackStateCompat
import androidx.core.app.NotificationCompat
import androidx.media.app.NotificationCompat.MediaStyle
import androidx.media.session.MediaButtonReceiver
import com.nexamusic.app.MainActivity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.net.HttpURLConnection
import java.net.URL

class NexaMediaPlaybackService : Service(), AudioManager.OnAudioFocusChangeListener {

    companion object {
        const val NOTIFICATION_ID = 1001
        const val CHANNEL_ID = "nexa_music_playback_channel"
        const val CHANNEL_NAME = "NEXA MUSIC Playback"

        const val ACTION_PLAY = "com.nexamusic.app.ACTION_PLAY"
        const val ACTION_PAUSE = "com.nexamusic.app.ACTION_PAUSE"
        const val ACTION_TOGGLE = "com.nexamusic.app.ACTION_TOGGLE"
        const val ACTION_NEXT = "com.nexamusic.app.ACTION_NEXT"
        const val ACTION_PREV = "com.nexamusic.app.ACTION_PREV"
        const val ACTION_STOP = "com.nexamusic.app.ACTION_STOP"
    }

    private val binder = LocalBinder()
    private val serviceJob = Job()
    private val serviceScope = CoroutineScope(Dispatchers.Main + serviceJob)

    private var mediaSession: MediaSessionCompat? = null
    private var audioManager: AudioManager? = null
    private var audioFocusRequest: AudioFocusRequest? = null

    // Track playback state
    var isPlaying: Boolean = false
        private set
    var currentTitle: String = "NEXA MUSIC"
        private set
    var currentArtist: String = "Playing Now"
        private set
    var currentAlbum: String = "NEXA MUSIC"
        private set
    var currentArtworkUrl: String = ""
        private set
    var currentArtworkBitmap: Bitmap? = null
        private set
    var durationMs: Long = 0L
        private set
    var currentPositionMs: Long = 0L
        private set

    // Bridge callback to dispatch actions to WebView
    var mediaActionListener: ((action: String, param: Any?) -> Unit)? = null

    // Headphone/Bluetooth disconnect receiver
    private val noisyReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action == AudioManager.ACTION_AUDIO_BECOMING_NOISY) {
                // Safely pause audio when headphones or Bluetooth disconnect
                mediaActionListener?.invoke("becomingNoisy", null)
                pausePlayback()
            }
        }
    }
    private var isNoisyReceiverRegistered = false

    inner class LocalBinder : Binder() {
        fun getService(): NexaMediaPlaybackService = this@NexaMediaPlaybackService
    }

    override fun onBind(intent: Intent?): IBinder = binder

    override fun onCreate() {
        super.onCreate()
        audioManager = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        createNotificationChannel()
        setupMediaSession()
        registerNoisyReceiver()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        MediaButtonReceiver.handleIntent(mediaSession, intent)

        when (intent?.action) {
            ACTION_PLAY -> resumePlayback()
            ACTION_PAUSE -> pausePlayback()
            ACTION_TOGGLE -> togglePlayback()
            ACTION_NEXT -> nextTrack()
            ACTION_PREV -> prevTrack()
            ACTION_STOP -> stopPlayback()
        }

        return START_NOT_STICKY
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                CHANNEL_NAME,
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Foreground playback notification with lock-screen media controls"
                setShowBadge(false)
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            }
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.createNotificationChannel(channel)
        }
    }

    private fun setupMediaSession() {
        mediaSession = MediaSessionCompat(this, "NexaMediaSession").apply {
            setFlags(
                MediaSessionCompat.FLAG_HANDLES_MEDIA_BUTTONS or
                MediaSessionCompat.FLAG_HANDLES_TRANSPORT_CONTROLS
            )

            setCallback(object : MediaSessionCompat.Callback() {
                override fun onPlay() {
                    resumePlayback()
                }

                override fun onPause() {
                    pausePlayback()
                }

                override fun onSkipToNext() {
                    nextTrack()
                }

                override fun onSkipToPrevious() {
                    prevTrack()
                }

                override fun onSeekTo(pos: Long) {
                    seekToPosition(pos / 1000)
                }

                override fun onStop() {
                    stopPlayback()
                }
            })

            isActive = true
        }
    }

    fun updateTrackInfo(
        title: String,
        artist: String,
        album: String,
        artworkUrl: String,
        playing: Boolean,
        positionSec: Long,
        durationSec: Long
    ) {
        currentTitle = title
        currentArtist = artist
        currentAlbum = album
        isPlaying = playing
        currentPositionMs = positionSec * 1000
        durationMs = durationSec * 1000

        // Update MediaSession PlaybackState
        val state = if (playing) PlaybackStateCompat.STATE_PLAYING else PlaybackStateCompat.STATE_PAUSED
        val playbackState = PlaybackStateCompat.Builder()
            .setActions(
                PlaybackStateCompat.ACTION_PLAY or
                PlaybackStateCompat.ACTION_PAUSE or
                PlaybackStateCompat.ACTION_PLAY_PAUSE or
                PlaybackStateCompat.ACTION_SKIP_TO_NEXT or
                PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS or
                PlaybackStateCompat.ACTION_SEEK_TO or
                PlaybackStateCompat.ACTION_STOP
            )
            .setState(state, currentPositionMs, 1.0f)
            .build()
        mediaSession?.setPlaybackState(playbackState)

        // Asynchronously load artwork if URL changed
        if (artworkUrl != currentArtworkUrl && artworkUrl.isNotEmpty()) {
            currentArtworkUrl = artworkUrl
            serviceScope.launch {
                val bitmap = loadArtworkBitmap(artworkUrl)
                currentArtworkBitmap = bitmap
                updateMediaMetadata(bitmap)
                updateNotification()
            }
        } else {
            updateMediaMetadata(currentArtworkBitmap)
            updateNotification()
        }
    }

    private fun updateMediaMetadata(artworkBitmap: Bitmap?) {
        val metadataBuilder = MediaMetadataCompat.Builder()
            .putString(MediaMetadataCompat.METADATA_KEY_TITLE, currentTitle)
            .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, currentArtist)
            .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, currentAlbum)
            .putLong(MediaMetadataCompat.METADATA_KEY_DURATION, durationMs)

        if (artworkBitmap != null) {
            metadataBuilder.putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, artworkBitmap)
            metadataBuilder.putBitmap(MediaMetadataCompat.METADATA_KEY_ART, artworkBitmap)
        }

        mediaSession?.setMetadata(metadataBuilder.build())
    }

    private fun updateNotification() {
        val notification = buildMediaNotification()
        if (isPlaying) {
            startForeground(NOTIFICATION_ID, notification)
        } else {
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.notify(NOTIFICATION_ID, notification)
        }
    }

    private fun buildMediaNotification(): Notification {
        val contentIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val pendingContentIntent = PendingIntent.getActivity(
            this,
            0,
            contentIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        // Media Action Pending Intents
        val prevPendingIntent = PendingIntent.getService(
            this, 1, Intent(this, NexaMediaPlaybackService::class.java).setAction(ACTION_PREV),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val togglePendingIntent = PendingIntent.getService(
            this, 2, Intent(this, NexaMediaPlaybackService::class.java).setAction(ACTION_TOGGLE),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val nextPendingIntent = PendingIntent.getService(
            this, 3, Intent(this, NexaMediaPlaybackService::class.java).setAction(ACTION_NEXT),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val playPauseIcon = if (isPlaying) android.R.drawable.ic_media_pause else android.R.drawable.ic_media_play
        val playPauseTitle = if (isPlaying) "Pause" else "Play"

        val builder = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(currentTitle)
            .setContentText(currentArtist)
            .setSubText(currentAlbum)
            .setContentIntent(pendingContentIntent)
            .setSmallIcon(android.R.drawable.ic_media_play)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(isPlaying)
            .setShowWhen(false)
            .addAction(android.R.drawable.ic_media_previous, "Previous", prevPendingIntent)
            .addAction(playPauseIcon, playPauseTitle, togglePendingIntent)
            .addAction(android.R.drawable.ic_media_next, "Next", nextPendingIntent)
            .setStyle(
                MediaStyle()
                    .setMediaSession(mediaSession?.sessionToken)
                    .setShowActionsInCompactView(0, 1, 2)
            )

        if (currentArtworkBitmap != null) {
            builder.setLargeIcon(currentArtworkBitmap)
        }

        return builder.build()
    }

    private suspend fun loadArtworkBitmap(urlString: String): Bitmap? = withContext(Dispatchers.IO) {
        try {
            val url = URL(urlString)
            val connection = url.openConnection() as HttpURLConnection
            connection.doInput = true
            connection.connectTimeout = 4000
            connection.readTimeout = 4000
            connection.connect()
            val input = connection.inputStream
            BitmapFactory.decodeStream(input)
        } catch (e: Exception) {
            null
        }
    }

    fun requestAudioFocus(): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val playbackAttributes = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build()

            val request = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(playbackAttributes)
                .setAcceptsDelayedFocusGain(true)
                .setOnAudioFocusChangeListener(this)
                .build()
            audioFocusRequest = request

            val result = audioManager?.requestAudioFocus(request)
            return result == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
        } else {
            @Suppress("DEPRECATION")
            val result = audioManager?.requestAudioFocus(
                this,
                AudioManager.STREAM_MUSIC,
                AudioManager.AUDIOFOCUS_GAIN
            )
            return result == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
        }
    }

    fun abandonAudioFocus() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            audioFocusRequest?.let { audioManager?.abandonAudioFocusRequest(it) }
        } else {
            @Suppress("DEPRECATION")
            audioManager?.abandonAudioFocus(this)
        }
    }

    override fun onAudioFocusChange(focusChange: Int) {
        when (focusChange) {
            AudioManager.AUDIOFOCUS_LOSS -> {
                // Permanent focus loss -> pause
                mediaActionListener?.invoke("audioFocusLoss", null)
                pausePlayback()
            }
            AudioManager.AUDIOFOCUS_LOSS_TRANSIENT -> {
                // Temporary focus loss (e.g. incoming call) -> pause
                mediaActionListener?.invoke("audioFocusLoss", null)
                pausePlayback()
            }
            AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK -> {
                // Lower volume for notifications/GPS directions
                mediaActionListener?.invoke("audioFocusDuck", null)
            }
            AudioManager.AUDIOFOCUS_GAIN -> {
                // Regained focus -> restore volume & resume if appropriate
                mediaActionListener?.invoke("audioFocusGain", null)
            }
        }
    }

    private fun registerNoisyReceiver() {
        if (!isNoisyReceiverRegistered) {
            val filter = IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY)
            registerReceiver(noisyReceiver, filter)
            isNoisyReceiverRegistered = true
        }
    }

    private fun unregisterNoisyReceiver() {
        if (isNoisyReceiverRegistered) {
            try {
                unregisterReceiver(noisyReceiver)
            } catch (e: Exception) {
                // Ignore
            }
            isNoisyReceiverRegistered = false
        }
    }

    // Playback control dispatches
    private fun resumePlayback() {
        requestAudioFocus()
        mediaActionListener?.invoke("play", null)
    }

    private fun pausePlayback() {
        mediaActionListener?.invoke("pause", null)
    }

    private fun togglePlayback() {
        mediaActionListener?.invoke("toggle", null)
    }

    private fun nextTrack() {
        mediaActionListener?.invoke("next", null)
    }

    private fun prevTrack() {
        mediaActionListener?.invoke("prev", null)
    }

    private fun seekToPosition(seconds: Long) {
        mediaActionListener?.invoke("seek", seconds)
    }

    private fun stopPlayback() {
        mediaActionListener?.invoke("pause", null)
        abandonAudioFocus()
        stopForeground(false)
    }

    override fun onDestroy() {
        super.onDestroy()
        serviceJob.cancel()
        unregisterNoisyReceiver()
        abandonAudioFocus()
        mediaSession?.release()
    }
}
