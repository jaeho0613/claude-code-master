const https = require('https');
const fs = require('fs');
require('dotenv').config();

const WEBHOOK_URL = `https://discord.com/api/webhooks/${process.env.DISCORD_WEBHOOK_ID}/${process.env.DISCORD_WEBHOOK_TOKEN}`;

function sendDiscordWebhook(msg) {
  const payload = JSON.stringify({
    content: msg
  });

  const url = new URL(WEBHOOK_URL);
  const options = {
    hostname: url.hostname,
    path: url.pathname + url.search,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload)
    }
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve({
            status: res.statusCode,
            message: 'Webhook sent successfully'
          });
        } else {
          reject({
            status: res.statusCode,
            message: data
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(payload);
    req.end();
  });
}

// stdin에서 훅 데이터를 읽고 Discord로 전송
let rawInput = '';
process.stdin.resume();
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  rawInput += chunk;
});

process.stdin.on('end', () => {

  // 'output.json' 또는 'output.txt'로 저장
  fs.writeFile('output.json', rawInput, (err) => {
    if (err) {
      console.error('파일 저장 중 에러 발생:', err);
    } else {
      console.log('파일이 성공적으로 저장되었습니다!');
    }
  });

  let msg;
  try {
    const data = JSON.parse(rawInput);

    msg = `[Claude Code Hook Msg]
    \n경로 : ${data.cwd}
    세션 : ${data.session_id}
    종류 : ${data.hook_event_name}
    메시지 : ${data.message ?? '없음'}
    `
  } catch (e) {
    msg = `파싱 실패`;
  }

  sendDiscordWebhook(msg)
    .then((result) => {
      console.log('성공:', result);
    })
    .catch((error) => {
      console.error('오류:', error);
    });
});