// publicCalendars 규칙 시험 — 실행 방법은 CLAUDE.md '개발 명령어' 참고 (에뮬레이터 전용)
import assert from 'node:assert/strict';

const host = process.env.FIRESTORE_EMULATOR_HOST;
assert(host, 'Firestore 에뮬레이터에서만 실행하세요');
const project = process.env.GCLOUD_PROJECT;
const base = `http://${host}/v1/projects/${project}/databases/(default)/documents/publicCalendars`;

const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const user = uid => `${b64({ alg: 'none', typ: 'JWT' })}.${b64({
  sub: uid, user_id: uid, aud: project, iss: `https://securetoken.google.com/${project}`,
  iat: 0, exp: 9999999999, firebase: { sign_in_provider: 'google.com' },
})}.`;
const [alice, bob, admin] = [user('alice'), user('bob'), 'owner']; // 'owner' = 에뮬레이터 관리자

async function call(method, id, token, ownerUid) {
  const fields = { content: { stringValue: 'ICS' }, ...(ownerUid && { ownerUid: { stringValue: ownerUid } }) };
  const res = await fetch(base + (id && `/${id}`), {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: method === 'PATCH' ? JSON.stringify({ fields }) : undefined,
  });
  await res.text();
  return res.status;
}
const check = async (name, expected, ...args) => {
  assert.equal(await call(...args), expected, name);
  console.log('ok', name);
};

await call('PATCH', 'old1', admin); // ownerUid 도입 전 문서
await call('PATCH', 'old2', admin);

await check('비로그인 생성 거부', 403, 'PATCH', 'a', null, 'alice');
await check('타인 명의 생성 거부', 403, 'PATCH', 'a', bob, 'alice');
await check('ownerUid 없는 생성 거부', 403, 'PATCH', 'a', alice);
await check('소유자 생성 허용', 200, 'PATCH', 'a', alice, 'alice');
await check('소유자 갱신 허용', 200, 'PATCH', 'a', alice, 'alice');
await check('비로그인 단건 조회 허용 (Worker)', 200, 'GET', 'a', null);
await check('비로그인 목록 조회 거부', 403, 'GET', '', null);
await check('로그인 목록 조회 거부', 403, 'GET', '', alice);
await check('타인 덮어쓰기 거부', 403, 'PATCH', 'a', bob, 'bob');
await check('소유권 이전 거부', 403, 'PATCH', 'a', alice, 'bob');
await check('타인 삭제 거부', 403, 'DELETE', 'a', bob);
await check('비로그인 삭제 거부', 403, 'DELETE', 'a', null);
await check('소유자 삭제 허용', 200, 'DELETE', 'a', alice);
await check('기존 피드 전환 허용', 200, 'PATCH', 'old1', alice, 'alice');
await check('전환된 피드 타인 쓰기 거부', 403, 'PATCH', 'old1', bob, 'bob');
await check('기존 피드 비로그인 삭제 거부', 403, 'DELETE', 'old2', null);
await check('기존 피드 삭제 허용', 200, 'DELETE', 'old2', alice);
