package expo.modules.t3voicetranscription

import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

internal class VoiceTranscriptionException(
  val code: String,
  message: String,
  cause: Throwable? = null
) : Exception(message, cause)

internal inline fun requireCompleteAudio(condition: Boolean, message: () -> String) {
  if (!condition) throw VoiceTranscriptionException("incomplete-audio", message())
}

// Android has no on-device recognizer here: recordings are decoded for the environment to transcribe.
class T3VoiceTranscriptionModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("T3VoiceTranscription")

    AsyncFunction("decodeRecording").Coroutine { uri: String ->
      val context = requireNotNull(appContext.reactContext)
      withContext(Dispatchers.IO) {
        require(android.net.Uri.parse(uri).scheme == "file") { "Expected a local recording." }
        withRecordedPcm(context, uri) { pcm ->
          requireCompleteAudio(pcm.length() <= 16000L * 2 * 301) {
            "Recording exceeds five minutes."
          }
          pcm.readBytes()
        }
      }
    }
  }
}
