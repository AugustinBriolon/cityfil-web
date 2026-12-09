# 43. Our own capsule for "Connect with Strava"

Date: 2026-12-09

## Status

Accepted.

## Context

Every Cityfil button is a capsule (`capsuleClassName`). The web sign-in used Strava's official "Connect with Strava"
asset, a rectangle with 6 px corners that must not be altered, so it could never match. Lining the App Store badge
and the hero "Sign in" up with it only spread the square corners to our own buttons.

Strava's API brand guidelines (revised 29 September 2025) bind only apps "that choose to use" the button: those must
link it to Strava's OAuth URL. They do not require the asset, allow plain-text factual references to Strava, and ask
apps that talk to Strava to say so with "Powered by Strava" or "Compatible with Strava". The iOS app already uses its
own ember capsule labelled "Connect with Strava".

## Decision

`StravaConnectButton` is a Cityfil capsule (ember, 237 × 48, the App Store badge's size) labelled "Connect with
Strava", still submitting the form that starts Strava's OAuth. The official asset is dropped. The sign-in card shows
the "Powered by Strava" mark under its buttons; panels showing Strava data keep theirs. The App Store badge and every
other button stay capsules.

## Consequences

- One corner radius across the site and the app.
- The sign-in loses Strava's recognisable artwork; the Strava name stays in the label and its mark sits beside it.
- If Strava ever requires its asset, `StravaConnectButton` is the only place to change back.
