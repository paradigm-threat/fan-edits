/**
 * CleverScript stub — opens Clevertree Chat #flashback (House Lights).
 */
import React from 'react'

export default function ClevertreeChatButton(props) {
  const p = props || {}
  let label = 'Open lobby chat'
  if (p.label !== null && p.label !== undefined && ('' + p.label).length > 0) {
    label = '' + p.label
  }
  let auto = '0'
  if (p.autoOpen === true || p.autoOpen === '1' || p.autoOpen === 'true') {
    auto = '1'
  }
  let embed = '0'
  if (p.embed === true || p.embed === '1' || p.embed === 'true') {
    embed = '1'
  }
  let movie = ''
  if (p.movieSlug !== null && p.movieSlug !== undefined) {
    movie = '' + p.movieSlug
  }
  return (
    <div
      className="fb-ct-chat-host"
      data-relay-park-native="fb-clevertree-chat"
      data-label={label}
      data-auto-open={auto}
      data-embed={embed}
      data-movie-slug={movie}
    />
  )
}
