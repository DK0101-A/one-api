import { getApiBaseUrl } from './apiBaseUrl';
test.each([
  ['http://49.233.15.51', 'https://d1hub.net/v1'],
  ['https://d1hub.net/v1/', 'https://d1hub.net/v1'],
  ['https://gateway.example/prefix/', 'https://gateway.example/prefix/v1'],
  ['invalid', 'https://d1hub.net/v1'],
  [undefined, 'https://d1hub.net/v1']
])('normalizes API address %s', (input, expected) => expect(getApiBaseUrl(input)).toBe(expected));
