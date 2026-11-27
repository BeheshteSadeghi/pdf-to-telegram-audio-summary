# PDF to Telegram Audio Summary

Turns one research PDF into a plain-language audio summary in English or Persian, delivered to Telegram.

[Run the project](#run-it-in-n8n) · [Verification](#verification) · [Files](#repository-map)

| | |
| --- | --- |
| Stack | n8n · Gemini · JavaScript · Telegram |
| Entry point | [`workflow.json`](workflow.json) |
| Focus | n8n · gemini · telegram-bot · workflow-automation |

## How it works

```mermaid
flowchart LR
    A["PDF form"]
    B["summary model"]
    C["speech model"]
    D["WAV"]
    E["Telegram"]
    A --> B --> C --> D --> E
```

## Run it in n8n

1. In your n8n editor, import [`workflow.json`](workflow.json) using **Import from File**. [n8n workflow import guide](https://docs.n8n.io/build/manage-workflows/export-and-import.md)
2. Create a **Header Auth** credential with the header name `x-goog-api-key` and your Gemini API key as its value. Select the same credential in **Gemini Summarize** and **Gemini TTS**. These nodes use `gemini-3.8-flash` and `gemini-3.8-flash-tts`, respectively. [Gemini API models](https://ai.google.dev/gemini-api/docs/models)
3. In **Send to Telegram**, select your Telegram bot credential and replace `YOUR_TELEGRAM_CHAT_ID` with a chat the bot can message. For a private chat, open a conversation with the bot and send `/start` first. [n8n Telegram credentials](https://docs.n8n.io/integrations/builtin/credentials/telegram/)
4. In the editor, select **Execute workflow** to open the test form. Upload a short, nonconfidential PDF and choose **English** or **فارسی**. Check the destination chat for `summary.wav`.

The PDF is sent to the Gemini API for summarization. The audio is sent to the configured Telegram chat as a file. Keep the form private when processing internal documents.

## Verification

The JSON export is ready to import. The local verification covers request construction, summary extraction, and WAV encoding.

Run `node verify.cjs` for the offline checks.

## Repository map

| Path | Purpose |
| --- | --- |
| [`workflow.json`](workflow.json) | Importable n8n graph |
| [`verify.cjs`](verify.cjs) | Offline workflow checks |

## Scope

Live Gemini requests and Telegram delivery require credentials and a configured chat.
