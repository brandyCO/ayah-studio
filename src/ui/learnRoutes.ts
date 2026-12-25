// The Learn tab's addresses (#/learn…), resolved here so the app's first download carries one import only.
//   #/learn                 the path            #/learn/N[/tasmi]   a lesson of surah N
//   #/learn/hifz            the Hifz shelf (old links #/learn/garden and #/learn/tree/N land there too)
//   #/learn/pages[/J]       page memory map     #/learn/page/P      page P (line starts, quiz, recite)
//   #/learn/review          teachers label the harakat clips learners shared
//   #/learn/c/C/U/N         a course lesson (courseLesson.ts); #/learn itself shows the course picked (courses.ts)
//   #/learn/c/C/U/guide     a unit's Guidebook   #/learn/c/C/topics  every unit of a course (courseScreens.ts)
//   #/learn/cards           the hadith card album (hadithAlbum.ts)
//   #/learn/courses         the course picker built by the phone (the web opens it as a sheet)
export async function learnRoute(screen: HTMLElement, a?: string, b?: string, c?: string, d?: string): Promise<() => void> {
  if (a === 'courses') {
    if ((await import('../native/courseUi')).coursesNative()) return (await import('../native/screens/coursePath')).mountPicker(screen);
    location.replace('#/learn');
    return () => {};
  }
  if (a === 'c' && b && c === 'topics') return (await import('./courseScreens')).showCourseTopics(screen, b as never);
  if (a === 'c' && b && c && d === 'guide') return (await import('./courseScreens')).showCourseGuide(screen, b as never, c);
  // A lesson opened inside a boost hour counts double even when it ends after it (prayerClock.ts).
  if ((a === 'c' && b && c) || Number(a) || a === 'page') (await import('../data/prayerClock')).noteLessonStart();
  if (a === 'c' && b && c) return (await import('./courseLesson')).showCourseLesson(screen, b, c, d ?? '0');
  if (Number(a)) return (await import('./lesson')).showLesson(screen, Number(a), b);
  if (a === 'hifz' || a === 'garden' || a === 'tree') {
    if ((await import('../native/courseUi')).coursesNative()) return (await import('../native/screens/hifzShelf')).mount(screen);
    return (await import('./learnPath')).showHifzShelf(screen);
  }
  if (a === 'pages') {
    if ((await import('../native/courseUi')).coursesNative()) return (await import('../native/screens/pageMap')).mount(screen, b);
    return (await import('./pageMemory')).showPageMap(screen, b);
  }
  if (a === 'page') return (await import('./pageMemory')).showPageDrill(screen, b ?? '1');
  if (a === 'cards') return (await import('./hadithAlbum')).showHadithAlbum(screen);
  if (a === 'review') {
    if ((await import('../voiceCheck')).VOICE_CHECK) return (await import('./harakatReview')).showHarakatReview(screen);
    location.replace('#/learn'); // the harakat check is not in public builds yet
    return () => {};
  }
  if (!a) return pathOf(screen);
  return (await import('./learnPath')).showPath(screen);
}

/** The path of the course picked (Memorise = the hifz path), built again in place when another course is picked. */
async function pathOf(screen: HTMLElement): Promise<() => void> {
  const { currentCourse } = await import('../data/courses');
  const build = async () => {
    if (currentCourse() !== 'memorise') return (await import('./coursePath')).showCoursePath(screen);
    // On the phone the kit lays the hifz path out from the path's own data (native/screens/learnPath.ts).
    if ((await import('../native/courseUi')).coursesNative()) return (await import('../native/screens/learnPath')).mount(screen);
    return (await import('./learnPath')).showPath(screen);
  };
  let stop = await build();
  let busy = false;
  const onPick = async () => {
    if (busy) return;
    busy = true;
    stop();
    screen.replaceChildren();
    screen.className = screen.className.split(' ').filter((k) => !/^(learn|lp|cp|lp-.*)$/.test(k)).join(' ');
    stop = await build();
    busy = false;
  };
  window.addEventListener('course-changed', onPick);
  return () => { window.removeEventListener('course-changed', onPick); stop(); };
}
