# PDF to Telegram Audio Summary

An n8n workflow that turns a research article into a short, plain-language audio summary in English or Persian. Upload a PDF through an n8n form and the workflow sends a WAV file to a configured Telegram chat.

```mermaid
flowchart LR
    A[Upload a PDF and select a language] --> B[Read and validate the PDF]
    B --> C[Summarize with Gemini]
    C --> D[Generate speech with Gemini TTS]
    D --> E[Encode PCM audio as WAV]
    E --> F[Deliver the WAV file in Telegram]
```

## Run it in n8n

1. In your n8n editor, import [`workflow.json`](workflow.json) using **Import from File**. [n8n workflow import guide](https://docs.n8n.io/build/manage-workflows/export-and-import.md)
2. Create a **Header Auth** credential with the header name `x-goog-api-key` and your Gemini API key as its value. Select the same credential in **Gemini Summarize** and **Gemini TTS**. These nodes use `gemini-3.8-flash` and `gemini-3.8-flash-tts`, respectively. [Gemini API models](https://ai.google.dev/gemini-api/docs/models)
3. In **Send to Telegram**, select your Telegram bot credential and replace `YOUR_TELEGRAM_CHAT_ID` with a chat the bot can message. For a private chat, open a conversation with the bot and send `/start` first. [n8n Telegram credentials](https://docs.n8n.io/integrations/builtin/credentials/telegram/)
4. In the editor, select **Execute workflow** to open the test form. Upload a short, nonconfidential PDF and choose **English** or **فارسی**. Check the destination chat for `summary.wav`.

The PDF is sent to the Gemini API for summarization. The audio is sent to the configured Telegram chat as a file. Keep the form private when processing internal documents.
