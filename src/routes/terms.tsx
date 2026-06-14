import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Termos de Uso — VerificaJá" }, { name: "description", content: "Termos de Uso do VerificaJá." }] }),
  component: Terms,
});

function Terms() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-6">Termos de Uso</h1>
        <p className="text-muted-foreground">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">1. Aceite</h2>
        <p>Ao usar o VerificaJá você concorda com estes termos. Se discordar, não utilize o serviço.</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">2. Natureza informativa</h2>
        <p>Os scores e classificações fornecidos são <strong>indicativos</strong> e baseados em fontes terceiras. Não constituem comprovação de fraude nem decisão judicial. Use como ferramenta auxiliar — a decisão final é sua.</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">3. Uso permitido</h2>
        <p>O serviço destina-se à prevenção de fraudes em negociações pessoais e comerciais. É proibido usar para discriminar, intimidar ou divulgar dados de terceiros publicamente.</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">4. Créditos e planos</h2>
        <p>Créditos não utilizados podem ser revogados em caso de violação destes termos. Planos são cobrados conforme tabela vigente.</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">5. Denúncias da comunidade</h2>
        <p>Denúncias são informativas, não definitivas. Denúncias falsas ou difamatórias serão removidas e podem resultar em banimento.</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">6. Limitação de responsabilidade</h2>
        <p>Não nos responsabilizamos por decisões tomadas com base nas informações exibidas. Faça sempre verificações adicionais em transações de alto valor.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
