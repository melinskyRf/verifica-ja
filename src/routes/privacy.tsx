import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacidade — VerificaJá" }, { name: "description", content: "Política de Privacidade do VerificaJá." }] }),
  component: Privacy,
});

function Privacy() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-12 prose prose-sm">
        <h1 className="text-3xl font-bold mb-6">Política de Privacidade</h1>
        <p className="text-muted-foreground">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">1. Quem somos</h2>
        <p>O VerificaJá é um serviço de verificação antifraude que consulta bases públicas e parceiros para informar o nível de risco de um telefone, CPF, email ou chave PIX.</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">2. Quais dados coletamos</h2>
        <ul className="list-disc list-inside space-y-1">
          <li>Email e nome ao criar conta;</li>
          <li>Valores consultados — armazenados <strong>apenas em forma de hash HMAC-SHA256</strong>, nunca em texto claro;</li>
          <li>Histórico mascarado das suas consultas (ex.: <code>(11) 9****-1234</code>);</li>
          <li>Dados de uso (créditos, plano).</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-2">3. Base legal</h2>
        <p>Legítimo interesse para prevenção de fraude (Art. 7º, IX da LGPD) e execução de contrato com você.</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">4. Compartilhamento</h2>
        <p>Repassamos os valores consultados a APIs parceiras (ex.: IPQS, BigDataCorp, Receita Federal, OpenSanctions, HaveIBeenPwned) somente para retornar o score. Não vendemos dados.</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">5. Seus direitos</h2>
        <p>Você pode acessar, corrigir ou solicitar a exclusão dos seus dados a qualquer momento entrando em contato com nosso DPO: <a className="text-primary underline" href="mailto:dpo@verificaja.com.br">dpo@verificaja.com.br</a>.</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">6. Segurança</h2>
        <p>Dados criptografados em trânsito (TLS) e em repouso. Valores sensíveis nunca são salvos em texto claro.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
