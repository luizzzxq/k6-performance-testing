import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/latest/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';

export const healthDuration = new Trend('get_health_duration', true);
export const contentOK = new Rate('content_OK');

export const options = {
  vus: 7,
  thresholds: {
    http_req_duration: ['p(90)<6800'],
    http_req_failed: ['rate<0.25']
  },
  stages: [
    { duration: '1m', target: 92 },
    { duration: '1m30s', target: 92 },
    { duration: '1m', target: 0 }
  ]
};

export function handleSummary(data) {
  return {
    './src/output/index.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true })
  };
}

export default function () {
  const baseUrl = __ENV.BASE_URL || 'http://localhost:3333';
  const res = http.get(`${baseUrl.replace(/\/$/, '')}/api/config`, {
    headers: { Accept: 'application/json' },
    timeout: '10s'
  });

  let validJson = false;
  try {
    const body = res.json();
    validJson = body !== null && typeof body === 'object';
  } catch (_) {
    validJson = false;
  }

  healthDuration.add(res.timings.duration);
  contentOK.add(res.status === 200 && validJson);

  check(res, {
    'GET Health - Status 200': r => r.status === 200,
    'GET Health - JSON valido': () => validJson
  });
  sleep(1);
}
