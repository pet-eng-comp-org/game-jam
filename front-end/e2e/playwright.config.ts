import { defineConfig, devices } from "@playwright/test";
import { INICIO } from "../src/lib/edicao.ts";
import { API_URL, FRONT_PORTA, FRONT_URL } from "./ambiente.mjs";

// Dez dias antes da edicao comecar: assim os testes de inscricao, agenda e
// contagem nao quebram depois que o evento passa nem quando a data muda.
const DATA_DE_TESTE = new Date(Date.parse(INICIO) - 10 * 86_400_000).toISOString();

export default defineConfig({
  testDir: "./testes",
  // Os testes mexem no mesmo banco: um de cada vez, na ordem dos arquivos.
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  // Sem nova tentativa: com banco compartilhado, a segunda falharia por outro
  // motivo e esconderia o erro de verdade.
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: FRONT_URL,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node sobe-api.mjs",
      url: `${API_URL}/seasons/atual`,
      timeout: 120_000,
      reuseExistingServer: false,
      stdout: "pipe",
    },
    {
      command: "./sobe-front.sh",
      url: `${FRONT_URL}/`,
      timeout: 600_000,
      reuseExistingServer: false,
      // NEXT_PUBLIC_API_URL e NEXT_PUBLIC_DATA_TESTE sao assadas no build: o
      // front de teste aponta para a API de teste e roda com o relogio fixo
      // antes do evento.
      env: {
        NEXT_PUBLIC_API_URL: API_URL,
        NEXT_PUBLIC_DATA_TESTE: DATA_DE_TESTE,
        PORT: String(FRONT_PORTA),
        HOSTNAME: "127.0.0.1",
      },
    },
  ],
});
