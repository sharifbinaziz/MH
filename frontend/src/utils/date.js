// Today's date as YYYY-MM-DD in Bangladesh time (UTC+6), for <input type="date"> defaults.
export const todayDhaka = () => new Date(Date.now() + 6 * 3600 * 1000).toISOString().slice(0, 10);
