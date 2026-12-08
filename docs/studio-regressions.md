# Studio regression list (owner rule 2026-12-08: fixed bugs never come back)

Run at every stage of the CapCut remap and the native Studio (emulator, 6x and 12x CPU). A stage does
not merge while any item fails. Add every new Studio fix here.

1. Repeated words shown again (npm run check)
2. Mislabelled / malformed word timings never make text jump or flash (npm run check)
3. Groups < 0.6 s merged, no flashing (npm run check)
4. Alafasy 37:113–114 starts on its first word; highlight on time (qdc-fix applied)
5. Start on voice never cuts the first word (voiceOnset, MIN_LEAD)
6. Natural joins: no echo cut between ayah files (audio compare)
7. One breath: joined ayat never cut apart (Minshawi Mujawwad 37:8–9)
8. Every surah starts with its Bismillah (basmala.json)
9. Redirected / resized mp3quran files refused
10. Reciters without word timings: Ayah mode only (rule 8)
11. VBR files: exact span via the seek table
12. User logo shows in the preview at open, with its effects
13. Remove black keeps the logo solid
14. Watermark never covers text, reference or credit, every format (npm run check)
15. Arabic never below the legible minimum (npm run check)
16. Preview not stretched in full screen on tall phones
17. Text sharp on 3x screens (one canvas pixel per screen pixel)
18. No page pinch-zoom in the Studio
19. A tap on the preview never plays / pauses
20. Play stays where you are editing
21. New reel never opens on a black first frame
22. Blur transition visible on iPhone
23. Studio opens without the ~1 s encoder freeze
24. Export continues with the screen off / app left (Android service)
25. Long exports stream to a file (no memory blow-up)
26. A late starter clip never replaces a scene the user changed
27. Preview equals export (blur / glow sizes; frame compare at 5 moments)
28. Quran text never altered, cut or missing a word (check-quran, every word drawn once)
29. The timeline's + opens Media → Add (it pointed at the removed Scenes tool and crashed after the CapCut remap)
30. Overlays: always under the Quran text, the translation and the name + reference; the user's words in the interface font, never over the ayah, the reference or the footer marks; videos silent; the same in the preview and the export
31. Overlays and the text track never change the Quran text's timing (rule 8): the text track is read-only
