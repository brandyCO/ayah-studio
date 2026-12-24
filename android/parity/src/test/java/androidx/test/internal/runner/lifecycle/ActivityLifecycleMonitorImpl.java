package androidx.test.internal.runner.lifecycle;
import androidx.test.runner.lifecycle.*;
public class ActivityLifecycleMonitorImpl implements ActivityLifecycleMonitor {
  private final java.util.Map<android.app.Activity, Stage> st = new java.util.WeakHashMap<>();
  public void signalLifecycleChange(Stage s, android.app.Activity a) { st.put(a, s); }
  public void addLifecycleCallback(ActivityLifecycleCallback c) {} public void removeLifecycleCallback(ActivityLifecycleCallback c) {}
  public Stage getLifecycleStageOf(android.app.Activity a) { return st.get(a); }
  public java.util.Collection<android.app.Activity> getActivitiesInStage(Stage s) { java.util.List<android.app.Activity> o = new java.util.ArrayList<>(); for (java.util.Map.Entry<android.app.Activity, Stage> e : st.entrySet()) if (e.getValue() == s) o.add(e.getKey()); return o; }
}
