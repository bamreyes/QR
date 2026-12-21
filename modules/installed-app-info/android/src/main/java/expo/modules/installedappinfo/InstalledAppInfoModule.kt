package expo.modules.installedappinfo

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.util.Base64
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream

private const val FALLBACK_ICON_SIZE = 128

class InstalledAppInfoModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("InstalledAppInfo")

    AsyncFunction("getInstalledAppInfo") { packageName: String ->
      val pm = context.packageManager
      if (pm.getLaunchIntentForPackage(packageName) == null) {
        return@AsyncFunction null
      }

      val appInfo = try {
        pm.getApplicationInfo(packageName, 0)
      } catch (_: Exception) {
        return@AsyncFunction null
      }

      val appName = pm.getApplicationLabel(appInfo).toString().trim()
      val icon = try {
        val drawable = pm.getApplicationIcon(appInfo)
        val existingBitmap = (drawable as? BitmapDrawable)?.bitmap?.takeIf { !it.isRecycled }
        val createdBitmap = if (existingBitmap == null) {
          val width = drawable.intrinsicWidth.takeIf { it > 0 } ?: FALLBACK_ICON_SIZE
          val height = drawable.intrinsicHeight.takeIf { it > 0 } ?: FALLBACK_ICON_SIZE
          Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888).also { bmp ->
            val canvas = Canvas(bmp)
            drawable.setBounds(0, 0, canvas.width, canvas.height)
            drawable.draw(canvas)
          }
        } else {
          null
        }

        val bitmap = existingBitmap ?: createdBitmap
        if (bitmap == null) {
          null
        } else {
          try {
            val outputStream = ByteArrayOutputStream()
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, outputStream)
            "data:image/png;base64," + Base64.encodeToString(outputStream.toByteArray(), Base64.NO_WRAP)
          } finally {
            createdBitmap?.recycle()
          }
        }
      } catch (_: Exception) {
        null
      }

      mapOf(
        "appName" to appName,
        "icon" to icon,
      )
    }
  }
}
