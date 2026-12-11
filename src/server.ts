import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  OrderInputError,
  placeGiftPurchase,
  placeOrder,
  placeSimplePurchase,
} from "./place-order.js";

const port = 4173;
const htmlPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../public/index.html",
);

const server = createServer(async (request, response) => {
  try {
    await route(request, response);
  } catch (error) {
    if (error instanceof OrderInputError || error instanceof SyntaxError) {
      sendJson(response, 400, {
        error: error instanceof SyntaxError ? "JSON inválido." : error.message,
      });
      return;
    }
    console.error(error);
    sendJson(response, 500, { error: "Não foi possível montar a compra." });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Interface em http://127.0.0.1:${port}`);
});

async function route(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  const url = request.url ?? "/";

  if (request.method === "GET" && (url === "/" || url === "/index.html")) {
    const html = await readFile(htmlPath, "utf8");
    response.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    });
    response.end(html);
    return;
  }

  if (request.method === "POST" && url === "/api/preset/simple") {
    sendJson(response, 200, placeSimplePurchase());
    return;
  }

  if (request.method === "POST" && url === "/api/preset/gift") {
    sendJson(response, 200, placeGiftPurchase());
    return;
  }

  if (request.method === "POST" && url === "/api/order") {
    const raw = await readBody(request);
    const input = raw.trim() === "" ? {} : JSON.parse(raw);
    sendJson(response, 200, placeOrder(input));
    return;
  }

  sendJson(response, 404, { error: "Endereço não encontrado." });
}

function sendJson(
  response: ServerResponse,
  status: number,
  body: unknown,
): void {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

async function readBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > 100_000) {
      throw new OrderInputError("O pedido é grande demais.");
    }
    chunks.push(buffer);
  }
  return Buffer.concat(chunks).toString("utf8");
}
