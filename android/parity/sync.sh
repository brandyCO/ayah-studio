#!/bin/sh
# Copies the Studio's drawing code from the app into this check (src/main, git-ignored); fonts load from files here.
D=$(cd "$(dirname "$0")" && pwd); S=$D/../app/src/main/java/com/brandyco/ayahstudio; O=$D/src/main/java/com/brandyco/ayahstudio
mkdir -p $O
for f in Studio.java StudioRender.java StudioText.java StudioVideo.java StudioTimeline.java StudioPreview.java; do cp $S/$f $O/; done
sed -i 's|            Typeface.Builder b = new Typeface.Builder(app.getAssets(), path);|            String dir = System.getProperty("studio.assets");\n            Typeface.Builder b = dir != null ? new Typeface.Builder(new java.io.File(dir, path)) : new Typeface.Builder(app.getAssets(), path);|' $O/Studio.java
