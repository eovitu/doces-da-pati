import { LojaInfo, Produto, produtoDisponivel } from "@/types/produto";
import { absoluteUrl, SHARE_IMAGE_PATH } from "./site";

/**
 * Item do cardápio. O preço só entra quando é único: 0 significa "sob
 * consulta", e sabores com acréscimo custam mais que o preço base.
 */
function itemDoCardapio(produto: Produto) {
  const temAcrescimo = Object.values(produto.precoAdicionalPorSabor ?? {}).some((valor) => valor > 0);
  return {
    "@type": "MenuItem",
    name: produto.nome,
    ...(produto.descricao ? { description: produto.descricao } : {}),
    ...(produto.imagens[0] ? { image: absoluteUrl(produto.imagens[0].url) } : {}),
    ...(produto.preco > 0 && !temAcrescimo
      ? {
          offers: {
            "@type": "Offer",
            price: (produto.preco / 100).toFixed(2),
            priceCurrency: "BRL",
          },
        }
      : {}),
  };
}

/**
 * LocalBusiness/Bakery com só o que existe de verdade no modelo de dados —
 * sem endereço de rua (não temos) e sem inventar horário estruturado além
 * do que já está em horarioAtendimento.
 */
export function jsonLdLoja(loja: LojaInfo, produtos: Produto[]): string {
  const precos = produtos.filter((p) => p.preco > 0).map((p) => p.preco);
  const faixaDePreco =
    precos.length > 0
      ? `R$${(Math.min(...precos) / 100).toFixed(0)} - R$${(Math.max(...precos) / 100).toFixed(0)}`
      : undefined;

  const cardapio = produtos.filter((p) => p.ativo && produtoDisponivel(p)).map(itemDoCardapio);

  const json = {
    "@context": "https://schema.org",
    "@type": "Bakery",
    "@id": absoluteUrl("/#business"),
    name: loja.nome,
    url: absoluteUrl(),
    logo: absoluteUrl("/produtos/logo-doces-da-pati.png"),
    image: absoluteUrl(SHARE_IMAGE_PATH),
    telephone: `+${loja.whatsapp}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "São Paulo",
      addressRegion: "SP",
      addressCountry: "BR",
    },
    areaServed: loja.regiao,
    ...(faixaDePreco ? { priceRange: faixaDePreco } : {}),
    ...(cardapio.length > 0 ? { hasMenu: { "@type": "Menu", hasMenuItem: cardapio } } : {}),
    ...(loja.instagram ? { sameAs: [loja.instagram] } : {}),
  };

  // Os textos vêm do admin: sem o escape, um "</script>" fecharia a tag.
  return JSON.stringify(json).replace(/</g, "\\u003c");
}
