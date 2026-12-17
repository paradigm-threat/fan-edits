# Flashback lobby

Ask in chat for a movie you want to watch, or browse what’s showing below.

<ct-playlist src="/hooks/client/lobby/lobby.m3u" autoplay="1"></ct-playlist>

## Today’s pick

<ct-day-feature src="/hooks/client/si/calendar.json" open="auto"></ct-day-feature>

## Now showing

<ct-carousel open="tab" mode="grid" src="/hooks/client/si/showing.json"></ct-carousel>

## Weather & map

Local week strip (pick a place once) and a quick map — useful when planning a watch party or meetup.

<ct-weather view="week"></ct-weather>

<ct-map size="m" lat="34.0522" lon="-118.2437" label="Los Angeles"></ct-map>
