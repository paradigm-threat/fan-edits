/**
 * Apps panel for /app — Clevertree Chat migration (legacy Flashback APK retired).
 */
import React from 'react'

export default function AppDownloads() {
  return (
    <section className="fb-app-downloads" aria-label="Flashback apps">
      <p className="fb-app-downloads-version">Legacy Flashback APK retired</p>
      <div className="fb-app-downloads-actions">
        <a className="fb-btn fb-btn-primary" href="/chat" data-fb-open-chat="1">
          {'Open #' + 'flashback lobby chat'}
        </a>
        <a className="fb-btn" href="https://clevertree.chat/">
          Clevertree Chat
        </a>
      </div>
      <p className="fb-theater-downloads-note">
        {
          'Uninstall com.flashback.repository on phones and TVs, then use Clevertree Chat or this site’s Chat dock. Website channels (#web, #flashback, #pt, …) appear first in the channel picker.'
        }
      </p>
    </section>
  )
}
