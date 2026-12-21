package expo.modules.silentmediadelete

import android.content.Context
import android.net.Uri
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SilentMediaDeleteModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("SilentMediaDelete")

    AsyncFunction("deleteOwnedAsset") { contentUriString: String ->
      val uri = Uri.parse(contentUriString)
      if (uri.scheme != "content") {
        return@AsyncFunction "failed"
      }

      try {
        val rowsDeleted = context.contentResolver.delete(uri, null, null)
        if (rowsDeleted > 0) "deleted" else "not_found"
      } catch (_: SecurityException) {
        "needs_confirmation"
      } catch (_: IllegalArgumentException) {
        "not_found"
      } catch (_: Exception) {
        "failed"
      }
    }
  }
}
