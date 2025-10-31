import { useState, useRef, useEffect } from "react"
import { LuBot } from 'react-icons/lu'
import { IoSend } from 'react-icons/io5'
import { IoMdClose } from 'react-icons/io'
import { OpenAI } from "openai";


const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: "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",
  dangerouslyAllowBrowser: true
});

function formatMessage(text) {
  const escapeHtml = (str) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const formatInline = (s) => {
    const escaped = escapeHtml(s);
    // bold **text**
    return escaped.replace(/\*\*(.*?)\*\*/g, '<span class="font-bold text-gray-900">$1</span>');
  };

  const lines = text.split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // empty line
    if (line.trim() === "") {
      out.push('<div class="my-2"></div>');
      i++;
      continue;
    }

    // single dash separator
    if (line.trim() === "-") {
      out.push('<div class="my-2 border-t border-gray-200"></div>');
      i++;
      continue;
    }

    // header ### ...
    if (line.startsWith("###")) {
      const headerText = line.replace(/^###\s*/, "").trim();
      out.push(`<div class="text-xl font-bold text-gray-800 mb-3 mt-2">${escapeHtml(headerText)}</div>`);
      i++;
      continue;
    }

    // table block detection: one or more consecutive lines containing '|'
    if (line.includes("|")) {
      const tableLines = [];
      let j = i;
      while (j < lines.length && lines[j].includes("|")) {
        tableLines.push(lines[j]);
        j++;
      }

      // parse rows -> array of cells (filter out empty cells from leading/trailing |)
      const rows = tableLines.map((l) =>
        l
          .split("|")
          .map((c) => c.trim())
          .filter((c) => c !== "")
      );

      // detect separator line (like |----|----|)
      let hasHeader = false;
      if (rows.length > 1 && rows[1].every((cell) => /^:?-+:?$/.test(cell))) {
        hasHeader = true;
      }

      // build table html
      let tableHtml = '<div class="overflow-x-auto my-4"><table class="min-w-full bg-white divide-y divide-gray-200 rounded-lg">';
      if (hasHeader) {
        const headerCells = rows[0];
        tableHtml += '<thead class="bg-gray-50"><tr>';
        headerCells.forEach((cell) => {
          tableHtml += `<th class="px-4 py-2 text-left text-sm font-medium text-gray-700">${formatInline(cell)}</th>`;
        });
        tableHtml += "</tr></thead>";
        const bodyRows = rows.slice(2);
        tableHtml += '<tbody class="bg-white divide-y divide-gray-100">';
        bodyRows.forEach((r) => {
          tableHtml += "<tr>";
          r.forEach((cell) => {
            tableHtml += `<td class="px-4 py-2 text-sm text-gray-700 align-top">${formatInline(cell)}</td>`;
          });
          tableHtml += "</tr>";
        });
        tableHtml += "</tbody>";
      } else {
        // no header, render all rows as body
        tableHtml += '<tbody class="bg-white divide-y divide-gray-100">';
        rows.forEach((r) => {
          tableHtml += "<tr>";
          r.forEach((cell) => {
            tableHtml += `<td class="px-4 py-2 text-sm text-gray-700 align-top">${formatInline(cell)}</td>`;
          });
          tableHtml += "</tr>";
        });
        tableHtml += "</tbody>";
      }
      tableHtml += "</table></div>";

      out.push(tableHtml);
      i = j; // skip processed lines
      continue;
    }

    // list item starting with "* " -> bullet
    if (/^\*\s+/.test(line)) {
      const listText = line.replace(/^\*\s+/, "");
      out.push(
        `<div class="flex items-start gap-2 ml-4 my-1.5"><span class="text-gray-500 mt-0.5">•</span><span>${formatInline(
          listText
        )}</span></div>`
      );
      i++;
      continue;
    }

    // normal line: handle bold inline
    out.push(`<div class="my-1">${formatInline(line)}</div>`);
    i++;
  }

  return out.join("");
}

