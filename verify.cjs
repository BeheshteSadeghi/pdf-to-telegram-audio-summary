const assert = require('node:assert/strict');
const workflow = require('./workflow.json');

const nodes = new Map(workflow.nodes.map(node => [node.name, node]));
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const expression = (source, json) => new Function('$json', 'return (' + source.slice(3, -2) + ');')(json);

async function verify() {
  const pdf = Buffer.from('%PDF-1.7\nfixture');
  const parsePdf = new AsyncFunction('$input', nodes.get('PDF to Base64').parameters.jsCode);
  const request = await parsePdf.call({ helpers: { getBinaryDataBuffer: async () => pdf } }, {
    first: () => ({ json: { language: 'English' }, binary: { article: {} } }),
  });
  await assert.rejects(parsePdf({ first: () => ({ json: {} }) }), /Upload one PDF/);
  const summaryParameters = nodes.get('Gemini Summarize').parameters;
  const summarizeBody = JSON.parse(expression(summaryParameters.jsonBody, request[0].json));
  assert.equal(summarizeBody.contents[0].parts[0].inlineData.data, pdf.toString('base64'));
  const extract = nodes.get('Extract Summary').parameters.assignments.assignments[0].value;
  const summary = expression(extract, { candidates: [{ content: { parts: [{ text: 'Sample summary.' }] } }] });
  const speechParameters = nodes.get('Gemini TTS').parameters;
  const speechBody = JSON.parse(expression(speechParameters.jsonBody, { summary }));
  assert.deepEqual(speechBody.generationConfig.responseModalities, ['AUDIO']);
  assert.match(speechParameters.url, /flash-tts:generateContent$/);

  const pcm = Buffer.from([0, 0, 1, 0]);
  const wave = new AsyncFunction('$json', nodes.get('PCM to WAV').parameters.jsCode);
  const audio = await wave.call({ helpers: { prepareBinaryData: async bytes => bytes } }, {
    candidates: [{ content: { parts: [{ inlineData: { data: pcm.toString('base64') } }] } }],
  });
  const bytes = audio[0].binary.data;
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.readUInt32LE(24), 24000);
  assert.deepEqual(bytes.subarray(44), pcm);

  const telegram = nodes.get('Send to Telegram').parameters;
  assert.equal(telegram.operation, 'sendDocument');
  assert.equal(telegram.chatId, 'YOUR_TELEGRAM_CHAT_ID');
  assert.equal(workflow.active, false);
  assert(workflow.nodes.every(node => !node.credentials && !node.webhookId));
  console.log('Checked PDF handling, both request payloads, WAV encoding, and portable Telegram settings.');
}

verify().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
