# Android platform status — NOT READY

This directory currently contains only a partial app module. The Gradle wrapper/settings, Kotlin MainActivity, resources, and release signing configuration are missing. The current Gradle file targets API 34; new Google Play apps and updates must target API 36 or higher from 31 August 2026, so the target must be upgraded before submission. Generate the complete Flutter Android scaffold, verify current Google Play target-SDK and policy requirements, then configure release signing through approved secret storage. Do not commit keystores or passwords.
