# Local AI Setup (Biratech Reel Studio)

Biratech Reel Studio runs **local-first** and never auto-downloads model weights. You can connect your own local LLM runtime:

## 1. Ollama (Recommended)

1. Install Ollama from [ollama.com](https://ollama.com).
2. Pull a model manually (example):
   ```powershell
   ollama pull llama3.2
   ```
3. Ollama listens on `http://localhost:11434` by default.
4. In **Settings → AI Providers**, add an **LLM / Ollama** provider with `http://localhost:11434` and click **Test Health**.

## 2. llama.cpp Server (OpenAI-Compatible)

1. Start `llama-server` on loopback:
   ```powershell
   llama-server -m path\to\model.gguf --port 8080
   ```
2. In **Settings → AI Providers**, add an **LLM / llama.cpp** provider with `http://localhost:8080`.

## Security

- Endpoints default to loopback (`localhost` / `127.0.0.1`).
- External cloud providers are disabled by default.
