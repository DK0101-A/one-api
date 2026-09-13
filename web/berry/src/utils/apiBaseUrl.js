export function getApiBaseUrl(serverAddress) {
  try {
    const url = new URL(serverAddress || 'https://d1hub.net');
    if (url.protocol !== 'https:' || url.username || url.password) return 'https://d1hub.net/v1';
    url.search = '';
    url.hash = '';
    return `${url.href.replace(/\/+$/, '').replace(/\/v1$/, '')}/v1`;
  } catch (_) {
    return 'https://d1hub.net/v1';
  }
}