export default function Chat({ onClose }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, from: "bot", text: "Salut ! Je suis HEALTHY votre assistant intelligent en santé comment puis-je vous aider ?" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [btnAnimating, setBtnAnimating] = useState(false);
  const bottomRef = useRef(null)
  const containerRef = useRef(null) // <--- ajout : référence au container des messages

  useEffect(() => {
    // Quand messages change, scroller pour montrer le début du dernier message
    const last = messages[messages.length - 1]
    if (!last) return

    // attendre le rendu DOM
    requestAnimationFrame(() => {
      const container = containerRef.current
      const el = container?.querySelector(`[data-msgid="${last.id}"]`)
      if (el && container) {
        // scroller pour afficher le début du message
        el.scrollIntoView({ behavior: "smooth", block: "start" })
      } else {
        // fallback : scroller en bas
        container?.scrollTo({ top: container.scrollHeight, behavior: "smooth" })
      }
    })
  }, [messages])

  async function sendMessage() {
    if (!input.trim()) return;
    const userMsg = { id: Date.now(), from: "user", text: input.trim() };
    setMessages(prev => [...prev, userMsg])
    setInput("")
    setIsLoading(true)

    try {
      // Inclure tout l'historique de la conversation
      const conversationHistory = messages.map(msg => ({
        role: msg.from === "user" ? "user" : "assistant",
        content: msg.text
      }));

      // Ajouter le nouveau message
      conversationHistory.push({
        role: "user",
        content: userMsg.text
      });

      const chatCompletion = await client.chat.completions.create({
        model: "zai-org/GLM-4.6:novita",
        messages: conversationHistory,
      });

      const botResponse = chatCompletion.choices[0]?.message?.content || 
        "Désolé, je n'ai pas pu générer une réponse.";
      
      setMessages(prev => [...prev, {
        id: Date.now(),
        from: "bot",
        text: botResponse
      }])
    } catch (error) {
      console.error("Error:", error)
      setMessages(prev => [...prev, {
        id: Date.now(),
        from: "bot",
        text: "Désolé, une erreur s'est produite. Veuillez réessayer."
      }])
    } finally {
      setIsLoading(false)
    }
  }

  function handleKey(e) {
    if (e.key === "Enter") sendMessage()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-amber-50">
      <div className="w-full mx-auto h-screen flex flex-col">
        {/* Header with responsive padding and sizing */}
        <div className="flex items-center gap-4 p-4 md:p-6 bg-gradient-to-r from-teal-500 to-teal-600">
          <div className="p-2 md:p-3 bg-white/20 rounded-full">
            <LuBot className="h-6 w-6 md:h-8 md:w-8 text-white" />
          </div>
          <div className="flex-1">
            <div className="font-bold text-white text-lg md:text-xl">Assistant IA</div>
            <div className="text-xs md:text-sm text-teal-100">En ligne</div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <IoMdClose className="h-5 w-5 md:h-6 md:w-6 text-white" />
          </button>
        </div>

        {/* Messages container with improved spacing */}
        <div ref={containerRef} className="flex-1 p-4 md:p-6 overflow-y-auto space-y-4 md:space-y-6">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
              <div data-msgid={msg.id} className={`
                max-w-[85%] md:max-w-[75%] lg:max-w-[65%] p-3 md:p-4 rounded-2xl shadow-sm
                ${msg.from === "user" 
                  ? "bg-gradient-to-r from-teal-500 to-teal-600 text-white" 
                  : "bg-white border border-gray-100"}
              `}>
                {msg.from === "bot" ? (
                  <div 
                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }}
                    className="space-y-2 leading-relaxed text-gray-800 text-sm md:text-base"
                  />
                ) : (
                  <div className="text-white text-sm md:text-base">{msg.text}</div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 p-3 md:p-4 rounded-2xl shadow-sm">
                <div className="animate-pulse flex items-center space-x-2">
                  <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input container with responsive sizing */}
        <div className="bg-white border-t border-gray-200">
          <div className="max-w-6xl mx-auto p-3 md:p-4">
            <div className="flex gap-2 items-start bg-gray-50 rounded-xl border border-gray-200 p-2 shadow-lg">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendMessage()
                  }
                }}
                placeholder="Tapez votre question..."
                rows={1}
                disabled={isLoading}
                style={{ minHeight: '44px', maxHeight: '120px' }}
                className="flex-1 bg-transparent px-3 py-2 focus:outline-none min-w-0 resize-none overflow-auto text-sm md:text-base"
              />
              <button
                onClick={() => {
                  if (isLoading) return;
                  // trigger a short click animation
                  setBtnAnimating(true);
                  setTimeout(() => setBtnAnimating(false), 160);
                  sendMessage();
                }}
                disabled={isLoading}
                className={`p-2.5 md:p-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl transition-all transform flex-shrink-0
                  ${btnAnimating ? "scale-95 -translate-y-0.5 shadow-inner" : "hover:scale-105 hover:shadow-lg"}
                  ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <IoSend className="h-4 w-4 md:h-5 md:w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}