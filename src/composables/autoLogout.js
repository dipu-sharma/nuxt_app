import { useAuthStore } from "~/stores/auth";

const LOGOUT_TIME = 30 * 60 * 1000; // 30 minutes
const MODAL_TIME = 1 * 60 * 1000;   // Show warning 1 minute before logout

// User activity events that reset the timer
const ACTIVITY_EVENTS = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];

export function useAutoLogout() {
  const authStore = useAuthStore();
  const tickTimer = ref(null);
  const lastActivity = ref(0);
  const remainingTime = ref(LOGOUT_TIME / 1000);
  const isModalVisible = ref(false);

  // Reset Timer Function
  const resetTimer = () => {
    lastActivity.value = Date.now();
    isModalVisible.value = false;
  };

  // Check inactivity based on a timestamp, so background-tab throttling of
  // timers can never prevent the logout from firing.
  const checkInactivity = () => {
    if (!import.meta.client) return;

    const idleTime = Date.now() - lastActivity.value;
    remainingTime.value = Math.max(0, Math.ceil((LOGOUT_TIME - idleTime) / 1000));

    if (idleTime >= LOGOUT_TIME) {
      stopTimer();
      authStore.doLogout();
      return;
    }

    if (idleTime >= LOGOUT_TIME - MODAL_TIME) {
      isModalVisible.value = true;
    }
  };

  // Start Listening for User Activity
  const startTimer = () => {
    resetTimer();
    if (!import.meta.client) return;

    // Listen to user activity events and reset the timer on each
    ACTIVITY_EVENTS.forEach((event) => {
      window.addEventListener(event, resetTimer, { passive: true });
    });

    // Re-check immediately whenever the tab regains focus or becomes visible
    window.addEventListener('focus', checkInactivity);
    document.addEventListener('visibilitychange', checkInactivity);

    // Poll remaining time every second (drives the countdown UI)
    tickTimer.value = setInterval(checkInactivity, 1000);
  };

  // Stop Listening and Clear Timers
  const stopTimer = () => {
    if (tickTimer.value) clearInterval(tickTimer.value);
    tickTimer.value = null;
    remainingTime.value = LOGOUT_TIME / 1000;
    isModalVisible.value = false;
    if (!import.meta.client) return;
    // Remove all activity listeners
    ACTIVITY_EVENTS.forEach((event) => {
      window.removeEventListener(event, resetTimer);
    });
    window.removeEventListener('focus', checkInactivity);
    document.removeEventListener('visibilitychange', checkInactivity);
  };

  return { startTimer, stopTimer, remainingTime, isModalVisible, resetTimer };
}
