# Lahore Guide chatbot (archived)

The AI chatbot was taken off the site on 18 December 2026, when its
subscription ended. The code is kept here, unchanged, so it can be
brought back later. Nothing in this folder is deployed (see
`/.vercelignore`), and the live site does not load any of it.

## What is here

| File | What it did | Where it lived |
|---|---|---|
| `chatbot.js` | Floating chat button on every page (a popup on desktop, a link to `/chat` on phones) | `/chatbot.js` |
| `chat.html` | The full-screen chat page | `/chat.html` (served at `/chat`) |
| `api/chat.js` | Vercel serverless function `POST /api/chat`; calls Azure OpenAI | `/api/chat.js` |
| `api/_knowledge.js` | The guide's knowledge base (places, fees, timings, rules) used by `api/chat.js` | `/api/_knowledge.js` |
| `api/whatsapp.js` | WhatsApp Cloud API webhook that answered through `/api/chat` | `/api/whatsapp.js` |

`api/_knowledge.js` was last updated for Lahore Explore (new sections,
events and the rules on shrine music events), so it is the most current
copy of the guide's facts.

## To bring it back

1. Move the files back to where they lived (table above):
   `chatbot.js` and `chat.html` to the project root, the three `api/`
   files to `/api/`.
2. In `index.html`, add the Chat tab back to the main nav, before "Me":
   `<a href="/chat" id="nav-chat">Chat</a>`
   and load the widget just before `</body>`:
   `<script src="/chatbot.js" defer></script>`
3. In `js/app.js`, add the chat icon back to the icon set and label the tab:
   `chat: '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>',`
   `const chatNav = $("#nav-chat"); if (chatNav) chatNav.innerHTML = \`${ico("chat")}<span>Chat</span>\`;`
4. In `vercel.json`, replace the two `/chat` redirects with the rewrite
   `{ "source": "/chat", "destination": "/chat.html" }`, and remove
   `archive/chatbot` from `.vercelignore` if you deploy from here.
5. Set the Vercel environment variables again:
   `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_KEY`, `AZURE_OPENAI_DEPLOYMENT`
   (and for WhatsApp: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`,
   `WHATSAPP_VERIFY_TOKEN`).
6. Optional: the links that said "Chat with our AI guide" / "Tell our
   guide" were removed from the home page planner, the visit planner and
   the personality pages (`js/city.js`); add them back if wanted.
